import { suits } from '../src/data.mjs'
export const range = (n) => Array.from({ length: n }, (_, i) => i)
export const pick = (a) => a[Math.floor(Math.random() * a.length)]
export function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
export const ranks = '23456789TJQKA'
export const deck = (values = ranks) => shuffle([...values].flatMap((v) => suits.map((s) => v + s)))
export const result = (a, b) => (a === b ? -1 : a > b ? 0 : 1)
export const total = (a) => a.reduce((a, b) => a + b, 0)
export const high = (arr, score) => shuffle([...arr]).sort((a, b) => score(b) - score(a))[0]
export function finish(s, winner, note) {
  s.winner = winner
  s.note = note
}
