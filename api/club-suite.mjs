import { monday } from '../src/data.mjs'
import { randomUUID } from 'node:crypto'

export const VIP_TIERS = [
  {
    id: 'prata',
    name: 'VIP Prata',
    priceChips: 500000,
    dailyBonus: 50000,
    bonusMult: '1,5x',
    frame: 'silver',
    color: '#94a3b8',
    perks: [
      'Bônus diário exclusivo de +50.000 fichas',
      'Moldura Oceano para seu perfil',
      'Selo VIP Prata no chat da mesa',
      '1,5x mais pontos no Ranking Semanal',
    ],
  },
  {
    id: 'ouro',
    name: 'VIP Ouro',
    priceChips: 2000000,
    dailyBonus: 200000,
    bonusMult: '2x',
    frame: 'gold',
    color: '#f59e0b',
    popular: true,
    perks: [
      'Bônus diário exclusivo de +200.000 fichas',
      'Moldura Pôr do sol para seu perfil',
      'Selo VIP Ouro no chat da mesa',
      '2x mais pontos no Ranking Semanal',
    ],
  },
  {
    id: 'diamante',
    name: 'VIP Diamante',
    priceChips: 5000000,
    dailyBonus: 600000,
    bonusMult: '3x',
    frame: 'royal',
    color: '#38bdf8',
    perks: [
      'Bônus diário exclusivo de +600.000 fichas',
      'Moldura Aurora para seu perfil',
      'Selo VIP Diamante no chat da mesa',
      '3x mais pontos no Ranking Semanal',
    ],
  },
  {
    id: 'magnata',
    name: 'VIP Magnata',
    priceChips: 15000000,
    dailyBonus: 2000000,
    bonusMult: '5x',
    frame: 'gold',
    color: '#a855f7',
    perks: [
      'Bônus diário gigante de +2.000.000 fichas',
      'Selo Magnata no chat da mesa',
      'Moldura Realeza para seu perfil',
      '5x mais pontos no Ranking Semanal',
    ],
  },
]

export const TOURNAMENTS_LIST = [
  {
    id: 't_buraco_aracaju',
    game: 'buraco',
    title: 'Copa Aracaju de Buraco',
    subtitle: 'Duplas e individual • Canastra Limpa vale bônus',
    entryChips: 50000,
    prizePool: 5000000,
    maxPlayers: 64,
    badge: 'Destaque',
  },
  {
    id: 't_truco_relampago',
    game: 'truco',
    title: 'Torneio Relâmpago de Truco',
    subtitle: 'Truco Paulista 12 pontos • Ritmo acelerado',
    entryChips: 25000,
    prizePool: 2500000,
    maxPlayers: 32,
    badge: 'Rápido',
  },
  {
    id: 't_tranca_real',
    game: 'tranca',
    title: 'Grand Slam de Tranca Real',
    subtitle: 'Estratégia pura • Mesa de elite do Jogaê',
    entryChips: 100000,
    prizePool: 10000000,
    maxPlayers: 64,
    badge: 'Milionário',
  },
  {
    id: 't_poker_vip',
    game: 'poker',
    title: 'Mesa Final Poker Texas VIP',
    subtitle: 'No-Limit Hold’em • Premiação garantida',
    entryChips: 250000,
    prizePool: 25000000,
    maxPlayers: 48,
    badge: 'VIP 25M',
  },
  {
    id: 't_domino_raiz',
    game: 'domino',
    title: 'Circuito Dominó Raiz',
    subtitle: 'Clássico das praças • Entrada acessível',
    entryChips: 10000,
    prizePool: 1000000,
    maxPlayers: 64,
    badge: 'Popular',
  },
  {
    id: 't_bingo_tropical',
    game: 'bingo',
    title: 'Festival Bingo Tropical',
    subtitle: 'Cartelas premiadas • Rodadas contínuas',
    entryChips: 0,
    prizePool: 1500000,
    maxPlayers: 120,
    badge: 'Grátis',
  },
]

const VIP_BY_ID = new Map(VIP_TIERS.map((t) => [t.id, t]))
const TOURN_BY_ID = new Map(TOURNAMENTS_LIST.map((t) => [t.id, t]))

const bRTOffset = 3 * 3600000
function todayKey() {
  return new Date(Date.now() - bRTOffset).toISOString().slice(0, 10)
}
function startOfTodayMs() {
  return Math.floor((Date.now() - bRTOffset) / 86400000) * 86400000 + bRTOffset
}

export function setupClubSuite({ app, db, get, all, run, limit, check, store, rooms, getAvatarConfig }) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS vip_memberships (
      player INTEGER PRIMARY KEY REFERENCES players(id),
      tier TEXT NOT NULL,
      started_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL,
      last_bonus_day TEXT DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS tournament_entries (
      tournament_id TEXT NOT NULL,
      player INTEGER NOT NULL REFERENCES players(id),
      joined_at INTEGER NOT NULL,
      PRIMARY KEY(tournament_id, player)
    );
    CREATE TABLE IF NOT EXISTS mission_claims (
      player INTEGER NOT NULL REFERENCES players(id),
      mission_id TEXT NOT NULL,
      period_key TEXT NOT NULL,
      claimed_at INTEGER NOT NULL,
      PRIMARY KEY(player, mission_id, period_key)
    );
  `)

  function getBalance(uid) {
    return store.summary(uid).chips
  }
  function getVip(uid) {
    const row = get(
      'SELECT tier, started_at, expires_at, last_bonus_day FROM vip_memberships WHERE player=?',
      uid,
    )
    if (!row || row.expires_at < Date.now()) return null
    const info = VIP_BY_ID.get(row.tier)
    if (!info) return null
    return {
      ...info,
      startedAt: row.started_at,
      expiresAt: row.expires_at,
      canClaimDaily: row.last_bonus_day !== todayKey(),
    }
  }

  // ==========================================================================
  // 1. CLUBE VIP
  // ==========================================================================
  app.get('/api/vip', (req, res) => {
    res.json({
      tiers: VIP_TIERS,
      active: getVip(req.uid),
      balance: getBalance(req.uid),
    })
  })

  app.post('/api/vip/join', (req, res) => {
    check(store.enabled, 'Fichas de teste desativadas.', 403)
    limit('vip-join:' + req.uid, 20)
    const { tierId } = req.body || {}
    const tier = VIP_BY_ID.get(tierId)
    check(Boolean(tier), 'Plano VIP inválido.', 400)

    check(!getVip(req.uid), 'Seu plano VIP ainda está ativo.', 409)
    const bal = getBalance(req.uid)
    check(bal >= tier.priceChips, 'Fichas insuficientes para ativar este plano VIP.', 402)

    const now = Date.now()
    const expires = now + 30 * 24 * 60 * 60 * 1000

    db.exec('BEGIN IMMEDIATE')
    try {
      check(getBalance(req.uid) >= tier.priceChips, 'Fichas insuficientes.', 402)
      run(
        'INSERT INTO demo_ledger VALUES (?,?,?,?,?)',
        randomUUID(),
        req.uid,
        -tier.priceChips,
        `Clube ${tier.name} (30 dias)`,
        now,
      )
      run(
        `INSERT INTO vip_memberships (player, tier, started_at, expires_at, last_bonus_day)
         VALUES (?,?,?,?,?)
         ON CONFLICT(player) DO UPDATE SET tier=excluded.tier, started_at=excluded.started_at, expires_at=excluded.expires_at`,
        req.uid,
        tier.id,
        now,
        expires,
        '',
      )
      const frame = { prata: 'aqua', ouro: 'sun', diamante: 'sky', magnata: 'king' }[tier.id]
      run('INSERT OR IGNORE INTO demo_frames VALUES(?,?)', req.uid, frame)
      run(
        'INSERT INTO demo_equipped VALUES(?,?) ON CONFLICT(player) DO UPDATE SET frame=excluded.frame',
        req.uid,
        frame,
      )
      db.exec('COMMIT')
    } catch (e) {
      db.exec('ROLLBACK')
      throw e
    }

    res.json({
      ok: true,
      active: getVip(req.uid),
      balance: getBalance(req.uid),
    })
  })

  app.post('/api/vip/daily-bonus', (req, res) => {
    check(store.enabled, 'Fichas de teste desativadas.', 403)
    limit('vip-bonus:' + req.uid, 20)
    const vip = getVip(req.uid)
    check(Boolean(vip), 'Ative um plano do Clube VIP para resgatar o bônus diário.', 403)
    check(vip.canClaimDaily, 'Você já resgatou o bônus VIP de hoje! Volte amanhã.', 409)

    const today = todayKey()
    db.exec('BEGIN IMMEDIATE')
    try {
      run(
        'INSERT INTO demo_ledger VALUES (?,?,?,?,?)',
        randomUUID(),
        req.uid,
        vip.dailyBonus,
        `Bônus Diário ${vip.name}`,
        Date.now(),
      )
      run('UPDATE vip_memberships SET last_bonus_day=? WHERE player=?', today, req.uid)
      db.exec('COMMIT')
    } catch (e) {
      db.exec('ROLLBACK')
      throw e
    }

    res.json({
      ok: true,
      credited: vip.dailyBonus,
      active: getVip(req.uid),
      balance: getBalance(req.uid),
    })
  })

  // ==========================================================================
  // 2. TORNEIOS PREMIADOS
  // ==========================================================================
  function listTournamentsFor(uid) {
    const week = monday()
    const counts = all(
      'SELECT tournament_id, count(*) AS c FROM tournament_entries WHERE joined_at>=? GROUP BY tournament_id',
      week,
    )
    const countMap = new Map(counts.map((r) => [r.tournament_id, r.c]))
    const mine = new Set(
      all('SELECT tournament_id FROM tournament_entries WHERE player=? AND joined_at>=?', uid, week).map(
        (r) => r.tournament_id,
      ),
    )
    return TOURNAMENTS_LIST.map((t) => ({
      ...t,
      players: countMap.get(t.id) || 0,
      joined: mine.has(t.id),
    }))
  }

  app.get('/api/tournaments', (req, res) => {
    res.json({
      tournaments: listTournamentsFor(req.uid),
      balance: getBalance(req.uid),
    })
  })

  app.post('/api/tournaments/join', (req, res) => {
    limit('tourn-join:' + req.uid, 30)
    const { tournamentId, confirm } = req.body || {}
    const t = TOURN_BY_ID.get(tournamentId)
    check(Boolean(t), 'Torneio não encontrado.', 404)

    if (t.entryChips > 0) {
      check(store.enabled, 'Fichas de teste desativadas.', 403)
      check(confirm === t.entryChips, 'Confirme o valor da inscrição de teste.', 409)
    }
    db.exec('BEGIN IMMEDIATE')
    try {
      const week = monday()
      const existing = get(
        'SELECT 1 AS ok FROM tournament_entries WHERE tournament_id=? AND player=? AND joined_at>=?',
        t.id,
        req.uid,
        week,
      )
      check(!existing, 'Você já está inscrito neste torneio!', 409)
      const count = get(
        'SELECT COUNT(*) AS n FROM tournament_entries WHERE tournament_id=? AND joined_at>=?',
        t.id,
        week,
      )
      check(count.n < t.maxPlayers, 'As vagas deste torneio acabaram.', 409)
      if (t.entryChips > 0) {
        check(getBalance(req.uid) >= t.entryChips, 'Fichas insuficientes.', 402)
        run(
          'INSERT INTO demo_ledger VALUES (?,?,?,?,?)',
          randomUUID(),
          req.uid,
          -t.entryChips,
          `Inscrição: ${t.title}`,
          Date.now(),
        )
      }
      run(
        'INSERT INTO tournament_entries (tournament_id, player, joined_at) VALUES (?,?,?) ON CONFLICT(tournament_id,player) DO UPDATE SET joined_at=excluded.joined_at',
        t.id,
        req.uid,
        Date.now(),
      )
      db.exec('COMMIT')
    } catch (e) {
      db.exec('ROLLBACK')
      throw e
    }

    res.json({
      ok: true,
      tournaments: listTournamentsFor(req.uid),
      balance: getBalance(req.uid),
    })
  })

  // ==========================================================================
  // 3. MISSÕES DIÁRIAS & CONQUISTAS (MEDALHAS)
  // ==========================================================================
  function computeMissions(uid) {
    const today = todayKey()
    const sinceToday = startOfTodayMs()

    const todayStats = get(
      `SELECT count(*) AS matches, sum(CASE WHEN outcome='win' THEN 1 ELSE 0 END) AS wins
       FROM scores WHERE player=? AND stamp>=?`,
      uid,
      sinceToday,
    ) || { matches: 0, wins: 0 }

    const allStats = get(
      `SELECT count(*) AS matches, sum(CASE WHEN outcome='win' THEN 1 ELSE 0 END) AS wins, coalesce(sum(points),0) AS points
       FROM scores WHERE player=?`,
      uid,
    ) || { matches: 0, wins: 0, points: 0 }

    const hasAvatar = Boolean(get('SELECT 1 AS ok FROM avatar_loadout WHERE player=?', uid))
    const tournsJoined = get('SELECT count(*) AS c FROM tournament_entries WHERE player=?', uid)?.c || 0
    const isVip = Boolean(getVip(uid))
    const ownedAvatars = get('SELECT count(*) AS c FROM avatar_wardrobe WHERE player=?', uid)?.c || 0

    const claims = new Set(
      all('SELECT mission_id, period_key FROM mission_claims WHERE player=?', uid).map(
        (r) => `${r.mission_id}:${r.period_key}`,
      ),
    )

    const daily = [
      {
        id: 'd_login',
        type: 'daily',
        title: 'Presença no Clube',
        desc: 'Acesse o Jogaê hoje e garanta suas fichas de aquecimento',
        progress: 1,
        target: 1,
        reward: 15000,
        periodKey: today,
      },
      {
        id: 'd_play_1',
        type: 'daily',
        title: 'Primeira Partida do Dia',
        desc: 'Complete 1 partida em qualquer jogo do portal hoje',
        progress: Math.min(1, todayStats.matches || 0),
        target: 1,
        reward: 25000,
        periodKey: today,
      },
      {
        id: 'd_play_3',
        type: 'daily',
        title: 'Maratona das Mesas',
        desc: 'Jogue 3 partidas hoje em qualquer modalidade',
        progress: Math.min(3, todayStats.matches || 0),
        target: 3,
        reward: 60000,
        periodKey: today,
      },
      {
        id: 'd_win_1',
        type: 'daily',
        title: 'Sabor da Vitória',
        desc: 'Vença 1 partida hoje contra jogadores ou robôs',
        progress: Math.min(1, todayStats.wins || 0),
        target: 1,
        reward: 50000,
        periodKey: today,
      },
      {
        id: 'd_avatar',
        type: 'daily',
        title: 'Estilo 3D no Perfil',
        desc: 'Equipe ou personalize um Avatar 3D na Loja de Avatares',
        progress: hasAvatar ? 1 : 0,
        target: 1,
        reward: 30000,
        periodKey: today,
      },
      {
        id: 'd_tournament',
        type: 'daily',
        title: 'Espírito Competitivo',
        desc: 'Inscreva-se em pelo menos 1 Torneio Premiado',
        progress: Math.min(1, tournsJoined),
        target: 1,
        reward: 75000,
        periodKey: today,
      },
    ].map((m) => ({
      ...m,
      claimed: claims.has(`${m.id}:${m.periodKey}`),
      ready: m.progress >= m.target && !claims.has(`${m.id}:${m.periodKey}`),
    }))

    const achievements = [
      {
        id: 'a_first_win',
        type: 'achievement',
        medal: '🥉',
        title: 'Primeira Vitória',
        desc: 'Conquiste sua 1ª vitória oficial no Jogaê',
        progress: Math.min(1, allStats.wins || 0),
        target: 1,
        reward: 50000,
        periodKey: 'forever',
      },
      {
        id: 'a_10_matches',
        type: 'achievement',
        medal: '🃏',
        title: 'Veterano das Mesas',
        desc: 'Complete 10 partidas acumuladas no portal',
        progress: Math.min(10, allStats.matches || 0),
        target: 10,
        reward: 150000,
        periodKey: 'forever',
      },
      {
        id: 'a_5_wins',
        type: 'achievement',
        medal: '🥈',
        title: 'Campeão em Ascensão',
        desc: 'Alcance 5 vitórias acumuladas no Jogaê',
        progress: Math.min(5, allStats.wins || 0),
        target: 5,
        reward: 250000,
        periodKey: 'forever',
      },
      {
        id: 'a_25_wins',
        type: 'achievement',
        medal: '🥇',
        title: 'Lenda do Jogaê',
        desc: 'Alcance 25 vitórias acumuladas nas mesas',
        progress: Math.min(25, allStats.wins || 0),
        target: 25,
        reward: 1000000,
        periodKey: 'forever',
      },
      {
        id: 'a_vip',
        type: 'achievement',
        medal: '👑',
        title: 'Membro do Clube VIP',
        desc: 'Ative qualquer plano do Clube VIP Jogaê',
        progress: isVip ? 1 : 0,
        target: 1,
        reward: 300000,
        periodKey: 'forever',
      },
      {
        id: 'a_collector',
        type: 'achievement',
        medal: '✨',
        title: 'Colecionador de Avatares 3D',
        desc: 'Adquira 2 ou mais avatares exclusivos na Loja 3D',
        progress: Math.min(2, ownedAvatars),
        target: 2,
        reward: 200000,
        periodKey: 'forever',
      },
    ].map((m) => ({
      ...m,
      claimed: claims.has(`${m.id}:${m.periodKey}`),
      ready: m.progress >= m.target && !claims.has(`${m.id}:${m.periodKey}`),
    }))

    return { daily, achievements }
  }

  app.get('/api/missions', (req, res) => {
    res.json({
      ...computeMissions(req.uid),
      balance: getBalance(req.uid),
    })
  })

  app.post('/api/missions/claim', (req, res) => {
    check(store.enabled, 'Fichas de teste desativadas.', 403)
    limit('mission-claim:' + req.uid, 30)
    const { missionId } = req.body || {}
    const { daily, achievements } = computeMissions(req.uid)
    const target = [...daily, ...achievements].find((m) => m.id === missionId)
    check(Boolean(target), 'Missão não encontrada.', 404)
    check(!target.claimed, 'Recompensa já resgatada!', 409)
    check(target.progress >= target.target, 'Complete o objetivo antes de resgatar.', 400)

    db.exec('BEGIN IMMEDIATE')
    try {
      run(
        'INSERT INTO mission_claims (player, mission_id, period_key, claimed_at) VALUES (?,?,?,?)',
        req.uid,
        target.id,
        target.periodKey,
        Date.now(),
      )
      run(
        'INSERT INTO demo_ledger VALUES (?,?,?,?,?)',
        randomUUID(),
        req.uid,
        target.reward,
        `Recompensa: ${target.title}`,
        Date.now(),
      )
      db.exec('COMMIT')
    } catch (e) {
      db.exec('ROLLBACK')
      throw e
    }

    res.json({
      ok: true,
      credited: target.reward,
      ...computeMissions(req.uid),
      balance: getBalance(req.uid),
    })
  })

  // ==========================================================================
  // 4. CHAT COM EMOJIS NA MESA (Tempo real por partida)
  // ==========================================================================
  app.get('/api/match-chat/:id', (req, res) => {
    const room = rooms.get(req.params.id)
    check(room?.invite && room.players.includes(req.uid), 'Chat indisponível.', 403)
    res.json({ messages: room.messages || [] })
  })

  app.post('/api/match-chat/:id', (req, res) => {
    limit('match-chat:' + req.uid, 60)
    const room = rooms.get(req.params.id)
    check(room?.invite && room.players.includes(req.uid), 'Chat indisponível.', 403)
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim().slice(0, 140) : ''
    const rawEmoji = typeof req.body?.emoji === 'string' ? req.body.emoji.trim().slice(0, 12) : ''
    check(Boolean(rawText || rawEmoji), 'Digite uma mensagem ou escolha um emoji.')

    const player = get('SELECT id, name, avatar FROM players WHERE id=?', req.uid)
    const vip = getVip(req.uid)
    const msg = {
      id: randomUUID(),
      uid: req.uid,
      name: player?.name || 'Jogador',
      avatar: player?.avatar || 0,
      avatarConfig: getAvatarConfig ? getAvatarConfig(req.uid) : null,
      vipTier: vip?.id || null,
      text: rawText,
      emoji: rawEmoji,
      ts: Date.now(),
    }

    const list = room.messages || []
    list.push(msg)
    if (list.length > 50) list.splice(0, list.length - 50)
    room.messages = list
    res.json({ ok: true, message: msg, messages: list })
  })

  return { getVip }
}
