// Catálogo modular + fantasias 2.5D do Jogaê v5.0 (estrutura estilo Ludijogos: Loja + Armário)

export const MAIN_TABS = [
  { id: 'especial', label: 'ESPECIAL', icon: 'star', zoom: 'full', storeOnly: true },
  { id: 'facial', label: 'FACIAL', icon: 'face', zoom: 'head' },
  { id: 'cabelos', label: 'CABELOS', icon: 'hair', zoom: 'head' },
  { id: 'roupas', label: 'ROUPAS', icon: 'shirt', zoom: 'full' },
  { id: 'acessorios', label: 'ACESSÓRIOS', icon: 'hat', zoom: 'auto' },
  { id: 'fantasias', label: 'FANTASIAS', icon: 'costume', zoom: 'full' },
]

export const SUB_TABS = {
  facial: [
    { id: 'skin', label: 'Pele', icon: 'head', zoom: 'head' },
    { id: 'brows', label: 'Sobrancelhas', icon: 'brows', zoom: 'head' },
    { id: 'eyes', label: 'Olhos', icon: 'eyes', zoom: 'head' },
    { id: 'nose', label: 'Nariz', icon: 'nose', zoom: 'head' },
    { id: 'mouth', label: 'Boca', icon: 'mouth', zoom: 'head' },
    { id: 'beard', label: 'Barba', icon: 'beard', zoom: 'head' },
  ],
  cabelos: [
    { id: 'hair', label: 'Cortes', icon: 'haircut', zoom: 'head' },
    { id: 'country_wigs', label: 'Países', icon: 'globe', zoom: 'head' },
  ],
  roupas: [
    { id: 'shirt', label: 'Camisas & Seleções', icon: 'tshirt', zoom: 'full' },
    { id: 'pants', label: 'Calças & Shorts', icon: 'pants', zoom: 'full' },
    { id: 'dress', label: 'Túnicas & Vestidos', icon: 'dress', zoom: 'full' },
    { id: 'coat', label: 'Casacos & Capas', icon: 'coat', zoom: 'full' },
  ],
  acessorios: [
    { id: 'hat', label: 'Chapéus & Bonés', icon: 'hat', zoom: 'head' },
    { id: 'glasses', label: 'Óculos', icon: 'glasses', zoom: 'head' },
    { id: 'neck', label: 'Colares & Gravatas', icon: 'neck', zoom: 'head' },
    { id: 'shoes', label: 'Sapatos & Botas', icon: 'shoes', zoom: 'full' },
    { id: 'hand', label: 'Itens de Mão', icon: 'mic', zoom: 'full' },
    { id: 'extra', label: 'Outros & Mascotes', icon: 'more', zoom: 'full' },
  ],
}

export const SKIN_TONES = [
  { id: 'skin_1', name: 'Pele Porcelana', hex: '#fde2cf', shade: '#e7b99b', blush: '#f29999' },
  { id: 'skin_2', name: 'Pele Clara', hex: '#f4c7a4', shade: '#d69d73', blush: '#ea8d8d' },
  { id: 'skin_3', name: 'Pele Dourada', hex: '#e2a97c', shade: '#be8052', blush: '#d97a72' },
  { id: 'skin_4', name: 'Pele Bronze', hex: '#c7885a', shade: '#9e6238', blush: '#c3685c' },
  { id: 'skin_5', name: 'Pele Morena', hex: '#a46940', shade: '#7d4927', blush: '#a7564a' },
  { id: 'skin_6', name: 'Pele Castanha', hex: '#814e2e', shade: '#5e341b', blush: '#8f473e' },
  { id: 'skin_7', name: 'Pele Escura', hex: '#633922', shade: '#442414', blush: '#7a3c36' },
  { id: 'skin_8', name: 'Pele Ébano', hex: '#492919', shade: '#2f170d', blush: '#66302c' },
]

export const HAIR_COLORS = [
  { id: 'hc_black', name: 'Preto', hex: '#1e1b24', hi: '#433d50' },
  { id: 'hc_brown', name: 'Castanho', hex: '#5c3520', hi: '#8c5838' },
  { id: 'hc_blonde', name: 'Loiro', hex: '#e5b842', hi: '#fce086' },
  { id: 'hc_red', name: 'Ruivo', hex: '#b83c24', hi: '#e66c4c' },
  { id: 'hc_white', name: 'Branco Neve', hex: '#e9edf5', hi: '#ffffff' },
  { id: 'hc_silver', name: 'Platinado', hex: '#9aa7bd', hi: '#d4deee' },
  { id: 'hc_blue', name: 'Azul Elétrico', hex: '#2266e8', hi: '#6ca4ff' },
  { id: 'hc_pink', name: 'Rosa Neon', hex: '#e64298', hi: '#ff8cc8' },
  { id: 'hc_green', name: 'Verde Esmeralda', hex: '#1ba864', hi: '#5de09e' },
  { id: 'hc_purple', name: 'Roxo Real', hex: '#7a34d8', hi: '#b47cff' },
  { id: 'hc_gold', name: 'Ouro Faraó', hex: '#d49a1a', hi: '#ffe175' },
  { id: 'hc_cyan', name: 'Turquesa', hex: '#14a6b8', hi: '#69e5f5' },
]

export const BG_OPTIONS = [
  { id: 'bg_ludi', name: 'Crachá Clássico', c1: '#eef3ff', c2: '#d8e3ff' },
  { id: 'bg_violet', name: 'Roxo Real', c1: '#7c3aed', c2: '#312e81' },
  { id: 'bg_gold', name: 'Ouro Egito', c1: '#f59e0b', c2: '#78350f' },
  { id: 'bg_emerald', name: 'Verde Brasil', c1: '#10b981', c2: '#064e3b' },
  { id: 'bg_crimson', name: 'Rubi VIP', c1: '#e11d48', c2: '#4c0519' },
  { id: 'bg_ocean', name: 'Azul Oceano', c1: '#0284c7', c2: '#0f172a' },
  { id: 'bg_sunset', name: 'Pôr do Sol', c1: '#f97316', c2: '#701a75' },
  { id: 'bg_obsidian', name: 'Noite Estrelada', c1: '#334155', c2: '#0f172a' },
]

export const SKIN_BY_ID = new Map(SKIN_TONES.map((s) => [s.id, s]))
export const HAIR_COLOR_BY_ID = new Map(HAIR_COLORS.map((c) => [c.id, c]))
export const BG_BY_ID = new Map(BG_OPTIONS.map((b) => [b.id, b]))

const mk = (id, name, cat, sub, slot, price, order, extra = {}) => ({
  id,
  name,
  category: cat,
  sub,
  slot,
  price,
  order,
  ...extra,
})

// 1) FACIAL (Pele grátis + sobrancelhas, olhos, nariz, boca, barba)
const FACIAL_ITEMS = [
  ...SKIN_TONES.map((s, i) => mk(s.id, s.name, 'facial', 'skin', 'skin', 0, 10 + i, { hex: s.hex })),

  mk('brow_classic', 'Sobrancelha Clássica', 'facial', 'brows', 'brows', 0, 20),
  mk('brow_thick', 'Sobrancelha Marcante', 'facial', 'brows', 'brows', 0, 21),
  mk('brow_arched', 'Sobrancelha Arqueada', 'facial', 'brows', 'brows', 18000, 22),
  mk('brow_angry', 'Sobrancelha Feroz', 'facial', 'brows', 'brows', 25000, 23),
  mk('brow_raised', 'Sobrancelha Curiosa', 'facial', 'brows', 'brows', 22000, 24),
  mk('brow_gold', 'Sobrancelha Real', 'facial', 'brows', 'brows', 45000, 25),

  mk('eye_blue', 'Olhos Azuis Brilhantes', 'facial', 'eyes', 'eyes', 0, 30, { iris: '#2580e8' }),
  mk('eye_brown', 'Olhos Castanhos', 'facial', 'eyes', 'eyes', 0, 31, { iris: '#6b3e1e' }),
  mk('eye_green', 'Olhos Esmeralda', 'facial', 'eyes', 'eyes', 0, 32, { iris: '#1e9e5a' }),
  mk('eye_amber', 'Olhos Âmbar Dourado', 'facial', 'eyes', 'eyes', 35000, 33, { iris: '#d98c1c' }),
  mk('eye_kohl', 'Olhos Egípcios Kohl', 'facial', 'eyes', 'eyes', 120000, 34, { iris: '#18a8b8', special: true, country: 'Egito' }),
  mk('eye_wink', 'Piscadinha Charme', 'facial', 'eyes', 'eyes', 45000, 35, { iris: '#2580e8' }),
  mk('eye_sparkle', 'Olhos Estrela Anime', 'facial', 'eyes', 'eyes', 65000, 36, { iris: '#7c3aed' }),
  mk('eye_fierce', 'Olhar Guerreiro', 'facial', 'eyes', 'eyes', 55000, 37, { iris: '#dc2626' }),

  mk('nose_round', 'Nariz Clássico', 'facial', 'nose', 'nose', 0, 40),
  mk('nose_button', 'Nariz Delicado', 'facial', 'nose', 'nose', 0, 41),
  mk('nose_sharp', 'Nariz Fino', 'facial', 'nose', 'nose', 15000, 42),
  mk('nose_wide', 'Nariz Marcante', 'facial', 'nose', 'nose', 15000, 43),

  mk('mouth_smile', 'Sorriso Aberto', 'facial', 'mouth', 'mouth', 0, 50),
  mk('mouth_grin', 'Sorrisão Feliz', 'facial', 'mouth', 'mouth', 0, 51),
  mk('mouth_smirk', 'Sorriso Confiante', 'facial', 'mouth', 'mouth', 20000, 52),
  mk('mouth_lip', 'Lábios Vermelhos', 'facial', 'mouth', 'mouth', 32000, 53),
  mk('mouth_gold', 'Sorriso Dourado VIP', 'facial', 'mouth', 'mouth', 85000, 54),
  mk('mouth_cool', 'Expressão Séria', 'facial', 'mouth', 'mouth', 18000, 55),

  mk('beard_none', 'Sem Barba', 'facial', 'beard', 'beard', 0, 60),
  mk('beard_stubble', 'Barba Por Fazer', 'facial', 'beard', 'beard', 0, 61),
  mk('beard_santa', 'Barba Papai Noel', 'facial', 'beard', 'beard', 180000, 62, { special: true }),
  mk('beard_pharaoh', 'Barba Real Faraó', 'facial', 'beard', 'beard', 240000, 63, { special: true, country: 'Egito' }),
  mk('beard_mariachi', 'Bigode Mariachi', 'facial', 'beard', 'beard', 95000, 64, { country: 'México' }),
  mk('beard_viking', 'Barba Trançada Viking', 'facial', 'beard', 'beard', 210000, 65, { country: 'Noruega' }),
  mk('beard_goatee', 'Cavanhaque Moderno', 'facial', 'beard', 'beard', 55000, 66),
]

// 2) CABELOS (Cortes + Perucas de Países estilo Ludijogos)
const HAIR_ITEMS = [
  mk('hair_short', 'Corte Clássico', 'cabelos', 'hair', 'hair', 0, 100),
  mk('hair_spiky', 'Topete Arrepiado', 'cabelos', 'hair', 'hair', 0, 101),
  mk('hair_bob', 'Chanel Moderno', 'cabelos', 'hair', 'hair', 0, 102),
  mk('hair_long', 'Longo Ondulado', 'cabelos', 'hair', 'hair', 45000, 103),
  mk('hair_cleopatra', 'Tranças Cleópatra Ouro', 'cabelos', 'hair', 'hair', 390000, 104, { special: true, country: 'Egito' }),
  mk('hair_afro', 'Black Power Clássico', 'cabelos', 'hair', 'hair', 55000, 105),
  mk('hair_mohawk', 'Moicano Punk', 'cabelos', 'hair', 'hair', 140000, 106),
  mk('hair_ponytail', 'Rabo de Cavalo Alto', 'cabelos', 'hair', 'hair', 65000, 107),
  mk('hair_geisha', 'Coque Gueixa Floral', 'cabelos', 'hair', 'hair', 280000, 108, { country: 'Japão' }),
  mk('hair_slick', 'Topete Executivo', 'cabelos', 'hair', 'hair', 95000, 109),
  mk('hair_dreads', 'Dreads Estilizados', 'cabelos', 'hair', 'hair', 120000, 110),
  mk('hair_none', 'Careca Brilhante', 'cabelos', 'hair', 'hair', 0, 111),

  // Perucas Afro de Países (estilo Ludijogos image_74c9ef.jpg!)
  mk('wig_brasil', 'Peruca Torcida Brasil', 'cabelos', 'country_wigs', 'hair', 0, 120, { colors: ['#16a34a', '#facc15', '#1d4ed8'], country: 'Brasil' }),
  mk('wig_egito', 'Peruca Torcida Egito', 'cabelos', 'country_wigs', 'hair', 290000, 121, { colors: ['#dc2626', '#f8fafc', '#111827'], country: 'Egito', special: true }),
  mk('wig_argentina', 'Peruca Torcida Argentina', 'cabelos', 'country_wigs', 'hair', 290000, 122, { colors: ['#38bdf8', '#f8fafc', '#38bdf8'], country: 'Argentina' }),
  mk('wig_franca', 'Peruca Torcida França', 'cabelos', 'country_wigs', 'hair', 290000, 123, { colors: ['#1d4ed8', '#f8fafc', '#dc2626'], country: 'França' }),
  mk('wig_italia', 'Peruca Torcida Itália', 'cabelos', 'country_wigs', 'hair', 290000, 124, { colors: ['#16a34a', '#f8fafc', '#dc2626'], country: 'Itália' }),
  mk('wig_espanha', 'Peruca Torcida Espanha', 'cabelos', 'country_wigs', 'hair', 290000, 125, { colors: ['#dc2626', '#facc15', '#dc2626'], country: 'Espanha' }),
  mk('wig_portugal', 'Peruca Torcida Portugal', 'cabelos', 'country_wigs', 'hair', 290000, 126, { colors: ['#15803d', '#dc2626', '#facc15'], country: 'Portugal' }),
  mk('wig_alemanha', 'Peruca Torcida Alemanha', 'cabelos', 'country_wigs', 'hair', 290000, 127, { colors: ['#111827', '#dc2626', '#facc15'], country: 'Alemanha' }),
  mk('wig_japao', 'Peruca Torcida Japão', 'cabelos', 'country_wigs', 'hair', 290000, 128, { colors: ['#f8fafc', '#dc2626', '#f8fafc'], country: 'Japão' }),
  mk('wig_mexico', 'Peruca Torcida México', 'cabelos', 'country_wigs', 'hair', 290000, 129, { colors: ['#15803d', '#f8fafc', '#dc2626'], country: 'México' }),
]

// 3) ROUPAS (Camisas/Seleções de Países, Calças, Túnicas/Vestidos, Casacos)
const CLOTHING_ITEMS = [
  mk('shirt_basic', 'Camiseta Azul Jogaê', 'roupas', 'shirt', 'shirt', 0, 200, { c1: '#2563eb', c2: '#93c5fd', badge: 'J' }),
  mk('shirt_tank', 'Regata Marinho', 'roupas', 'shirt', 'shirt', 0, 201, { c1: '#1e293b', c2: '#475569', tank: true }),
  mk('shirt_br', 'Camisa Seleção Brasil', 'roupas', 'shirt', 'shirt', 0, 202, { c1: '#facc15', c2: '#16a34a', badge: 'BR', country: 'Brasil' }),
  mk('shirt_eg', 'Camisa Seleção Egito', 'roupas', 'shirt', 'shirt', 340000, 203, { c1: '#dc2626', c2: '#111827', badge: 'EG', country: 'Egito', special: true }),
  mk('shirt_ar', 'Camisa Seleção Argentina', 'roupas', 'shirt', 'shirt', 340000, 204, { c1: '#38bdf8', c2: '#ffffff', stripes: true, badge: 'AR', country: 'Argentina' }),
  mk('shirt_fr', 'Camisa Seleção França', 'roupas', 'shirt', 'shirt', 340000, 205, { c1: '#1e3a8a', c2: '#ef4444', badge: 'FR', country: 'França' }),
  mk('shirt_it', 'Camisa Seleção Itália', 'roupas', 'shirt', 'shirt', 340000, 206, { c1: '#2563eb', c2: '#ffffff', badge: 'IT', country: 'Itália' }),
  mk('shirt_es', 'Camisa Seleção Espanha', 'roupas', 'shirt', 'shirt', 340000, 207, { c1: '#b91c1c', c2: '#facc15', badge: 'ES', country: 'Espanha' }),
  mk('shirt_pt', 'Camisa Seleção Portugal', 'roupas', 'shirt', 'shirt', 340000, 208, { c1: '#991b1b', c2: '#15803d', badge: 'PT', country: 'Portugal' }),
  mk('shirt_de', 'Camisa Seleção Alemanha', 'roupas', 'shirt', 'shirt', 340000, 209, { c1: '#f8fafc', c2: '#111827', badge: 'DE', country: 'Alemanha' }),
  mk('shirt_jp', 'Camisa Seleção Japão', 'roupas', 'shirt', 'shirt', 340000, 210, { c1: '#1d4ed8', c2: '#dc2626', badge: 'JP', country: 'Japão' }),
  mk('shirt_mx', 'Camisa Seleção México', 'roupas', 'shirt', 'shirt', 340000, 211, { c1: '#047857', c2: '#dc2626', badge: 'MX', country: 'México' }),
  mk('shirt_uk', 'Camisa Seleção Inglaterra', 'roupas', 'shirt', 'shirt', 340000, 212, { c1: '#f1f5f9', c2: '#dc2626', badge: 'UK', country: 'Inglaterra' }),
  mk('shirt_us', 'Camisa Seleção EUA', 'roupas', 'shirt', 'shirt', 340000, 213, { c1: '#1e40af', c2: '#ef4444', badge: 'US', country: 'EUA' }),
  mk('shirt_gamer', 'Camisa Pro Gamer Neon', 'roupas', 'shirt', 'shirt', 210000, 214, { c1: '#312e81', c2: '#22d3ee', badge: 'GG' }),

  mk('pants_jeans', 'Calça Jeans Clássica', 'roupas', 'pants', 'pants', 0, 230, { c1: '#1d4ed8', c2: '#1e3a8a' }),
  mk('pants_black', 'Calça Preta Social', 'roupas', 'pants', 'pants', 0, 231, { c1: '#1f2937', c2: '#111827' }),
  mk('pants_plaid', 'Short Xadrez Noel', 'roupas', 'pants', 'pants', 102000, 232, { c1: '#dc2626', c2: '#7f1d1d', short: true, special: true }),
  mk('pants_kilt_eg', 'Kilt Faraônico Egito', 'roupas', 'pants', 'pants', 320000, 233, { c1: '#f8fafc', c2: '#eab308', kilt: true, country: 'Egito', special: true }),
  mk('pants_sport', 'Short Esportivo', 'roupas', 'pants', 'pants', 65000, 234, { c1: '#0f172a', c2: '#38bdf8', short: true }),
  mk('pants_cargo', 'Calça Cargo Militar', 'roupas', 'pants', 'pants', 85000, 235, { c1: '#4d5d3b', c2: '#364129' }),
  mk('pants_white', 'Calça Branca Gala', 'roupas', 'pants', 'pants', 90000, 236, { c1: '#f1f5f9', c2: '#cbd5e1' }),

  mk('dress_none', 'Sem Túnica/Vestido', 'roupas', 'dress', 'dress', 0, 250),
  mk('dress_cleopatra', 'Vestido Cleópatra Turquesa', 'roupas', 'dress', 'dress', 490000, 251, { c1: '#06b6d4', c2: '#eab308', country: 'Egito', special: true }),
  mk('dress_kimono', 'Kimono Floral Japão', 'roupas', 'dress', 'dress', 460000, 252, { c1: '#ec4899', c2: '#facc15', country: 'Japão' }),
  mk('dress_thobe', 'Túnica Árabe Dourada', 'roupas', 'dress', 'dress', 420000, 253, { c1: '#f8fafc', c2: '#d97706', country: 'Arábia' }),
  mk('dress_poncho', 'Poncho Mexicano', 'roupas', 'dress', 'dress', 360000, 254, { c1: '#dc2626', c2: '#16a34a', country: 'México' }),
  mk('dress_toga', 'Toga Imperial Romana', 'roupas', 'dress', 'dress', 380000, 255, { c1: '#f8fafc', c2: '#b91c1c', country: 'Itália' }),
  mk('dress_gala', 'Vestido de Gala Ouro', 'roupas', 'dress', 'dress', 520000, 256, { c1: '#eab308', c2: '#fef08a' }),

  mk('coat_none', 'Sem Casaco', 'roupas', 'coat', 'coat', 0, 270),
  mk('coat_santa', 'Casaco Papai Noel', 'roupas', 'coat', 'coat', 480000, 271, { c1: '#b91c1c', c2: '#f8fafc', special: true }),
  mk('coat_leather', 'Jaqueta de Couro Rock', 'roupas', 'coat', 'coat', 260000, 272, { c1: '#18181b', c2: '#71717a' }),
  mk('coat_blazer', 'Blazer Smoking VIP', 'roupas', 'coat', 'coat', 340000, 273, { c1: '#0f172a', c2: '#facc15' }),
  mk('coat_samurai', 'Armadura Samurai', 'roupas', 'coat', 'coat', 540000, 274, { c1: '#991b1b', c2: '#eab308', country: 'Japão' }),
  mk('coat_viking', 'Colete Pele Viking', 'roupas', 'coat', 'coat', 440000, 275, { c1: '#78350f', c2: '#d6d3d1', country: 'Noruega' }),
  mk('coat_winter', 'Casaco Neve Inverno', 'roupas', 'coat', 'coat', 310000, 276, { c1: '#0284c7', c2: '#f8fafc' }),
]

// 4) ACESSÓRIOS (Chapéus, Óculos, Colares, Sapatos, Itens de Mão incl. Microfone, Outros)
const ACCESSORY_ITEMS = [
  mk('hat_none', 'Sem Chapéu', 'acessorios', 'hat', 'hat', 0, 300),
  mk('hat_santa', 'Gorro Papai Noel', 'acessorios', 'hat', 'hat', 0, 301, { special: true }),
  mk('hat_reindeer', 'Chifres de Rena', 'acessorios', 'hat', 'hat', 320000, 302, { special: true }),
  mk('hat_cap_red', 'Boné Vermelho', 'acessorios', 'hat', 'hat', 190000, 303, { special: true }),
  mk('hat_cap_white', 'Boné Branco Jogaê', 'acessorios', 'hat', 'hat', 190000, 304),
  mk('hat_nemes', 'Nemes Faraó Egípcio', 'acessorios', 'hat', 'hat', 590000, 305, { special: true, country: 'Egito' }),
  mk('hat_cleopatra_crown', 'Diadema Serpente Egito', 'acessorios', 'hat', 'hat', 520000, 306, { special: true, country: 'Egito' }),
  mk('hat_helmet', 'Capacete de Corrida', 'acessorios', 'hat', 'hat', 490000, 307),
  mk('hat_sombrero', 'Sombrero Mexicano', 'acessorios', 'hat', 'hat', 380000, 308, { country: 'México' }),
  mk('hat_pirate', 'Chapéu Capitão Pirata', 'acessorios', 'hat', 'hat', 410000, 309),
  mk('hat_cangaceiro', 'Chapéu de Cangaceiro', 'acessorios', 'hat', 'hat', 390000, 310, { country: 'Brasil' }),
  mk('hat_viking', 'Elmo Viking Chifres', 'acessorios', 'hat', 'hat', 450000, 311, { country: 'Noruega' }),
  mk('hat_beret', 'Boina Francesa', 'acessorios', 'hat', 'hat', 240000, 312, { country: 'França' }),
  mk('hat_crown', 'Coroa Real VIP', 'acessorios', 'hat', 'hat', 680000, 313, { special: true }),
  mk('hat_tophat', 'Cartola Mágica', 'acessorios', 'hat', 'hat', 320000, 314),
  mk('hat_ninja', 'Bandana Ninja', 'acessorios', 'hat', 'hat', 290000, 315, { country: 'Japão' }),

  mk('glass_none', 'Sem Óculos', 'acessorios', 'glasses', 'glasses', 0, 330),
  mk('glass_aviator', 'Óculos Aviador Ouro', 'acessorios', 'glasses', 'glasses', 180000, 331),
  mk('glass_juliet', 'Óculos Juliet Espelhado', 'acessorios', 'glasses', 'glasses', 260000, 332, { special: true }),
  mk('glass_round', 'Óculos Redondo Retrô', 'acessorios', 'glasses', 'glasses', 120000, 333),
  mk('glass_star', 'Óculos Estrela Pop', 'acessorios', 'glasses', 'glasses', 290000, 334),
  mk('glass_pixel', 'Óculos Pixel 8-bit', 'acessorios', 'glasses', 'glasses', 240000, 335),
  mk('glass_visor', 'Viseira Neon Cyberpunk', 'acessorios', 'glasses', 'glasses', 340000, 336),
  mk('glass_eyepatch', 'Tapa-Olho Pirata', 'acessorios', 'glasses', 'glasses', 160000, 337),
  mk('glass_monocle', 'Monóculo de Ouro', 'acessorios', 'glasses', 'glasses', 280000, 338),

  mk('neck_none', 'Sem Colar', 'acessorios', 'neck', 'neck', 0, 350),
  mk('neck_usekh', 'Colar Egípcio Usekh', 'acessorios', 'neck', 'neck', 390000, 351, { special: true, country: 'Egito' }),
  mk('neck_gold', 'Corrente de Ouro VIP', 'acessorios', 'neck', 'neck', 310000, 352),
  mk('neck_bowtie', 'Gravata Borboleta', 'acessorios', 'neck', 'neck', 95000, 353),
  mk('neck_scarf', 'Cachecol de Inverno', 'acessorios', 'neck', 'neck', 140000, 354),
  mk('neck_medal', 'Medalha de Campeão', 'acessorios', 'neck', 'neck', 220000, 355),
  mk('neck_lei', 'Colar Havaiano', 'acessorios', 'neck', 'neck', 110000, 356),

  mk('shoe_sneaker', 'Tênis Urbano Branco', 'acessorios', 'shoes', 'shoes', 0, 370, { c1: '#f8fafc', c2: '#2563eb' }),
  mk('shoe_black', 'Bota Preta Clássica', 'acessorios', 'shoes', 'shoes', 0, 371, { c1: '#18181b', c2: '#52525b' }),
  mk('shoe_eg_sandal', 'Sandália Dourada Egito', 'acessorios', 'shoes', 'shoes', 260000, 372, { c1: '#eab308', c2: '#92400e', country: 'Egito', special: true }),
  mk('shoe_cleat', 'Chuteira Profissional', 'acessorios', 'shoes', 'shoes', 210000, 373, { c1: '#16a34a', c2: '#facc15' }),
  mk('shoe_neon', 'Tênis Neon Gamer', 'acessorios', 'shoes', 'shoes', 240000, 374, { c1: '#7c3aed', c2: '#22d3ee' }),
  mk('shoe_geta', 'Sandália Geta Japão', 'acessorios', 'shoes', 'shoes', 190000, 375, { c1: '#b91c1c', c2: '#d6a467', country: 'Japão' }),
  mk('shoe_winter', 'Bota de Neve Pelúcia', 'acessorios', 'shoes', 'shoes', 230000, 376, { c1: '#991b1b', c2: '#f8fafc', special: true }),

  mk('hand_none', 'Mãos Livres', 'acessorios', 'hand', 'hand', 0, 390),
  mk('hand_mic', 'Microfone de Palco', 'acessorios', 'hand', 'hand', 280000, 391, { special: true }),
  mk('hand_ankh', 'Cetro Ankh Egípcio', 'acessorios', 'hand', 'hand', 460000, 392, { special: true, country: 'Egito' }),
  mk('hand_ball', 'Bola de Futebol', 'acessorios', 'hand', 'hand', 190000, 393),
  mk('hand_cards', 'Cartas Royal Flush', 'acessorios', 'hand', 'hand', 240000, 394),
  mk('hand_pizza', 'Fatia de Pizza', 'acessorios', 'hand', 'hand', 160000, 395, { special: true }),
  mk('hand_trophy', 'Troféu de Ouro', 'acessorios', 'hand', 'hand', 420000, 396),
  mk('hand_katana', 'Espada Katana', 'acessorios', 'hand', 'hand', 390000, 397, { country: 'Japão' }),
  mk('hand_guitar', 'Guitarra Rock', 'acessorios', 'hand', 'hand', 360000, 398),
  mk('hand_fan', 'Leque Japonês', 'acessorios', 'hand', 'hand', 210000, 399, { country: 'Japão' }),
  mk('hand_flag_br', 'Bandeira do Brasil', 'acessorios', 'hand', 'hand', 150000, 400, { country: 'Brasil' }),
  mk('hand_flag_eg', 'Bandeira do Egito', 'acessorios', 'hand', 'hand', 180000, 401, { country: 'Egito' }),
  mk('hand_flag_jp', 'Bandeira do Japão', 'acessorios', 'hand', 'hand', 180000, 402, { country: 'Japão' }),

  mk('extra_none', 'Nenhum Extra', 'acessorios', 'extra', 'extra', 0, 420),
  mk('extra_wings_angel', 'Asas de Anjo', 'acessorios', 'extra', 'extra', 580000, 421, { special: true }),
  mk('extra_wings_gold', 'Asas Douradas de Hórus', 'acessorios', 'extra', 'extra', 690000, 422, { special: true, country: 'Egito' }),
  mk('extra_halo', 'Auréola Celestial', 'acessorios', 'extra', 'extra', 340000, 423),
  mk('extra_cape', 'Capa Real Vermelha', 'acessorios', 'extra', 'extra', 390000, 424),
  mk('extra_pet_cat', 'Gato Egípcio Bastet', 'acessorios', 'extra', 'extra', 520000, 425, { special: true, country: 'Egito' }),
  mk('extra_pet_macaw', 'Arara Brasileira', 'acessorios', 'extra', 'extra', 460000, 426, { country: 'Brasil' }),
  mk('extra_pet_panda', 'Panda Oriental', 'acessorios', 'extra', 'extra', 480000, 427, { country: 'China' }),
]

// 5) FANTASIAS COMPLETAS 2.5D EM ALTA DEFINIÇÃO (66 arquivos .webp em public/art/avatars-full/)
const COSTUME_LIST = [
  // Coleção Master Original Jogaê v5.2 (Lendas do Brasil, Cassino VIP, Cyber & Aventuras)
  ['av_kit_imperador_poker', 'Imperador do Poker Neon', '/art/avatars-full/kit_imperador_poker.webp', 0, 'Jogaê VIP', true],
  ['av_kit_dama_copas', 'Rainha de Copas Real', '/art/avatars-full/kit_dama_copas.webp', 690000, 'Jogaê VIP', true],
  ['av_kit_mago_fichas', 'Mago das Fichas', '/art/avatars-full/kit_mago_fichas.webp', 0, 'Jogaê VIP', true],
  ['av_kit_mestre_domino', 'Mestre do Tabuleiro', '/art/avatars-full/kit_mestre_domino.webp', 580000, 'Jogaê VIP', true],
  ['av_kit_dj_estrela', 'DJ Estrela do Palco', '/art/avatars-full/kit_dj_estrela.webp', 540000, 'Palco', true],
  ['av_kit_cyber_hacker', 'Cyber Hacker Neon', '/art/avatars-full/kit_cyber_hacker.webp', 620000, 'Futuro', true],
  ['av_kit_carnaval', 'Rainha do Carnaval', '/art/avatars-full/kit_carnaval.webp', 0, 'Brasil', true],
  ['av_kit_cangaceira', 'Cangaceira Guerreira', '/art/avatars-full/kit_cangaceira.webp', 460000, 'Brasil', true],
  ['av_kit_capoeira', 'Mestre Capoeira', '/art/avatars-full/kit_capoeira.webp', 0, 'Brasil', true],
  ['av_kit_amazonia', 'Guardiã da Amazônia', '/art/avatars-full/kit_amazonia.webp', 520000, 'Brasil', true],
  ['av_kit_gaucho', 'Gaúcho Campeiro', '/art/avatars-full/kit_gaucho.webp', 440000, 'Brasil', false],
  ['av_kit_baiana', 'Baiana de Luxo', '/art/avatars-full/kit_baiana.webp', 440000, 'Brasil', false],
  ['av_kit_explorador_egito', 'Explorador das Pirâmides', '/art/avatars-full/kit_explorador_egito.webp', 510000, 'Egito', true],
  ['av_kit_cavaleiro_ouro', 'Cavaleiro Templário Ouro', '/art/avatars-full/kit_cavaleiro_ouro.webp', 660000, 'Realeza', true],
  ['av_kit_feiticeira_estelar', 'Feiticeira Estelar', '/art/avatars-full/kit_feiticeira_estelar.webp', 640000, 'Cósmico', true],
  ['av_kit_surfista', 'Surfista Campeão', '/art/avatars-full/kit_surfista.webp', 390000, 'Brasil', false],
  ['av_kit_piloto_f1', 'Piloto Campeão F1', '/art/avatars-full/kit_piloto_f1.webp', 590000, 'Corrida', false],
  ['av_kit_chef_real', 'Chef Confeiteiro Real', '/art/avatars-full/kit_chef_real.webp', 420000, 'Gourmet', false],

  // Egito & Culturas do Mundo (NOVOS v5.0!)
  ['av_kit_farao', 'Fantasia de Faraó Egípcio', '/art/avatars-full/kit_farao.webp', 0, 'Egito', true],
  ['av_kit_cleopatra', 'Fantasia de Cleópatra', '/art/avatars-full/kit_cleopatra.webp', 490000, 'Egito', true],
  ['av_kit_anubis', 'Fantasia de Anúbis', '/art/avatars-full/kit_anubis.webp', 680000, 'Egito', true],
  ['av_kit_ninja', 'Fantasia de Ninja', '/art/avatars-full/kit_ninja.webp', 0, 'Japão', true],
  ['av_kit_samurai', 'Fantasia de Guerreiro Samurai', '/art/avatars-full/kit_samurai.webp', 590000, 'Japão', true],
  ['av_kit_gladiador', 'Fantasia de Gladiador Romano', '/art/avatars-full/kit_gladiador.webp', 540000, 'Itália', false],
  ['av_kit_viking', 'Fantasia de Viking Nórdico', '/art/avatars-full/kit_viking.webp', 520000, 'Noruega', false],
  ['av_kit_mariachi', 'Fantasia de Mariachi', '/art/avatars-full/kit_mariachi.webp', 460000, 'México', false],
  ['av_kit_gueixa', 'Fantasia de Gueixa', '/art/avatars-full/kit_gueixa.webp', 480000, 'Japão', false],
  ['av_kit_sheik', 'Fantasia de Sheik Árabe', '/art/avatars-full/kit_sheik.webp', 550000, 'Arábia', false],
  ['av_kit_guarda_real', 'Fantasia de Guarda Real', '/art/avatars-full/kit_guarda_real.webp', 490000, 'Inglaterra', false],
  ['av_kit_kungfu', 'Fantasia de Mestre Kung Fu', '/art/avatars-full/kit_kungfu.webp', 470000, 'China', false],

  // Fantasias Clássicas & Épicas (v4.3)
  ['av_kit_noel', 'Fantasia de Papai Noel', '/art/avatars-full/kit_noel.webp', 0, 'Natal', true],
  ['av_kit_mamae_noel', 'Fantasia de Mamãe Noel', '/art/avatars-full/kit_mamae_noel.webp', 420000, 'Natal', false],
  ['av_kit_pirata', 'Fantasia de Pirata', '/art/avatars-full/kit_pirata.webp', 0, 'Aventura', true],
  ['av_kit_comandante', 'Fantasia de Comandante', '/art/avatars-full/kit_comandante.webp', 620000, 'Marinha', false],
  ['av_kit_vampiro', 'Fantasia de Vampiro', '/art/avatars-full/kit_vampiro.webp', 0, 'Clássico', false],
  ['av_kit_rei_vip', 'Fantasia de Rei VIP', '/art/avatars-full/kit_rei_vip.webp', 750000, 'VIP', true],
  ['av_kit_rainha_vip', 'Fantasia de Rainha VIP', '/art/avatars-full/kit_rainha_vip.webp', 750000, 'VIP', false],
  ['av_kit_tubarao', 'Fantasia de Tubarão', '/art/avatars-full/kit_tubarao.webp', 450000, 'Divertido', false],
  ['av_kit_cientista', 'Fantasia de Cientista', '/art/avatars-full/kit_cientista.webp', 380000, 'Ciência', false],
  ['av_kit_anjo', 'Fantasia de Anjo Dourado', '/art/avatars-full/kit_anjo.webp', 590000, 'VIP', false],
  ['av_kit_cangaceiro', 'Fantasia de Cangaceiro', '/art/avatars-full/kit_cangaceiro.webp', 0, 'Brasil', false],
  ['av_kit_heroi', 'Fantasia de Super-Herói', '/art/avatars-full/kit_heroi.webp', 520000, 'Ação', false],
  ['av_kit_astronauta', 'Fantasia de Astronauta', '/art/avatars-full/kit_astronauta.webp', 560000, 'Espaço', false],

  // Seleção & Clubes
  ['av_sel_amarela', 'Torcedor Seleção Canarinho', '/art/avatars-full/sel_amarela.webp', 0, 'Brasil', false],
  ['av_sel_azul', 'Torcedor Seleção Azul', '/art/avatars-full/sel_azul.webp', 0, 'Brasil', false],
  ['av_sel_branca', 'Torcedor Seleção Branca', '/art/avatars-full/sel_branca.webp', 260000, 'Brasil', false],
  ['av_sel_verde', 'Torcedor Seleção Verde', '/art/avatars-full/sel_verde.webp', 260000, 'Brasil', false],
  ['av_sel_preta', 'Torcedor Seleção Preta', '/art/avatars-full/sel_preta.webp', 320000, 'Brasil', false],
  ['av_team_fla', 'Torcedor Rubro-Negro', '/art/avatars-full/team_fla.webp', 290000, 'Brasil', false],
  ['av_team_pal', 'Torcedor Alviverde', '/art/avatars-full/team_pal.webp', 290000, 'Brasil', false],
  ['av_team_cor', 'Torcedor Alvinegro', '/art/avatars-full/team_cor.webp', 290000, 'Brasil', false],
  ['av_team_spfc', 'Torcedor Tricolor SP', '/art/avatars-full/team_spfc.webp', 290000, 'Brasil', false],
  ['av_team_bot', 'Torcedor Estrela Solitária', '/art/avatars-full/team_bot.webp', 290000, 'Brasil', false],
  ['av_team_flu', 'Torcedor Tricolor RJ', '/art/avatars-full/team_flu.webp', 290000, 'Brasil', false],
  ['av_team_vas', 'Torcedor Cruzmaltino', '/art/avatars-full/team_vas.webp', 290000, 'Brasil', false],
  ['av_team_gre', 'Torcedor Imortal Azul', '/art/avatars-full/team_gre.webp', 290000, 'Brasil', false],
  ['av_team_int', 'Torcedor Colorado', '/art/avatars-full/team_int.webp', 290000, 'Brasil', false],
  ['av_team_cru', 'Torcedor Celeste', '/art/avatars-full/team_cru.webp', 290000, 'Brasil', false],
  ['av_team_bah', 'Torcedor Esquadrão', '/art/avatars-full/team_bah.webp', 290000, 'Brasil', false],
  ['av_team_for', 'Torcedor Leão Tricolor', '/art/avatars-full/team_for.webp', 290000, 'Brasil', false],
  ['av_team_san', 'Torcedor Peixe', '/art/avatars-full/team_san.webp', 290000, 'Brasil', false],

  // Gala & Profissões
  ['av_gala_smoking', 'Smoking Black Tie', '/art/avatars-full/gala_smoking.webp', 410000, 'Gala', false],
  ['av_gala_vestido', 'Vestido de Gala', '/art/avatars-full/gala_vestido.webp', 410000, 'Gala', false],
  ['av_gala_poker_f', 'Dama do Poker', '/art/avatars-full/gala_poker_f.webp', 440000, 'Gala', false],
  ['av_prof_medico', 'Doutor Plantão', '/art/avatars-full/prof_medico.webp', 310000, 'Profissão', false],
  ['av_prof_chef', 'Chef Master', '/art/avatars-full/prof_chef.webp', 310000, 'Profissão', false],
  ['av_prof_piloto', 'Piloto de Avião', '/art/avatars-full/prof_piloto.webp', 350000, 'Profissão', false],
  ['av_prof_gamer', 'Pro Player Gamer', '/art/avatars-full/prof_gamer.webp', 360000, 'Profissão', false],
  ['av_prof_bombeiro', 'Herói Bombeiro', '/art/avatars-full/prof_bombeiro.webp', 340000, 'Profissão', false],
  ['av_prof_policial', 'Policial Tático', '/art/avatars-full/prof_policial.webp', 340000, 'Profissão', false],

  // Urbano & Perfis
  ['av_urb_praia_m', 'Estilo Praia Verão', '/art/avatars-full/urb_praia_m.webp', 0, 'Urbano', false],
  ['av_urb_jaqueta_m', 'Jaqueta Urbana', '/art/avatars-full/urb_jaqueta_m.webp', 0, 'Urbano', false],
  ['av_urb_street_m', 'Street Style', '/art/avatars-full/urb_street_m.webp', 220000, 'Urbano', false],
  ['av_urb_polo_m', 'Polo Clássico', '/art/avatars-full/urb_polo_m.webp', 0, 'Urbano', false],
  ['av_urb_sambista_m', 'Sambista Lapa', '/art/avatars-full/urb_sambista_m.webp', 280000, 'Brasil', false],
  ['av_urb_sertanejo_m', 'Sertanejo Raiz', '/art/avatars-full/urb_sertanejo_m.webp', 280000, 'Brasil', false],
  ['av_urb_gorro_f', 'Gorro Urbano', '/art/avatars-full/urb_gorro_f.webp', 0, 'Urbano', false],
  ['av_urb_afro_f', 'Estilo Afro Chic', '/art/avatars-full/urb_afro_f.webp', 0, 'Urbano', false],
  ['av_urb_fashion_f', 'Fashionista', '/art/avatars-full/urb_fashion_f.webp', 240000, 'Urbano', false],
  ['av_urb_esqui_f', 'Esquiadora Inverno', '/art/avatars-full/urb_esqui_f.webp', 290000, 'Inverno', false],
  ['av_urb_tropical_f', 'Tropical Brasil', '/art/avatars-full/urb_tropical_f.webp', 0, 'Brasil', false],
  ['av_urb_executiva_f', 'Executiva VIP', '/art/avatars-full/urb_executiva_f.webp', 280000, 'Urbano', false],
  ['av_perf_vovo_m', 'Vovô do Baralho', '/art/avatars-full/perf_vovo_m.webp', 0, 'Clássico', false],
  ['av_perf_vovo_f', 'Vovó do Bingo', '/art/avatars-full/perf_vovo_f.webp', 0, 'Clássico', false],
]

const COSTUME_ITEMS = COSTUME_LIST.map(([id, name, img, price, country, special], idx) =>
  mk(id, name, 'fantasias', 'costume', 'costume', price, 500 + idx, { img, country, special }),
)

export const AVATAR_CATALOG = [
  ...FACIAL_ITEMS,
  ...HAIR_ITEMS,
  ...CLOTHING_ITEMS,
  ...ACCESSORY_ITEMS,
  ...COSTUME_ITEMS,
]

export const AVATAR_BY_ID = new Map(AVATAR_CATALOG.map((item) => [item.id, item]))
export const COSTUME_BY_ID = new Map(COSTUME_ITEMS.map((item) => [item.id, item]))

export const MODULAR_SLOTS = [
  'skin',
  'brows',
  'eyes',
  'nose',
  'mouth',
  'beard',
  'hair',
  'shirt',
  'pants',
  'dress',
  'coat',
  'hat',
  'glasses',
  'neck',
  'shoes',
  'hand',
  'extra',
]

export const DEFAULT_AVATAR_CONFIG = {
  costume: 'av_kit_imperador_poker',
  skin: 'skin_5',
  brows: 'brow_classic',
  eyes: 'eye_blue',
  nose: 'nose_round',
  mouth: 'mouth_smile',
  beard: 'beard_none',
  hair: 'hair_short',
  hairColor: 'hc_black',
  shirt: 'shirt_br',
  pants: 'pants_jeans',
  dress: 'dress_none',
  coat: 'coat_none',
  hat: 'hat_none',
  glasses: 'glass_none',
  neck: 'neck_none',
  shoes: 'shoe_sneaker',
  hand: 'hand_none',
  extra: 'extra_none',
  bg: 'bg_ludi',
}

export function normalizeAvatarConfig(raw) {
  const out = { ...DEFAULT_AVATAR_CONFIG }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out

  // Compatibilidade automática com v4.3 ({ avatarId, bg })
  if (raw.avatarId && COSTUME_BY_ID.has(raw.avatarId) && raw.costume === undefined) {
    out.costume = raw.avatarId
  } else if (raw.costume && COSTUME_BY_ID.has(raw.costume)) {
    out.costume = raw.costume
  } else if (raw.costume === null) {
    out.costume = null
  }

  for (const slot of MODULAR_SLOTS) {
    const val = raw[slot]
    if (typeof val === 'string' && AVATAR_BY_ID.has(val) && AVATAR_BY_ID.get(val).slot === slot) {
      out[slot] = val
    }
  }

  if (typeof raw.hairColor === 'string' && HAIR_COLOR_BY_ID.has(raw.hairColor)) {
    out.hairColor = raw.hairColor
  }
  if (typeof raw.bg === 'string' && BG_BY_ID.has(raw.bg)) {
    out.bg = raw.bg
  }
  return out
}

export function equippedItemIds(cfg) {
  const norm = normalizeAvatarConfig(cfg)
  if (norm.costume) return [norm.costume]
  return MODULAR_SLOTS.map((s) => norm[s]).filter((id) => id && AVATAR_BY_ID.has(id))
}

export function sortCatalogItems(items, sortMode) {
  const list = [...items]
  switch (sortMode) {
    case 'az':
      return list.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
    case 'za':
      return list.sort((a, b) => b.name.localeCompare(a.name, 'pt-BR'))
    case 'newest':
      return list.sort((a, b) => (b.special ? 1 : 0) - (a.special ? 1 : 0) || a.order - b.order)
    case 'oldest':
      return list.sort((a, b) => b.order - a.order)
    case 'price_asc':
      return list.sort((a, b) => a.price - b.price || a.order - b.order)
    case 'price_desc':
      return list.sort((a, b) => b.price - a.price || a.order - b.order)
    default:
      return list
  }
}
