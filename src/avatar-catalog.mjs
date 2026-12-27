// Catálogo Oficial de 54 Avatares Ilustrados de Corpo Inteiro AAA — Jogaê v4.3
// Zero repetições: cada um dos 54 avatares possui arte exclusiva de corpo inteiro em HD transparente.

export const BG_OPTIONS = [
  { id: 'bg_violet', label: 'Roxo Clube', c1: '#5b21b6', c2: '#a78bfa' },
  { id: 'bg_royal', label: 'Azul Royal', c1: '#1d4ed8', c2: '#60a5fa' },
  { id: 'bg_wine', label: 'Vinho Estúdio', c1: '#4a192c', c2: '#9d174d' },
  { id: 'bg_gold', label: 'Ouro Nobre', c1: '#b45309', c2: '#fbbf24' },
  { id: 'bg_emerald', label: 'Esmeralda', c1: '#047857', c2: '#34d399' },
  { id: 'bg_midnight', label: 'Noite Estrelada', c1: '#0f172a', c2: '#334155' },
  { id: 'bg_pink', label: 'Rosa Tropical', c1: '#be185d', c2: '#f472b6' },
  { id: 'bg_cyan', label: 'Mar de Aracaju', c1: '#0e7490', c2: '#38bdf8' },
]

function item(id, category, name, fileKey, price, extra = {}) {
  return {
    id,
    category,
    name,
    img: `/art/avatars-full/${fileKey}.webp`,
    price,
    ...extra,
  }
}

export const AVATAR_CATALOG = [
  // =========================================================================
  // 1. FANTASIAS ÉPICAS & CLÁSSICAS (13 avatares de corpo inteiro)
  // =========================================================================
  item('av_kit_noel', 'fantasias', 'Papai Noel Estiloso', 'kit_noel', 0, { featured: true }),
  item('av_kit_mamae_noel', 'fantasias', 'Mamãe Noel Glam', 'kit_mamae_noel', 0, { featured: true }),
  item('av_kit_pirata', 'fantasias', 'Capitão Pirata', 'kit_pirata', 0, { featured: true }),
  item('av_kit_comandante', 'fantasias', 'Comandante Naval', 'kit_comandante', 180000, { featured: true }),
  item('av_kit_vampiro', 'fantasias', 'Conde Vampiro', 'kit_vampiro', 0, { featured: true }),
  item('av_kit_rei_vip', 'fantasias', 'Rei VIP Jogaê', 'kit_rei_vip', 320000, { featured: true }),
  item('av_kit_rainha_vip', 'fantasias', 'Rainha VIP Jogaê', 'kit_rainha_vip', 320000, { featured: true }),
  item('av_kit_tubarao', 'fantasias', 'Tubarão Divertido', 'kit_tubarao', 0, { featured: true }),
  item('av_kit_cientista', 'fantasias', 'Cientista Maluco', 'kit_cientista', 160000, { featured: true }),
  item('av_kit_anjo', 'fantasias', 'Anjo Dourado', 'kit_anjo', 250000, { featured: true }),
  item('av_kit_cangaceiro', 'fantasias', 'Cangaceiro Nordestino', 'kit_cangaceiro', 150000, { featured: true }),
  item('av_kit_heroi', 'fantasias', 'Super-Herói Royal', 'kit_heroi', 220000),
  item('av_kit_astronauta', 'fantasias', 'Astronauta Espacial', 'kit_astronauta', 260000),

  // =========================================================================
  // 2. FUTEBOL — SELEÇÃO BRASILEIRA (5 CORES) + SÉRIE A (13 CLUBES)
  // =========================================================================
  item('av_sel_amarela', 'times', 'Seleção Brasileira • Amarela', 'sel_amarela', 0, { featured: true }),
  item('av_sel_azul', 'times', 'Seleção Brasileira • Azul', 'sel_azul', 0, { featured: true }),
  item('av_sel_branca', 'times', 'Seleção Brasileira • Branca', 'sel_branca', 140000),
  item('av_sel_verde', 'times', 'Seleção Brasileira • Verde', 'sel_verde', 140000),
  item('av_sel_preta', 'times', 'Seleção Brasileira • Preta VIP', 'sel_preta', 220000, { featured: true }),
  item('av_team_fla', 'times', 'Flamengo • Rubro-Negro', 'team_fla', 120000, { featured: true }),
  item('av_team_pal', 'times', 'Palmeiras • Alviverde', 'team_pal', 120000),
  item('av_team_cor', 'times', 'Corinthians • Alvinegro', 'team_cor', 120000),
  item('av_team_spfc', 'times', 'São Paulo • Tricolor', 'team_spfc', 120000),
  item('av_team_bot', 'times', 'Botafogo • Estrela Solitária', 'team_bot', 120000),
  item('av_team_flu', 'times', 'Fluminense • Tricolor', 'team_flu', 120000),
  item('av_team_vas', 'times', 'Vasco • Cruzmaltino', 'team_vas', 120000),
  item('av_team_gre', 'times', 'Grêmio • Tricolor Gaúcho', 'team_gre', 120000),
  item('av_team_int', 'times', 'Internacional • Colorado', 'team_int', 120000),
  item('av_team_cru', 'times', 'Cruzeiro • Celeste', 'team_cru', 120000),
  item('av_team_bah', 'times', 'Bahia • Esquadrão Tricolor', 'team_bah', 120000, { featured: true }),
  item('av_team_for', 'times', 'Fortaleza • Leão Tricolor', 'team_for', 120000),
  item('av_team_san', 'times', 'Santos • Alvinegro Praiano', 'team_san', 120000),

  // =========================================================================
  // 3. GALA, VIP & PROFISSÕES (9 avatares de corpo inteiro)
  // =========================================================================
  item('av_gala_smoking', 'gala', 'Executivo Smoking VIP', 'gala_smoking', 0, { featured: true }),
  item('av_gala_vestido', 'gala', 'Diva Gala Dourada', 'gala_vestido', 0, { featured: true }),
  item('av_gala_poker_f', 'gala', 'Rainha do Poker', 'gala_poker_f', 190000, { featured: true }),
  item('av_prof_medico', 'profissoes', 'Médico Carismático', 'prof_medico', 95000),
  item('av_prof_chef', 'profissoes', 'Master Chef', 'prof_chef', 95000),
  item('av_prof_piloto', 'profissoes', 'Piloto de Aviação', 'prof_piloto', 130000),
  item('av_prof_gamer', 'profissoes', 'Gamer Neon RGB', 'prof_gamer', 150000, { featured: true }),
  item('av_prof_bombeiro', 'profissoes', 'Herói Bombeiro', 'prof_bombeiro', 120000),
  item('av_prof_policial', 'profissoes', 'Policial Tática', 'prof_policial', 120000),

  // =========================================================================
  // 4. URBANO, BRASIL & PERFIS (14 avatares de corpo inteiro)
  // =========================================================================
  item('av_urb_praia_m', 'urbano', 'Praiano Água de Coco', 'urb_praia_m', 0),
  item('av_urb_jaqueta_m', 'urbano', 'Urbano Jaqueta Mostarda', 'urb_jaqueta_m', 0),
  item('av_urb_street_m', 'urbano', 'Streetwear Corrente Ouro', 'urb_street_m', 85000),
  item('av_urb_polo_m', 'urbano', 'Estiloso Polo Preta', 'urb_polo_m', 85000),
  item('av_urb_sambista_m', 'urbano', 'Sambista do Pandeiro', 'urb_sambista_m', 95000, { featured: true }),
  item('av_urb_sertanejo_m', 'urbano', 'Sertanejo Raiz', 'urb_sertanejo_m', 95000),
  item('av_urb_gorro_f', 'urbano', 'Urbana Gorro & Jeans', 'urb_gorro_f', 0),
  item('av_urb_afro_f', 'urbano', 'Musa Afro Fitness', 'urb_afro_f', 0, { featured: true }),
  item('av_urb_fashion_f', 'urbano', 'Fashionista Salto Alto', 'urb_fashion_f', 85000),
  item('av_urb_esqui_f', 'urbano', 'Esquiadora Alpina', 'urb_esqui_f', 110000),
  item('av_urb_tropical_f', 'urbano', 'Praiana Tropical', 'urb_tropical_f', 0),
  item('av_urb_executiva_f', 'urbano', 'Executiva Moderna', 'urb_executiva_f', 90000),
  item('av_perf_vovo_m', 'urbano', 'Vovô Elegante', 'perf_vovo_m', 0),
  item('av_perf_vovo_f', 'urbano', 'Vovó Charmosa', 'perf_vovo_f', 0),
]

export const AVATAR_BY_ID = new Map(AVATAR_CATALOG.map((i) => [i.id, i]))
export const BG_BY_ID = new Map(BG_OPTIONS.map((b) => [b.id, b]))

export const DEFAULT_AVATAR_CONFIG = {
  avatarId: 'av_sel_amarela',
  bg: 'bg_violet',
}

export function normalizeAvatarConfig(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ...DEFAULT_AVATAR_CONFIG }
  const avatarId = AVATAR_BY_ID.has(raw.avatarId) ? raw.avatarId : DEFAULT_AVATAR_CONFIG.avatarId
  const bg = BG_BY_ID.has(raw.bg) ? raw.bg : DEFAULT_AVATAR_CONFIG.bg
  return { avatarId, bg }
}
