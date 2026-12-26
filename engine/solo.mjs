import { range, shuffle, pick, finish } from './util.mjs'
import { red } from '../src/data.mjs'

function bingoLines(s, marked) {
  const n = s.n
  const r = range(n)
  const lines = r.flatMap((i) => [r.map((j) => n * i + j), r.map((j) => n * j + i)])
  lines.push(
    r.map((i) => i * (n + 1)),
    r.map((i) => (n - 1) * (i + 1)),
  )
  return lines.find((line) => line.every((k) => marked.includes(s.card[k])))
}
export const bingo = {
  init(s, invite = false) {
    const classic = s.id === 'bingo'
    s.n = classic ? 5 : 4
    s.limit = classic ? 45 : 20
    const all = range(classic ? 75 : 36).map((x) => x + 1)
    if (classic) {
      const columns = range(5).map((i) => shuffle(all.slice(i * 15, (i + 1) * 15)))
      s.card = range(25).map((i) => columns[i % 5][Math.floor(i / 5)])
      s.card[12] = 0
    } else s.card = shuffle([...all]).slice(0, 16)
    s.stock = shuffle(all)
    s.draws = []
    s.marked = [0]
    if (invite) {
      const other = { id: s.id }
      this.init(other)
      s.duel = true
      s.limit = all.length
      s.cards = [s.card, other.card]
      s.marks = [[0], [0]]
      delete s.card
      delete s.marked
    }
  },
  options(s) {
    if (s.duel) return ['draw']
    const choices = s.draws.filter((n) => s.card.includes(n) && !s.marked.includes(n)).map(String)
    if (s.draws.length < s.limit) choices.push('draw')
    return choices
  },
  move(s, a) {
    if (s.duel) {
      const n = s.stock.pop()
      s.draws.push(n)
      s.lines = s.cards.map((card, i) => {
        if (card.includes(n)) s.marks[i].push(n)
        return bingoLines({ card, n: s.n }, s.marks[i])
      })
      s.turn = 1 - s.turn
      const [one, two] = s.lines
      if (one && two) finish(s, -1, 'As duas cartelas completaram uma linha juntas.')
      else if (one || two) finish(s, one ? 0 : 1, 'Uma linha completada com a bola ' + n + '!')
      return
    }
    if (a === 'draw') s.draws.push(s.stock.pop())
    else s.marked.push(+a)
    s.line = bingoLines(s, s.marked)
    if (s.line) finish(s, 0, 'Bingo! Você completou uma linha.')
    else if (s.draws.length === s.limit && !bingoLines(s, [0, ...s.draws]))
      finish(s, 1, 'As bolas acabaram sem completar uma linha.')
  },
  view(v) {
    if (!v.duel) return
    v.card = v.cards[v.me]
    v.marked = v.marks[v.me]
    v.line = v.lines?.[v.me]
    v.counts = v.marks.map((m) => m.length - 1)
    delete v.cards
    delete v.marks
    delete v.lines
  },
}
export const memoria = {
  init(s) {
    s.tiles = shuffle([...range(8), ...range(8)])
    s.open = []
    s.matches = []
    s.tries = 0
  },
  options: (s) =>
    range(16)
      .filter((i) => !s.matches.includes(i) && (s.open.length !== 1 || !s.open.includes(i)))
      .map(String),
  move(s, a) {
    if (s.open.length === 2) s.open = []
    s.open.push(+a)
    if (s.open.length !== 2) return
    s.tries++
    if (s.tiles[s.open[0]] === s.tiles[s.open[1]]) {
      s.matches.push(...s.open)
      s.open = []
    }
    if (s.matches.length === 16) finish(s, 0, 'Você encontrou os oito pares!')
    else if (s.tries === 16) finish(s, 1, 'Fim das tentativas.')
  },
  view(v) {
    v.tiles = v.tiles.map((x, i) => (v.matches.includes(i) || v.open.includes(i) ? x : null))
  },
}
export const frutas = {
  init(s) {
    s.tries = 0
    s.slots = [0, 1, 2]
  },
  options: () => ['spin'],
  move(s) {
    s.slots = range(3).map(() => pick(range(4)))
    s.tries++
    if (new Set(s.slots).size === 1) finish(s, 0, 'Três frutas iguais!')
    else if (s.tries === 5) finish(s, 1, 'Você usou os cinco giros.')
  },
}
export const roleta = {
  init(s) {
    s.number = null
  },
  options: () => ['Vermelho', 'Preto', 'Verde'],
  move(s, a) {
    s.choice = a
    s.number = pick(range(37))
    s.color = s.number === 0 ? 'Verde' : red.includes(s.number) ? 'Vermelho' : 'Preto'
    finish(s, a === s.color ? 0 : 1, 'Saiu ' + s.number + ' • ' + s.color.toLowerCase() + '.')
  },
}
