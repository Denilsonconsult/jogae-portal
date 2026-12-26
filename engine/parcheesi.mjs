import { range, pick, high, finish, result, total } from './util.mjs'
import { runner, spot, raceComplete } from '../src/race.mjs'
const safe = (n) => n % 8 === 0
function choices(s) {
  const actions = []
  const p = runner(s, 32)
  s.pawns[p].forEach((n, i) => {
    if (n < 0 && s.left.length === 2 && total(s.left) === 5) actions.push(i + ':both')
    s.left.forEach((d, j) => {
      if (j && d === s.left[0]) return
      if (n < 0 ? d === 5 : n + d <= 32) actions.push(i + ':' + j)
    })
  })
  return actions
}
function endTurn(s) {
  const again = s.dice[0] === s.dice[1]
  s.left = []
  if (!again) s.turn = (s.turn + 1) % s.pawns.length
  else s.note = 'Dados iguais! Jogue de novo.'
  if (s.revision >= 500) {
    const dist = [0, 0]
    s.pawns.forEach((a, i) => (dist[i % 2] += total(a)))
    finish(s, result(...dist), 'Limite de jogadas. Vence quem avançou mais casas.')
  }
}
function capture(s, n) {
  if (n === 32 || safe(n)) return null
  const p = runner(s, 32),
    dest = spot(s, p, n, 32)
  for (let q = 1 - (p % 2); q < s.pawns.length; q += 2) {
    const i = s.pawns[q].findIndex((v) => spot(s, q, v, 32) === dest)
    if (i !== -1) return [q, i]
  }
  return null
}
export const parcheesi = {
  init(s) {
    Object.assign(s, {
      pawns: range(s.pairs ? 4 : 2).map(() => [0, -1, -1]),
      dice: [],
      left: [],
    })
  },
  options(s) {
    if (!s.left.length) return ['roll']
    const opts = choices(s)
    return opts.length ? opts : ['pass']
  },
  move(s, a) {
    const p = runner(s, 32)
    s.note = ''
    if (a === 'roll') {
      s.dice = [pick([1, 2, 3, 4, 5, 6]), pick([1, 2, 3, 4, 5, 6])]
      s.left = [...s.dice]
      return
    }
    if (a === 'pass') return endTurn(s)
    const [i, j] = a.split(':')
    const d = j === 'both' ? total(s.left.splice(0)) : s.left.splice(+j, 1)[0]
    const step = s.pawns[p][i] < 0 ? 0 : s.pawns[p][i] + d
    s.pawns[p][i] = step
    const hit = capture(s, step)
    if (hit) {
      s.pawns[hit[0]][hit[1]] = -1
      s.note = 'Captura! O peão voltou à base.'
    }
    if (raceComplete(s, p, 32)) return finish(s, p % 2, 'Todos os peões chegaram ao destino!')
    if (!s.left.length || !choices(s).length) endTurn(s)
  },
  ai(s, opts) {
    if (opts.length === 1) return opts[0]
    return high(opts, (a) => {
      const [i, j] = a.split(':')
      const n = s.pawns[runner(s, 32)][i]
      if (n === -1) return 55
      const dest = n + s.left[j]
      return (dest === 32 ? 120 : capture(s, dest) ? 100 : safe(dest) ? 35 : 0) + n
    })
  },
}
