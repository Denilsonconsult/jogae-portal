import { range, pick, deck, shuffle, finish, high, result } from './util.mjs'
import { pokerScore } from './cards.mjs'
import {
  animals,
  group,
  tracks,
  slotMachines,
  slotBets,
  slotDefaultBet,
  slotSpinLimit,
  slotAction,
} from '../src/arcade-data.mjs'
const balls = (n) => shuffle(range(n).map((i) => i + 1))
export function wildPoker(hand) {
  const natural = hand.filter((c) => c !== '★')
  if (natural.length === 5) return pokerScore(hand)
  if (natural.every((c) => c[0] === natural[0][0])) return { score: 9 * 15 ** 5, name: 'Quina' }
  return high(
    deck()
      .filter((c) => !natural.includes(c))
      .map((c) => pokerScore([...natural, c])),
    (x) => x.score,
  )
}
export const joker = {
  init(s) {
    s.stock = shuffle([...deck(), '★'])
    s.cards = s.stock.splice(0, 5)
    s.combo = wildPoker(s.cards).name
  },
  options: () => range(32).map((i) => 'keep:' + i),
  move(s, a) {
    s.mask = Number(a.split(':')[1])
    s.cards = s.cards.map((c, i) => (s.mask & (1 << i) ? c : s.stock.pop()))
    const hand = wildPoker(s.cards)
    s.combo = hand.name
    finish(
      s,
      hand.score >= 2 * 15 ** 5 ? 0 : 1,
      hand.name + '. O objetivo é formar dois pares ou uma mão superior.',
    )
  },
}
export const bicho = {
  init(s) {
    s.draws = []
  },
  options: () => animals.map((_, i) => String(i)),
  move(s, a) {
    s.animal = +a
    s.draws = shuffle(range(100)).slice(0, 5)
    const found = s.draws.some((n) => group(n) === s.animal)
    finish(
      s,
      found ? 0 : 1,
      animals[s.animal] + (found ? ' apareceu entre as cinco dezenas!' : ' não saiu neste sorteio.'),
    )
  },
}
function ticket() {
  // Cada coluna recebe pelo menos um número. As três linhas têm cinco dezenas cada.
  const rows = range(3).map(() => Array(9).fill(null))
  const columns = shuffle(range(9))
  for (let r = 0; r < 3; r++) {
    const cols = columns.slice(3 * r, 3 * r + 3)
    cols.push(...shuffle(columns.filter((c) => !cols.includes(c))).slice(0, 2))
    for (const j of cols) rows[r][j] = true
  }
  for (let j = 0; j < 9; j++) {
    const pool = shuffle(range(j === 0 ? 9 : j === 8 ? 11 : 10).map((n) => n + Math.max(1, j * 10)))
    const selected = pool.slice(0, rows.filter((row) => row[j]).length).sort((a, b) => a - b)
    for (const row of rows) if (row[j]) row[j] = selected.shift()
  }
  return rows.flat()
}
export const tombola = {
  init(s) {
    Object.assign(s, { stock: balls(90), cards: [ticket(), ticket()], duel: true, counts: [0, 0], draws: [] })
  },
  options: () => ['draw'],
  ai: () => 'draw',
  move(s) {
    for (let i = 0; i < 5 && s.stock.length; i++) {
      const n = s.stock.pop()
      s.draws.push(n)
      s.cards.forEach((card, p) => {
        if (card.includes(n)) s.counts[p]++
      })
      if (s.counts.includes(15))
        return finish(s, result(...s.counts), 'Cartela completa após ' + s.draws.length + ' bolas!')
    }
    s.turn = 1 - s.turn
  },
  view(v) {
    v.card = v.cards[v.me]
    delete v.cards
  },
}
const patterns = [[0, 4, 10, 14], ...range(3).map((i) => range(5).map((j) => i * 5 + j))]
export const videobingo = {
  init(s) {
    const cards = range(2).map(() => [])
    for (const card of cards) {
      for (let j = 0; j < 5; j++)
        balls(12)
          .slice(0, 3)
          .sort((a, b) => a - b)
          .forEach((n, r) => (card[j + 5 * r] = 12 * j + n))
    }
    Object.assign(s, { cards, stock: balls(60), draws: [] })
  },
  options: () => ['draw'],
  move(s) {
    s.draws.push(...s.stock.splice(0, 5))
    for (const [i, card] of s.cards.entries()) {
      for (const line of patterns) {
        if (line.every((j) => s.draws.includes(card[j]))) {
          s.hit = { i, line }
          return finish(
            s,
            0,
            (line.length === 4 ? 'Quatro cantos' : 'Linha completa') + ' na cartela ' + (i + 1) + '!',
          )
        }
      }
    }
    if (s.draws.length === 35) finish(s, 1, 'As 35 bolas saíram sem completar uma linha ou os quatro cantos.')
  },
}
const wild = 8
export function slotHits(grid, lines = tracks) {
  const hits = []
  for (const line of lines) {
    // Um curinga inicial assume o valor do primeiro símbolo comum da linha.
    let symbol
    let n = 0
    for (const i of line) {
      if (grid[i] !== wild) {
        symbol ??= grid[i]
        if (grid[i] !== symbol) break
      }
      n++
    }
    if (n >= 3) hits.push(line.slice(0, n))
  }
  return hits
}

function slotMultiplier(machine, grid, line) {
  if (line.slice(0, 3).every((i) => grid[i] === machine.special)) return machine.jackpot
  return machine.payouts[line.length]
}

const slotTurns = new Map(
  slotMachines.flatMap((_, index) => slotBets.map((bet) => [slotAction(index, bet), { index, bet }])),
)
const slotDisplays = [
  [4, 3, 9, 7, 8, 7, 1, 9, 4],
  [10, 12, 9, 2, 11, 12, 3, 10, 8, 9, 11, 7, 4, 12, 10],
  [0, 6, 1, 2, 5, 4, 1, 3, 6, 0, 5, 0, 6, 4, 1],
]
function createBoard(machine, index) {
  const board = { grid: [], hits: [], spins: 0 }
  if (slotDisplays[index]) board.grid = [...slotDisplays[index]]
  else if (machine.sectors) board.grid = [0]
  else {
    // O símbolo exclusivo fica no centro da vitrine, sem gastar um giro.
    const { columns } = machine
    const icons = machine.symbols.filter((n) => n !== wild)
    const center = Math.floor(columns / 2)
    board.grid = range(3).flatMap((row) =>
      range(columns).map((col) => icons[(icons.length + col - center + (row - 1) * 2) % icons.length]),
    )
  }
  return board
}

function spinBoard(machine, board) {
  if (machine.sectors) {
    const sector = pick(range(machine.sectors.length))
    board.grid = [sector]
    return machine.sectors[sector]
  }
  board.grid = range(machine.columns * 3).map(() => pick(machine.symbols))
  board.hits = slotHits(board.grid, machine.lines)
  // Se várias linhas combinarem, paga apenas o maior prêmio.
  return Math.max(0, ...board.hits.map((line) => slotMultiplier(machine, board.grid, line)))
}

export const videoslots = {
  init(s) {
    Object.assign(s, {
      boards: slotMachines.map(createBoard),
      spins: 0,
      credits: 200000,
      payout: 0,
      lastMachine: 0,
      lastBet: slotDefaultBet,
    })
  },
  options(s) {
    const actions = []
    for (const [action, { bet }] of slotTurns) if (bet <= s.credits) actions.push(action)
    return actions
  },
  move(s, action) {
    const { index, bet } = slotTurns.get(action)
    const machine = slotMachines[index]
    const board = s.boards[index]
    const multiplier = spinBoard(machine, board)
    board.spins++
    s.spins++
    s.lastMachine = index
    s.lastBet = bet
    // O saldo de demonstração existe somente nesta partida.
    s.payout = bet * multiplier
    s.credits += s.payout - bet
    if (s.payout) {
      const prize = s.payout.toLocaleString('pt-BR')
      const label = multiplier === machine.jackpot ? 'Jackpot' : machine.name
      finish(s, 0, `${label} · ${multiplier}×! Você ganhou ${prize} créditos de demonstração.`)
    } else if (s.spins === slotSpinLimit) {
      finish(s, 1, 'Fim dos seis giros. Nenhum prêmio nesta rodada.')
    }
  },
}
