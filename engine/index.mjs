import { melds } from './melds.mjs'
import { joker, bicho, tombola, videoslots, videobingo } from './arcade.mjs'
import { parcheesi } from './parcheesi.mjs'
import { cruzadas } from './words.mjs'
import { truco, poker, blackjack, paciencia } from './cards.mjs'
import { domino, ludo, damas, xadrez } from './board.mjs'
import { bingo, memoria, roleta, frutas } from './solo.mjs'
import { byId } from '../src/data.mjs'
import { variants } from '../src/meld-rules.mjs'

export const engines = {
  truco,
  poker,
  blackjack,
  paciencia,
  domino,
  ludo,
  damas,
  xadrez,
  bingo,
  tropical: bingo,
  memoria,
  roleta,
  frutas,
  tranca: melds,
  buraco: melds,
  rummy: melds,
  joker,
  bicho,
  tombola,
  videoslots,
  videobingo,
  parcheesi,
  cruzadas,
}
export function start(id, invite = false, pairs = false, variant) {
  if (!Object.hasOwn(engines, id)) throw new Error('Jogo desconhecido.')
  if (pairs && !byId[id].pairs) throw new Error('Jogo sem duplas.')
  const s = { id, pairs, turn: 0, revision: 0, note: '' }
  if (id === 'buraco') {
    if (variant !== undefined && !Object.hasOwn(variants, variant)) throw new Error('Modalidade inválida.')
    s.variant = variant ?? 'aberto'
  }
  engines[id].init(s, invite)
  return s
}
export const options = (s) => (s.winner === undefined ? engines[s.id].options(s) : [])
export function play(s, p, action) {
  if (
    p !== s.turn ||
    s.winner !== undefined ||
    (!options(s).includes(action) && !engines[s.id].accepts?.(s, action))
  )
    return false
  engines[s.id].move(s, action)
  s.revision++
  return true
}
export function auto(s) {
  const opts = options(s)
  const a = engines[s.id].ai(s, opts)
  return play(s, s.turn, a)
}
export function view(s, p) {
  const { stock, positions, options: chessOptions, ...data } = s
  const v = structuredClone(data)
  if (stock) v.stock = stock.length
  v.me = p
  v.actions = s.turn === p ? options(s) : []
  if (v.hands && byId[v.id].players > 1 && (s.winner === undefined || s.fold)) {
    v.hands.forEach((h, i) => {
      if (i !== p) h.fill(null)
    })
  }
  engines[s.id].view?.(v)
  return v
}
