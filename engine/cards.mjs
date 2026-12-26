import { deck, result, range, ranks, pick, total, high, finish } from './util.mjs'
import { suits } from '../src/data.mjs'

const order = '4567QJKA23'
function deal(s) {
  const d = deck(order),
    vira = d.pop(),
    n = s.pairs ? 4 : 2
  Object.assign(s, {
    hands: range(n).map(() => d.splice(0, 3)),
    vira,
    manilha: order[(order.indexOf(vira[0]) + 1) % 10],
    table: Array(n).fill(null),
    last: [],
    tricks: [],
    played: [],
    stake: 1,
    raisedBy: null,
    offer: 0,
    endHand: false,
    turn: s.dealer,
    note: '',
    lead: s.dealer,
  })
}
const strength = (c, s) => (c[0] === s.manilha ? 10 + suits.indexOf(c[1]) : order.indexOf(c[0]))
function handWinner(s, who) {
  s.endHand = true
  if (who >= 0) s.score[who] += s.stake
  s.dealer = (s.dealer + 1) % s.hands.length
  s.handWinner = who
  if (s.score[who] >= 12) finish(s, who, 'Fim da partida de truco.')
}
export const truco = {
  init(s) {
    s.dealer = 0
    s.score = [0, 0]
    deal(s)
  },
  options(s) {
    if (s.endHand) return ['next']
    if (s.offer) return ['yes', 'no']
    const cards = [...s.hands[s.turn]]
    if (s.raisedBy !== s.turn % 2 && s.stake < 12) cards.push('raise')
    return cards
  },
  move(s, a) {
    const p = s.turn,
      q = (p + 1) % s.hands.length
    if (a === 'next') return deal(s)
    if (a === 'raise') {
      s.offer = s.stake === 1 ? 3 : s.stake + 3
      s.requester = p
      s.turn = q
      return
    }
    if (a === 'no') {
      s.offer = 0
      s.note = 'Pedido recusado.'
      return handWinner(s, s.requester % 2)
    }
    if (a === 'yes') {
      s.stake = s.offer
      s.offer = 0
      s.raisedBy = s.requester % 2
      s.turn = s.requester
      return
    }
    s.last = []
    s.note = ''
    s.hands[p].splice(s.hands[p].indexOf(a), 1)
    s.table[p] = a
    s.turn = q
    if (s.table.some((c) => !c)) return
    const scores = s.table.map((c) => strength(c, s)),
      best = Math.max(...scores)
    const winners = range(s.hands.length)
      .map((i) => (i + s.lead) % s.hands.length)
      .filter((i) => scores[i] === best)
    const win = winners.every((i) => i % 2 === winners[0] % 2) ? winners[0] % 2 : -1
    s.last = s.table
    s.played.push(s.last)
    s.table = Array(s.hands.length).fill(null)
    s.tricks.push(win)
    if (win >= 0) s.lead = winners[0]
    s.turn = s.lead
    const [one, two, three] = s.tricks
    if (s.tricks.length === 2 && (one === two || one === -1 || two === -1)) {
      if (one !== -1 || two !== -1) handWinner(s, Math.max(one, two))
    } else if (s.tricks.length === 3) handWinner(s, three === -1 ? one : three)
  },
  ai(s, opts) {
    if (s.endHand) return 'next'
    const hand = s.hands[s.turn]
    const strongest = Math.max(...hand.map((c) => strength(c, s)))
    if (s.offer) return strongest >= 7 || s.tricks.includes(s.turn % 2) || Math.random() < 0.35 ? 'yes' : 'no'
    if (opts.includes('raise') && strongest >= 9 && Math.random() < 0.4) return 'raise'
    const cards = hand.slice().sort((a, b) => strength(a, s) - strength(b, s))
    const others = s.table.filter(Boolean)
    if (!others.length) return cards.at(-1)
    const best = Math.max(...others.map((c) => strength(c, s)))
    return cards.find((c) => strength(c, s) > best) || cards[0]
  },
}

function blackjackTotal(cards) {
  let sum = total(cards.map((c) => (c[0] === 'A' ? 1 : Math.min(10, ranks.indexOf(c[0]) + 2))))
  return sum <= 11 && cards.some((c) => c[0] === 'A') ? sum + 10 : sum
}
export const blackjack = {
  init(s) {
    s.stock = deck()
    s.hands = [s.stock.splice(0, 2), s.stock.splice(0, 2)]
    if (s.hands.some((h) => blackjackTotal(h) === 21)) this.move(s, 'stand')
  },
  options: () => ['hit', 'stand'],
  move(s, a) {
    const [you, bank] = s.hands
    if (a === 'hit') you.push(s.stock.pop())
    const y = blackjackTotal(you)
    if (y > 21) return finish(s, 1, 'Você passou de 21.')
    if (a === 'hit' && y < 21) return
    while (blackjackTotal(bank) < 17) bank.push(s.stock.pop())
    const b = blackjackTotal(bank)
    const winner =
      y === 21 && b === 21
        ? result(bank.length === 2 ? 0 : 1, you.length === 2 ? 0 : 1)
        : b > 21
          ? 0
          : result(y, b)
    finish(s, winner, 'Você fez ' + y + ' e a banca fez ' + b + '.')
  },
  view(v) {
    if (v.winner === undefined) v.hands[1][1] = null
    v.totals = v.hands.map((h) => blackjackTotal(h.filter(Boolean)))
  },
}

const names = [
  'Carta alta',
  'Par',
  'Dois pares',
  'Trinca',
  'Sequência',
  'Flush',
  'Full house',
  'Quadra',
  'Straight flush',
]
function evalFive(cards) {
  const values = cards.map((c) => ranks.indexOf(c[0]) + 2).sort((a, b) => b - a)
  const groups = [...new Set(values)]
    .map((n) => [values.filter((v) => v === n).length, n])
    .sort((a, b) => b[0] - a[0] || b[1] - a[1])
  const aceLow = values.join() === '14,5,4,3,2'
  const straight = groups.length === 5 && (aceLow || values[0] - values[4] === 4)
  const flush = cards.every((c) => c[1] === cards[0][1])
  const [a, b] = groups.map((g) => g[0])
  const kind =
    straight && flush
      ? 8
      : a === 4
        ? 7
        : a === 3 && b === 2
          ? 6
          : flush
            ? 5
            : straight
              ? 4
              : a === 3
                ? 3
                : b === 2
                  ? 2
                  : a === 2
                    ? 1
                    : 0
  const order = straight ? [aceLow ? 5 : values[0]] : groups.map((g) => g[1])
  const score = range(5).reduce((n, i) => n * 15 + (order[i] || 0), kind)
  return { name: names[kind], score }
}
export function pokerScore(cards) {
  if (cards.length === 5) return evalFive(cards)
  const choices = cards.map((_, i) => pokerScore(cards.filter((_, k) => k !== i)))
  return choices.reduce((a, b) => (a.score > b.score ? a : b))
}
export const poker = {
  init(s) {
    const d = deck()
    Object.assign(s, {
      hands: [d.splice(0, 2), d.splice(0, 2)],
      stock: d,
      table: [],
      pot: 2,
      bet: false,
      checked: false,
    })
  },
  options: (s) => (s.bet ? ['call', 'fold'] : ['check', 'bet']),
  move(s, a) {
    const q = 1 - s.turn
    if (a === 'fold') {
      s.fold = true
      return finish(s, q, 'Um jogador desistiu da mão.')
    }
    if (a === 'bet') {
      s.pot++
      s.bet = true
      s.turn = q
      return
    }
    if (a === 'check' && !s.checked) {
      s.checked = true
      s.turn = q
      return
    }
    if (a === 'call') s.pot++
    s.bet = s.checked = false
    if (s.table.length === 5) {
      const scores = s.hands.map((h) => pokerScore(h.concat(s.table)))
      s.showdown = scores.map((h) => h.name)
      return finish(s, result(scores[0].score, scores[1].score), 'Mãos reveladas.')
    }
    s.table.push(...s.stock.splice(0, s.table.length === 0 ? 3 : 1))
    s.turn = 0
  },
  ai(s) {
    const strong = s.table.length
      ? pokerScore(s.hands[1].concat(s.table)).name !== 'Carta alta'
      : s.hands[1].some((c) => ranks.indexOf(c[0]) > 7)
    if (s.bet) return strong || Math.random() < 0.8 ? 'call' : 'fold'
    return Math.random() < (strong ? 0.6 : 0.19) ? 'bet' : 'check'
  },
}

// Klondike de uma carta. As origens codificam a coluna e a posição da primeira carta movida.
const solRanks = 'A23456789TJQK'
const val = (c) => solRanks.indexOf(c[0])
const redCard = (c) => [0, 2].includes(suits.indexOf(c[1]))
export const paciencia = {
  init(s) {
    const d = deck()
    s.columns = range(7).map((i) => d.splice(0, i + 1))
    s.hidden = range(7)
    s.foundation = [[], [], [], []]
    s.waste = []
    s.stock = d
    s.moves = 0
  },
  options(s) {
    const opts = []
    if (s.stock.length || s.waste.length) opts.push('draw')
    const source = (stack, offset, key) => {
      for (let j = offset; j < stack.length; j++) {
        const c = stack[j],
          from = key + ':' + j
        const f = suits.indexOf(c[1])
        if (key[0] !== 'f' && j === stack.length - 1 && val(c) === s.foundation[f].length)
          opts.push(from + '>f' + f)
        s.columns.forEach((col, i) => {
          if (key === 'c' + i) return
          const last = col.at(-1)
          if (last ? val(last) === val(c) + 1 && redCard(c) !== redCard(last) : val(c) === 12)
            opts.push(from + '>c' + i)
        })
      }
    }
    s.columns.forEach((c, i) => source(c, s.hidden[i], 'c' + i))
    if (s.waste.length) source(s.waste, s.waste.length - 1, 'w')
    s.foundation.forEach((c, i) => {
      if (c.length) source(c, c.length - 1, 'f' + i)
    })
    return opts
  },
  move(s, a) {
    s.moves++
    if (a === 'draw') {
      if (!s.stock.length) {
        s.stock = s.waste.reverse()
        s.waste = []
      } else s.waste.push(s.stock.pop())
      return
    }
    const [src, idx, dest] = a.split(/[:>]/)
    const get = (k) => (k === 'w' ? s.waste : k[0] === 'c' ? s.columns[k[1]] : s.foundation[k[1]])
    get(dest).push(...get(src).splice(+idx))
    if (src[0] === 'c' && s.hidden[src[1]] && get(src).length === s.hidden[src[1]]) s.hidden[src[1]]--
    if (s.foundation.every((f) => f.length === 13)) finish(s, 0, 'Todas as cartas estão em ordem!')
  },
  view(v) {
    v.columns.forEach((col, i) => col.fill(null, 0, v.hidden[i]))
  },
}
