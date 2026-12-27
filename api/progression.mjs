import { randomInt, randomUUID } from 'node:crypto'

export const BICHO_ANIMALS = [
  { id: 1, name: 'Avestruz', emoji: '🐦', tens: ['01', '02', '03', '04'] },
  { id: 2, name: 'Águia', emoji: '🦅', tens: ['05', '06', '07', '08'] },
  { id: 3, name: 'Burro', emoji: '🫏', tens: ['09', '10', '11', '12'] },
  { id: 4, name: 'Borboleta', emoji: '🦋', tens: ['13', '14', '15', '16'] },
  { id: 5, name: 'Cachorro', emoji: '🐶', tens: ['17', '18', '19', '20'] },
  { id: 6, name: 'Cabra', emoji: '🐐', tens: ['21', '22', '23', '24'] },
  { id: 7, name: 'Carneiro', emoji: '🐏', tens: ['25', '26', '27', '28'] },
  { id: 8, name: 'Camelo', emoji: '🐪', tens: ['29', '30', '31', '32'] },
  { id: 9, name: 'Cobra', emoji: '🐍', tens: ['33', '34', '35', '36'] },
  { id: 10, name: 'Coelho', emoji: '🐰', tens: ['37', '38', '39', '40'] },
  { id: 11, name: 'Cavalo', emoji: '🐴', tens: ['41', '42', '43', '44'] },
  { id: 12, name: 'Elefante', emoji: '🐘', tens: ['45', '46', '47', '48'] },
  { id: 13, name: 'Galo', emoji: '🐓', tens: ['49', '50', '51', '52'] },
  { id: 14, name: 'Gato', emoji: '🐱', tens: ['53', '54', '55', '56'] },
  { id: 15, name: 'Jacaré', emoji: '🐊', tens: ['57', '58', '59', '60'] },
  { id: 16, name: 'Leão', emoji: '🦁', tens: ['61', '62', '63', '64'] },
  { id: 17, name: 'Macaco', emoji: '🐒', tens: ['65', '66', '67', '68'] },
  { id: 18, name: 'Porco', emoji: '🐷', tens: ['69', '70', '71', '72'] },
  { id: 19, name: 'Pavão', emoji: '🦚', tens: ['73', '74', '75', '76'] },
  { id: 20, name: 'Peru', emoji: '🦃', tens: ['77', '78', '79', '80'] },
  { id: 21, name: 'Touro', emoji: '🐂', tens: ['81', '82', '83', '84'] },
  { id: 22, name: 'Tigre', emoji: '🐯', tens: ['85', '86', '87', '88'] },
  { id: 23, name: 'Urso', emoji: '🐻', tens: ['89', '90', '91', '92'] },
  { id: 24, name: 'Veado', emoji: '🦌', tens: ['93', '94', '95', '96'] },
  { id: 25, name: 'Vaca', emoji: '🐄', tens: ['97', '98', '99', '00'] },
]

export const GAME_ROOMS_15 = [
  { id: 'orla-atalaia', name: 'Orla de Atalaia', minBet: 10, maxBet: 5000, tier: 'Iniciante' },
  { id: 'farol-barra', name: 'Farol da Barra', minBet: 10, maxBet: 5000, tier: 'Iniciante' },
  { id: 'lagoa-pampulha', name: 'Lagoa da Pampulha', minBet: 10, maxBet: 5000, tier: 'Iniciante' },
  { id: 'praia-boa-viagem', name: 'Praia de Boa Viagem', minBet: 10, maxBet: 5000, tier: 'Iniciante' },
  { id: 'jardim-botanico', name: 'Jardim Botânico', minBet: 10, maxBet: 5000, tier: 'Iniciante' },
  { id: 'costa-corais', name: 'Costa dos Corais', minBet: 5000, maxBet: 1000000, tier: 'Clássica' },
  { id: 'serra-gaucha', name: 'Serra Gaúcha', minBet: 5000, maxBet: 1000000, tier: 'Clássica' },
  { id: 'chapada-diamantina', name: 'Chapada Diamantina', minBet: 5000, maxBet: 1000000, tier: 'Clássica' },
  { id: 'litoral-norte', name: 'Litoral Norte', minBet: 5000, maxBet: 1000000, tier: 'Clássica' },
  { id: 'baia-todos-santos', name: 'Baía de Todos os Santos', minBet: 5000, maxBet: 1000000, tier: 'Clássica' },
  { id: 'vale-sao-francisco', name: 'Vale do São Francisco', minBet: 5000, maxBet: 1000000, tier: 'Clássica' },
  { id: 'pantanal-dourado', name: 'Pantanal Dourado', minBet: 5000, maxBet: 1000000, tier: 'Clássica' },
  { id: 'fernando-noronha', name: 'Fernando de Noronha', minBet: 100000, maxBet: 10000000, tier: 'VIP Ouro' },
  { id: 'cataratas-imperial', name: 'Cataratas Imperial', minBet: 100000, maxBet: 10000000, tier: 'VIP Ouro' },
  { id: 'salao-supremo', name: 'Salão Supremo Jogaê', minBet: 100000, maxBet: 10000000, tier: 'VIP Ouro' },
]

export function xpForNextLevel(level) {
  const lv = Math.max(1, Number(level) || 1)
  return 100 + (lv - 1) * 50
}

function animalFromNumber(num4) {
  const dezena = num4 % 100
  const idx = dezena === 0 ? 24 : Math.floor((dezena - 1) / 4)
  return BICHO_ANIMALS[idx]
}

const SPIN_SYMBOLS = [
  { id: 'cherry', icon: '🍒', mult: 3, weight: 30 },
  { id: 'lemon', icon: '🍋', mult: 4, weight: 25 },
  { id: 'bell', icon: '🔔', mult: 8, weight: 18 },
  { id: 'star', icon: '⭐', mult: 15, weight: 13 },
  { id: 'diamond', icon: '💎', mult: 30, weight: 9 },
  { id: 'seven', icon: '7️⃣', mult: 60, weight: 5 },
]

function pickSpinSymbol() {
  const total = SPIN_SYMBOLS.reduce((acc, s) => acc + s.weight, 0)
  let r = randomInt(total)
  for (const s of SPIN_SYMBOLS) {
    if (r < s.weight) return s
    r -= s.weight
  }
  return SPIN_SYMBOLS[0]
}

const SUITS = ['♠', '♥', '♦', '♣']
const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A']

function evaluatePokerHand(cards) {
  const rankIdx = cards.map((c) => RANKS.indexOf(c.rank)).sort((a, b) => a - b)
  const suits = cards.map((c) => c.suit)
  const isFlush = suits.every((s) => s === suits[0])
  const unique = [...new Set(rankIdx)]
  const isWheel = unique.length === 5 && rankIdx[0] === 0 && rankIdx[1] === 1 && rankIdx[2] === 2 && rankIdx[3] === 3 && rankIdx[4] === 12
  const isStraight = unique.length === 5 && (rankIdx[4] - rankIdx[0] === 4 || isWheel)

  const counts = new Map()
  for (const r of rankIdx) counts.set(r, (counts.get(r) || 0) + 1)
  const freqs = [...counts.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0])

  if (isFlush && isStraight && rankIdx[0] === 8 && rankIdx[4] === 12) return { name: 'Royal Flush', mult: 100 }
  if (isFlush && isStraight) return { name: 'Straight Flush', mult: 40 }
  if (freqs[0][1] === 4) return { name: 'Quadra', mult: 20 }
  if (freqs[0][1] === 3 && freqs[1][1] === 2) return { name: 'Full House', mult: 9 }
  if (isFlush) return { name: 'Flush', mult: 6 }
  if (isStraight) return { name: 'Sequência', mult: 4 }
  if (freqs[0][1] === 3) return { name: 'Trinca', mult: 3 }
  if (freqs[0][1] === 2 && freqs[1][1] === 2) return { name: 'Dois Pares', mult: 2 }
  if (freqs[0][1] === 2 && freqs[0][0] >= 9) return { name: 'Par de J ou maior', mult: 1 }
  return { name: 'Sem combinação', mult: 0 }
}

export function setupProgression({ app, db, get, run, all, identity, limit, check, broadcast, store }) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS player_xp (
      player INTEGER PRIMARY KEY REFERENCES players(id),
      xp INTEGER NOT NULL DEFAULT 0,
      level INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS player_game_xp (
      player INTEGER NOT NULL REFERENCES players(id),
      game TEXT NOT NULL,
      xp INTEGER NOT NULL DEFAULT 0,
      level INTEGER NOT NULL DEFAULT 1,
      PRIMARY KEY(player, game)
    );
    CREATE TABLE IF NOT EXISTS minigame_free_bingo (
      player INTEGER PRIMARY KEY REFERENCES players(id),
      day TEXT NOT NULL,
      used INTEGER NOT NULL DEFAULT 0
    );
  `)

  let bichoJackpot = 14900
  let bingoJackpot = 7020

  // Presença e chat das 15 salas em memória
  const roomMembers = new Map() // roomId -> Map(uid, { uid, game, seen })
  const roomChats = new Map() // roomId -> [{ id, uid, name, level, text, at }]
  for (const r of GAME_ROOMS_15) {
    roomMembers.set(r.id, new Map())
    roomChats.set(r.id, [
      {
        id: 'sys-1',
        uid: 0,
        name: 'Jogaê',
        level: 0,
        system: true,
        text: `Bem-vindo à sala ${r.name}! Apostas de ${r.minBet.toLocaleString('pt-BR')} a ${r.maxBet.toLocaleString('pt-BR')} fichas.`,
        at: Date.now(),
      },
    ])
  }

  function getChips(uid) {
    if (store?.summary) return Number(store.summary(uid)?.chips || 0)
    return Number(get('SELECT coalesce(sum(amount),0) AS s FROM demo_ledger WHERE player=?', uid)?.s || 0)
  }

  function creditChips(uid, amount, label) {
    if (!amount) return getChips(uid)
    run('INSERT INTO demo_ledger(id,player,amount,label,stamp) VALUES(?,?,?,?,?)', randomUUID(), uid, Math.trunc(amount), label, Date.now())
    return getChips(uid)
  }

  function getProgression(uid) {
    const row = get('SELECT xp, level FROM player_xp WHERE player=?', uid) || { xp: 0, level: 1 }
    const nextXp = xpForNextLevel(row.level)
    const gameRows = all('SELECT game, xp, level FROM player_game_xp WHERE player=?', uid)
    const gameLevels = {}
    for (const g of gameRows) {
      gameLevels[g.game] = {
        level: g.level,
        xp: g.xp,
        nextXp: xpForNextLevel(g.level),
      }
    }
    return {
      level: row.level,
      xp: row.xp,
      nextXp,
      progressPct: Math.min(100, Math.round((row.xp / nextXp) * 100)),
      gameLevels,
    }
  }

  function addXp(uid, game, amount) {
    const gain = Math.max(1, Math.trunc(Number(amount) || 0))
    const cur = get('SELECT xp, level FROM player_xp WHERE player=?', uid) || { xp: 0, level: 1 }
    let xp = cur.xp + gain
    let level = cur.level
    let leveledUp = false
    let bonusChips = 0

    while (xp >= xpForNextLevel(level)) {
      xp -= xpForNextLevel(level)
      level += 1
      leveledUp = true
      const reward = level * 10000
      bonusChips += reward
      creditChips(uid, reward, `Subiu para Nível ${level}`)
    }
    run(
      'INSERT INTO player_xp(player,xp,level) VALUES(?,?,?) ON CONFLICT(player) DO UPDATE SET xp=excluded.xp, level=excluded.level',
      uid,
      xp,
      level,
    )

    let gLevel = 1
    let gXp = 0
    if (game) {
      const gCur = get('SELECT xp, level FROM player_game_xp WHERE player=? AND game=?', uid, game) || { xp: 0, level: 1 }
      gXp = gCur.xp + gain
      gLevel = gCur.level
      while (gXp >= xpForNextLevel(gLevel)) {
        gXp -= xpForNextLevel(gLevel)
        gLevel += 1
      }
      run(
        'INSERT INTO player_game_xp(player,game,xp,level) VALUES(?,?,?,?) ON CONFLICT(player,game) DO UPDATE SET xp=excluded.xp, level=excluded.level',
        uid,
        game,
        gXp,
        gLevel,
      )
    }

    return {
      gainedXp: gain,
      level,
      xp,
      nextXp: xpForNextLevel(level),
      progressPct: Math.min(100, Math.round((xp / xpForNextLevel(level)) * 100)),
      leveledUp,
      bonusChips,
      gameLevel: gLevel,
      gameXp: gXp,
      gameNextXp: xpForNextLevel(gLevel),
    }
  }

  function pruneRoomMembers() {
    const cutoff = Date.now() - 120000
    for (const members of roomMembers.values()) {
      for (const [uid, info] of members.entries()) {
        if (info.seen < cutoff) members.delete(uid)
      }
    }
  }

  function listRoomPlayers(roomId, currentUid) {
    pruneRoomMembers()
    const members = roomMembers.get(roomId) || new Map()
    const list = []
    for (const [uid] of members.entries()) {
      const idn = identity(uid)
      if (!idn) continue
      const prog = getProgression(uid)
      list.push({
        id: idn.id,
        name: idn.name,
        avatar: idn.avatar,
        avatarConfig: idn.avatarConfig,
        vipTier: idn.vipTier,
        level: prog.level,
        chips: getChips(uid),
        isMe: uid === currentUid,
      })
    }
    list.sort((a, b) => (a.isMe ? -1 : b.isMe ? 1 : b.level - a.level))
    return list
  }

  // --- API: Progressão / Níveis ---
  app.get('/api/progression', (req, res) => {
    res.json(getProgression(req.uid))
  })

  // --- API: 15 Salas ---
  app.get('/api/game-rooms', (_req, res) => {
    pruneRoomMembers()
    const list = GAME_ROOMS_15.map((r) => ({
      ...r,
      playersCount: (roomMembers.get(r.id)?.size || 0),
    }))
    res.json({ rooms: list })
  })

  app.post('/api/game-rooms/join', (req, res) => {
    const roomId = typeof req.body.roomId === 'string' ? req.body.roomId : GAME_ROOMS_15[0].id
    const game = typeof req.body.game === 'string' ? req.body.game : 'bicho'
    const room = GAME_ROOMS_15.find((r) => r.id === roomId) || GAME_ROOMS_15[0]
    for (const [rid, members] of roomMembers.entries()) {
      if (rid !== room.id) members.delete(req.uid)
    }
    roomMembers.get(room.id).set(req.uid, { uid: req.uid, game, seen: Date.now() })
    res.json({
      room,
      players: listRoomPlayers(room.id, req.uid),
      messages: (roomChats.get(room.id) || []).slice(-40),
    })
  })

  app.get('/api/game-rooms/:roomId/state', (req, res) => {
    const room = GAME_ROOMS_15.find((r) => r.id === req.params.roomId) || GAME_ROOMS_15[0]
    roomMembers.get(room.id).set(req.uid, { uid: req.uid, game: String(req.query.game || ''), seen: Date.now() })
    res.json({
      room,
      players: listRoomPlayers(room.id, req.uid),
      messages: (roomChats.get(room.id) || []).slice(-40),
      bichoJackpot,
      bingoJackpot,
    })
  })

  app.post('/api/game-rooms/:roomId/chat', (req, res) => {
    limit('roomchat:' + req.uid, 30)
    const room = GAME_ROOMS_15.find((r) => r.id === req.params.roomId)
    check(Boolean(room), 'Sala não encontrada.', 404)
    const text = String(req.body.text || '').trim().slice(0, 160)
    check(text.length > 0, 'Digite uma mensagem.')
    const idn = identity(req.uid)
    const prog = getProgression(req.uid)
    const msg = {
      id: Date.now() + '-' + randomInt(1000, 9999),
      uid: req.uid,
      name: idn?.name || 'Jogador',
      level: prog.level,
      text,
      at: Date.now(),
    }
    const list = roomChats.get(room.id)
    list.push(msg)
    if (list.length > 60) list.splice(0, list.length - 60)
    broadcast?.({ type: 'room_chat', roomId: room.id, message: msg })
    res.json({ ok: true, message: msg, messages: list.slice(-40) })
  })

  // --- API: Jogo do Bicho Completo ---
  app.get('/api/bicho/info', (req, res) => {
    const today = new Date().toISOString().slice(0, 10)
    const freeRow = get('SELECT day, used FROM minigame_free_bingo WHERE player=?', req.uid)
    const freeBingoRemaining = freeRow && freeRow.day === today ? Math.max(0, 3 - freeRow.used) : 3
    res.json({
      animals: BICHO_ANIMALS,
      bichoJackpot,
      bingoJackpot,
      freeBingoRemaining,
      chips: getChips(req.uid),
      progression: getProgression(req.uid),
    })
  })

  app.post('/api/bicho/play', (req, res) => {
    limit('bicho:' + req.uid, 40)
    const bets = Array.isArray(req.body.bets) ? req.body.bets.slice(0, 12) : []
    check(bets.length > 0, 'Faça pelo menos uma aposta antes do sorteio.')

    let totalStake = 0
    const normalized = []
    for (const b of bets) {
      const mode = String(b.mode || 'grupo')
      check(['grupo', 'duque', 'terno', 'quadra', 'quina', 'dezena', 'centena', 'milhar'].includes(mode), 'Modalidade inválida.')
      const stake = Math.trunc(Number(b.stake) || 0)
      check(stake >= 10 && stake <= 10000000, 'Valor de aposta fora do limite.')
      totalStake += stake

      if (['grupo', 'duque', 'terno', 'quadra', 'quina'].includes(mode)) {
        const needed = { grupo: 1, duque: 2, terno: 3, quadra: 4, quina: 5 }[mode]
        const picks = Array.isArray(b.picks)
          ? [...new Set(b.picks.map((n) => Math.trunc(Number(n))).filter((n) => n >= 1 && n <= 25))]
          : []
        check(picks.length === needed, `Selecione ${needed} animal(is) para ${mode}.`)
        normalized.push({ mode, picks, stake })
      } else {
        const len = { dezena: 2, centena: 3, milhar: 4 }[mode]
        const raw = String(b.number || '').replace(/\D/g, '')
        check(raw.length === len, `Informe ${len} dígitos para ${mode}.`)
        normalized.push({ mode, number: raw, stake })
      }
    }

    const balance = getChips(req.uid)
    check(balance >= totalStake, 'Fichas insuficientes para estas apostas.')

    creditChips(req.uid, -totalStake, `Aposta Jogo do Bicho (${normalized.length})`)
    bichoJackpot += Math.max(50, Math.round(totalStake * 0.02))

    // Sorteia 5 milhares (1º ao 5º prêmio)
    const prizes = Array.from({ length: 5 }, (_, idx) => {
      const n = randomInt(0, 10000)
      const str = String(n).padStart(4, '0')
      const animal = animalFromNumber(n)
      return {
        place: idx + 1,
        number: str,
        dezena: str.slice(-2),
        centena: str.slice(-3),
        animalId: animal.id,
        animalName: animal.name,
        emoji: animal.emoji,
      }
    })

    const drawnAnimalIds = new Set(prizes.map((p) => p.animalId))
    const headAnimalId = prizes[0].animalId

    let totalWin = 0
    const results = normalized.map((b) => {
      let win = 0
      let hit = false
      let detail = 'Não premiada'

      if (b.mode === 'grupo') {
        if (b.picks[0] === headAnimalId) {
          win = b.stake * 18
          hit = true
          detail = 'Na cabeça (1º prêmio • 18x)'
        } else if (drawnAnimalIds.has(b.picks[0])) {
          win = Math.round(b.stake * 3.6)
          hit = true
          detail = 'No cercado (2º ao 5º • 3,6x)'
        }
      } else if (['duque', 'terno', 'quadra', 'quina'].includes(b.mode)) {
        const hits = b.picks.filter((id) => drawnAnimalIds.has(id)).length
        const multMap = { duque: 180, terno: 1200, quadra: 4500, quina: 15000 }
        if (hits === b.picks.length) {
          win = b.stake * multMap[b.mode]
          hit = true
          detail = `Acertou todos (${multMap[b.mode]}x)`
        } else if (b.mode !== 'duque' && hits >= b.picks.length - 1) {
          win = Math.round(b.stake * 4)
          hit = true
          detail = `Quase lá (${hits}/${b.picks.length} • 4x)`
        }
      } else if (b.mode === 'dezena') {
        if (prizes[0].dezena === b.number) {
          win = b.stake * 60
          hit = true
          detail = 'Dezena na cabeça (60x)'
        } else if (prizes.some((p) => p.dezena === b.number)) {
          win = b.stake * 12
          hit = true
          detail = 'Dezena nos 5 prêmios (12x)'
        }
      } else if (b.mode === 'centena') {
        if (prizes[0].centena === b.number) {
          win = b.stake * 600
          hit = true
          detail = 'Centena na cabeça (600x)'
        } else if (prizes.some((p) => p.centena === b.number)) {
          win = b.stake * 120
          hit = true
          detail = 'Centena nos 5 prêmios (120x)'
        }
      } else if (b.mode === 'milhar') {
        if (prizes[0].number === b.number) {
          win = b.stake * 4000
          hit = true
          detail = 'Milhar na cabeça (4.000x)'
        } else if (prizes.some((p) => p.number === b.number)) {
          win = b.stake * 800
          hit = true
          detail = 'Milhar nos 5 prêmios (800x)'
        }
      }

      totalWin += win
      return { ...b, win, hit, detail }
    })

    // Chance de Jackpot extra ao acertar na cabeça
    let jackpotWon = 0
    if (results.some((r) => r.hit && r.detail.includes('cabeça')) && randomInt(100) < 8) {
      jackpotWon = bichoJackpot
      totalWin += jackpotWon
      bichoJackpot = 10000
    }

    if (totalWin > 0) {
      creditChips(req.uid, totalWin, jackpotWon ? 'Prêmio + Jackpot Jogo do Bicho' : 'Prêmio Jogo do Bicho')
    }

    const xpEarned = totalWin > 0 ? 45 : 20
    const progression = addXp(req.uid, 'bicho', xpEarned)

    res.json({
      prizes,
      results,
      totalStake,
      totalWin,
      jackpotWon,
      bichoJackpot,
      chips: getChips(req.uid),
      progression,
    })
  })

  // --- API: Mini Spin (em todos os jogos) ---
  app.post('/api/minigames/spin', (req, res) => {
    limit('minispin:' + req.uid, 60)
    const stake = Math.trunc(Number(req.body.stake) || 1000)
    const game = typeof req.body.game === 'string' ? req.body.game : 'mini'
    check([100, 500, 1000, 5000, 25000, 100000].includes(stake), 'Escolha uma aposta válida para o Mini Spin.')
    check(getChips(req.uid) >= stake, 'Fichas insuficientes para girar o Mini Spin.')

    creditChips(req.uid, -stake, 'Mini Spin')
    const reels = [pickSpinSymbol(), pickSpinSymbol(), pickSpinSymbol()]
    let win = 0
    let label = 'Tente novamente'
    if (reels[0].id === reels[1].id && reels[1].id === reels[2].id) {
      win = stake * reels[0].mult
      label = `Trinca de ${reels[0].icon} (${reels[0].mult}x)!`
    } else if (reels[0].id === reels[1].id || reels[1].id === reels[2].id || reels[0].id === reels[2].id) {
      win = Math.round(stake * 1.5)
      label = 'Par premiado (1,5x)!'
    }
    if (win > 0) creditChips(req.uid, win, 'Prêmio Mini Spin')
    const progression = addXp(req.uid, game, win > 0 ? 25 : 12)
    res.json({
      reels: reels.map((r) => r.icon),
      stake,
      win,
      label,
      chips: getChips(req.uid),
      progression,
    })
  })

  // --- API: Mini Bingo (em todos os jogos) ---
  app.post('/api/minigames/bingo', (req, res) => {
    limit('minibingo:' + req.uid, 40)
    const cardsCount = Math.trunc(Number(req.body.cards) || 3)
    const game = typeof req.body.game === 'string' ? req.body.game : 'mini'
    check([3, 4, 8, 16].includes(cardsCount), 'Escolha 3 (grátis), 4, 8 ou 16 cartelas.')

    const today = new Date().toISOString().slice(0, 10)
    const freeRow = get('SELECT day, used FROM minigame_free_bingo WHERE player=?', req.uid)
    const usedToday = freeRow && freeRow.day === today ? freeRow.used : 0

    let cost = 0
    let isFree = false
    if (cardsCount === 3) {
      check(usedToday < 3, 'Você já usou suas 3 rodadas grátis de hoje no Mini Bingo. Escolha 4, 8 ou 16 cartelas!')
      isFree = true
      run(
        'INSERT INTO minigame_free_bingo(player,day,used) VALUES(?,?,1) ON CONFLICT(player) DO UPDATE SET day=excluded.day, used=CASE WHEN day=excluded.day THEN used+1 ELSE 1 END',
        req.uid,
        today,
      )
    } else {
      const cardPrice = Number(req.body.cardPrice) === 500 ? 500 : 25000
      cost = cardsCount * cardPrice
      check(getChips(req.uid) >= cost, `Você precisa de ${cost.toLocaleString('pt-BR')} fichas para ${cardsCount} cartelas.`)
      creditChips(req.uid, -cost, `Mini Bingo (${cardsCount} cartelas)`)
      bingoJackpot += Math.max(100, Math.round(cost * 0.015))
    }

    // Sorteia 30 bolas de 1 a 60
    const pool = Array.from({ length: 60 }, (_, i) => i + 1)
    for (let i = pool.length - 1; i > 0; i--) {
      const j = randomInt(i + 1)
      ;[pool[i], pool[j]] = [pool[j], pool[i]]
    }
    const drawn = pool.slice(0, 30)
    const drawnSet = new Set(drawn)

    let linesHit = 0
    let bingosHit = 0
    const sampleCards = []
    for (let c = 0; c < cardsCount; c++) {
      const nums = Array.from({ length: 60 }, (_, i) => i + 1)
      for (let i = nums.length - 1; i > 0; i--) {
        const j = randomInt(i + 1)
        ;[nums[i], nums[j]] = [nums[j], nums[i]]
      }
      const grid = nums.slice(0, 15)
      let cardLines = 0
      for (let r = 0; r < 3; r++) {
        const row = grid.slice(r * 5, r * 5 + 5)
        if (row.every((n) => drawnSet.has(n))) cardLines++
      }
      if (cardLines === 3) bingosHit++
      else if (cardLines > 0) linesHit += cardLines
      if (c < 4) {
        sampleCards.push({
          id: c + 1,
          nums: grid,
          hits: grid.filter((n) => drawnSet.has(n)).length,
          lines: cardLines,
        })
      }
    }

    const baseUnit = isFree ? 2000 : Math.round(cost / cardsCount)
    let win = linesHit * Math.round(baseUnit * 1.4) + bingosHit * Math.round(baseUnit * 25)
    let jackpotWon = 0
    if (bingosHit > 0) {
      jackpotWon = bingoJackpot
      win += jackpotWon
      bingoJackpot = 5000
    } else if (isFree && win === 0 && randomInt(100) < 40) {
      win = 1500
    }

    if (win > 0) creditChips(req.uid, win, jackpotWon ? 'Bingo + Jackpot Mini Bingo' : 'Prêmio Mini Bingo')
    const progression = addXp(req.uid, game, win > 0 ? 30 : 15)

    res.json({
      cardsCount,
      isFree,
      cost,
      drawn: drawn.slice(0, 15),
      linesHit,
      bingosHit,
      jackpotWon,
      bingoJackpot,
      win,
      sampleCards,
      freeBingoRemaining: isFree ? Math.max(0, 3 - (usedToday + 1)) : Math.max(0, 3 - usedToday),
      chips: getChips(req.uid),
      progression,
    })
  })

  // --- API: Mini Poker (em todos os jogos) ---
  app.post('/api/minigames/poker', (req, res) => {
    limit('minipoker:' + req.uid, 60)
    const stake = Math.trunc(Number(req.body.stake) || 1000)
    const game = typeof req.body.game === 'string' ? req.body.game : 'mini'
    check([100, 500, 1000, 5000, 25000, 100000].includes(stake), 'Escolha uma aposta válida para o Mini Poker.')
    check(getChips(req.uid) >= stake, 'Fichas insuficientes para o Mini Poker.')

    creditChips(req.uid, -stake, 'Mini Poker')
    const deck = []
    for (const suit of SUITS) for (const rank of RANKS) deck.push({ rank, suit })
    for (let i = deck.length - 1; i > 0; i--) {
      const j = randomInt(i + 1)
      ;[deck[i], deck[j]] = [deck[j], deck[i]]
    }
    const hand = deck.slice(0, 5)
    const evalRes = evaluatePokerHand(hand)
    const win = stake * evalRes.mult
    if (win > 0) creditChips(req.uid, win, `Mini Poker: ${evalRes.name}`)
    const progression = addXp(req.uid, game, win > 0 ? 25 : 12)

    res.json({
      hand,
      resultName: evalRes.name,
      mult: evalRes.mult,
      stake,
      win,
      chips: getChips(req.uid),
      progression,
    })
  })

  return {
    getProgression,
    addXp,
    GAME_ROOMS_15,
  }
}
