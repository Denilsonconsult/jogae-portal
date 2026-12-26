import { randomUUID } from 'node:crypto'

export const HALLS = [
  // Faixa 1: 500 a 5.000 fichas
  { id: 'abelha', name: 'Abelha', minStake: 500, maxStake: 5000, desc: 'Mesas abertas para todos os níveis', capacity: 200, theme: 'casual', tier: '500 – 5.000' },
  { id: 'abismo', name: 'Abismo', minStake: 500, maxStake: 5000, desc: 'Clássica de Buraco e Tranca', capacity: 200, theme: 'casual', tier: '500 – 5.000' },
  { id: 'retranca', name: 'Retranca', minStake: 500, maxStake: 5000, desc: 'Ideal para Tranca e partidas rápidas', capacity: 200, theme: 'casual', tier: '500 – 5.000' },
  { id: 'amuleto', name: 'Amuleto', minStake: 500, maxStake: 5000, desc: 'Descontração, chat ativo e amigos', capacity: 200, theme: 'social', tier: '500 – 5.000' },

  // Faixa 2: 5.000 a 100.000 fichas
  { id: 'avos', name: 'Avós', minStake: 5000, maxStake: 100000, desc: 'Apostas intermediárias', capacity: 200, theme: 'veteran', tier: '5.000 – 100.000' },
  { id: 'afrodite', name: 'Afrodite', minStake: 5000, maxStake: 100000, desc: 'Partidas competitivas e estratégicas', capacity: 200, theme: 'veteran', tier: '5.000 – 100.000' },
  { id: 'canastra', name: 'Canastra Real', minStake: 5000, maxStake: 100000, desc: 'Especialistas em Canastra e STBL', capacity: 200, theme: 'veteran', tier: '5.000 – 100.000' },

  // Faixa 3: 10.000 a 1.000.000 (1 milhão)
  { id: 'ouro', name: 'Sala Ouro', minStake: 10000, maxStake: 1000000, desc: 'Apostas altas até 1 milhão de fichas', capacity: 200, theme: 'high', tier: '10.000 – 1.000.000' },
  { id: 'diamante', name: 'Sala Diamante', minStake: 10000, maxStake: 1000000, desc: 'Mesas de alto risco até 1 milhão', capacity: 200, theme: 'high', tier: '10.000 – 1.000.000' },
  { id: 'campeao', name: 'Campeão', minStake: 10000, maxStake: 1000000, desc: 'Elite do ranking até 1 milhão', capacity: 200, theme: 'high', tier: '10.000 – 1.000.000' },

  // Faixa 4: 1.000.000 a 10.000.000 (1 milhão a 10 milhões)
  { id: 'milionarios', name: 'Milionários', minStake: 1000000, maxStake: 10000000, desc: 'Apostas milionárias de 1M a 10M fichas', capacity: 200, theme: 'vip', tier: '1.000.000 – 10.000.000' },
  { id: 'vip', name: 'VIP Master', minStake: 1000000, maxStake: 10000000, desc: 'Clube VIP de 1 milhão a 10 milhões', capacity: 200, theme: 'vip', tier: '1.000.000 – 10.000.000' },
  { id: 'lendas', name: 'Lendas', minStake: 1000000, maxStake: 10000000, desc: 'As maiores mesas do Jogaê (até 10M)', capacity: 200, theme: 'vip', tier: '1.000.000 – 10.000.000' },
]

const BONUS_REWARDS = [300, 500, 800, 1200, 2500]
const hallChats = new Map(HALLS.map((h) => [h.id, []]))
const hallVisitors = new Map(HALLS.map((h) => [h.id, new Map()]))

function todayBRT() {
  const d = new Date(Date.now() - 3 * 3600000)
  return d.toISOString().slice(0, 10)
}

export function pushHallLog(hallId, text, broadcast) {
  if (!hallChats.has(hallId)) return
  const list = hallChats.get(hallId)
  const msg = {
    id: randomUUID().slice(0, 8),
    system: true,
    text,
    ts: Date.now(),
  }
  list.push(msg)
  if (list.length > 80) list.shift()
  broadcast?.('chat:message', { hall: hallId, msg })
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

  // Clean stale visitors every 60s
  setInterval(() => {
    const cutoff = Date.now() - 120000
    for (const visitors of hallVisitors.values()) {
      for (const [uid, ts] of visitors) {
        if (ts < cutoff) visitors.delete(uid)
      }
    }
  }, 60000).unref()

  // Public halls, numbered visual tables, players list & hall chat
  app.get('/api/lobbies', (req, res) => {
    const hallId = typeof req.query.hall === 'string' && hallChats.has(req.query.hall) ? req.query.hall : 'abismo'
    const gameFilter = typeof req.query.game === 'string' ? req.query.game : ''

    // Register visitor presence in this hall
    const visitors = hallVisitors.get(hallId)
    const isNew = !visitors.has(req.uid)
    visitors.set(req.uid, Date.now())
    if (isNew) {
      const me = identity(req.uid)
      if (me?.name) pushHallLog(hallId, `${me.name} entrou na sala.`, broadcast)
    }

    const halls = HALLS.map((h) => {
      const vMap = hallVisitors.get(h.id)
      const activeIds = new Set(vMap ? vMap.keys() : [])
      let tables = 0
      for (const r of rooms.values()) {
        if (r.hall === h.id) {
          tables++
          for (const pid of r.players) if (pid) activeIds.add(pid)
        }
      }
      return { ...h, online: activeIds.size, tables }
    })

    const tables = []
    const playerTableMap = new Map()
    for (const r of rooms.values()) {
      if (!r.hall) continue
      if (r.hall === hallId) {
        for (const pid of r.players) if (pid) playerTableMap.set(pid, r.tableNo || 1)
      }
      if (r.hall !== hallId) continue
      if (gameFilter && r.game !== gameFilter) continue
      const filled = r.players.filter(Boolean).length
      const seats = r.players.length
      tables.push({
        code: r.code,
        tableNo: r.tableNo || 1,
        hall: r.hall,
        game: r.game,
        variant: r.variant || null,
        pairs: Boolean(r.pairs),
        stake: r.stake || 500,
        turnSec: r.turnSec || 25,
        ranked: r.ranked !== false,
        privateTable: Boolean(r.privateTable),
        allowSpectators: r.allowSpectators !== false,
        express: Boolean(r.express),
        targetPoints: r.targetPoints || 2000,
        seats,
        filled,
        inProgress: Boolean(r.state),
        mine: r.players.includes(req.uid),
        players: r.players.map((id) => (id ? identity(id) : null)),
      })
    }
    tables.sort((a, b) => a.tableNo - b.tableNo)

    // Build players in hall list (Jogador | Nv. | Pontos XP | Mesa)
    const hallIds = new Set(visitors.keys())
    for (const pid of playerTableMap.keys()) hallIds.add(pid)
    const playersList = []
    for (const pid of hallIds) {
      const idObj = identity(pid)
      if (!idObj) continue
      const sc = get("SELECT coalesce(sum(points),0) AS pts, count(*) AS matches FROM scores WHERE player=?", pid)
      const xp = Math.max(0, sc?.pts || 0)
      const level = Math.max(1, Math.floor(Math.sqrt(xp / 150)) + 1)
      playersList.push({
        id: pid,
        name: idObj.name,
        avatar: idObj.avatar,
        me: pid === req.uid,
        level,
        xp,
        tableNo: playerTableMap.get(pid) || null,
      })
    }
    playersList.sort((a, b) => (a.me ? -1 : b.me ? 1 : b.xp - a.xp))

    const chat = hallChats.get(hallId) || []
    res.json({ currentHall: hallId, halls, tables, playersList, chat })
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
    if (list.length > 80) list.shift()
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
    check(row?.last_day !== today, 'Você já resgatou o bônus de hoje. Volte amanhã!', 409)
    const nextDay = row && row.streak >= 1 && row.streak < 5 ? row.streak + 1 : 1
    const reward = BONUS_REWARDS[nextDay - 1]

    db.exec('BEGIN IMMEDIATE')
    try {
      run(
        'INSERT INTO daily_bonus (player, streak, last_day) VALUES (?,?,?) ON CONFLICT(player) DO UPDATE SET streak=excluded.streak, last_day=excluded.last_day',
        req.uid,
        nextDay,
        today,
      )
      run(
        'INSERT INTO demo_ledger VALUES (?,?,?,?,?)',
        randomUUID(),
        req.uid,
        reward,
        `Bônus diário (Dia ${nextDay})`,
        Date.now(),
      )
      db.exec('COMMIT')
    } catch (e) {
      db.exec('ROLLBACK')
      throw e
    }
    res.json({ ok: true, day: nextDay, reward, rewards: BONUS_REWARDS, claimedToday: true })
  })

  // Player preferences (region & privacy)
  app.get('/api/prefs', (req, res) => {
    const row = get('SELECT state, city, privacy, fav_games FROM player_prefs WHERE player=?', req.uid)
    res.json({
      state: row?.state || '',
      city: row?.city || '',
      privacy: row?.privacy || 'all',
      favGames: row?.fav_games ? JSON.parse(row.fav_games) : [],
    })
  })

  app.post('/api/prefs', (req, res) => {
    limit('prefs:' + req.uid, 20)
    const { state = '', city = '', privacy = 'all' } = req.body
    check(typeof state === 'string' && state.length <= 40, 'Estado inválido.')
    check(typeof city === 'string' && city.length <= 60, 'Cidade inválida.')
    check(['all', 'friends', 'none'].includes(privacy), 'Opção de privacidade inválida.')
    run(
      'INSERT INTO player_prefs (player, state, city, privacy) VALUES (?,?,?,?) ON CONFLICT(player) DO UPDATE SET state=excluded.state, city=excluded.city, privacy=excluded.privacy',
      req.uid,
      state.trim(),
      city.trim(),
      privacy,
    )
    res.json({ ok: true, state: state.trim(), city: city.trim(), privacy })
  })
}
