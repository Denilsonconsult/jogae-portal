import { Chess } from 'chess.js'
import { range, shuffle, pick, total, high, result, finish } from './util.mjs'

function dominoMoves(s) {
  const l = s.line.at(0)?.[0],
    r = s.line.at(-1)?.[1]
  return s.hands[s.turn].flatMap(([a, b], i) => {
    if (!s.line.length) return [i + 'R']
    const opts = []
    if (a === l || b === l) opts.push(i + 'L')
    if ((a === r || b === r) && (!opts.length || l !== r)) opts.push(i + 'R')
    return opts
  })
}
export const domino = {
  init(s) {
    s.stock = shuffle(range(7).flatMap((a) => range(a + 1).map((b) => [a, b])))
    s.line = []
    s.passes = 0
    s.hands = range(s.pairs ? 4 : 2).map(() => s.stock.splice(0, 7))
  },
  options(s) {
    const moves = dominoMoves(s)
    return moves.length ? moves : s.stock.length ? ['buy'] : ['pass']
  },
  move(s, a) {
    const hand = s.hands[s.turn]
    if (a === 'buy') {
      hand.push(s.stock.pop())
      s.note = 'Uma peça comprada.'
      return
    }
    if (a === 'pass') {
      s.note = 'Vez passada.'
      if (++s.passes === s.hands.length) {
        const vals = [0, 0]
        s.hands.forEach((hand, p) => (vals[p % 2] += total(hand.flat())))
        s.remaining = vals
        return finish(s, result(vals[1], vals[0]), 'Mesa fechada. Quem tem menos pontos vence.')
      }
    } else {
      s.passes = 0
      const [tile] = hand.splice(parseInt(a), 1)
      const left = a.endsWith('L')
      if (left) s.line.unshift(tile[1] === s.line[0][0] ? tile : tile.reverse())
      else s.line.push(!s.line.length || tile[0] === s.line.at(-1)[1] ? tile : tile.reverse())
      s.played = left ? 0 : s.line.length - 1
      s.note = ''
      if (!hand.length) return finish(s, s.turn % 2, 'Todas as peças de uma mão foram jogadas.')
    }
    s.turn = (s.turn + 1) % s.hands.length
  },
  ai(s, opts) {
    return opts.length > 1 ? high(opts, (a) => total(s.hands[s.turn][parseInt(a)])) : opts[0]
  },
}

const owner = (p) => (p ? (p.toLowerCase() === p ? 1 : 0) : null)
const isQueen = (p) => p?.toLowerCase() === 'q'
function jumps(s, capture) {
  const options = []
  s.board.forEach((p, i) => {
    if (owner(p) !== s.turn || (s.forced != null && s.forced !== i)) return
    const r = Math.floor(i / 8),
      c = i % 8
    for (const dr of isQueen(p) ? [-1, 1] : [s.turn ? 1 : -1]) {
      for (const dc of [-1, 1]) {
        const toC = c + dc * (capture ? 2 : 1),
          toR = r + dr * (capture ? 2 : 1)
        const dest = toR * 8 + toC
        if (toC < 0 || toC > 7 || toR < 0 || toR > 7 || s.board[dest]) continue
        if (capture && owner(s.board[i + dr * 8 + dc]) !== 1 - s.turn) continue
        options.push(i + '-' + dest)
      }
    }
  })
  return options
}
export const damas = {
  init(s) {
    s.board = range(64).map((i) =>
      (i + Math.floor(i / 8)) % 2 ? (i < 24 ? 'p' : i >= 40 ? 'P' : null) : null,
    )
    s.quiet = 0
  },
  options(s) {
    const hits = jumps(s, true)
    return hits.length ? hits : jumps(s, false)
  },
  move(s, a) {
    const [from, to] = a.split('-').map(Number)
    const capture = Math.abs(to - from) > 9
    const promote = !isQueen(s.board[from]) && (to < 8 || to >= 56)
    s.board[to] = promote ? (s.turn ? 'q' : 'Q') : s.board[from]
    s.board[from] = null
    s.last = [from, to]
    if (capture) s.board[(from + to) / 2] = null
    s.quiet = capture || promote ? 0 : s.quiet + 1
    s.forced = to
    if (capture && !promote && jumps(s, true).length) return
    s.forced = null
    s.turn = 1 - s.turn
    if (!this.options(s).length) finish(s, 1 - s.turn, 'Não há mais movimentos possíveis.')
    else if (s.quiet >= 80) finish(s, -1, '80 jogadas sem captura nem promoção.')
  },
  ai(s, opts) {
    return high(opts, (a) => (+a.split('-')[1] >= 56 ? 1 : 0))
  },
}

function updateChess(s, chess) {
  s.fen = chess.fen()
  s.positions.push(s.fen.split(' ').slice(0, 4).join(' '))
  s.note = chess.isCheck() ? 'Xeque!' : ''
  s.board = chess
    .board()
    .flat()
    .map((p) => (p ? p.color + p.type : null))
  s.options = chess.moves({ verbose: true }).map((m) => ({ id: m.lan, san: m.san, take: m.captured }))
}
const figures = { q: 9, r: 5, n: 3, b: 3, p: 1 }
export const xadrez = {
  init(s) {
    s.positions = []
    updateChess(s, new Chess())
  },
  options: (s) => s.options.map((m) => m.id),
  move(s, a) {
    const game = new Chess(s.fen)
    const m = game.move({ from: a.slice(0, 2), to: a.slice(2, 4), promotion: a[4] })
    updateChess(s, game)
    s.last = [m.from, m.to]
    s.turn = 1 - s.turn
    if (game.isCheckmate()) finish(s, 1 - s.turn, 'Xeque-mate.')
    else if (game.isDraw() || s.positions.filter((f) => f === s.positions.at(-1)).length >= 3)
      finish(s, -1, 'Empate pelas regras do xadrez.')
  },
  ai(s) {
    return high(
      s.options,
      (m) =>
        (m.san.includes('#') ? 200 : 0) +
        (figures[m.take] || 0) +
        (m.san.includes('+') ? 0.3 : 0) +
        (m.id[4] === 'q' ? 6 : 0),
    ).id
  },
}

import { runner, raceComplete, spot } from '../src/race.mjs'
export const ludo = {
  init(s) {
    s.pawns = range(s.pairs ? 4 : 2).map(() => [0, -1])
    s.die = 0
  },
  options(s) {
    if (!s.die) return ['roll']
    const active = runner(s, 24)
    const choices = s.pawns[active].flatMap((n, i) =>
      (n < 0 ? [1, 6].includes(s.die) : n + s.die <= 24) ? [String(i)] : [],
    )
    return choices.length ? choices : ['pass']
  },
  move(s, a) {
    if (a === 'roll') {
      s.die = 1 + Math.floor(Math.random() * 6)
      s.note = ''
      return
    }
    const p = runner(s, 24)
    s.note = ''
    if (a !== 'pass') {
      const n = (s.pawns[p][a] = s.pawns[p][a] < 0 ? 0 : s.pawns[p][a] + s.die)
      const location = spot(s, p, n, 24)
      if (location >= 0 && location % (24 / s.pawns.length) !== 0) {
        s.pawns.forEach((h, r) => {
          if (r % 2 === p % 2) return
          h.forEach((step, i) => {
            if (spot(s, r, step, 24) === location) {
              h[i] = -1
              s.note = 'Captura! Um peão voltou à base.'
            }
          })
        })
      }
      if (raceComplete(s, p, 24)) return finish(s, p % 2, 'Todos os peões chegaram!')
    }
    s.lastRoll = s.die
    if (s.die !== 6) s.turn = (s.turn + 1) % s.pawns.length
    s.die = 0
    if (s.revision >= 700) finish(s, -1, 'Limite de jogadas. A partida terminou empatada.')
  },
  ai(s, opts) {
    const h = s.pawns[runner(s, 24)]
    return opts.length === 1 ? opts[0] : high(opts, (a) => (h[a] === -1 ? 26 : h[a]))
  },
}
