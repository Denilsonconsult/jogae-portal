import { deck, shuffle, finish, range, high, result, total } from './util.mjs'
import {
  rank,
  sortHand,
  redThree,
  wild,
  canasta,
  clean,
  isJokerCanasta,
  combination,
  meld,
  closedPile,
  lockedPile,
} from '../src/meld-rules.mjs'
export { meld }

function replenish(s, p) {
  const h = s.hands[p]
  if (s.id === 'tranca') {
    for (let i = h.length - 1; i >= 0; i--) {
      if (!redThree(h[i])) continue
      h.splice(i, 1)
      s.bonus[p % 2]++
      const n = h.length
      while (s.stock.length) {
        const c = s.stock.pop()
        if (!redThree(c)) {
          h.push(c)
          break
        }
        s.bonus[p % 2]++
      }
      if (h.length === n) s.unreplaced[p % 2]++
    }
  }
  sortHand(h)
}

function tally(s, final = false) {
  const rummy = s.id === 'rummy'
  // No Rummy os pontos são penalidades de fim de rodada. Uma carta colocada na
  // mesa adversária não transfere pontos para o dono daquele jogo.
  if (rummy && !final) {
    s.score = null
    return
  }
  const value = (c) =>
    rummy
      ? c[0] === 'A'
        ? 15
        : Math.min(10, rank(c) + 1)
      : s.id === 'tranca'
        ? 10
        : c === 'J★'
          ? 20
          : c[0] === 'A'
            ? 15
            : rank(c) >= 7 || wild(s.id, c)
              ? 10
              : 5
  s.score = s.melds.map((sets, t) => {
    const hand = s.hands.filter((_, p) => p % 2 === t).flat()
    const held = total(hand.map((c) => (s.id === 'tranca' && c[0] === '3' ? 100 : value(c))))
    if (rummy) return -held
    const points = total(sets.flat().map(value))
    const bonuses = total(
      sets.map((m) =>
        m.length < 7
          ? 0
          : isJokerCanasta(s.id, m)
            ? 1000
            : !clean(s.id, m)
              ? 100
              : m.length === 14
                ? 1000
                : m.length === 13 && (m[0][0] === 'A' || m.at(-1)[0] === 'A')
                  ? 500
                  : 200,
      ),
    )
    const reds =
      s.bonus[t] === 4 && !s.unreplaced[t] && canasta(sets, s.id)
        ? 800
        : (100 * s.bonus[t] - 90 * s.unreplaced[t]) * (canasta(sets, s.id) ? 1 : -1)
    return points + bonuses + reds - (final ? held + (s.reserve[t].length || s.deadLost[t] ? 100 : 0) : 0)
  })
}

function countPoints(s) {
  tally(s, true)
  const winner = s.id === 'tranca' && s.score[0] === s.score[1] ? 0 : result(...s.score)
  finish(
    s,
    winner,
    s.id === 'rummy'
      ? 'Fim da rodada. Vence quem tiver menos pontos na mão.'
      : 'Fim da rodada por pontos. Foram descontadas as cartas na mão e os mortos não retirados.',
  )
}

function refillStock(s) {
  if (s.stock.length) return
  if (s.id === 'rummy') {
    if (s.pile.length > 1) s.stock = shuffle(s.pile.splice(0, s.pile.length - 1))
  } else {
    const i = s.reserve.findIndex((r) => r.length)
    if (i !== -1) {
      s.stock = s.reserve[i].splice(0)
      s.deadLost[i] = true
      s.note = 'Um morto disponível virou o novo monte.'
    }
  }
}

function pileMoves(s) {
  const h = s.hands[s.turn],
    sets = s.melds[s.turn % 2],
    out = []
  if (!s.pile.length || lockedPile(s)) return out
  if (!closedPile(s)) return ['pile']
  // A carta superior pode entrar sozinha em um jogo ou junto com cartas da mão.
  for (let k = 0; k < sets.length; k++) {
    if (combination(s, [], k, 'take')) out.push('fit:' + k)
    else
      for (let i = 0; i < h.length; i++)
        if (combination(s, [i], k, 'take')) {
          out.push('fit:' + k + ':' + i)
          break
        }
  }
  for (let i = 0; i < h.length && out.length < 16; i++) {
    for (let j = i + 1; j < h.length; j++)
      if (combination(s, [i, j], null, 'take')) {
        out.push('take:' + i + ':' + j)
        break
      }
  }
  return out
}

// As sugestões são apenas atalhos. A seleção pode ter mais de três cartas.
function suggestions(s) {
  const h = s.hands[s.turn],
    t = s.turn % 2,
    opts = []
  for (let i = 0; i < h.length; i++) {
    s.melds[t].forEach((_, k) => {
      if (combination(s, [i], k)) opts.push('add:' + k + ':' + i)
    })
    if (s.id === 'rummy')
      s.melds[1 - t].forEach((_, k) => {
        if (combination(s, [i], k, 'other')) opts.push('other:' + k + ':' + i)
      })
    if (opts.length > 40) break
    for (let j = i + 1; j < h.length; j++) {
      const delta = Math.abs(rank(h[i]) - rank(h[j]))
      if (
        !wild(s.id, h[i]) &&
        !wild(s.id, h[j]) &&
        !(h[i][1] === h[j][1] && (delta < 3 || delta >= 11)) &&
        !((s.id !== 'buraco' || s.variant === 'fechado') && delta === 0)
      )
        continue
      for (let k = j + 1; k < h.length; k++) {
        if (combination(s, [i, j, k])) {
          opts.push(['set', i, j, k].join(':'))
          break
        }
      }
    }
  }
  return opts
}
function parseMeld(s, action) {
  if (
    typeof action !== 'string' ||
    action.length > 65 ||
    !/^(set|add|other|take|fit)(?::(?:0|[1-9]\d{0,2})){1,15}$/.test(action)
  )
    return
  const [mode, ...parts] = action.split(':')
  const k = ['fit', 'add', 'other'].includes(mode) ? Number(parts.shift()) : null
  const take = mode === 'take' || mode === 'fit'
  const where = mode === 'other' ? 'other' : take ? 'take' : 'hand'
  const indices = parts.map(Number)
  const cards = combination(s, indices, k, where)
  if (cards) return { cards, indices, k, take, team: mode === 'other' ? 1 - (s.turn % 2) : s.turn % 2 }
}

export const melds = {
  init(s) {
    const short = s.id === 'rummy'
    const jokers = s.id === 'buraco' && closedPile(s) ? Array(4).fill('J★') : []
    const d = short ? deck() : shuffle([...deck(), ...deck(), ...jokers])
    const hand = () => d.splice(0, short ? (s.pairs ? 7 : 10) : 11)
    const hands = range(s.pairs ? 4 : 2).map(hand)
    const reserve = short ? [[], []] : [hand(), hand()]
    if (s.id === 'tranca') while (redThree(d.at(-1))) d.unshift(d.pop())
    Object.assign(s, {
      hands,
      reserve,
      stock: d,
      pile: [d.pop()],
      melds: [[], []],
      score: [0, 0],
      bonus: [0, 0],
      unreplaced: [0, 0],
      deadLost: [false, false],
      draw: true,
      round: 1,
    })
    for (let p = 0; p < hands.length; p++) replenish(s, p)
    tally(s)
  },
  options(s) {
    if (s.draw) return ['stock', ...pileMoves(s)]
    const t = s.turn % 2
    const mustKeep =
      s.id !== 'rummy' && s.hands[s.turn].length === 1 && !s.reserve[t].length && !canasta(s.melds[t], s.id)
    return [
      ...suggestions(s),
      ...(mustKeep ? ['pass'] : range(s.hands[s.turn].length).map((i) => 'discard:' + i)),
    ]
  },
  accepts(s, action) {
    return !!parseMeld(s, action)
  },
  move(s, action) {
    const p = s.turn,
      t = p % 2,
      h = s.hands[p],
      sets = s.melds[t]
    const [mode, field] = action.split(':')
    s.note = ''
    if (mode === 'pile' || mode === 'stock') {
      const cards = mode === 'pile' && s.id !== 'rummy' ? s.pile.splice(0) : [s[mode].pop()]
      h.push(...cards)
      replenish(s, p)
      s.draw = false
      tally(s)
      if (!h.length) return countPoints(s)
      s.recent = { p, mode, n: cards.length }
      return
    }
    if (mode === 'pass') s.recent = { p, mode }
    else if (mode === 'discard') {
      s.pile.push(h.splice(Number(field), 1)[0])
      s.recent = { p, mode, card: s.pile.at(-1) }
    } else {
      const { cards, indices, k, take, team } = parseMeld(s, action)
      const destination = k ?? s.melds[team].length
      s.melds[team][destination] = cards
      for (const i of indices.reverse()) h.splice(i, 1)
      if (take) {
        s.pile.pop()
        h.push(...s.pile.splice(0))
        replenish(s, p)
        s.draw = false
      }
      s.recent = { p, mode, n: indices.length + Number(take), destination, team }
    }
    if (!h.length) {
      if (s.reserve[t].length) {
        h.push(...s.reserve[t].splice(0))
        replenish(s, p)
        s.recent.reserve = true
      } else if (s.id === 'rummy' || canasta(sets, s.id)) {
        tally(s, true)
        if (s.id !== 'rummy') s.score[t] += 100
        return finish(s, t, 'Batida! Todas as cartas foram baixadas ou descartadas.')
      }
    }
    tally(s)
    if (mode === 'discard' || mode === 'pass') {
      refillStock(s)
      if (!s.stock.length || s.round >= 80) return countPoints(s)
      s.draw = true
      s.turn = (p + 1) % s.hands.length
      s.round++
    }
  },
  ai(s, opts) {
    const h = s.hands[s.turn]
    if (s.draw) {
      if (closedPile(s)) return opts.length > 1 && s.pile.length <= 5 ? opts[1] : 'stock'
      if (!opts.includes('pile')) return 'stock'
      const top = s.pile.at(-1)
      const useful =
        s.melds[s.turn % 2].some((m) => meld(s.id, [...m, top], s.variant)) ||
        h.some((c, i) => h.slice(i + 1).some((d) => meld(s.id, [c, d, top], s.variant)))
      return useful && (s.id === 'rummy' || s.pile.length <= 5) ? 'pile' : 'stock'
    }
    const add = opts.filter((a) => a.startsWith('add:'))
    if (add.length) return high(add, (a) => s.melds[s.turn % 2][a.split(':')[1]].length)
    const set = opts.find((a) => a.startsWith('set:') || a.startsWith('other:'))
    if (set) return set
    if (opts.includes('pass')) return 'pass'
    return high(opts, (a) => {
      const c = h[a.split(':')[1]]
      if (wild(s.id, c)) return -100
      return -h.filter(
        (v) =>
          (v[1] === c[1] && Math.abs(rank(v) - rank(c)) <= 2) || (s.id !== 'buraco' && rank(v) === rank(c)),
      ).length
    })
  },
  view(v) {
    v.reserve = v.reserve.map((h) => h.length)
    v.pileCount = v.pile.length
    if (closedPile(v) || v.id === 'rummy') v.pile = v.pile.slice(-1)
  },
}
