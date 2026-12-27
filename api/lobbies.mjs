import { randomUUID } from 'node:crypto'

export const HALLS = [
  // Faixa 1: 500 a 5.000 fichas (14 salas)
  {
    id: 'aracaju',
    name: 'Aracaju',
    minStake: 500,
    maxStake: 5000,
    desc: 'Mesas abertas para todos os níveis',
    capacity: 200,
    theme: 'casual',
    tier: '500 – 5.000',
  },
  {
    id: 'atalaia',
    name: 'Atalaia',
    minStake: 500,
    maxStake: 5000,
    desc: 'Clássica de jogos de cartas à beira-mar',
    capacity: 200,
    theme: 'casual',
    tier: '500 – 5.000',
  },
  {
    id: 'copacabana',
    name: 'Copacabana',
    minStake: 500,
    maxStake: 5000,
    desc: 'Partidas rápidas e animadas o dia todo',
    capacity: 200,
    theme: 'social',
    tier: '500 – 5.000',
  },
  {
    id: 'ipanema',
    name: 'Ipanema',
    minStake: 500,
    maxStake: 5000,
    desc: 'Descontração, chat ativo e amigos',
    capacity: 200,
    theme: 'social',
    tier: '500 – 5.000',
  },
  {
    id: 'pelourinho',
    name: 'Pelourinho',
    minStake: 500,
    maxStake: 5000,
    desc: 'Tradição brasileira nas mesas de cartas',
    capacity: 200,
    theme: 'casual',
    tier: '500 – 5.000',
  },
  {
    id: 'olinda',
    name: 'Olinda',
    minStake: 500,
    maxStake: 5000,
    desc: 'Ritmo ágil e partidas diretas',
    capacity: 200,
    theme: 'casual',
    tier: '500 – 5.000',
  },
  {
    id: 'maragogi',
    name: 'Maragogi',
    minStake: 500,
    maxStake: 5000,
    desc: 'Foco em batidas rápidas e canastras',
    capacity: 200,
    theme: 'casual',
    tier: '500 – 5.000',
  },
  {
    id: 'noronha',
    name: 'Noronha',
    minStake: 500,
    maxStake: 5000,
    desc: 'Ambiente amigável para jogar em dupla',
    capacity: 200,
    theme: 'social',
    tier: '500 – 5.000',
  },
  {
    id: 'jericoacoara',
    name: 'Jericoacoara',
    minStake: 500,
    maxStake: 5000,
    desc: 'Mesas clássicas para iniciantes',
    capacity: 200,
    theme: 'casual',
    tier: '500 – 5.000',
  },
  {
    id: 'pajucara',
    name: 'Pajuçara',
    minStake: 500,
    maxStake: 5000,
    desc: 'Ideal para Tranca e Buraco casual',
    capacity: 200,
    theme: 'casual',
    tier: '500 – 5.000',
  },
  {
    id: 'paraty',
    name: 'Paraty',
    minStake: 500,
    maxStake: 5000,
    desc: 'Clube acolhedor para jogar sem pressa',
    capacity: 200,
    theme: 'social',
    tier: '500 – 5.000',
  },
  {
    id: 'gramado',
    name: 'Gramado',
    minStake: 500,
    maxStake: 5000,
    desc: 'Mesas clássicas e duplas equilibradas',
    capacity: 200,
    theme: 'casual',
    tier: '500 – 5.000',
  },
  {
    id: 'buzios',
    name: 'Búzios',
    minStake: 500,
    maxStake: 5000,
    desc: 'Encontro diário de amigos do Jogaê',
    capacity: 200,
    theme: 'social',
    tier: '500 – 5.000',
  },
  {
    id: 'floripa',
    name: 'Floripa',
    minStake: 500,
    maxStake: 5000,
    desc: 'Partidas rápidas para aquecer',
    capacity: 200,
    theme: 'casual',
    tier: '500 – 5.000',
  },

  // Faixa 2: 5.000 a 100.000 fichas (13 salas)
  {
    id: 'mare-alta',
    name: 'Maré Alta',
    minStake: 5000,
    maxStake: 100000,
    desc: 'Apostas intermediárias e ritmo firme',
    capacity: 200,
    theme: 'veteran',
    tier: '5.000 – 100.000',
  },
  {
    id: 'brisa-sul',
    name: 'Brisa do Sul',
    minStake: 5000,
    maxStake: 100000,
    desc: 'Partidas competitivas e estratégicas',
    capacity: 200,
    theme: 'veteran',
    tier: '5.000 – 100.000',
  },
  {
    id: 'sol-poente',
    name: 'Sol Poente',
    minStake: 5000,
    maxStake: 100000,
    desc: 'Mesas movimentadas de nível médio',
    capacity: 200,
    theme: 'veteran',
    tier: '5.000 – 100.000',
  },
  {
    id: 'corais',
    name: 'Recife de Corais',
    minStake: 5000,
    maxStake: 100000,
    desc: 'Jogadores frequentes e duplas fixas',
    capacity: 200,
    theme: 'veteran',
    tier: '5.000 – 100.000',
  },
  {
    id: 'jangada',
    name: 'Jangada',
    minStake: 5000,
    maxStake: 100000,
    desc: 'Disputa acirrada pelo ranking semanal',
    capacity: 200,
    theme: 'veteran',
    tier: '5.000 – 100.000',
  },
  {
    id: 'farol-velho',
    name: 'Farol Velho',
    minStake: 5000,
    maxStake: 100000,
    desc: 'Estratégia avançada em cartas',
    capacity: 200,
    theme: 'veteran',
    tier: '5.000 – 100.000',
  },
  {
    id: 'coqueiral',
    name: 'Coqueiral',
    minStake: 5000,
    maxStake: 100000,
    desc: 'Tradição nordestina nas apostas médias',
    capacity: 200,
    theme: 'veteran',
    tier: '5.000 – 100.000',
  },
  {
    id: 'sertao',
    name: 'Sertão',
    minStake: 5000,
    maxStake: 100000,
    desc: 'Mesas firmes para quem gosta de desafio',
    capacity: 200,
    theme: 'veteran',
    tier: '5.000 – 100.000',
  },
  {
    id: 'chapada',
    name: 'Chapada',
    minStake: 5000,
    maxStake: 100000,
    desc: 'Duplas entrosadas e torneios diários',
    capacity: 200,
    theme: 'veteran',
    tier: '5.000 – 100.000',
  },
  {
    id: 'pantanal',
    name: 'Pantanal',
    minStake: 5000,
    maxStake: 100000,
    desc: 'Apostas de 5 mil a 100 mil fichas',
    capacity: 200,
    theme: 'veteran',
    tier: '5.000 – 100.000',
  },
  {
    id: 'amazonia',
    name: 'Amazônia',
    minStake: 5000,
    maxStake: 100000,
    desc: 'Grandes duelos de Buraco e Tranca',
    capacity: 200,
    theme: 'veteran',
    tier: '5.000 – 100.000',
  },
  {
    id: 'cataratas',
    name: 'Cataratas',
    minStake: 5000,
    maxStake: 100000,
    desc: 'Ação contínua e mesas sempre cheias',
    capacity: 200,
    theme: 'veteran',
    tier: '5.000 – 100.000',
  },
  {
    id: 'canastra-real',
    name: 'Canastra Real',
    minStake: 5000,
    maxStake: 100000,
    desc: 'Especialistas em Canastra e STBL',
    capacity: 200,
    theme: 'veteran',
    tier: '5.000 – 100.000',
  },

  // Faixa 3: 10.000 a 1.000.000 fichas (12 salas)
  {
    id: 'ouro-preto',
    name: 'Ouro Preto',
    minStake: 10000,
    maxStake: 1000000,
    desc: 'Apostas altas até 1 milhão de fichas',
    capacity: 200,
    theme: 'high',
    tier: '10.000 – 1.000.000',
  },
  {
    id: 'diamantina',
    name: 'Diamantina',
    minStake: 10000,
    maxStake: 1000000,
    desc: 'Mesas de alto risco até 1 milhão',
    capacity: 200,
    theme: 'high',
    tier: '10.000 – 1.000.000',
  },
  {
    id: 'esmeralda-sul',
    name: 'Esmeralda',
    minStake: 10000,
    maxStake: 1000000,
    desc: 'Grandes duelos de 10 mil a 1 milhão',
    capacity: 200,
    theme: 'high',
    tier: '10.000 – 1.000.000',
  },
  {
    id: 'rubi-imperial',
    name: 'Rubi Real',
    minStake: 10000,
    maxStake: 1000000,
    desc: 'Apostas elevadas para veteranos',
    capacity: 200,
    theme: 'high',
    tier: '10.000 – 1.000.000',
  },
  {
    id: 'safira-azul',
    name: 'Safira Azul',
    minStake: 10000,
    maxStake: 1000000,
    desc: 'Mesas competitivas até 1 milhão',
    capacity: 200,
    theme: 'high',
    tier: '10.000 – 1.000.000',
  },
  {
    id: 'topazio',
    name: 'Topázio',
    minStake: 10000,
    maxStake: 1000000,
    desc: 'Elite das cartas em disputa intensa',
    capacity: 200,
    theme: 'high',
    tier: '10.000 – 1.000.000',
  },
  {
    id: 'turmalina',
    name: 'Turmalina',
    minStake: 10000,
    maxStake: 1000000,
    desc: 'Partidas decisivas de alto valor',
    capacity: 200,
    theme: 'high',
    tier: '10.000 – 1.000.000',
  },
  {
    id: 'ametista',
    name: 'Ametista',
    minStake: 10000,
    maxStake: 1000000,
    desc: 'Estratégia pura até 1 milhão',
    capacity: 200,
    theme: 'high',
    tier: '10.000 – 1.000.000',
  },
  {
    id: 'palacio',
    name: 'Palácio do Jogo',
    minStake: 10000,
    maxStake: 1000000,
    desc: 'Salão nobre de apostas altas',
    capacity: 200,
    theme: 'high',
    tier: '10.000 – 1.000.000',
  },
  {
    id: 'salao-nobre',
    name: 'Salão Nobre',
    minStake: 10000,
    maxStake: 1000000,
    desc: 'Clube seleto de veteranos do Jogaê',
    capacity: 200,
    theme: 'high',
    tier: '10.000 – 1.000.000',
  },
  {
    id: 'monte-real',
    name: 'Monte Real',
    minStake: 10000,
    maxStake: 1000000,
    desc: 'Apostas fortes em todas as mesas',
    capacity: 200,
    theme: 'high',
    tier: '10.000 – 1.000.000',
  },
  {
    id: 'horizonte',
    name: 'Horizonte',
    minStake: 10000,
    maxStake: 1000000,
    desc: 'Desafios de alto nível até 1 milhão',
    capacity: 200,
    theme: 'high',
    tier: '10.000 – 1.000.000',
  },

  // Faixa 4: 1.000.000 a 10.000.000 fichas (11 salas)
  {
    id: 'milionarios',
    name: 'Milionários',
    minStake: 1000000,
    maxStake: 10000000,
    desc: 'Apostas milionárias de 1M a 10M fichas',
    capacity: 200,
    theme: 'vip',
    tier: '1.000.000 – 10.000.000',
  },
  {
    id: 'clube-vip',
    name: 'Clube VIP',
    minStake: 1000000,
    maxStake: 10000000,
    desc: 'Clube exclusivo de 1M a 10 milhões',
    capacity: 200,
    theme: 'vip',
    tier: '1.000.000 – 10.000.000',
  },
  {
    id: 'lendas-ouro',
    name: 'Lendas de Ouro',
    minStake: 1000000,
    maxStake: 10000000,
    desc: 'As maiores mesas do Jogaê (até 10M)',
    capacity: 200,
    theme: 'vip',
    tier: '1.000.000 – 10.000.000',
  },
  {
    id: 'magnata-club',
    name: 'Magnata Club',
    minStake: 1000000,
    maxStake: 10000000,
    desc: 'Exclusiva para apostas milionárias',
    capacity: 200,
    theme: 'vip',
    tier: '1.000.000 – 10.000.000',
  },
  {
    id: 'soberano-vip',
    name: 'Soberano',
    minStake: 1000000,
    maxStake: 10000000,
    desc: 'Duelos de alto calibre até 10M',
    capacity: 200,
    theme: 'vip',
    tier: '1.000.000 – 10.000.000',
  },
  {
    id: 'coroa-imperial',
    name: 'Coroa Imperial',
    minStake: 1000000,
    maxStake: 10000000,
    desc: 'Realeza das apostas no Jogaê',
    capacity: 200,
    theme: 'vip',
    tier: '1.000.000 – 10.000.000',
  },
  {
    id: 'constelacao',
    name: 'Constelação',
    minStake: 1000000,
    maxStake: 10000000,
    desc: 'Estrelas do ranking em mesas de até 10M',
    capacity: 200,
    theme: 'vip',
    tier: '1.000.000 – 10.000.000',
  },
  {
    id: 'galaxia',
    name: 'Galáxia',
    minStake: 1000000,
    maxStake: 10000000,
    desc: 'Apostas gigantescas sem limites',
    capacity: 200,
    theme: 'vip',
    tier: '1.000.000 – 10.000.000',
  },
  {
    id: 'platina-max',
    name: 'Platina Max',
    minStake: 1000000,
    maxStake: 10000000,
    desc: 'Alto padrão para grandes jogadores',
    capacity: 200,
    theme: 'vip',
    tier: '1.000.000 – 10.000.000',
  },
  {
    id: 'titanio',
    name: 'Titânio',
    minStake: 1000000,
    maxStake: 10000000,
    desc: 'Mesas blindadas para profissionais',
    capacity: 200,
    theme: 'vip',
    tier: '1.000.000 – 10.000.000',
  },
  {
    id: 'supremo',
    name: 'Supremo 10M',
    minStake: 1000000,
    maxStake: 10000000,
    desc: 'Topo absoluto das apostas no Jogaê',
    capacity: 200,
    theme: 'vip',
    tier: '1.000.000 – 10.000.000',
  },
]

const BONUS_REWARDS = [300, 500, 800, 1200, 2500]
const hallChats = new Map(HALLS.map((h) => [h.id, []]))
const hallVisitors = new Map(HALLS.map((h) => [h.id, new Map()]))

function todayBRT() {
  const d = new Date(Date.now() - 3 * 3600000)
  return d.toISOString().slice(0, 10)
}

export function setupLobbies({
  app,
  db,
  get,
  run,
  rooms,
  identity,
  limit,
  check,
  broadcast,
  access,
  halls: directory,
  store,
}) {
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
    const hallId =
      typeof req.query.hall === 'string' && hallChats.has(req.query.hall) ? req.query.hall : 'aracaju'
    const gameFilter = typeof req.query.game === 'string' ? req.query.game : ''

    limit('lobby:' + req.uid, 120)
    const visitors = hallVisitors.get(hallId)
    for (const [id, v] of hallVisitors) if (id !== hallId) v.delete(req.uid)
    visitors.set(req.uid, Date.now())
    const ignored = new Set(
      db
        .prepare(
          'SELECT CASE WHEN owner=? THEN target ELSE owner END id FROM blocked WHERE owner=? OR target=?',
        )
        .all(req.uid, req.uid, req.uid)
        .map((v) => v.id),
    )
    const active = [...rooms.values()].filter(
      (r) => (!gameFilter || gameFilter === r.game) && directory.visible(r, req.uid),
    )
    const online = (vis) =>
      [...vis].filter(([uid, ts]) => ts > Date.now() - 45000 && !ignored.has(uid)).map(([uid]) => uid)
    const halls = HALLS.map((h) => {
      const vMap = hallVisitors.get(h.id)
      const activeIds = new Set(online(vMap))
      let tables = 0
      for (const r of active) {
        if (r.hall === h.id) {
          tables++
          for (const pid of r.players) if (pid) activeIds.add(pid)
        }
      }
      return { ...h, online: activeIds.size, tables }
    })

    const tables = []
    const playerTableMap = new Map()
    for (const r of active) {
      if (!r.hall) continue
      if (r.hall === hallId) {
        for (const pid of r.players) if (pid) playerTableMap.set(pid, r.tableNo || 1)
      }
      if (r.hall !== hallId) continue
      if (gameFilter && r.game !== gameFilter) continue
      const filled = r.players.filter(Boolean).length
      const seats = r.players.length
      tables.push({
        ref: r.uuid,
        locked: r.locked,
        requested: r.requests.has(req.uid),
        tableNo: r.tableNo || 1,
        hall: r.hall,
        game: r.game,
        variant: r.variant || null,
        pairs: Boolean(r.pairs),
        stake: r.settings.stake,
        turnSec: r.settings.seconds,
        ranked: r.settings.ranked,
        privateTable: false,
        allowSpectators: r.settings.watch,
        express: !r.settings.goal,
        targetPoints: r.settings.goal,
        seats,
        filled,
        inProgress: Boolean(r.state),
        mine: r.players.includes(req.uid),
        players: r.players.map((id, i) =>
          id
            ? identity(id)
            : r.state
              ? { name: ['', 'Robô Jota', 'Robô Lia', 'Robô Max'][i], avatar: [0, 3, 2, 4][i], robot: true }
              : null,
        ),
      })
    }
    tables.sort((a, b) => a.tableNo - b.tableNo)

    // Build players in hall list (Jogador | Nv. | Pontos XP | Mesa)
    const hallIds = new Set(online(visitors))
    for (const pid of playerTableMap.keys()) hallIds.add(pid)
    const playersList = []
    for (const pid of hallIds) {
      const idObj = identity(pid)
      if (!idObj) continue
      const sc = get(
        'SELECT coalesce(sum(points),0) AS pts, count(*) AS matches FROM scores WHERE player=?',
        pid,
      )
      const xp = Math.max(0, sc?.pts || 0)
      const level = Math.max(1, Math.floor(Math.sqrt(xp / 150)) + 1)
      playersList.push({
        id: pid,
        name: idObj.name,
        avatar: idObj.avatar,
        avatarConfig: idObj.avatarConfig || null,
        me: pid === req.uid,
        level,
        xp,
        tableNo: playerTableMap.get(pid) || null,
      })
    }
    playersList.sort((a, b) => (a.me ? -1 : b.me ? 1 : b.xp - a.xp))

    const chat = hallChats.get(hallId).filter((m) => !ignored.has(m.uid))
    res.json({ currentHall: hallId, halls, tables, playersList, chat })
  })

  // Live hall chat
  app.post('/api/lobby/chat', (req, res) => {
    limit('chat:' + req.uid, 30)
    const { hall, text } = req.body
    check(typeof hall === 'string' && hallChats.has(hall), 'Sala inválida.')
    check(
      typeof text === 'string' && text.trim().length >= 1 && text.trim().length <= 200,
      'Mensagem inválida.',
    )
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
    broadcast?.('chat:message', { hall })
    res.json({ ok: true, chat: list.filter((m) => !access.blocked(req.uid, m.uid)) })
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
    check(store.enabled, 'Fichas de teste desativadas.', 403)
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
