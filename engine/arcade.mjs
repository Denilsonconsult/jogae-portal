import { range, pick, deck, shuffle, finish, high, result } from './util.mjs'
import { pokerScore } from './cards.mjs'
import { animals, group, tracks, slotIcons } from '../src/arcade-data.mjs'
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
export function slotHits(grid) {
  return tracks
    .map((row) => {
      const n = row.findIndex((i) => grid[i] !== grid[row[0]])
      return n === -1 ? row : n >= 3 ? row.slice(0, n) : []
    })
    .filter((row) => row.length)
}
export const videoslots = {
  init(s) {
    Object.assign(s, { grid: range(15).map((i) => (3 * i + Math.floor(i / 5)) % 7), hits: [], spins: 0 })
  },
  options: () => ['spin'],
  move(s) {
    s.grid = range(15).map(() => pick(range(slotIcons.length)))
    s.hits = slotHits(s.grid)
    s.spins++
    if (s.hits.length)
      finish(s, 0, Math.max(...s.hits.map((row) => row.length)) + ' símbolos iguais na sequência!')
    else if (s.spins === 6)
      finish(s, 1, 'Fim das seis rodadas. Nenhuma linha começou com três símbolos iguais.')
  },
}
