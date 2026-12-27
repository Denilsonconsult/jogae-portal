// Catálogo Oficial de 80 Avatares 3D Humanizados Exclusivos — Jogaê
// Regra absoluta: ZERO repetições — cada um dos 80 itens possui sua própria arte 3D exclusiva.

export const BG_OPTIONS = [
  { id: 'bg_royal', label: 'Azul Royal', c1: '#1d4ed8', c2: '#60a5fa' },
  { id: 'bg_gold', label: 'Ouro Nobre', c1: '#b45309', c2: '#fbbf24' },
  { id: 'bg_emerald', label: 'Esmeralda', c1: '#047857', c2: '#34d399' },
  { id: 'bg_violet', label: 'Roxo VIP', c1: '#6d28d9', c2: '#c084fc' },
  { id: 'bg_crimson', label: 'Rubi Real', c1: '#b91c1c', c2: '#f87171' },
  { id: 'bg_midnight', label: 'Noite Estrelada', c1: '#0f172a', c2: '#334155' },
  { id: 'bg_pink', label: 'Rosa Tropical', c1: '#be185d', c2: '#f472b6' },
  { id: 'bg_cyan', label: 'Mar de Aracaju', c1: '#0e7490', c2: '#38bdf8' },
]

function item(id, category, name, imgKey, price, extra = {}) {
  return {
    id,
    category,
    slot: 'avatarId',
    name,
    img: `/art/avatars-3d/${imgKey}.webp`,
    price,
    ...extra,
  }
}

export const AVATAR_CATALOG = [
  // ==========================================================================
  // 1. PELE & PERFIS BASE (10 avatares 3D gratuitos — todos diferentes)
  // ==========================================================================
  item('av_m_light', 'pele', 'Pele Clara • Masculino', 'm_light', 0, { color: '#f7d3ba' }),
  item('av_m_tan', 'pele', 'Pele Morena Clara • Masculino', 'm_tan', 0, { color: '#e2a97c' }),
  item('av_m_brown', 'pele', 'Pele Parda & Barba • Masculino', 'm_brown', 0, { color: '#a86a44' }),
  item('av_m_deep', 'pele', 'Pele Negra Retinta • Masculino', 'm_deep', 0, { color: '#5c331e' }),
  item('av_w_light', 'pele', 'Pele Clara • Feminino', 'w_light', 0, { color: '#f7d3ba' }),
  item('av_w_tan', 'pele', 'Pele Morena Dourada • Feminino', 'w_tan', 0, { color: '#d89b6e' }),
  item('av_w_brown', 'pele', 'Pele Parda Cacheada • Feminino', 'w_brown', 0, { color: '#9c603c' }),
  item('av_w_deep', 'pele', 'Pele Negra Tranças • Feminino', 'w_deep', 0, { color: '#5a311c' }),
  item('av_senior_w', 'pele', 'Vovó Simpática • Grisalho', 'senior_w', 0, { color: '#cbd5e1' }),
  item('av_senior_m', 'pele', 'Vovô Elegante • Grisalho', 'senior_m', 0, { color: '#cbd5e1' }),

  // ==========================================================================
  // 2. TIMES DA 1ª DIVISÃO & SELEÇÃO BRASILEIRA (26 avatares 3D exclusivos)
  // ==========================================================================
  // Seleção Brasileira em 5 cores
  item('av_sel_amarela', 'times', 'Seleção Brasileira • Amarela', 'sport_brasil', 250000, {
    color: '#facc15',
    color2: '#16a34a',
  }),
  item('av_sel_azul', 'times', 'Seleção Brasileira • Azul Royal', 'sel_azul', 250000, {
    color: '#1d4ed8',
    color2: '#facc15',
  }),
  item('av_sel_branca', 'times', 'Seleção Brasileira • Branca Clássica', 'sel_branca', 250000, {
    color: '#f8fafc',
    color2: '#16a34a',
  }),
  item('av_sel_verde', 'times', 'Seleção Brasileira • Verde Esmeralda', 'sel_verde', 280000, {
    color: '#15803d',
    color2: '#facc15',
  }),
  item('av_sel_preta', 'times', 'Seleção Brasileira • Preta Especial', 'sel_preta', 320000, {
    color: '#111827',
    color2: '#facc15',
  }),

  // Todos os 20 Times da 1ª Divisão do Brasileirão (Série A)
  item('av_team_fla', 'times', 'Flamengo • Rubro-Negro RJ', 'team_fla', 180000, {
    color: '#dc2626',
    color2: '#111827',
  }),
  item('av_team_pal', 'times', 'Palmeiras • Alviverde SP', 'team_pal', 180000, {
    color: '#15803d',
    color2: '#ffffff',
  }),
  item('av_team_spfc', 'times', 'São Paulo • Tricolor Paulista', 'team_spfc', 180000, {
    color: '#ffffff',
    color2: '#dc2626',
  }),
  item('av_team_cor', 'times', 'Corinthians • Alvinegro SP', 'team_cor', 180000, {
    color: '#ffffff',
    color2: '#111827',
  }),
  item('av_team_bot', 'times', 'Botafogo • Estrela Solitária RJ', 'team_bot', 180000, {
    color: '#111827',
    color2: '#ffffff',
  }),
  item('av_team_flu', 'times', 'Fluminense • Tricolor das Laranjeiras', 'team_flu', 180000, {
    color: '#881337',
    color2: '#15803d',
  }),
  item('av_team_vas', 'times', 'Vasco da Gama • Cruzmaltino RJ', 'team_vas', 180000, {
    color: '#ffffff',
    color2: '#111827',
  }),
  item('av_team_san', 'times', 'Santos • Alvinegro Praiano SP', 'team_san', 180000, {
    color: '#ffffff',
    color2: '#facc15',
  }),
  item('av_team_cam', 'times', 'Atlético-MG • Galo Alvinegro MG', 'team_cam', 180000, {
    color: '#111827',
    color2: '#ffffff',
  }),
  item('av_team_cru', 'times', 'Cruzeiro • Celeste Mineiro MG', 'team_cru', 180000, {
    color: '#1d4ed8',
    color2: '#ffffff',
  }),
  item('av_team_gre', 'times', 'Grêmio • Tricolor Gaúcho RS', 'team_gre', 180000, {
    color: '#0284c7',
    color2: '#111827',
  }),
  item('av_team_int', 'times', 'Internacional • Colorado RS', 'team_int', 180000, {
    color: '#dc2626',
    color2: '#ffffff',
  }),
  item('av_team_bah', 'times', 'Bahia • Esquadrão Tricolor BA', 'team_bah', 180000, {
    color: '#1d4ed8',
    color2: '#dc2626',
  }),
  item('av_team_for', 'times', 'Fortaleza • Leão Tricolor CE', 'team_for', 180000, {
    color: '#1d4ed8',
    color2: '#dc2626',
  }),
  item('av_team_vit', 'times', 'Vitória • Leão Rubro-Negro BA', 'team_vit', 180000, {
    color: '#dc2626',
    color2: '#111827',
  }),
  item('av_team_spo', 'times', 'Sport Recife • Leão da Ilha PE', 'team_spo', 180000, {
    color: '#dc2626',
    color2: '#facc15',
  }),
  item('av_team_cap', 'times', 'Athletico-PR • Furacão PR', 'team_cap', 180000, {
    color: '#dc2626',
    color2: '#111827',
  }),
  item('av_team_rbb', 'times', 'RB Bragantino • Massa Bruta SP', 'team_rbb', 180000, {
    color: '#ffffff',
    color2: '#dc2626',
  }),
  item('av_team_cea', 'times', 'Ceará • Vozão Alvinegro CE', 'team_cea', 180000, {
    color: '#111827',
    color2: '#ffffff',
  }),
  item('av_team_juv', 'times', 'Juventude • Papo Alviverde RS', 'team_juv', 180000, {
    color: '#16a34a',
    color2: '#ffffff',
  }),
  item('av_team_rubro_vert', 'times', 'Manto Rubro-Negro Listrado Vertical', 'sport_club', 150000, {
    color: '#dc2626',
    color2: '#111827',
  }),

  // ==========================================================================
  // 3. CABELOS, BARBAS & OLHOS (12 avatares 3D — cada corte/traço exclusivo)
  // ==========================================================================
  item('av_hair_bald', 'cabelos', 'Careca / Raspado Estiloso', 'hair_bald', 0),
  item('av_hair_mohawk', 'cabelos', 'Cabelo Moicano Moderno', 'hair_mohawk', 45000),
  item('av_hair_afro', 'cabelos', 'Cabelo Black Power Volumoso', 'hair_afro', 45000),
  item('av_hair_dreads', 'cabelos', 'Cabelo Dreadlocks Longos', 'hair_dreads', 65000),
  item('av_hair_red', 'cabelos', 'Cabelo Ruivo Longo Ondulado', 'hair_red', 55000),
  item('av_hair_bob', 'cabelos', 'Cabelo Chanel Preto com Franja', 'hair_bob', 55000),
  item('av_hair_pixie', 'cabelos', 'Cabelo Loiro Platinado Pixie', 'hair_pixie', 65000),
  item('av_hair_bun', 'cabelos', 'Cabelo Coque Alto Elegante', 'hair_bun', 50000),
  item('av_hair_blue', 'cabelos', 'Cabelo Azul Elétrico Urbano', 'hair_blue', 95000),
  item('av_face_beard', 'cabelos', 'Barba Cheia Estilizada', 'face_beard', 45000),
  item('av_face_mustache', 'cabelos', 'Bigode Retrô & Olhos Verdes', 'face_mustache', 55000),
  item('av_eyes_blue', 'cabelos', 'Olhos Azuis & Sardas', 'eyes_blue', 55000),

  // ==========================================================================
  // 4. DATAS COMEMORATIVAS & FANTASIAS (16 avatares 3D exclusivos)
  // ==========================================================================
  item('av_kit_santa', 'kits', 'Natal: Papai Noel', 'kit_santa', 450000),
  item('av_kit_mrs_santa', 'kits', 'Natal: Mamãe Noel', 'kit_mrs_santa', 450000),
  item('av_kit_elf', 'kits', 'Natal: Duende Ajudante', 'kit_elf', 320000),
  item('av_kit_carnival', 'kits', 'Carnaval: Destaque Dourado', 'kit_carnival', 520000),
  item('av_kit_junina', 'kits', 'São João: Caipira Arretado', 'kit_junina', 280000),
  item('av_kit_junina_f', 'kits', 'São João: Rainha da Quadrilha', 'kit_junina_f', 280000),
  item('av_kit_pirate', 'kits', 'Pirata dos Sete Mares', 'kit_pirate', 480000),
  item('av_kit_captain', 'kits', 'Capitão da Marinha', 'kit_captain', 550000),
  item('av_kit_vampire', 'kits', 'Vampiro Nobre', 'kit_vampire', 620000),
  item('av_kit_witch', 'kits', 'Bruxa das Estrelas', 'kit_witch', 420000),
  item('av_kit_king', 'kits', 'Rei Magnata VIP', 'kit_king', 950000),
  item('av_kit_queen', 'kits', 'Rainha Imperial VIP', 'vip_queen', 950000),
  item('av_kit_astronaut', 'kits', 'Astronauta Espacial', 'kit_astronaut', 750000),
  item('av_kit_hero', 'kits', 'Super-Herói Mascarado', 'kit_hero', 680000),
  item('av_kit_wizard', 'kits', 'Mago Feiticeiro', 'kit_wizard', 580000),
  item('av_kit_knight', 'kits', 'Cavaleiro Medieval', 'kit_knight', 640000),

  // ==========================================================================
  // 5. PROFISSÕES (9 avatares 3D exclusivos)
  // ==========================================================================
  item('av_prof_doctor', 'profissoes', 'Médica • Jaleco & Estetoscópio', 'prof_doctor', 160000),
  item('av_prof_chef', 'profissoes', 'Chef de Cozinha Master', 'prof_chef', 160000),
  item('av_prof_pilot', 'profissoes', 'Piloto de Aviação', 'prof_pilot', 240000),
  item('av_prof_fire', 'profissoes', 'Bombeiro Herói', 'prof_fire', 220000),
  item('av_prof_exec', 'profissoes', 'Executivo • Terno & Óculos', 'prof_exec', 220000),
  item('av_prof_police', 'profissoes', 'Policial • Farda Oficial', 'prof_police', 220000),
  item('av_prof_engineer', 'profissoes', 'Engenheira Civil • Capacete', 'prof_engineer', 190000),
  item('av_prof_lawyer', 'profissoes', 'Advogada • Blazer & Óculos', 'prof_lawyer', 210000),
  item('av_prof_dj', 'profissoes', 'DJ / Músico • Fones Studio', 'prof_dj', 230000),

  // ==========================================================================
  // 6. VESTUÁRIO & ACESSÓRIOS (7 avatares 3D exclusivos)
  // ==========================================================================
  item('av_style_cool_m', 'estilos', 'Óculos Aviador & Jaqueta Jeans', 'style_cool_m', 120000),
  item('av_style_summer_w', 'estilos', 'Chapéu de Praia & Óculos Escuros', 'style_summer_w', 120000),
  item('av_style_gala_w', 'estilos', 'Vestido de Gala & Colar de Pérolas', 'style_gala_w', 260000),
  item('av_style_gamer', 'estilos', 'Gamer Pro • Headset Neon', 'style_gamer', 190000),
  item('av_style_cap', 'estilos', 'Streetwear • Boné & Moletom', 'style_cap', 110000),
  item('av_style_biker', 'estilos', 'Jaqueta de Couro Rock', 'style_biker', 150000),
  item('av_style_bowtie', 'estilos', 'Social • Gravata Borboleta & Suspensório', 'style_bowtie', 140000),
]

export const AVATAR_BY_ID = new Map(AVATAR_CATALOG.map((i) => [i.id, i]))

export const DEFAULT_AVATAR_CONFIG = {
  avatarId: 'av_m_tan',
  bg: 'bg_royal',
}

const backgrounds = new Set(BG_OPTIONS.map((bg) => bg.id))

// Perfis antigos podem apontar para artes ou cores que já saíram do catálogo.
export function normalizeAvatarConfig(raw) {
  return {
    avatarId: AVATAR_BY_ID.has(raw?.avatarId) ? raw.avatarId : DEFAULT_AVATAR_CONFIG.avatarId,
    bg: backgrounds.has(raw?.bg) ? raw.bg : DEFAULT_AVATAR_CONFIG.bg,
  }
}
