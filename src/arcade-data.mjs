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

const center = { columns: 3, lines: [[3, 4, 5]], payouts: { 3: 6 }, jackpot: 80 }
const rows = {
  columns: 3,
  lines: [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
  ],
  payouts: { 3: 4 },
  jackpot: 60,
}
const cross = {
  columns: 3,
  lines: [...rows.lines, [0, 4, 8], [6, 4, 2]],
  payouts: { 3: 3 },
  jackpot: 40,
}
const wings = {
  columns: 4,
  lines: [
    [0, 1, 2, 3],
    [4, 5, 6, 7],
    [8, 9, 10, 11],
    [0, 5, 6, 3],
    [8, 5, 6, 11],
  ],
  payouts: { 3: 3, 4: 8 },
  jackpot: 50,
}
const waves = {
  columns: 4,
  lines: [...wings.lines, [4, 1, 10, 7], [4, 9, 2, 7]],
  payouts: { 3: 3, 4: 6 },
  jackpot: 35,
}
const longRows = {
  columns: 5,
  lines: tracks.slice(0, 3),
  payouts: { 3: 4, 4: 9, 5: 20 },
  jackpot: 75,
}
const classic = { columns: 5, lines: tracks, payouts: { 3: 3, 4: 5, 5: 10 }, jackpot: 50 }
const zigzag = {
  columns: 5,
  lines: [...tracks, [0, 6, 2, 8, 4], [10, 6, 12, 8, 14]],
  payouts: { 3: 2, 4: 5, 5: 12 },
  jackpot: 30,
}

// Os códigos 0 a 12 são compartilhados. Cada capa temática tem seu próprio símbolo de jackpot.
function reels(cover, name, specialName, profile, symbols) {
  const special = 13 + cover
  return { ...profile, cover, name, specialName, special, symbols: [special, ...symbols] }
}
function wheel(cover, name, sectors) {
  return {
    cover,
    name,
    sectors,
    jackpot: Math.max(...sectors),
    special: null,
    specialName: null,
    columns: 0,
    symbols: [],
    lines: [],
    payouts: {},
  }
}

// O índice identifica a máquina nas ações de jogo. A ordem da galeria é dada pela capa.
export const slotMachines = [
  {
    ...center,
    cover: 7,
    name: 'Sete de Ouro',
    symbols: [7, 8, 9, 4, 3, 1],
    special: 7,
    specialName: 'sete',
    payouts: { 3: 3 },
    jackpot: 50,
  },
  {
    ...classic,
    cover: 38,
    name: 'Templo Real',
    symbols: [2, 3, 4, 7, 8, 9, 10, 11, 12],
    special: 7,
    specialName: 'sete',
  },
  {
    ...classic,
    cover: 39,
    name: 'Pomar Tropical',
    symbols: [0, 1, 2, 3, 4, 5, 6],
    special: null,
    specialName: null,
    jackpot: 0,
  },
  reels(0, 'Fábrica de Doces', 'pirulito', classic, [1, 6, 3, 5, 2, 8, 4, 0]),
  reels(1, 'Rei do Trovão', 'raio', zigzag, [2, 9, 3, 8, 10, 11, 12, 7, 4]),
  reels(2, 'Ilha do Sol', 'sol', wings, [0, 5, 2, 6, 3, 1, 8]),
  reels(3, 'Rainha dos Mares', 'tridente', longRows, [9, 3, 12, 2, 8, 10]),
  reels(4, 'Fazenda Feliz', 'vaca', cross, [0, 1, 6, 5, 4, 2, 3]),
  reels(5, 'Gênio da Sorte', 'lâmpada mágica', waves, [3, 9, 8, 7, 4, 2, 11, 10]),
  reels(6, 'Império de Jade', 'jade', classic, [3, 11, 10, 9, 2, 4, 12]),
  reels(8, 'Paraíso Tropical', 'tucano', rows, [6, 0, 1, 5, 2, 8, 3]),
  reels(9, 'Poção da Lua', 'poção', zigzag, [6, 3, 2, 12, 10, 8, 4, 7]),
  reels(10, 'Pérola Azul', 'pérola', center, [3, 2, 4, 9, 8]),
  reels(11, 'Bosque Encantado', 'folha', waves, [1, 6, 5, 2, 4, 3, 9]),
  reels(12, 'Flecha do Amor', 'flecha', cross, [1, 9, 12, 3, 11, 8, 2, 4]),
  reels(13, 'Dragão de Fogo', 'dragão', classic, [7, 3, 8, 9, 10, 2, 11, 4]),
  reels(14, 'Coração de Cristal', 'coração', wings, [3, 9, 1, 2, 12, 8, 11]),
  reels(15, 'Ouro do Nilo', 'faraó', longRows, [9, 11, 3, 2, 10, 4]),
  reels(16, 'Natal Premiado', 'presente', rows, [4, 2, 1, 6, 7, 8]),
  reels(17, 'Mina de Ouro', 'ouro', center, [3, 4, 7, 8, 2]),
  reels(18, 'Guardião Jaguar', 'jaguar', zigzag, [9, 8, 5, 3, 6, 2, 10, 0, 7]),
  reels(19, 'Doce Magia', 'cupcake', waves, [1, 6, 8, 5, 4, 3, 0, 2]),
  reels(20, 'Ritmo Latino', 'rosa', cross, [1, 5, 2, 6, 7, 3, 4]),
  reels(21, 'Mesa de Luxo', 'ficha', wings, [10, 11, 12, 9, 7, 3, 8]),
  wheel(22, 'Roda de Fogo', [0, 2, 0, 0, 5, 0, 0, 2, 0, 0, 15, 0]),
  reels(23, 'Coelho do Tempo', 'coelho', longRows, [12, 9, 4, 8, 2, 3]),
  wheel(24, 'Roda Neon', [0, 3, 0, 2, 0, 6, 0, 2, 0, 3, 0, 10]),
  reels(25, 'Brinde ao Sol', 'taça', center, [6, 5, 1, 3, 8]),
  reels(26, 'Fada das Flores', 'flor', classic, [6, 1, 3, 2, 12, 8, 4, 5]),
  reels(27, 'Invasão Cósmica', 'alienígena', zigzag, [2, 3, 7, 8, 6, 10, 4, 11, 5]),
  reels(28, 'Urso Polar', 'urso', rows, [3, 2, 4, 5, 7, 8]),
  reels(29, 'Noite de Gala', 'joia', waves, [9, 3, 6, 10, 11, 12, 7]),
  reels(30, 'Rei da Savana', 'leão', longRows, [9, 2, 11, 4, 8, 5]),
  reels(31, 'Tesouro de Anúbis', 'Anúbis', classic, [3, 9, 11, 12, 10, 8, 4, 2]),
  reels(32, 'Cereja Mania', 'cereja dourada', center, [7, 0, 4, 6, 5]),
  reels(33, 'Mansão Fantasma', 'fantasma', wings, [6, 12, 2, 4, 11, 8, 3]),
  reels(34, 'Diva Disco', 'globo de luz', cross, [2, 3, 12, 9, 6, 7, 1]),
  reels(35, 'Baú Pirata', 'baú', waves, [3, 9, 7, 4, 8, 11, 10, 2]),
  reels(36, 'Honra Samurai', 'samurai', rows, [1, 7, 9, 2, 3, 10]),
  reels(37, 'Missão Lunar', 'lua', zigzag, [2, 8, 3, 4, 7, 6, 12, 10, 9]),
]
export const slotBets = [500, 1000, 2500, 5000, 7500, 10000, 15000]
export const slotDefaultBet = 7500
export const slotSpinLimit = 6
export const slotAction = (machineIndex, bet) =>
  machineIndex === 0 && bet === slotDefaultBet ? 'spin' : `spin:${machineIndex}:${bet}`
