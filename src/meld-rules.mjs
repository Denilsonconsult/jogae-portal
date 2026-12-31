const order = 'A23456789TJQK'
export const rank = (c) => order.indexOf(c[0])
export const sortHand = (h) => h.sort((a, b) => a[1].localeCompare(b[1]) || rank(a) - rank(b))
export const redThree = (c) => c === '3♥' || c === '3♦'
export const wild = (id, c) => id !== 'rummy' && (c[0] === '2' || c === 'J★')
export const isMeldGame = (id) => ['rummy', 'buraco', 'tranca'].includes(id)
export const variants = { aberto: 'Aberto', fechado: 'Fechado', stbl: 'Fechado STBL' }
export const closedPile = (s) =>
  s.id === 'tranca' || (s.id === 'buraco' && ['fechado', 'stbl'].includes(s.variant))
export const lockedPile = (s) => s.id === 'tranca' && ['3♣', '3♠'].includes(s.pile.at(-1))

// Tenta uma sequência contínua, com o ás em uma das pontas ou em ambas.
function sequence(list, joker) {
  if (list.length < 2 || list.some((c) => c === 'J★' || c[1] !== list[0][1])) return
  const n = list.length + Number(!!joker)
  const sorted = [...list].sort((a, b) => rank(a) - rank(b))
  for (let high = 0; high <= 1; high++) {
    if (high && sorted[0][0] !== 'A') return
    const cards = high ? [...sorted.slice(1), sorted[0]] : sorted
    const values = cards.map((c, i) => (high && i === cards.length - 1 ? 13 : rank(c)))
    if (values.some((v, i) => i && v === values[i - 1]) || values.at(-1) - values[0] >= n) continue
    if (!joker) return cards
    let gap = values.findIndex((v, i) => v !== values[0] + i)
    if (gap < 0) gap = values.at(-1) < 13 ? cards.length : 0
    if (!gap && !values[0]) continue
    cards.splice(gap, 0, joker)
    return cards
  }
}

// A posição natural de um dois do próprio naipe tem prioridade sobre seu uso como curinga.
export const isJokerCanasta = (id, group) =>
  id === 'tranca' && group.length >= 7 && group.every((c) => c[0] === '2')

export function meld(id, cards, variant = 'aberto') {
  if (cards.length < 3 || cards.length > (id === 'rummy' ? 13 : 14)) return
  // Tranca: permite jogo puro de curingas (2) para formar Canastra de Curingas (7 dois = 1000 pts)
  if (id === 'tranca' && cards.every((c) => c[0] === '2') && cards.length <= 8) {
    return [...cards]
  }
  const flexible = cards.filter((c) => wild(id, c))
  const fixed = cards.filter((c) => !wild(id, c))
  if (flexible.length > 2 || !fixed.length) return
  if (
    (id !== 'buraco' || variant === 'fechado') &&
    flexible.length <= 1 &&
    fixed.every((c) => rank(c) === rank(fixed[0])) &&
    (id !== 'rummy' || cards.length <= 4)
  )
    return [...fixed, ...flexible]
  if (fixed.some((c) => c[1] !== fixed[0][1])) return
  if (!flexible.length) return sequence(fixed)
  const natural = flexible.find((c) => c === '2' + fixed[0][1])
  if (natural) {
    const rest = [...flexible]
    rest.splice(rest.indexOf(natural), 1)
    const result = sequence([...fixed, natural], rest[0])
    if (result) return result
  }
  if (flexible.length === 1) return sequence(fixed, flexible[0])
}

export const clean = (id, group) =>
  isJokerCanasta(id, group) ||
  (group.length >= 7 &&
    group.every(
      (c, i) =>
        !wild(id, c) ||
        (c[0] === '2' && group[i + 1] === '3' + c[1] && (!i || (i === 1 && group[0] === 'A' + c[1]))),
    ))
export const canasta = (sets, id) => sets.some((m) => clean(id, m))
export const reserveCount = (s, t) => (Array.isArray(s.reserve[t]) ? s.reserve[t].length : s.reserve[t])

// A mesma validação realça os destinos na tela e autoriza o lance no servidor.
// Um lixo fechado só sai da mesa junto de uma jogada válida que use o topo.
export function combination(s, indices, k = null, mode = 'hand') {
  const take = mode === 'take'
  const rival = mode === 'other'
  if (s.winner !== undefined || s.draw !== take || (!take && !indices.length)) return
  if (take && (!closedPile(s) || !s.pile.length || lockedPile(s))) return
  if (rival && (s.id !== 'rummy' || k === null)) return
  const team = s.turn % 2
  const h = s.hands[s.turn],
    sets = s.melds[rival ? 1 - team : team]
  if (
    indices.some(
      (n, i) => !Number.isInteger(n) || n < 0 || n >= h.length || !h[n] || (i > 0 && n <= indices[i - 1]),
    )
  )
    return
  if (k !== null && (!Number.isInteger(k) || k < 0 || k >= sets.length)) return
  const fromHand = indices.map((i) => h[i])
  if (take) fromHand.push(s.pile.at(-1))
  const existing = k === null ? null : sets[k]
  const wasDirtyCanasta = s.id === 'tranca' && existing && existing.length >= 7 && !clean(s.id, existing)
  let cards = meld(s.id, [...(existing || []), ...fromHand], s.variant)
  if (!cards) return
  if (wasDirtyCanasta && clean(s.id, cards)) {
    // Regra oficial da Tranca: não se pode limpar canastra já suja — o 2 continua como curinga na extremidade direita (ou esquerda)
    const suit = cards.find((c) => c[0] !== '2')?.[1]
    const twoIdx = cards.findIndex((c) => c === '2' + suit)
    if (twoIdx !== -1) {
      const twoCard = cards[twoIdx]
      const rest = cards.filter((_, idx) => idx !== twoIdx)
      const reloc = sequence(rest, twoCard)
      if (reloc && !clean(s.id, reloc)) cards = reloc
      else return
    }
  }
  const remaining = h.length - indices.length + (take ? (s.pileCount ?? s.pile.length) - 1 : 0)
  if (
    remaining === 0 &&
    s.id !== 'rummy' &&
    !reserveCount(s, team) &&
    !clean(s.id, cards) &&
    !sets.some((g, i) => i !== k && clean(s.id, g))
  )
    return
  return cards
}
