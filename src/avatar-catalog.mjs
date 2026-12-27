// Catálogo Modular de Avatares de Corpo Inteiro — Jogaê v4.2
// Proporção estilizada de corpo inteiro (masculino e feminino), 25 times/Seleção, fantasias, roupas, cabelos, olhos, chapéus e pets.

export const BG_OPTIONS = [
  { id: 'bg_violet', label: 'Roxo Clube', c1: '#5b21b6', c2: '#a78bfa' },
  { id: 'bg_royal', label: 'Azul Royal', c1: '#1d4ed8', c2: '#60a5fa' },
  { id: 'bg_wine', label: 'Vinho Estúdio', c1: '#4a192c', c2: '#831843' },
  { id: 'bg_gold', label: 'Ouro Nobre', c1: '#b45309', c2: '#fbbf24' },
  { id: 'bg_emerald', label: 'Esmeralda', c1: '#047857', c2: '#34d399' },
  { id: 'bg_midnight', label: 'Noite Estrelada', c1: '#0f172a', c2: '#334155' },
  { id: 'bg_pink', label: 'Rosa Tropical', c1: '#be185d', c2: '#f472b6' },
  { id: 'bg_cyan', label: 'Mar de Aracaju', c1: '#0e7490', c2: '#38bdf8' },
]

export const SKIN_TONES = [
  { id: 'skin_porcelain', name: 'Pele Clara', color: '#fde0c8', shade: '#e5b38d' },
  { id: 'skin_peach', name: 'Pele Rosada', color: '#f6c5a0', shade: '#d9986d' },
  { id: 'skin_warm', name: 'Morena Clara', color: '#e2a374', shade: '#be7b4a' },
  { id: 'skin_golden', name: 'Morena Dourada', color: '#c88253', shade: '#9f5d32' },
  { id: 'skin_brown', name: 'Pele Parda', color: '#a5623a', shade: '#7d4423' },
  { id: 'skin_bronze', name: 'Bronzeada', color: '#8a4c2a', shade: '#633216' },
  { id: 'skin_deep', name: 'Pele Negra', color: '#6b3a22', shade: '#482311' },
  { id: 'skin_ebony', name: 'Negra Retinta', color: '#4b2615', shade: '#2f150a' },
]

export const SKIN_BY_ID = new Map(SKIN_TONES.map((s) => [s.id, s]))

function item(id, category, slot, name, price, extra = {}) {
  return { id, category, slot, name, price, ...extra }
}

export const AVATAR_CATALOG = [
  // =========================================================================
  // 1. FANTASIAS COMPLETAS DE CORPO INTEIRO
  // =========================================================================
  item('costume_santa', 'fantasias', 'costume', 'Noel de Gala', 0, {
    featured: true,
    c1: '#dc2626',
    c2: '#ffffff',
  }),
  item('costume_shark', 'fantasias', 'costume', 'Tubarão Divertido', 0, {
    featured: true,
    c1: '#64748b',
    c2: '#e2e8f0',
  }),
  item('costume_angel', 'fantasias', 'costume', 'Anjo Dourado', 240000, {
    featured: true,
    c1: '#facc15',
    c2: '#fef08a',
  }),
  item('costume_scientist', 'fantasias', 'costume', 'Cientista Maluco', 160000, {
    featured: true,
    c1: '#f8fafc',
    c2: '#b45309',
  }),
  item('costume_pirate', 'fantasias', 'costume', 'Pirata dos Mares', 0, {
    featured: true,
    c1: '#7c2d12',
    c2: '#dc2626',
  }),
  item('costume_captain', 'fantasias', 'costume', 'Comandante Naval', 180000, {
    featured: true,
    c1: '#f8fafc',
    c2: '#eab308',
  }),
  item('costume_vampire', 'fantasias', 'costume', 'Conde Vampiro', 0, {
    featured: true,
    c1: '#1e1b4b',
    c2: '#b91c1c',
  }),
  item('costume_king', 'fantasias', 'costume', 'Rei / Rainha VIP', 350000, {
    c1: '#7e22ce',
    c2: '#fbbf24',
  }),
  item('costume_ski', 'fantasias', 'costume', 'Esquiador Alpino', 170000, {
    c1: '#1d4ed8',
    c2: '#f8fafc',
  }),
  item('costume_cangaceiro', 'fantasias', 'costume', 'Cangaceiro Nordestino', 150000, {
    featured: true,
    c1: '#92400e',
    c2: '#f59e0b',
  }),

  // =========================================================================
  // 2. FUTEBOL — SELEÇÃO BRASILEIRA (5 CORES) + 20 TIMES DA 1ª DIVISÃO
  // =========================================================================
  item('kit_sel_amarela', 'times', 'outfit', 'Seleção Brasileira • Amarela', 0, {
    featured: true,
    jersey: true,
    pattern: 'solid',
    c1: '#facc15',
    c2: '#16a34a',
    shorts: '#1d4ed8',
    num: '10',
  }),
  item('kit_sel_azul', 'times', 'outfit', 'Seleção Brasileira • Azul', 120000, {
    jersey: true,
    pattern: 'solid',
    c1: '#1d4ed8',
    c2: '#facc15',
    shorts: '#ffffff',
    num: '10',
  }),
  item('kit_sel_branca', 'times', 'outfit', 'Seleção Brasileira • Branca', 120000, {
    jersey: true,
    pattern: 'solid',
    c1: '#f8fafc',
    c2: '#1d4ed8',
    shorts: '#1d4ed8',
    num: '9',
  }),
  item('kit_sel_verde', 'times', 'outfit', 'Seleção Brasileira • Verde', 140000, {
    jersey: true,
    pattern: 'solid',
    c1: '#15803d',
    c2: '#facc15',
    shorts: '#facc15',
    num: '7',
  }),
  item('kit_sel_preta', 'times', 'outfit', 'Seleção Brasileira • Preta', 180000, {
    jersey: true,
    pattern: 'solid',
    c1: '#111827',
    c2: '#facc15',
    shorts: '#111827',
    num: '11',
  }),
  item('kit_fla', 'times', 'outfit', 'Flamengo • Rubro-Negro', 90000, {
    featured: true,
    jersey: true,
    pattern: 'hstripes',
    c1: '#dc2626',
    c2: '#111827',
    shorts: '#ffffff',
    num: '10',
  }),
  item('kit_pal', 'times', 'outfit', 'Palmeiras • Alviverde', 90000, {
    jersey: true,
    pattern: 'solid',
    c1: '#15803d',
    c2: '#ffffff',
    shorts: '#ffffff',
    num: '7',
  }),
  item('kit_spfc', 'times', 'outfit', 'São Paulo • Tricolor', 90000, {
    jersey: true,
    pattern: 'chestband',
    c1: '#ffffff',
    c2: '#dc2626',
    c3: '#111827',
    shorts: '#ffffff',
    num: '9',
  }),
  item('kit_cor', 'times', 'outfit', 'Corinthians • Alvinegro', 90000, {
    jersey: true,
    pattern: 'solid',
    c1: '#ffffff',
    c2: '#111827',
    shorts: '#111827',
    num: '8',
  }),
  item('kit_bot', 'times', 'outfit', 'Botafogo • Estrela Solitária', 90000, {
    jersey: true,
    pattern: 'vstripes',
    c1: '#111827',
    c2: '#ffffff',
    shorts: '#111827',
    num: '7',
  }),
  item('kit_flu', 'times', 'outfit', 'Fluminense • Tricolor', 90000, {
    jersey: true,
    pattern: 'vstripes',
    c1: '#881337',
    c2: '#15803d',
    shorts: '#ffffff',
    num: '10',
  }),
  item('kit_vas', 'times', 'outfit', 'Vasco • Cruzmaltino', 90000, {
    jersey: true,
    pattern: 'sash',
    c1: '#ffffff',
    c2: '#111827',
    shorts: '#111827',
    num: '10',
  }),
  item('kit_san', 'times', 'outfit', 'Santos • Alvinegro Praiano', 90000, {
    jersey: true,
    pattern: 'solid',
    c1: '#ffffff',
    c2: '#facc15',
    shorts: '#ffffff',
    num: '10',
  }),
  item('kit_cam', 'times', 'outfit', 'Atlético-MG • Galo', 90000, {
    jersey: true,
    pattern: 'vstripes',
    c1: '#111827',
    c2: '#ffffff',
    shorts: '#111827',
    num: '7',
  }),
  item('kit_cru', 'times', 'outfit', 'Cruzeiro • Celeste', 90000, {
    jersey: true,
    pattern: 'solid',
    c1: '#1d4ed8',
    c2: '#ffffff',
    shorts: '#ffffff',
    num: '10',
  }),
  item('kit_gre', 'times', 'outfit', 'Grêmio • Tricolor Gaúcho', 90000, {
    jersey: true,
    pattern: 'vstripes',
    c1: '#0284c7',
    c2: '#111827',
    shorts: '#111827',
    num: '9',
  }),
  item('kit_int', 'times', 'outfit', 'Internacional • Colorado', 90000, {
    jersey: true,
    pattern: 'solid',
    c1: '#dc2626',
    c2: '#ffffff',
    shorts: '#ffffff',
    num: '10',
  }),
  item('kit_bah', 'times', 'outfit', 'Bahia • Esquadrão', 90000, {
    jersey: true,
    pattern: 'vstripes',
    c1: '#1d4ed8',
    c2: '#dc2626',
    shorts: '#1d4ed8',
    num: '10',
  }),
  item('kit_for', 'times', 'outfit', 'Fortaleza • Leão', 90000, {
    jersey: true,
    pattern: 'hstripes',
    c1: '#1d4ed8',
    c2: '#dc2626',
    shorts: '#1d4ed8',
    num: '9',
  }),
  item('kit_vit', 'times', 'outfit', 'Vitória • Leão da Barra', 90000, {
    jersey: true,
    pattern: 'hstripes',
    c1: '#dc2626',
    c2: '#111827',
    shorts: '#111827',
    num: '11',
  }),
  item('kit_spt', 'times', 'outfit', 'Sport Recife • Leão da Ilha', 90000, {
    jersey: true,
    pattern: 'hstripes',
    c1: '#b91c1c',
    c2: '#111827',
    shorts: '#111827',
    num: '10',
  }),
  item('kit_cea', 'times', 'outfit', 'Ceará • Vozão', 90000, {
    jersey: true,
    pattern: 'vstripes',
    c1: '#111827',
    c2: '#ffffff',
    shorts: '#111827',
    num: '9',
  }),
  item('kit_rbb', 'times', 'outfit', 'RB Bragantino • Massa Bruta', 90000, {
    jersey: true,
    pattern: 'solid',
    c1: '#ffffff',
    c2: '#dc2626',
    shorts: '#dc2626',
    num: '10',
  }),
  item('kit_juv', 'times', 'outfit', 'Juventude • Papo', 90000, {
    jersey: true,
    pattern: 'vstripes',
    c1: '#16a34a',
    c2: '#ffffff',
    shorts: '#16a34a',
    num: '8',
  }),
  item('kit_mir', 'times', 'outfit', 'Mirassol • Leão Amarelo', 90000, {
    jersey: true,
    pattern: 'solid',
    c1: '#facc15',
    c2: '#15803d',
    shorts: '#15803d',
    num: '10',
  }),

  // =========================================================================
  // 3. ROUPAS, GALA & PROFISSÕES
  // =========================================================================
  item('outfit_smoking', 'roupas', 'outfit', 'Smoking Gala VIP', 0, {
    featured: true,
    c1: '#111827',
    c2: '#ffffff',
    shorts: '#0f172a',
    style: 'smoking',
  }),
  item('outfit_gala_dress', 'roupas', 'outfit', 'Vestido de Gala Dourado', 0, {
    featured: true,
    c1: '#f8fafc',
    c2: '#eab308',
    shorts: '#f8fafc',
    style: 'dress',
  }),
  item('outfit_jacket_gold', 'roupas', 'outfit', 'Jaqueta Caramelo Urbana', 0, {
    c1: '#d97706',
    c2: '#78350f',
    shorts: '#1e293b',
    style: 'jacket',
  }),
  item('outfit_beach_tank', 'roupas', 'outfit', 'Regata Verão & Bermuda', 0, {
    c1: '#f59e0b',
    c2: '#fde047',
    shorts: '#111827',
    style: 'tank',
  }),
  item('outfit_sport_red', 'roupas', 'outfit', 'Agasalho Esportivo Rubi', 65000, {
    c1: '#dc2626',
    c2: '#f97316',
    shorts: '#111827',
    style: 'sport',
  }),
  item('outfit_doctor', 'roupas', 'outfit', 'Jaleco Médico', 95000, {
    c1: '#f8fafc',
    c2: '#0284c7',
    shorts: '#0369a1',
    style: 'doctor',
  }),
  item('outfit_street_green', 'roupas', 'outfit', 'Urbano Verde & Jeans', 55000, {
    c1: '#3f6212',
    c2: '#84cc16',
    shorts: '#292524',
    style: 'casual',
  }),
  item('outfit_gamer', 'roupas', 'outfit', 'Moletom Gamer Neon', 110000, {
    c1: '#581c87',
    c2: '#22d3ee',
    shorts: '#1e1b4b',
    style: 'hoodie',
  }),

  // =========================================================================
  // 4. CABELOS & BARBAS (12 ESTILOS)
  // =========================================================================
  item('hair_spiky_blonde', 'cabelos', 'hair', 'Topete Loiro Platinado', 0, { style: 'spiky', color: '#fef08a' }),
  item('hair_short_dark', 'cabelos', 'hair', 'Curto Elegante Preto', 0, { style: 'short', color: '#18181b' }),
  item('hair_long_dark', 'cabelos', 'hair', 'Longo Ondulado Castanho', 0, { style: 'long', color: '#3b2417' }),
  item('hair_afro', 'cabelos', 'hair', 'Black Power / Afro', 0, { style: 'afro', color: '#18181b' }),
  item('hair_ponytail', 'cabelos', 'hair', 'Rabo de Cavalo Alto', 0, { style: 'ponytail', color: '#27170d' }),
  item('hair_blonde_long', 'cabelos', 'hair', 'Loiro Longo Radiante', 45000, { style: 'long', color: '#facc15' }),
  item('hair_red_wave', 'cabelos', 'hair', 'Ruivo Estilizado', 50000, { style: 'curly', color: '#c2410c' }),
  item('hair_silver_long', 'cabelos', 'hair', 'Platinado Longo', 60000, { style: 'long', color: '#e2e8f0' }),
  item('hair_beard_brown', 'cabelos', 'hair', 'Castanho com Cavanhaque', 0, { style: 'short', color: '#451a03', beard: true }),
  item('hair_beard_dark', 'cabelos', 'hair', 'Preto com Barba Cheia', 35000, { style: 'short', color: '#18181b', beard: true }),
  item('hair_mohawk', 'cabelos', 'hair', 'Moicano Azul Neon', 75000, { style: 'mohawk', color: '#0ea5e9' }),
  item('hair_mad', 'cabelos', 'hair', 'Arrepiado Cientista', 55000, { style: 'mad', color: '#d6d3d1' }),

  // =========================================================================
  // 5. OLHOS & ÓCULOS
  // =========================================================================
  item('eyes_blue', 'olhos', 'eyes', 'Olhos Azuis Expressivos', 0, { color: '#2563eb' }),
  item('eyes_brown', 'olhos', 'eyes', 'Olhos Castanhos', 0, { color: '#451a03' }),
  item('eyes_green', 'olhos', 'eyes', 'Olhos Verdes Esmeralda', 0, { color: '#16a34a' }),
  item('eyes_amber', 'olhos', 'eyes', 'Olhos Mel Dourado', 35000, { color: '#d97706' }),
  item('eyes_shades', 'olhos', 'eyes', 'Óculos Escuros VIP', 65000, { color: '#111827', glasses: 'shades' }),
  item('eyes_nerd', 'olhos', 'eyes', 'Óculos Estilizado', 45000, { color: '#1d4ed8', glasses: 'round' }),

  // =========================================================================
  // 6. CHAPÉUS & ACESSÓRIOS
  // =========================================================================
  item('hat_none', 'chapeus', 'hat', 'Sem Chapéu', 0, { style: 'none' }),
  item('hat_beanie', 'chapeus', 'hat', 'Gorro Urbano Cinza', 0, { style: 'beanie', c1: '#475569', c2: '#94a3b8' }),
  item('hat_cap_blue', 'chapeus', 'hat', 'Boné Jogaê Royal', 40000, { style: 'cap', c1: '#1d4ed8', c2: '#fbbf24' }),
  item('hat_crown', 'chapeus', 'hat', 'Coroa Dourada VIP', 160000, { style: 'crown', c1: '#fbbf24', c2: '#dc2626' }),
  item('hat_halo', 'chapeus', 'hat', 'Auréola Luminosa', 90000, { style: 'halo', c1: '#fef08a', c2: '#f59e0b' }),
  item('hat_headset', 'chapeus', 'hat', 'Headset Gamer RGB', 95000, { style: 'headset', c1: '#1e293b', c2: '#22d3ee' }),

  // =========================================================================
  // 7. PETS COMPANHEIROS (NO CHÃO AO LADO DO AVATAR)
  // =========================================================================
  item('pet_none', 'pets', 'pet', 'Sem Pet', 0, { emoji: '' }),
  item('pet_lion', 'pets', 'pet', 'Leãozinho Real', 120000, { emoji: '🦁' }),
  item('pet_panda', 'pets', 'pet', 'Panda do Bambu', 110000, { emoji: '🐼' }),
  item('pet_bunny', 'pets', 'pet', 'Coelhinho da Sorte', 0, { emoji: '🐇' }),
  item('pet_gator', 'pets', 'pet', 'Jacaré do Pantanal', 130000, { emoji: '🐊' }),
  item('pet_macaw', 'pets', 'pet', 'Arara Brasileira', 140000, { emoji: '🦜' }),
]

export const AVATAR_BY_ID = new Map(AVATAR_CATALOG.map((i) => [i.id, i]))
export const BG_BY_ID = new Map(BG_OPTIONS.map((b) => [b.id, b]))

export const DEFAULT_AVATAR_CONFIG = {
  body: 'male', // 'male' | 'female'
  skin: 'skin_warm',
  eyes: 'eyes_blue',
  hair: 'hair_spiky_blonde',
  outfit: 'kit_sel_amarela',
  hat: 'hat_none',
  costume: null,
  pet: 'pet_none',
  bg: 'bg_violet',
}

const LEGACY_MAP = {
  av_m_light: { body: 'male', skin: 'skin_porcelain', hair: 'hair_short_dark', outfit: 'outfit_smoking' },
  av_m_tan: { body: 'male', skin: 'skin_warm', hair: 'hair_spiky_blonde', outfit: 'kit_sel_amarela' },
  av_m_brown: { body: 'male', skin: 'skin_brown', hair: 'hair_beard_dark', outfit: 'outfit_jacket_gold' },
  av_m_deep: { body: 'male', skin: 'skin_deep', hair: 'hair_afro', outfit: 'outfit_beach_tank' },
  av_w_light: { body: 'female', skin: 'skin_porcelain', hair: 'hair_long_dark', outfit: 'outfit_gala_dress' },
  av_w_tan: { body: 'female', skin: 'skin_golden', hair: 'hair_blonde_long', outfit: 'outfit_gala_dress' },
  av_w_brown: { body: 'female', skin: 'skin_brown', hair: 'hair_ponytail', outfit: 'outfit_sport_red' },
  av_w_deep: { body: 'female', skin: 'skin_ebony', hair: 'hair_afro', outfit: 'outfit_sport_red' },
  av_sel_amarela: { outfit: 'kit_sel_amarela' },
  av_team_fla: { outfit: 'kit_fla' },
  av_kit_pirate: { costume: 'costume_pirate' },
  av_kit_santa: { costume: 'costume_santa' },
  av_prof_doctor: { outfit: 'outfit_doctor' },
}

export function normalizeAvatarConfig(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ...DEFAULT_AVATAR_CONFIG }
  const legacy = raw.avatarId && LEGACY_MAP[raw.avatarId] ? LEGACY_MAP[raw.avatarId] : {}
  const src = { ...DEFAULT_AVATAR_CONFIG, ...legacy, ...raw }

  const body = src.body === 'female' ? 'female' : 'male'
  const skin = SKIN_BY_ID.has(src.skin) ? src.skin : DEFAULT_AVATAR_CONFIG.skin
  const eyes = AVATAR_BY_ID.get(src.eyes)?.slot === 'eyes' ? src.eyes : DEFAULT_AVATAR_CONFIG.eyes
  const hair = AVATAR_BY_ID.get(src.hair)?.slot === 'hair' ? src.hair : DEFAULT_AVATAR_CONFIG.hair
  const outfit = AVATAR_BY_ID.get(src.outfit)?.slot === 'outfit' ? src.outfit : DEFAULT_AVATAR_CONFIG.outfit
  const hat = AVATAR_BY_ID.get(src.hat)?.slot === 'hat' ? src.hat : DEFAULT_AVATAR_CONFIG.hat
  const costume = src.costume && AVATAR_BY_ID.get(src.costume)?.slot === 'costume' ? src.costume : null
  const pet = AVATAR_BY_ID.get(src.pet)?.slot === 'pet' ? src.pet : DEFAULT_AVATAR_CONFIG.pet
  const bg = BG_BY_ID.has(src.bg) ? src.bg : DEFAULT_AVATAR_CONFIG.bg

  return { body, skin, eyes, hair, outfit, hat, costume, pet, bg }
}

export function equippedItemIds(config) {
  const c = normalizeAvatarConfig(config)
  return [c.eyes, c.hair, c.outfit, c.hat, c.costume, c.pet].filter(Boolean)
}
