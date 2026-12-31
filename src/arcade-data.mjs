export const animals =
  'Avestruz Águia Burro Borboleta Cachorro Cabra Carneiro Camelo Cobra Coelho Cavalo Elefante Galo Gato Jacaré Leão Macaco Porco Pavão Peru Touro Tigre Urso Veado Vaca'.split(
    ' ',
  )
export const animalIcons = Array.from('🪶🦅🫏🦋🐶🐐🐏🐪🐍🐰🐴🐘🐓🐱🐊🦁🐵🐷🦚🦃🐂🐯🐻🦌🐮')
export const group = (n) => Math.floor(((n + 99) % 100) / 4)
export const slotIcons = ['🍉', '🍒', '⭐', '💎', '🔔', '🍋', '🍇', '7', 'WILD', '👑', 'A', 'K', 'Q']
export const tracks = [
  [0, 1, 2, 3, 4],
  [5, 6, 7, 8, 9],
  [10, 11, 12, 13, 14],
  [0, 6, 12, 8, 4],
  [10, 6, 2, 8, 14],
  [5, 1, 2, 3, 9],
  [5, 11, 12, 13, 9],
]

export const slotMachines = [
  { name: 'Sete de Ouro', symbols: [7, 8, 9, 4, 3, 1], columns: 3, lines: [[3, 4, 5]] },
  { name: 'Templo Real', symbols: [2, 3, 4, 7, 8, 9, 10, 11, 12], columns: 5, lines: tracks },
  { name: 'Pomar Tropical', symbols: [0, 1, 2, 3, 4, 5, 6], columns: 5, lines: tracks },
]
export const slotBets = [500, 1000, 2500, 5000, 7500, 10000, 15000]
export const slotDefaultBet = 7500
export const slotSpinLimit = 6
export const slotAction = (machineIndex, bet) =>
  machineIndex === 0 && bet === slotDefaultBet ? 'spin' : `spin:${machineIndex}:${bet}`
