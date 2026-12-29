// Personagens fictícios. Cada dupla tem um país de origem e usa qualquer tom de pele.
const travelers = [
  ['br', 'Brasil', 'Caio', 'Lia'],
  ['jp', 'Japão', 'Ren', 'Akemi'],
  ['sn', 'Senegal', 'Malik', 'Aminata'],
  ['it', 'Itália', 'Enzo', 'Bianca'],
  ['mx', 'México', 'Mateo', 'Elena'],
  ['eg', 'Egito', 'Omar', 'Nour'],
  ['pt', 'Portugal', 'Tiago', 'Sofia'],
  ['in', 'Índia', 'Dev', 'Priya'],
]
// Centros das íris em relação ao eixo do rosto, diâmetro e altura da abertura das pálpebras.
const irisFit = {
  m: [
    [-18.5, 20, 10, 8],
    [-20, 20.5, 9.5, 6.5],
    [-17.5, 19, 10, 9],
    [-19, 20, 10, 8],
    [-19.5, 21, 10, 7.5],
    [-18.5, 20.5, 10, 8],
    [-18.5, 20, 10, 8.5],
    [-19, 20, 10, 8],
  ],
  f: [
    [-20.5, 21.5, 12.5, 12],
    [-21, 22, 12, 9.5],
    [-20.5, 22, 12, 10],
    [-21.5, 22.5, 12, 10],
    [-20, 21, 11, 9],
    [-20.5, 21.5, 12, 10.5],
    [-20, 21.5, 12.5, 12],
    [-20.5, 22, 11.5, 9.5],
  ],
}
// Deslocamentos e dimensões das bocas na camada de maquiagem.
const lipFit = [
  [0.5, 30, 38, 14],
  [0, 32, 34, 13],
  [0.5, 29, 44, 15],
  [0.5, 32, 36, 14],
  [0.5, 31, 40, 12],
  [0, 33, 35, 14],
  [0, 31, 36, 13],
  [0.5, 33, 34, 13],
]
export const FACES = ['m', 'f'].flatMap((gender) =>
  travelers.map(([id, country, male, female], index) => ({
    id: 'face_' + gender + '_' + id,
    name: (gender === 'm' ? male : female) + ' · ' + country,
    gender,
    country,
    slot: 'face',
    sub: 'face',
    price: 65000 + index * 5000,
    irisFit: irisFit[gender][index],
    lipFit: gender === 'f' ? lipFit[index] : undefined,
  })),
)

export const BROWS = [
  'Cheias',
  'Retas',
  'Com Risco',
  'Marcantes',
  'Arco Alto',
  'Angulares',
  'Clássicas',
  'Naturais',
  'Finas',
  'Definidas',
  'Delicadas',
  'Retrô',
].map((name, index) => ({
  name,
  id: 'brows_' + index,
  slot: 'brows',
  sub: 'brows',
  price: 18000 + (index % 4) * 5000,
  fit: [0, -21, 68, [9, 6, 8, 10, 10, 9, 7, 6, 7, 8, 7, 10][index]],
}))

export const FACE_INK = [
  'Coração',
  'Raio',
  'Lua Crescente',
  'Constelação',
  'Borboleta Noturna',
  'Rosa Escarlate',
  'Onda',
  'Fênix',
  'Rosa dos Ventos',
  'Coroa',
  'Floco de Neve',
  'Notas Musicais',
].map((name, index) => ({
  name,
  id: 'ink_' + index,
  slot: 'ink',
  sub: 'ink',
  price: 25000 + (index % 4) * 5000,
  fit: [index % 2 ? 24 : -24, 10, 13, 13],
}))

export const MAKEUP = [
  ['Cereja', '#be0937', '#973947'],
  ['Pêssego', '#e3694d', '#d4785b'],
  ['Festival', '#dc2885', '#973ad5'],
  ['Dourado', '#a73320', '#df9b20'],
  ['Ametista', '#782970', '#6f2ec8'],
  ['Clássica', '#ca0625', '#3a1b25'],
  ['Rosa Chiclete', '#eb5189', '#fa77ce'],
  ['Oceano', '#cc4676', '#067cad'],
  ['Ameixa', '#771233', '#743d65'],
  ['Esmeralda', '#ac3948', '#13906f'],
  ['Coral', '#f45333', '#eb7249'],
  ['Meia-Noite', '#591041', '#294181'],
].map(([name, lip, shadow], index) => ({
  id: 'makeup_' + index,
  name,
  lip,
  shadow,
  gender: 'f',
  slot: 'makeup',
  sub: 'makeup',
  price: 26000 + (index % 6) * 6000,
}))
