// Catálogo Jogaê v5.3.0 — 84 Avatares Originais 2.5D em Alta Definição (100% Arte de Estúdio, zero SVG)

export const MAIN_TABS = [
  { id: 'especial', label: 'DESTAQUES', icon: 'star', storeOnly: true },
  { id: 'mundo', label: 'EGITO & MUNDO', icon: 'globe' },
  { id: 'brasil', label: 'BRASIL', icon: 'brasil' },
  { id: 'times', label: 'TIMES', icon: 'shirt' },
  { id: 'vip', label: 'VIP & PALCO', icon: 'crown' },
  { id: 'fantasias', label: 'FANTASIAS', icon: 'costume' },
]

export const BG_OPTIONS = [
  { id: 'bg_ludi', name: 'Crachá Clássico', c1: '#eef3ff', c2: '#d4e1ff' },
  { id: 'bg_violet', name: 'Roxo Real', c1: '#7c3aed', c2: '#312e81' },
  { id: 'bg_gold', name: 'Ouro Egito', c1: '#f59e0b', c2: '#78350f' },
  { id: 'bg_emerald', name: 'Verde Brasil', c1: '#10b981', c2: '#064e3b' },
  { id: 'bg_crimson', name: 'Rubi VIP', c1: '#e11d48', c2: '#4c0519' },
  { id: 'bg_ocean', name: 'Azul Oceano', c1: '#0284c7', c2: '#0f172a' },
  { id: 'bg_sunset', name: 'Pôr do Sol', c1: '#f97316', c2: '#701a75' },
  { id: 'bg_obsidian', name: 'Noite Estrelada', c1: '#334155', c2: '#0f172a' },
]

export const BG_BY_ID = new Map(BG_OPTIONS.map((b) => [b.id, b]))

// [id, nome, imagem .webp, preco, categoria, pais/tag, destaque]
const RAW_AVATARS = [
  // VIP, Cassino, Palco & Futuro (Coleção Master)
  ['av_kit_imperador_poker', 'Imperador do Poker', '/art/avatars-full/kit_imperador_poker.webp', 0, 'vip', 'Jogaê VIP', true],
  ['av_kit_dama_copas', 'Rainha de Copas', '/art/avatars-full/kit_dama_copas.webp', 690000, 'vip', 'Jogaê VIP', true],
  ['av_kit_mago_fichas', 'Mago das Fichas', '/art/avatars-full/kit_mago_fichas.webp', 0, 'vip', 'Jogaê VIP', true],
  ['av_kit_mestre_domino', 'Mestre do Tabuleiro', '/art/avatars-full/kit_mestre_domino.webp', 580000, 'vip', 'Jogaê VIP', true],
  ['av_kit_dj_estrela', 'DJ Estrela do Palco', '/art/avatars-full/kit_dj_estrela.webp', 540000, 'vip', 'Palco', true],
  ['av_kit_cyber_hacker', 'Cyber Hacker Neon', '/art/avatars-full/kit_cyber_hacker.webp', 620000, 'vip', 'Futuro', true],
  ['av_kit_rei_vip', 'Rei VIP Coroa', '/art/avatars-full/kit_rei_vip.webp', 750000, 'vip', 'VIP', true],
  ['av_kit_rainha_vip', 'Rainha VIP Ouro', '/art/avatars-full/kit_rainha_vip.webp', 750000, 'vip', 'VIP', false],
  ['av_gala_smoking', 'Smoking Black Tie', '/art/avatars-full/gala_smoking.webp', 410000, 'vip', 'Gala', false],
  ['av_gala_vestido', 'Vestido de Gala', '/art/avatars-full/gala_vestido.webp', 410000, 'vip', 'Gala', false],
  ['av_gala_poker_f', 'Dama do Poker', '/art/avatars-full/gala_poker_f.webp', 440000, 'vip', 'Gala', false],
  ['av_kit_piloto_f1', 'Piloto Campeão F1', '/art/avatars-full/kit_piloto_f1.webp', 590000, 'vip', 'Corrida', false],
  ['av_kit_chef_real', 'Chef Confeiteiro', '/art/avatars-full/kit_chef_real.webp', 420000, 'vip', 'Gourmet', false],
  ['av_prof_gamer', 'Pro Player Gamer', '/art/avatars-full/prof_gamer.webp', 360000, 'vip', 'Gamer', false],
  ['av_prof_medico', 'Doutor Plantão', '/art/avatars-full/prof_medico.webp', 310000, 'vip', 'Profissão', false],
  ['av_prof_chef', 'Chef Master', '/art/avatars-full/prof_chef.webp', 310000, 'vip', 'Profissão', false],
  ['av_prof_piloto', 'Piloto de Avião', '/art/avatars-full/prof_piloto.webp', 350000, 'vip', 'Profissão', false],
  ['av_prof_bombeiro', 'Herói Bombeiro', '/art/avatars-full/prof_bombeiro.webp', 340000, 'vip', 'Profissão', false],
  ['av_prof_policial', 'Policial Tático', '/art/avatars-full/prof_policial.webp', 340000, 'vip', 'Profissão', false],

  // Egito & Culturas do Mundo
  ['av_kit_farao', 'Faraó Egípcio', '/art/avatars-full/kit_farao.webp', 0, 'mundo', 'Egito', true],
  ['av_kit_cleopatra', 'Rainha Cleópatra', '/art/avatars-full/kit_cleopatra.webp', 490000, 'mundo', 'Egito', true],
  ['av_kit_anubis', 'Guerreiro Anúbis', '/art/avatars-full/kit_anubis.webp', 680000, 'mundo', 'Egito', true],
  ['av_kit_explorador_egito', 'Caçador Pirâmides', '/art/avatars-full/kit_explorador_egito.webp', 510000, 'mundo', 'Egito', true],
  ['av_kit_ninja', 'Ninja Sombrio', '/art/avatars-full/kit_ninja.webp', 0, 'mundo', 'Japão', true],
  ['av_kit_samurai', 'Samurai Imperial', '/art/avatars-full/kit_samurai.webp', 590000, 'mundo', 'Japão', true],
  ['av_kit_gueixa', 'Gueixa Floral', '/art/avatars-full/kit_gueixa.webp', 480000, 'mundo', 'Japão', false],
  ['av_kit_gladiador', 'Gladiador Romano', '/art/avatars-full/kit_gladiador.webp', 540000, 'mundo', 'Itália', false],
  ['av_kit_viking', 'Viking Nórdico', '/art/avatars-full/kit_viking.webp', 520000, 'mundo', 'Noruega', false],
  ['av_kit_mariachi', 'Mariachi Mexicano', '/art/avatars-full/kit_mariachi.webp', 460000, 'mundo', 'México', false],
  ['av_kit_sheik', 'Sheik Árabe', '/art/avatars-full/kit_sheik.webp', 550000, 'mundo', 'Arábia', false],
  ['av_kit_guarda_real', 'Guarda Real UK', '/art/avatars-full/kit_guarda_real.webp', 490000, 'mundo', 'Inglaterra', false],
  ['av_kit_kungfu', 'Mestre Kung Fu', '/art/avatars-full/kit_kungfu.webp', 470000, 'mundo', 'China', false],

  // Lendas do Brasil & Urbano
  ['av_kit_carnaval', 'Rainha do Carnaval', '/art/avatars-full/kit_carnaval.webp', 0, 'brasil', 'Brasil', true],
  ['av_kit_cangaceira', 'Cangaceira Guerreira', '/art/avatars-full/kit_cangaceira.webp', 460000, 'brasil', 'Brasil', true],
  ['av_kit_capoeira', 'Mestre Capoeira', '/art/avatars-full/kit_capoeira.webp', 0, 'brasil', 'Brasil', true],
  ['av_kit_amazonia', 'Guardiã Amazônia', '/art/avatars-full/kit_amazonia.webp', 520000, 'brasil', 'Brasil', true],
  ['av_kit_gaucho', 'Gaúcho Campeiro', '/art/avatars-full/kit_gaucho.webp', 440000, 'brasil', 'Brasil', false],
  ['av_kit_baiana', 'Baiana de Luxo', '/art/avatars-full/kit_baiana.webp', 440000, 'brasil', 'Brasil', false],
  ['av_kit_cangaceiro', 'Cangaceiro Raiz', '/art/avatars-full/kit_cangaceiro.webp', 0, 'brasil', 'Brasil', false],
  ['av_kit_surfista', 'Surfista Campeão', '/art/avatars-full/kit_surfista.webp', 390000, 'brasil', 'Brasil', false],
  ['av_urb_sambista_m', 'Sambista Lapa', '/art/avatars-full/urb_sambista_m.webp', 280000, 'brasil', 'Brasil', false],
  ['av_urb_sertanejo_m', 'Sertanejo Raiz', '/art/avatars-full/urb_sertanejo_m.webp', 280000, 'brasil', 'Brasil', false],
  ['av_urb_tropical_f', 'Tropical Brasil', '/art/avatars-full/urb_tropical_f.webp', 0, 'brasil', 'Brasil', false],
  ['av_urb_praia_m', 'Estilo Praia Verão', '/art/avatars-full/urb_praia_m.webp', 0, 'brasil', 'Urbano', false],
  ['av_urb_jaqueta_m', 'Jaqueta Urbana', '/art/avatars-full/urb_jaqueta_m.webp', 0, 'brasil', 'Urbano', false],
  ['av_urb_street_m', 'Street Style', '/art/avatars-full/urb_street_m.webp', 220000, 'brasil', 'Urbano', false],
  ['av_urb_polo_m', 'Polo Clássico', '/art/avatars-full/urb_polo_m.webp', 0, 'brasil', 'Urbano', false],
  ['av_urb_gorro_f', 'Gorro Urbano', '/art/avatars-full/urb_gorro_f.webp', 0, 'brasil', 'Urbano', false],
  ['av_urb_afro_f', 'Estilo Afro Chic', '/art/avatars-full/urb_afro_f.webp', 0, 'brasil', 'Urbano', false],
  ['av_urb_fashion_f', 'Fashionista', '/art/avatars-full/urb_fashion_f.webp', 240000, 'brasil', 'Urbano', false],
  ['av_urb_esqui_f', 'Esquiadora Inverno', '/art/avatars-full/urb_esqui_f.webp', 290000, 'brasil', 'Inverno', false],
  ['av_urb_executiva_f', 'Executiva VIP', '/art/avatars-full/urb_executiva_f.webp', 280000, 'brasil', 'Urbano', false],
  ['av_perf_vovo_m', 'Vovô do Baralho', '/art/avatars-full/perf_vovo_m.webp', 0, 'brasil', 'Clássico', false],
  ['av_perf_vovo_f', 'Vovó do Bingo', '/art/avatars-full/perf_vovo_f.webp', 0, 'brasil', 'Clássico', false],

  // Seleções & Clubes Brasileiros
  ['av_sel_amarela', 'Seleção Canarinho', '/art/avatars-full/sel_amarela.webp', 0, 'times', 'Brasil', true],
  ['av_sel_azul', 'Seleção Azul', '/art/avatars-full/sel_azul.webp', 0, 'times', 'Brasil', false],
  ['av_sel_branca', 'Seleção Branca', '/art/avatars-full/sel_branca.webp', 260000, 'times', 'Brasil', false],
  ['av_sel_verde', 'Seleção Verde', '/art/avatars-full/sel_verde.webp', 260000, 'times', 'Brasil', false],
  ['av_sel_preta', 'Seleção Preta', '/art/avatars-full/sel_preta.webp', 320000, 'times', 'Brasil', false],
  ['av_team_fla', 'Rubro-Negro', '/art/avatars-full/team_fla.webp', 290000, 'times', 'Clube', false],
  ['av_team_pal', 'Alviverde', '/art/avatars-full/team_pal.webp', 290000, 'times', 'Clube', false],
  ['av_team_cor', 'Alvinegro', '/art/avatars-full/team_cor.webp', 290000, 'times', 'Clube', false],
  ['av_team_spfc', 'Tricolor SP', '/art/avatars-full/team_spfc.webp', 290000, 'times', 'Clube', false],
  ['av_team_bot', 'Estrela Solitária', '/art/avatars-full/team_bot.webp', 290000, 'times', 'Clube', false],
  ['av_team_flu', 'Tricolor RJ', '/art/avatars-full/team_flu.webp', 290000, 'times', 'Clube', false],
  ['av_team_vas', 'Cruzmaltino', '/art/avatars-full/team_vas.webp', 290000, 'times', 'Clube', false],
  ['av_team_gre', 'Imortal Azul', '/art/avatars-full/team_gre.webp', 290000, 'times', 'Clube', false],
  ['av_team_int', 'Colorado', '/art/avatars-full/team_int.webp', 290000, 'times', 'Clube', false],
  ['av_team_cru', 'Celeste', '/art/avatars-full/team_cru.webp', 290000, 'times', 'Clube', false],
  ['av_team_bah', 'Esquadrão', '/art/avatars-full/team_bah.webp', 290000, 'times', 'Clube', false],
  ['av_team_for', 'Leão Tricolor', '/art/avatars-full/team_for.webp', 290000, 'times', 'Clube', false],
  ['av_team_san', 'Peixe Praiano', '/art/avatars-full/team_san.webp', 290000, 'times', 'Clube', false],

  // Fantasias Épicas & Clássicas
  ['av_kit_cavaleiro_ouro', 'Cavaleiro Ouro', '/art/avatars-full/kit_cavaleiro_ouro.webp', 660000, 'fantasias', 'Épico', true],
  ['av_kit_feiticeira_estelar', 'Feiticeira Estelar', '/art/avatars-full/kit_feiticeira_estelar.webp', 640000, 'fantasias', 'Épico', true],
  ['av_kit_noel', 'Papai Noel', '/art/avatars-full/kit_noel.webp', 0, 'fantasias', 'Natal', true],
  ['av_kit_mamae_noel', 'Mamãe Noel', '/art/avatars-full/kit_mamae_noel.webp', 420000, 'fantasias', 'Natal', false],
  ['av_kit_pirata', 'Capitão Pirata', '/art/avatars-full/kit_pirata.webp', 0, 'fantasias', 'Aventura', true],
  ['av_kit_comandante', 'Comandante Naval', '/art/avatars-full/kit_comandante.webp', 620000, 'fantasias', 'Marinha', false],
  ['av_kit_vampiro', 'Conde Vampiro', '/art/avatars-full/kit_vampiro.webp', 0, 'fantasias', 'Clássico', false],
  ['av_kit_tubarao', 'Fantasia Tubarão', '/art/avatars-full/kit_tubarao.webp', 450000, 'fantasias', 'Divertido', false],
  ['av_kit_cientista', 'Cientista Maluco', '/art/avatars-full/kit_cientista.webp', 380000, 'fantasias', 'Ciência', false],
  ['av_kit_anjo', 'Anjo Dourado', '/art/avatars-full/kit_anjo.webp', 590000, 'fantasias', 'VIP', false],
  ['av_kit_heroi', 'Super-Herói', '/art/avatars-full/kit_heroi.webp', 520000, 'fantasias', 'Ação', false],
  ['av_kit_astronauta', 'Astronauta Espacial', '/art/avatars-full/kit_astronauta.webp', 560000, 'fantasias', 'Espaço', false],
]

export const AVATAR_CATALOG = RAW_AVATARS.map(([id, name, img, price, category, country, special], idx) => ({
  id,
  name,
  img,
  price,
  category,
  country,
  special,
  slot: 'costume',
  order: idx,
}))

export const AVATAR_BY_ID = new Map(AVATAR_CATALOG.map((item) => [item.id, item]))

export const DEFAULT_AVATAR_CONFIG = {
  avatarId: 'av_kit_imperador_poker',
  bg: 'bg_ludi',
}

export function normalizeAvatarConfig(raw) {
  const out = { ...DEFAULT_AVATAR_CONFIG }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out
  const cand = raw.avatarId || raw.costume
  if (typeof cand === 'string' && AVATAR_BY_ID.has(cand)) {
    out.avatarId = cand
  }
  if (typeof raw.bg === 'string' && BG_BY_ID.has(raw.bg)) {
    out.bg = raw.bg
  }
  return out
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
