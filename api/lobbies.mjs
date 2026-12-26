import { randomUUID } from 'node:crypto'

export const HALLS = [
  { id: 'casuais', name: 'CASUAIS', desc: 'Mesas abertas para todos os níveis', capacity: 200, theme: 'casual' },
  { id: 'veteranos', name: 'VETERANOS', desc: 'Partidas competitivas e estratégicas', capacity: 200, theme: 'veteran' },
  { id: 'solteiros', name: 'SOLTEIROS', desc: 'Descontração, chat ativo e novas amizades', capacity: 200, theme: 'social' },
  { id: 'vip', name: 'VIP', desc: 'Mesas de destaque com apostas altas', capacity: 200, theme: 'vip' },
]

const BONUS_REWARDS = [300, 500, 800, 1200, 2500]
const hallChats = new Map(HALLS.map((h) => [h.id, []]))

function todayBRT() {
  const d = new Date(Date.now() - 3 * 3600000)
  return d.toISOString().slice(0, 10)
}

export function setupLobbies({ app, db, get, run, rooms, identity, limit, check, broadcast }) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS daily_bonus (
      player INTEGER PRIMARY KEY REFERENCES players(id),
      streak INTEGER NOT NULL DEFAULT 0,
      last_day TEXT NOT NULL DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS player_prefs (
      player INTEGER PRIMARY KEY REFERENCES players(id),
      state TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL DEFAULT '',
      privacy TEXT NOT NULL DEFAULT 'all',
      fav_games TEXT NOT NULL DEFAULT '[]'
    );
  `)

  // Public halls, open tables & hall chat
  app.get('/api/lobbies', (req, res) => {
    const hallId = typeof req.query.hall === 'string' ? req.query.hall : ''
    const gameFilter = typeof req.query.game === 'string' ? req.query.game : ''

    const halls = HALLS.map((h) => {
      let seated = 0
      let tables = 0
      for (const r of rooms.values()) {
        if (r.hall === h.id) {
          tables++
          seated += r.players.filter(Boolean).length
        }
      }
      return { ...h, online: seated, tables }
    })

    const tables = []
    for (const r of rooms.values()) {
      if (!r.hall) continue
      if (hallId && r.hall !== hallId) continue
      if (gameFilter && r.game !== gameFilter) continue
      const filled = r.players.filter(Boolean).length
      const seats = r.players.length
      tables.push({
        code: r.code,
        hall: r.hall,
        game: r.game,
        variant: r.variant || null,
        pairs: Boolean(r.pairs),
        stake: r.stake || 500,
        seats,
        filled,
        inProgress: Boolean(r.state),
        mine: r.players.includes(req.uid),
        players: r.players.map((id) => (id ? identity(id) : null)),
      })
    }

    const chat = hallId && hallChats.has(hallId) ? hallChats.get(hallId) : []
    res.json({ halls, tables, chat })
  })

  // Live hall chat
  app.post('/api/lobby/chat', (req, res) => {
    limit('chat:' + req.uid, 30)
    const { hall, text } = req.body
    check(typeof hall === 'string' && hallChats.has(hall), 'Sala inválida.')
    check(typeof text === 'string' && text.trim().length >= 1 && text.trim().length <= 200, 'Mensagem inválida.')
    const clean = text.trim().replace(/[\x00-\x1f\x7f-\x9f]/g, '')
    check(clean.length > 0, 'Mensagem inválida.')
    const me = identity(req.uid)
    const list = hallChats.get(hall)
    const msg = {
      id: randomUUID().slice(0, 8),
      uid: req.uid,
      name: me?.name || 'Jogador',
      avatar: me?.avatar || 0,
      text: clean,
      ts: Date.now(),
    }
    list.push(msg)
    if (list.length > 60) list.shift()
    broadcast?.('chat:message', { hall, msg })
    res.json({ ok: true, chat: list })
  })

  // 5-day progressive Daily Bonus
  app.get('/api/bonus', (req, res) => {
    const today = todayBRT()
    const row = get('SELECT streak, last_day FROM daily_bonus WHERE player=?', req.uid)
    const claimedToday = row?.last_day === today
    const currentDay = claimedToday
      ? Math.max(1, Math.min(5, row.streak))
      : row && row.streak >= 1 && row.streak < 5
        ? row.streak + 1
        : 1
    res.json({
      rewards: BONUS_REWARDS,
      day: currentDay,
      claimedToday,
      nextReward: BONUS_REWARDS[currentDay - 1],
    })
  })

  app.post('/api/bonus/claim', (req, res) => {
    limit('bonus:' + req.uid, 10)
    const today = todayBRT()
    const row = get('SELECT streak, last_day FROM daily_bonus WHERE player=?', req.uid)
    check(row?.last_day !== today, 'Você já resgatou o bônus de hoje.')
    const nextDay = row && row.streak >= 1 && row.streak < 5 ? row.streak + 1 : 1
    const reward = BONUS_REWARDS[nextDay - 1]

    run(
      'INSERT INTO daily_bonus(player, streak, last_day) VALUES(?,?,?) ON CONFLICT(player) DO UPDATE SET streak=excluded.streak, last_day=excluded.last_day',
      req.uid,
      nextDay,
      today,
    )
    run(
      'INSERT INTO demo_ledger(id, player, amount, label, stamp) VALUES(?,?,?,?,?)',
      randomUUID(),
      req.uid,
      reward,
      `Bônus diário (Dia ${nextDay})`,
      Date.now(),
    )
    res.json({
      ok: true,
      day: nextDay,
      reward,
      claimedToday: true,
      rewards: BONUS_REWARDS,
    })
  })

  // Extended player preferences (state, city, privacy, favorite games)
  app.get('/api/prefs', (req, res) => {
    const row = get('SELECT state, city, privacy, fav_games FROM player_prefs WHERE player=?', req.uid)
    res.json({
      state: row?.state || '',
      city: row?.city || '',
      privacy: row?.privacy || 'all',
      favGames: row ? JSON.parse(row.fav_games) : [],
    })
  })

  app.post('/api/prefs', (req, res) => {
    limit('prefs:' + req.uid, 30)
    const state = typeof req.body.state === 'string' ? req.body.state.trim().slice(0, 40) : ''
    const city = typeof req.body.city === 'string' ? req.body.city.trim().slice(0, 60) : ''
    const privacy = ['all', 'friends', 'none'].includes(req.body.privacy) ? req.body.privacy : 'all'
    const favGames = Array.isArray(req.body.favGames)
      ? req.body.favGames.filter((g) => typeof g === 'string').slice(0, 3)
      : []
    run(
      'INSERT INTO player_prefs(player, state, city, privacy, fav_games) VALUES(?,?,?,?,?) ON CONFLICT(player) DO UPDATE SET state=excluded.state, city=excluded.city, privacy=excluded.privacy, fav_games=excluded.fav_games',
      req.uid,
      state,
      city,
      privacy,
      JSON.stringify(favGames),
    )
    res.json({ ok: true, state, city, privacy, favGames })
  })
}
