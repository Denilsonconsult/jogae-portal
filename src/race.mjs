export const runner = (s, end) =>
  s.pairs && s.pawns[s.turn].every((x) => x === end) ? (s.turn + 2) % 4 : s.turn
export const raceComplete = (s, p, end) =>
  s.pawns.every((a, i) => p % 2 !== i % 2 || a.every((x) => x === end))
export const spot = (s, p, n, end) => (n < 0 || n === end ? -1 : (n + (end / s.pawns.length) * p) % end)
export const colors = ['vermelho', 'azul', 'verde', 'amarelo']
export const pawnStyle = ['coral', 'blue', 'grape', 'citrus']
