// Catálogo compartilhado da Loja de Avatares Jogaê (530+ itens em 9 categorias)

export const DEFAULT_AVATAR_CONFIG = {
  skin: 'skin_morena',
  eyes: 'eyes_castanho',
  face: 'face_sorriso',
  hair: 'hair_curto_preto',
  outfit: 'outfit_camiseta_azul',
  accessory: 'acc_none',
  costume: 'costume_none',
  bg: 'bg_azul',
}

export const BG_OPTIONS = [
  { id: 'bg_azul', label: 'Azul Royal', c1: '#2563eb', c2: '#60a5fa' },
  { id: 'bg_roxo', label: 'Roxo Estúdio', c1: '#7c3aed', c2: '#c084fc' },
  { id: 'bg_ouro', label: 'Ouro VIP', c1: '#d97706', c2: '#fbbf24' },
  { id: 'bg_verde', label: 'Verde Brasil', c1: '#059669', c2: '#34d399' },
  { id: 'bg_rosa', label: 'Rosa Festa', c1: '#db2777', c2: '#f472b6' },
  { id: 'bg_noite', label: 'Noite', c1: '#0f172a', c2: '#334155' },
  { id: 'bg_vermelho', label: 'Rubi', c1: '#dc2626', c2: '#fb7185' },
  { id: 'bg_turquesa', label: 'Caribe', c1: '#0891b2', c2: '#22d3ee' },
]

function buildCatalog() {
  const items = []
  const add = (item) => items.push(item)

  // =========================================================================
  // 1. PELE (16 tons: 8 gratuitos + 8 especiais/VIP)
  // =========================================================================
  const skins = [
    ['skin_porcelana', 'Pele Porcelana', '#fde4d3', 0],
    ['skin_clara', 'Pele Clara', '#f7d3ba', 0],
    ['skin_pessego', 'Pele Pêssego', '#f1c29b', 0],
    ['skin_bege', 'Pele Bege', '#eac096', 0],
    ['skin_mel', 'Pele Mel', '#dda678', 0],
    ['skin_morena', 'Pele Morena', '#d2996c', 0],
    ['skin_bronze', 'Pele Bronze', '#b57449', 0],
    ['skin_marrom', 'Pele Marrom', '#8a5233', 0],
    ['skin_canela', 'Pele Canela', '#9f613b', 80000],
    ['skin_escura', 'Pele Escura', '#5c3420', 0],
    ['skin_ebano', 'Pele Ébano', '#432415', 80000],
    ['skin_dourada', 'Pele Dourada VIP', '#facc15', 950000],
    ['skin_prata', 'Pele Prata Metálica', '#cbd5e1', 750000],
    ['skin_azul', 'Pele Azul Galáxia', '#38bdf8', 620000],
    ['skin_verde', 'Pele Verde Duende', '#4ade80', 540000],
    ['skin_roxa', 'Pele Roxa Mística', '#a855f7', 680000],
  ]
  for (const [id, name, color, price] of skins) {
    add({ id, category: 'pele', slot: 'skin', name, price, style: 'skin', color })
  }

  // =========================================================================
  // 2. OLHOS & CORES DE OLHOS (40 itens)
  // =========================================================================
  const eyeColors = [
    ['castanho', 'Castanho', '#3b2314', 0],
    ['preto', 'Preto', '#0f172a', 0],
    ['azul', 'Azul', '#2563eb', 95000],
    ['verde', 'Verde', '#16a34a', 95000],
    ['mel', 'Mel', '#b45309', 110000],
    ['cinza', 'Cinza', '#64748b', 120000],
    ['violeta', 'Violeta', '#7c3aed', 180000],
    ['turquesa', 'Turquesa', '#06b6d4', 180000],
    ['dourado', 'Dourado VIP', '#eab308', 350000],
    ['rubi', 'Rubi Intenso', '#dc2626', 350000],
  ]
  const eyeStyles = [
    ['normal', 'Olhos', 0],
    ['grande', 'Olhos Brilhantes', 140000],
    ['piscada', 'Piscada', 190000],
    ['estrela', 'Olhos Estrela', 290000],
  ]
  for (const [stId, stName, stPrice] of eyeStyles) {
    for (const [cId, cName, color, cPrice] of eyeColors) {
      const id = stId === 'normal' ? `eyes_${cId}` : `eyes_${stId}_${cId}`
      const price = stId === 'normal' ? cPrice : stPrice + Math.round(cPrice * 0.5)
      add({
        id,
        category: 'olhos',
        slot: 'eyes',
        name: `${stName} ${cName}`,
        price,
        style: stId,
        color,
      })
    }
  }

  // =========================================================================
  // 3. ROSTO, EXPRESSÕES, BARBAS & MAQUIAGEM (44 itens)
  // =========================================================================
  const faces = [
    ['face_sorriso', 'Sorriso Clássico', 'smile', '#7c2d12', null, 0],
    ['face_sorriso_largo', 'Sorriso Aberto', 'bigsmile', '#7c2d12', '#ffffff', 0],
    ['face_serio', 'Expressão Séria', 'serious', '#475569', null, 0],
    ['face_confiante', 'Sorriso Confiante', 'smirk', '#7c2d12', null, 85000],
    ['face_surpreso', 'Surpreso', 'wow', '#7c2d12', '#ef4444', 95000],
    ['face_lingua', 'Divertido', 'tongue', '#7c2d12', '#f43f5e', 130000],
    ['face_beijo', 'Beijinho', 'kiss', '#e11d48', null, 150000],
    ['face_batom_vermelho', 'Batom Vermelho', 'lips', '#dc2626', null, 160000],
    ['face_batom_rosa', 'Batom Rosa', 'lips', '#ec4899', null, 160000],
    ['face_batom_vinho', 'Batom Vinho', 'lips', '#881337', null, 180000],
    ['face_batom_roxo', 'Batom Roxo', 'lips', '#7e22ce', null, 190000],
    ['face_batom_dourado', 'Batom Dourado VIP', 'lips', '#eab308', null, 340000],
    ['face_sardas', 'Sardas Naturais', 'freckles', '#9a3412', null, 120000],
    ['face_blush_rosa', 'Blush Rosado', 'blush', '#f472b6', null, 120000],
    ['face_blush_pessego', 'Blush Pêssego', 'blush', '#fb923c', null, 120000],
    ['face_bigode_preto', 'Bigode Clássico Preto', 'mustache', '#1c1917', null, 175000],
    ['face_bigode_castanho', 'Bigode Castanho', 'mustache', '#5c3a21', null, 175000],
    ['face_bigode_loiro', 'Bigode Loiro', 'mustache', '#ca8a04', null, 185000],
    ['face_bigode_ruivo', 'Bigode Ruivo', 'mustache', '#c2410c', null, 185000],
    ['face_bigode_grisalho', 'Bigode Grisalho', 'mustache', '#cbd5e1', null, 210000],
    ['face_bigode_real', 'Bigode Imperial', 'mustache_curl', '#1c1917', null, 290000],
    ['face_cavanhaque_preto', 'Cavanhaque Preto', 'goatee', '#1c1917', null, 210000],
    ['face_cavanhaque_castanho', 'Cavanhaque Castanho', 'goatee', '#5c3a21', null, 210000],
    ['face_cavanhaque_loiro', 'Cavanhaque Loiro', 'goatee', '#ca8a04', null, 220000],
    ['face_cavanhaque_grisalho', 'Cavanhaque Grisalho', 'goatee', '#cbd5e1', null, 240000],
    ['face_barba_preta', 'Barba Cheia Preta', 'beard', '#1c1917', null, 280000],
    ['face_barba_castanha', 'Barba Cheia Castanha', 'beard', '#5c3a21', null, 280000],
    ['face_barba_loira', 'Barba Cheia Loira', 'beard', '#ca8a04', null, 290000],
    ['face_barba_ruiva', 'Barba Cheia Ruiva', 'beard', '#c2410c', null, 290000],
    ['face_barba_grisalha', 'Barba Grisalha VIP', 'beard', '#cbd5e1', null, 360000],
    ['face_barba_branca', 'Barba Branca Longa', 'longbeard', '#f8fafc', null, 450000],
    ['face_barba_azul', 'Barba Azul Neon', 'beard', '#0284c7', null, 420000],
    ['face_barba_verde', 'Barba Verde Brasil', 'beard', '#16a34a', null, 420000],
    ['face_barba_dourada', 'Barba Dourada VIP', 'beard', '#eab308', null, 580000],
    ['face_pintura_brasil', 'Pintura Torcida Brasil', 'paint', '#16a34a', '#facc15', 260000],
    ['face_pintura_rubronegro', 'Pintura Rubro-Negra', 'paint', '#dc2626', '#111827', 260000],
    ['face_pintura_tricolor', 'Pintura Tricolor', 'paint', '#2563eb', '#dc2626', 260000],
    ['face_pintura_carnaval', 'Glitter Carnaval', 'glitter', '#facc15', '#ec4899', 310000],
    ['face_pintura_guerra', 'Pintura Tribal', 'paint', '#0f172a', '#38bdf8', 320000],
    ['face_cicatriz', 'Cicatriz de Batalha', 'scar', '#991b1b', null, 340000],
    ['face_curativo', 'Curativo no Nariz', 'bandaid', '#fcd34d', '#fef3c7', 190000],
    ['face_estrela_rosto', 'Estrela na Bochecha', 'cheek_star', '#facc15', null, 240000],
    ['face_coracao_rosto', 'Coração na Bochecha', 'cheek_heart', '#f43f5e', null, 240000],
    ['face_vampiro_presas', 'Presas de Vampiro', 'fangs', '#7c2d12', '#ffffff', 380000],
  ]
  for (const [id, name, style, color, color2, price] of faces) {
    add({ id, category: 'rosto', slot: 'face', name, price, style, color, color2 })
  }

  // =========================================================================
  // 4. CABELOS & CORES DE CABELO (112 itens: 11 estilos x 10 cores + 2 especiais)
  // =========================================================================
  add({ id: 'hair_none', category: 'cabelos', slot: 'hair', name: 'Careca / Sem Cabelo', price: 0, style: 'none', color: '#1c1917' })
  const hairColors = [
    ['preto', 'Preto', '#1c1917', '#334155', 0],
    ['castanho', 'Castanho', '#5c3a21', '#78350f', 0],
    ['loiro', 'Loiro', '#eab308', '#fde047', 120000],
    ['ruivo', 'Ruivo', '#c2410c', '#fb923c', 140000],
    ['grisalho', 'Grisalho', '#cbd5e1', '#94a3b8', 220000],
    ['azul', 'Azul', '#2563eb', '#60a5fa', 280000],
    ['rosa', 'Rosa', '#db2777', '#f472b6', 280000],
    ['verde', 'Verde', '#16a34a', '#4ade80', 280000],
    ['roxo', 'Roxo', '#7c3aed', '#c084fc', 310000],
    ['vermelho', 'Vermelho', '#dc2626', '#f87171', 310000],
  ]
  const hairStyles = [
    ['curto', 'Curto Clássico', 0],
    ['ondulado', 'Ondulado Natural', 60000],
    ['topete', 'Topete Estiloso', 160000],
    ['blackpower', 'Black Power', 220000],
    ['moicano', 'Moicano Radical', 360000],
    ['longo', 'Longo Liso', 190000],
    ['cacheado', 'Cacheado Volumoso', 210000],
    ['coque', 'Coque Alto', 240000],
    ['franja', 'Franja Moderna', 180000],
    ['degrade', 'Degradê Social', 260000],
    ['trancas', 'Tranças Nagô', 340000],
  ]
  for (const [stId, stName, basePrice] of hairStyles) {
    for (const [cId, cName, color, color2, cPrice] of hairColors) {
      const isStarter = (stId === 'curto' && (cId === 'preto' || cId === 'castanho')) || (stId === 'ondulado' && cId === 'castanho')
      add({
        id: `hair_${stId}_${cId}`,
        category: 'cabelos',
        slot: 'hair',
        name: `${stName} ${cName}`,
        price: isStarter ? 0 : basePrice + cPrice,
        style: stId,
        color,
        color2,
      })
    }
  }
  // Cabelos Especiais Multicoloridos (como nos prints)
  add({ id: 'hair_afro_brasil', category: 'cabelos', slot: 'hair', name: 'Afro Brasil Verde & Ouro', price: 584900, style: 'afro_multi', color: '#16a34a', color2: '#facc15', accent: '#1d4ed8' })
  add({ id: 'hair_afro_fogo', category: 'cabelos', slot: 'hair', name: 'Afro Fogo & Ouro', price: 584900, style: 'afro_multi', color: '#dc2626', color2: '#facc15', accent: '#ea580c' })
  add({ id: 'hair_afro_franca', category: 'cabelos', slot: 'hair', name: 'Afro Tricolor Azul/Vermelho', price: 584900, style: 'afro_multi', color: '#2563eb', color2: '#ffffff', accent: '#dc2626' })
  add({ id: 'hair_topete_platinado', category: 'cabelos', slot: 'hair', name: 'Topete Platinado VIP', price: 1169800, style: 'topete', color: '#f8fafc', color2: '#cbd5e1' })

  // =========================================================================
  // 5. VESTUÁRIOS / ROUPAS CASUAIS E SOCIAIS (90 itens: 9 modelos x 10 cores)
  // =========================================================================
  const clothColors = [
    ['azul', 'Azul Royal', '#1d4ed8', '#93c5fd', 0],
    ['amarela', 'Amarela', '#facc15', '#16a34a', 0],
    ['preta', 'Preta', '#111827', '#facc15', 140000],
    ['branca', 'Branca', '#f8fafc', '#1d4ed8', 120000],
    ['vermelha', 'Vermelha', '#dc2626', '#fef08a', 150000],
    ['verde', 'Verde Esmeralda', '#047857', '#a7f3d0', 150000],
    ['roxa', 'Roxa', '#7e22ce', '#e9d5ff', 180000],
    ['rosa', 'Rosa', '#db2777', '#fbcfe8', 180000],
    ['laranja', 'Laranja', '#ea580c', '#fed7aa', 160000],
    ['dourada', 'Dourada VIP', '#eab308', '#fef08a', 490000],
  ]
  const clothStyles = [
    ['camiseta', 'Camiseta', 0],
    ['regata', 'Regata Sport', 180000],
    ['polo', 'Camisa Polo', 240000],
    ['moletom', 'Moletom Capuz', 320000],
    ['jaqueta', 'Jaqueta', 450000],
    ['terno', 'Terno Social', 620000],
    ['vestido', 'Vestido Gala', 580000],
    ['blazer', 'Blazer Executivo', 540000],
    ['camisa_florida', 'Camisa Tropical', 350000],
  ]
  for (const [stId, stName, basePrice] of clothStyles) {
    for (const [cId, cName, color, color2, cPrice] of clothColors) {
      const isFree = stId === 'camiseta' && (cId === 'azul' || cId === 'amarela')
      add({
        id: `outfit_${stId}_${cId}`,
        category: 'roupas',
        slot: 'outfit',
        name: `${stName} ${cName}`,
        price: isFree ? 0 : basePrice + cPrice,
        style: stId,
        color,
        color2,
      })
    }
  }

  // =========================================================================
  // 6. ROUPAS DE TIMES & SELEÇÕES (52 itens)
  // =========================================================================
  const teams = [
    // Clubes Brasileiros (cores & padrões icônicos)
    ['team_rubronegro_rj', 'Manto Rubro-Negro RJ', 'hstripes', '#dc2626', '#111827', '#facc15', 480000],
    ['team_alviverde_sp', 'Manto Alviverde SP', 'jersey', '#15803d', '#ffffff', '#facc15', 480000],
    ['team_tricolor_sp', 'Manto Tricolor SP', 'chest_band', '#ffffff', '#dc2626', '#111827', 480000],
    ['team_timao_sp', 'Manto Alvinegro SP', 'vstripes', '#ffffff', '#111827', '#facc15', 480000],
    ['team_peixe_sp', 'Manto Praiano Branco', 'jersey', '#f8fafc', '#111827', '#eab308', 420000],
    ['team_galo_mg', 'Manto Alvinegro MG', 'vstripes', '#111827', '#ffffff', '#facc15', 450000],
    ['team_celeste_mg', 'Manto Celeste MG', 'jersey', '#1d4ed8', '#ffffff', '#facc15', 450000],
    ['team_tricolor_rs', 'Manto Tricolor RS', 'vstripes', '#0284c7', '#111827', '#ffffff', 450000],
    ['team_colorado_rs', 'Manto Colorado RS', 'jersey', '#dc2626', '#ffffff', '#fef08a', 450000],
    ['team_estrela_rj', 'Manto Estrela Solitária', 'vstripes', '#111827', '#ffffff', '#facc15', 460000],
    ['team_cruz_rj', 'Manto Faixa Diagonal RJ', 'sash', '#ffffff', '#111827', '#dc2626', 450000],
    ['team_laranjeiras_rj', 'Manto Tricolor Carioca', 'vstripes', '#991b1b', '#15803d', '#ffffff', 450000],
    ['team_tricolor_ba', 'Manto Tricolor Baiano', 'vstripes', '#2563eb', '#dc2626', '#ffffff', 440000],
    ['team_leao_ba', 'Manto Rubro-Negro BA', 'hstripes', '#dc2626', '#111827', '#ffffff', 440000],
    ['team_dragao_se', 'Manto Azulão Sergipano', 'jersey', '#1d4ed8', '#ffffff', '#facc15', 390000],
    ['team_gipao_se', 'Manto Colorado Sergipano', 'jersey', '#dc2626', '#ffffff', '#facc15', 390000],
    ['team_tricolor_ce', 'Manto Leão do Pici CE', 'hstripes', '#2563eb', '#dc2626', '#ffffff', 430000],
    ['team_vozao_ce', 'Manto Vozão Alvinegro', 'vstripes', '#111827', '#ffffff', '#94a3b8', 420000],
    ['team_leao_pe', 'Manto Leão da Ilha PE', 'hstripes', '#dc2626', '#111827', '#facc15', 430000],
    ['team_coral_pe', 'Manto Tricolor Coral PE', 'hstripes', '#dc2626', '#111827', '#ffffff', 410000],
    ['team_timbu_pe', 'Manto Alvirrubro PE', 'vstripes', '#dc2626', '#ffffff', '#facc15', 410000],
    ['team_furacao_pr', 'Manto Furacão PR', 'sash', '#dc2626', '#111827', '#ffffff', 430000],
    ['team_coxa_pr', 'Manto Alviverde PR', 'chest_band', '#ffffff', '#15803d', '#15803d', 410000],
    ['team_esmeraldino_go', 'Manto Esmeraldino GO', 'jersey', '#16a34a', '#ffffff', '#facc15', 400000],
    ['team_leao_pa', 'Manto Azulino PA', 'jersey', '#1e3a8a', '#ffffff', '#38bdf8', 400000],
    ['team_papao_pa', 'Manto Bicolor Celeste PA', 'vstripes', '#38bdf8', '#ffffff', '#1d4ed8', 400000],
    // Clubes Internacionais (cores clássicas)
    ['team_merengue_es', 'Uniforme Real Branco', 'jersey', '#ffffff', '#eab308', '#1d4ed8', 680000],
    ['team_blaugrana_es', 'Uniforme Azul-Grená', 'vstripes', '#1d4ed8', '#991b1b', '#facc15', 680000],
    ['team_paris_fr', 'Uniforme Paris Azul', 'chest_band', '#1e3a8a', '#dc2626', '#ffffff', 650000],
    ['team_city_uk', 'Uniforme Celeste UK', 'jersey', '#38bdf8', '#ffffff', '#1e3a8a', 650000],
    ['team_reds_uk', 'Uniforme Reds Vermelho', 'jersey', '#b91c1c', '#facc15', '#ffffff', 650000],
    ['team_baviera_de', 'Uniforme Baviera Rubro', 'jersey', '#dc2626', '#ffffff', '#1d4ed8', 640000],
    ['team_milan_it', 'Uniforme Rubro-Negro IT', 'vstripes', '#dc2626', '#111827', '#facc15', 640000],
    ['team_inter_it', 'Uniforme Azul-Negro IT', 'vstripes', '#1d4ed8', '#111827', '#facc15', 640000],
    ['team_turim_it', 'Uniforme Alvinegro IT', 'vstripes', '#ffffff', '#111827', '#facc15', 640000],
    ['team_amarelo_de', 'Uniforme Amarelo-Negro', 'jersey', '#facc15', '#111827', '#ffffff', 620000],
    ['team_londres_azul', 'Uniforme Azul Londres', 'jersey', '#1d4ed8', '#ffffff', '#facc15', 620000],
    ['team_porto_pt', 'Uniforme Dragão Azul PT', 'vstripes', '#1d4ed8', '#ffffff', '#facc15', 590000],
    ['team_aguia_pt', 'Uniforme Águia Vermelha', 'jersey', '#dc2626', '#ffffff', '#facc15', 590000],
    ['team_leao_pt', 'Uniforme Leão Verde PT', 'hstripes', '#16a34a', '#ffffff', '#facc15', 590000],
    // Seleções Mundiais
    ['team_sel_brasil', 'Seleção Canarinho Brasil', 'jersey', '#facc15', '#16a34a', '#1d4ed8', 0],
    ['team_sel_brasil_azul', 'Seleção Brasil Azul II', 'jersey', '#1d4ed8', '#facc15', '#16a34a', 520000],
    ['team_sel_argentina', 'Seleção Celeste & Branca', 'vstripes', '#38bdf8', '#ffffff', '#facc15', 580000],
    ['team_sel_portugal', 'Seleção Portuguesa', 'jersey', '#b91c1c', '#15803d', '#facc15', 560000],
    ['team_sel_franca', 'Seleção Francesa Azul', 'jersey', '#1e3a8a', '#dc2626', '#ffffff', 560000],
    ['team_sel_espanha', 'Seleção Fúria Espanhola', 'jersey', '#dc2626', '#facc15', '#1e3a8a', 560000],
    ['team_sel_italia', 'Seleção Azzurra', 'jersey', '#2563eb', '#ffffff', '#facc15', 560000],
    ['team_sel_alemanha', 'Seleção Alemã Clássica', 'chest_band', '#ffffff', '#111827', '#dc2626', 560000],
    ['team_sel_inglaterra', 'Seleção Inglesa Branca', 'jersey', '#f8fafc', '#1e3a8a', '#dc2626', 540000],
    ['team_sel_holanda', 'Seleção Laranja Mecânica', 'jersey', '#f97316', '#ffffff', '#111827', 540000],
    ['team_sel_uruguai', 'Seleção Celeste Olímpica', 'jersey', '#38bdf8', '#111827', '#facc15', 520000],
    ['team_sel_japao', 'Seleção Samurai Azul', 'jersey', '#1d4ed8', '#ffffff', '#dc2626', 540000],
  ]
  for (const [id, name, style, color, color2, accent, price] of teams) {
    add({ id, category: 'times', slot: 'outfit', name, price, style, color, color2, accent })
  }

  // =========================================================================
  // 7. ROUPAS DE PROFISSÕES (44 itens)
  // =========================================================================
  const professions = [
    ['prof_medico', 'Médico / Jaleco Branco', 'labcoat', '#f8fafc', '#0284c7', '#ef4444', 520000],
    ['prof_enfermeiro', 'Enfermeiro / Scrub Azul', 'scrubs', '#0284c7', '#e0f2fe', '#ef4444', 460000],
    ['prof_enfermeiro_verde', 'Cirurgião / Scrub Verde', 'scrubs', '#059669', '#d1fae5', '#ffffff', 480000],
    ['prof_dentista', 'Dentista / Jaleco Claro', 'labcoat', '#f0f9ff', '#38bdf8', '#0284c7', 460000],
    ['prof_veterinario', 'Veterinário / Jaleco Verde', 'labcoat', '#ecfdf5', '#10b981', '#059669', 460000],
    ['prof_cientista', 'Cientista / Laboratório', 'labcoat', '#f8fafc', '#7c3aed', '#22c55e', 540000],
    ['prof_advogado', 'Advogado / Terno Gravata', 'terno', '#0f172a', '#ffffff', '#991b1b', 590000],
    ['prof_juiz', 'Juiz / Toga Oficial', 'toga', '#111827', '#dc2626', '#facc15', 680000],
    ['prof_policial', 'Policial / Farda Azul', 'uniform', '#1e3a8a', '#facc15', '#93c5fd', 550000],
    ['prof_policial_tatico', 'Força Tática / Farda Preta', 'uniform', '#0f172a', '#94a3b8', '#facc15', 620000],
    ['prof_bombeiro', 'Bombeiro / Farda Vermelha', 'firefighter', '#b91c1c', '#facc15', '#f8fafc', 580000],
    ['prof_piloto', 'Piloto de Avião', 'pilot', '#0f172a', '#facc15', '#ffffff', 690000],
    ['prof_comandante', 'Comandante Naval', 'pilot', '#f8fafc', '#facc15', '#1e3a8a', 720000],
    ['prof_chef', 'Chef de Cozinha', 'chef', '#ffffff', '#1e293b', '#dc2626', 490000],
    ['prof_confeiteiro', 'Confeiteiro / Avental Rosa', 'apron', '#f472b6', '#ffffff', '#fbcfe8', 440000],
    ['prof_barista', 'Barista / Avental Café', 'apron', '#78350f', '#fef3c7', '#451a03', 420000],
    ['prof_churrasqueiro', 'Mestre Churrasqueiro', 'apron', '#991b1b', '#111827', '#facc15', 450000],
    ['prof_engenheiro', 'Engenheiro / Colete Refletivo', 'vest', '#f97316', '#facc15', '#1e293b', 510000],
    ['prof_arquiteto', 'Arquiteto / Blazer Grafite', 'blazer', '#334155', '#e2e8f0', '#38bdf8', 520000],
    ['prof_mecanico', 'Mecânico / Macacão Azul', 'overalls', '#1d4ed8', '#94a3b8', '#facc15', 430000],
    ['prof_eletricista', 'Eletricista / Colete Seguro', 'vest', '#eab308', '#1e293b', '#ffffff', 440000],
    ['prof_agricultor', 'Produtor Rural / Xadrez', 'plaid', '#dc2626', '#1e3a8a', '#facc15', 410000],
    ['prof_professor', 'Professor / Camisa Social', 'blazer', '#475569', '#fef3c7', '#b45309', 420000],
    ['prof_programador', 'Dev / Moletom Tech', 'moletom', '#0f172a', '#22c55e', '#38bdf8', 480000],
    ['prof_gamer', 'Pro Player / Jersey E-Sports', 'jersey', '#4f46e5', '#22d3ee', '#facc15', 560000],
    ['prof_dj', 'DJ / Jaqueta Neon', 'jaqueta', '#7c3aed', '#ec4899', '#22d3ee', 580000],
    ['prof_musico', 'Músico / Jaqueta Rock', 'jaqueta', '#111827', '#dc2626', '#cbd5e1', 540000],
    ['prof_jornalista', 'Jornalista / Blazer Azul', 'blazer', '#1e3a8a', '#ffffff', '#dc2626', 470000],
    ['prof_empresario', 'Empresário / Terno VIP', 'terno', '#1e293b', '#facc15', '#ffffff', 750000],
    ['prof_gerente', 'Gestor / Blazer Marinho', 'blazer', '#1e3a8a', '#e2e8f0', '#facc15', 520000],
    ['prof_personal', 'Personal Trainer', 'regata', '#16a34a', '#111827', '#facc15', 390000],
    ['prof_boxeador', 'Lutador / Roupão Ringue', 'jaqueta', '#dc2626', '#facc15', '#ffffff', 530000],
    ['prof_piloto_f1', 'Piloto Corrida / Macacão', 'racing', '#dc2626', '#ffffff', '#111827', 760000],
    ['prof_mergulhador', 'Mergulhador / Neoprene', 'racing', '#0f172a', '#06b6d4', '#facc15', 510000],
    ['prof_pescador', 'Pescador / Colete Náutico', 'vest', '#0369a1', '#fef08a', '#ffffff', 380000],
    ['prof_fotografo', 'Fotógrafo / Colete Safari', 'vest', '#78716c', '#1c1917', '#facc15', 430000],
    ['prof_pintor', 'Artista Pintor / Avental', 'apron', '#ffffff', '#2563eb', '#ec4899', 410000],
    ['prof_croupier', 'Croupier de Cassino', 'terno', '#064e3b', '#ffffff', '#dc2626', 660000],
    ['prof_detetive', 'Detetive / Sobretudo', 'blazer', '#78350f', '#fef3c7', '#451a03', 570000],
    ['prof_carteiro', 'Carteiro / Uniforme Amarelo', 'polo', '#facc15', '#1d4ed8', '#ffffff', 360000],
    ['prof_garcom', 'Garçom / Colete Clássico', 'terno', '#111827', '#ffffff', '#111827', 370000],
    ['prof_salva_vidas', 'Salva-Vidas / Regata Praia', 'regata', '#dc2626', '#facc15', '#ffffff', 390000],
    ['prof_astronauta_suit', 'Traje Espacial NASA', 'racing', '#f8fafc', '#2563eb', '#ef4444', 820000],
    ['prof_cooperativista', 'Gestor Cooperativo', 'polo', '#15803d', '#facc15', '#ffffff', 0],
  ]
  for (const [id, name, style, color, color2, accent, price] of professions) {
    add({ id, category: 'profissoes', slot: 'outfit', name, price, style, color, color2, accent })
  }

  // =========================================================================
  // 8. ACESSÓRIOS (72 itens: óculos, bonés, chapéus, capacetes, máscaras, fones, coroas, joias)
  // =========================================================================
  add({ id: 'acc_none', category: 'acessorios', slot: 'accessory', name: 'Sem Acessório', price: 0, style: 'none', color: '#000' })
  const accessories = [
    // Óculos (14)
    ['acc_oculos_grau_preto', 'Óculos Escritório Preto', 'glasses_office', '#1e293b', '#ffffff', 180000],
    ['acc_oculos_grau_ouro', 'Óculos Escritório Ouro', 'glasses_office', '#d97706', '#fef9c3', 260000],
    ['acc_oculos_grau_azul', 'Óculos Escritório Azul', 'glasses_office', '#2563eb', '#e0f2fe', 220000],
    ['acc_oculos_grau_vermelho', 'Óculos Escritório Rubi', 'glasses_office', '#dc2626', '#fee2e2', 220000],
    ['acc_oculos_sol_preto', 'Óculos de Sol Clássico', 'glasses_sun', '#0f172a', '#64748b', 280000],
    ['acc_oculos_sol_ouro', 'Óculos Aviador Ouro', 'glasses_sun', '#b45309', '#facc15', 380000],
    ['acc_oculos_sol_azul', 'Óculos Espelhado Azul', 'glasses_sun', '#0284c7', '#38bdf8', 350000],
    ['acc_oculos_sol_verde', 'Óculos Espelhado Verde', 'glasses_sun', '#15803d', '#4ade80', 350000],
    ['acc_oculos_sol_rosa', 'Óculos Retrô Rosa', 'glasses_sun', '#db2777', '#f9a8d4', 340000],
    ['acc_oculos_esqui_verm', 'Óculos de Esqui Vermelho', 'goggles', '#dc2626', '#f97316', 490000],
    ['acc_oculos_esqui_azul', 'Óculos de Esqui Azul', 'goggles', '#2563eb', '#38bdf8', 490000],
    ['acc_oculos_esqui_ouro', 'Óculos de Esqui Ouro', 'goggles', '#eab308', '#fef08a', 540000],
    ['acc_oculos_coracao', 'Óculos Coração Festa', 'glasses_heart', '#ec4899', '#fda4af', 420000],
    ['acc_oculos_estrela', 'Óculos Estrela VIP', 'glasses_star', '#eab308', '#fef08a', 460000],
    // Bonés & Toucas (14)
    ['acc_bone_branco', 'Boné Jogaê Branco', 'cap', '#f8fafc', '#2563eb', 0],
    ['acc_bone_preto', 'Boné Street Preto', 'cap', '#111827', '#facc15', 320000],
    ['acc_bone_azul', 'Boné Azul Royal', 'cap', '#1d4ed8', '#ffffff', 320000],
    ['acc_bone_vermelho', 'Boné Vermelho Sport', 'cap', '#dc2626', '#facc15', 450000],
    ['acc_bone_verde', 'Boné Brasil Verde', 'cap', '#16a34a', '#facc15', 380000],
    ['acc_bone_rosa', 'Boné Rosa Neon', 'cap', '#db2777', '#ffffff', 360000],
    ['acc_bone_dourado', 'Boné Dourado Milionário', 'cap', '#eab308', '#111827', 780000],
    ['acc_gorro_preto', 'Gorro Urbano Preto', 'beanie', '#1e293b', '#94a3b8', 290000],
    ['acc_gorro_vermelho', 'Gorro Inverno Vermelho', 'beanie', '#dc2626', '#ffffff', 310000],
    ['acc_gorro_azul', 'Gorro Inverno Azul', 'beanie', '#2563eb', '#bfdbfe', 310000],
    ['acc_gorro_verde', 'Gorro Inverno Verde', 'beanie', '#15803d', '#bbf7d0', 310000],
    ['acc_gorro_natal', 'Gorro de Papai Noel', 'santa_hat', '#dc2626', '#ffffff', 520000],
    ['acc_boina_francesa', 'Boina Francesa Vermelha', 'beret', '#b91c1c', '#7f1d1d', 390000],
    ['acc_boina_preta', 'Boina Clássica Preta', 'beret', '#111827', '#475569', 390000],
    // Chapéus (12)
    ['acc_chapeu_cowboy', 'Chapéu Cowboy Marrom', 'cowboy', '#78350f', '#facc15', 560000],
    ['acc_chapeu_cowboy_preto', 'Chapéu Cowboy Preto', 'cowboy', '#111827', '#cbd5e1', 590000],
    ['acc_chapeu_palha', 'Chapéu de Palha São João', 'straw', '#eab308', '#dc2626', 440000],
    ['acc_chapeu_panama', 'Chapéu Panamá Branco', 'fedora', '#f8fafc', '#1e293b', 520000],
    ['acc_chapeu_fedora_preto', 'Chapéu Fedora Mafioso', 'fedora', '#111827', '#dc2626', 610000],
    ['acc_cartola_preta', 'Cartola Mágica Preta', 'tophat', '#111827', '#dc2626', 740000],
    ['acc_cartola_ouro', 'Cartola Dourada VIP', 'tophat', '#eab308', '#111827', 980000],
    ['acc_chapeu_pirata', 'Chapéu Capitão Pirata', 'pirate_hat', '#1e293b', '#facc15', 690000],
    ['acc_chapeu_bruxa', 'Chapéu de Bruxa Roxo', 'witch_hat', '#581c87', '#facc15', 620000],
    ['acc_chapeu_chef', 'Chapéu de Chef Branco', 'chef_hat', '#ffffff', '#cbd5e1', 480000],
    ['acc_chapeu_cangaco', 'Chapéu de Couro Sertão', 'cangaco', '#92400e', '#facc15', 640000],
    ['acc_chapeu_marinheiro', 'Quepe Comandante', 'captain_hat', '#f8fafc', '#1e3a8a', 680000],
    // Capacetes & Fones (11)
    ['acc_capacete_piloto', 'Capacete Piloto Racing', 'helmet', '#f8fafc', '#16a34a', 1076250],
    ['acc_capacete_f1_verm', 'Capacete F1 Vermelho', 'helmet', '#dc2626', '#facc15', 1076250],
    ['acc_capacete_f1_azul', 'Capacete F1 Azul', 'helmet', '#1d4ed8', '#38bdf8', 1076250],
    ['acc_capacete_obra', 'Capacete Engenheiro', 'hardhat', '#facc15', '#1e293b', 420000],
    ['acc_capacete_bombeiro', 'Capacete Bombeiro', 'hardhat', '#dc2626', '#facc15', 540000],
    ['acc_capacete_viking', 'Elmo Viking', 'viking', '#64748b', '#fef3c7', 890000],
    ['acc_fone_gamer_azul', 'Headset Gamer Azul', 'headphones', '#1e293b', '#38bdf8', 540000],
    ['acc_fone_gamer_rosa', 'Headset Gamer Rosa', 'headphones', '#1e293b', '#ec4899', 540000],
    ['acc_fone_gamer_verde', 'Headset Gamer Neon', 'headphones', '#1e293b', '#22c55e', 540000],
    ['acc_fone_ouro', 'Headset Dourado DJ', 'headphones', '#d97706', '#fef08a', 790000],
    ['acc_orelha_coelho', 'Orelhas de Coelhinho', 'bunny_ears', '#ffffff', '#f9a8d4', 490000],
    // Máscaras, Coroas & Joias (20)
    ['acc_mascara_ninja', 'Máscara Ninja Preta', 'ninja', '#1e293b', '#dc2626', 890000],
    ['acc_mascara_ninja_azul', 'Máscara Ninja Azul', 'ninja', '#1e3a8a', '#38bdf8', 890000],
    ['acc_mascara_veneza_ouro', 'Máscara Veneziana Ouro', 'venetian', '#facc15', '#dc2626', 920000],
    ['acc_mascara_veneza_roxa', 'Máscara Veneziana Roxa', 'venetian', '#7c3aed', '#facc15', 920000],
    ['acc_mascara_heroi_verm', 'Máscara Super-Herói', 'hero_mask', '#dc2626', '#facc15', 640000],
    ['acc_mascara_heroi_azul', 'Máscara Herói Azul', 'hero_mask', '#2563eb', '#ffffff', 640000],
    ['acc_tapa_olho', 'Tapa-Olho Pirata', 'eyepatch', '#111827', '#475569', 360000],
    ['acc_monoculo', 'Monóculo de Ouro', 'monocle', '#eab308', '#fef08a', 580000],
    ['acc_coroa_real', 'Coroa Real de Ouro', 'crown', '#facc15', '#dc2626', 1850000],
    ['acc_coroa_prata', 'Coroa de Prata', 'crown', '#e2e8f0', '#38bdf8', 1450000],
    ['acc_coroa_diamante', 'Coroa Diamante Supremo', 'crown', '#38bdf8', '#facc15', 2250000],
    ['acc_tiara_princesa', 'Tiara Princesa', 'tiara', '#f472b6', '#fef08a', 980000],
    ['acc_tiara_carnaval', 'Tiara Plumas Carnaval', 'plumes', '#ec4899', '#facc15', 760000],
    ['acc_bandana_verm', 'Bandana Vermelha', 'bandana', '#dc2626', '#ffffff', 260000],
    ['acc_bandana_preta', 'Bandana Preta', 'bandana', '#111827', '#facc15', 260000],
    ['acc_bandana_brasil', 'Faixa Torcida Brasil', 'bandana', '#16a34a', '#facc15', 290000],
    ['acc_aureola', 'Auréola Dourada', 'halo', '#facc15', '#fef08a', 1150000],
    ['acc_chifres', 'Chifrinhos Diabinho', 'horns', '#dc2626', '#7f1d1d', 680000],
    ['acc_corrente_ouro', 'Corrente de Ouro VIP', 'necklace', '#facc15', '#fef08a', 850000],
    ['acc_gravata_borboleta', 'Gravata Borboleta', 'bowtie', '#dc2626', '#facc15', 320000],
  ]
  for (const [id, name, style, color, color2, price] of accessories) {
    add({ id, category: 'acessorios', slot: 'accessory', name, price, style, color, color2 })
  }

  // =========================================================================
  // 9. KITS DE LOOK COMPLETO & DATAS COMEMORATIVAS (60 kits completos!)
  // =========================================================================
  add({ id: 'costume_none', category: 'kits', slot: 'costume', name: 'Usar Look Montado', price: 0, style: 'none', color: '#000' })
  const kits = [
    // Datas Comemorativas (32)
    ['kit_papai_noel', 'Natal: Papai Noel', 'santa', '#dc2626', '#ffffff', '#facc15', 1250000],
    ['kit_mamae_noel', 'Natal: Mamãe Noel', 'santa_lady', '#dc2626', '#ffffff', '#facc15', 1250000],
    ['kit_duende_natal', 'Natal: Duende Ajudante', 'elf', '#16a34a', '#dc2626', '#facc15', 980000],
    ['kit_rena_natal', 'Natal: Rena do Noel', 'reindeer', '#92400e', '#dc2626', '#fef3c7', 1050000],
    ['kit_boneco_neve', 'Natal: Boneco de Neve', 'snowman', '#f8fafc', '#dc2626', '#f97316', 1120000],
    ['kit_reveillon_ouro', 'Ano Novo: Réveillon Ouro', 'gala', '#f8fafc', '#facc15', '#eab308', 1350000],
    ['kit_reveillon_prata', 'Ano Novo: Réveillon Prata', 'gala', '#f8fafc', '#94a3b8', '#38bdf8', 1250000],
    ['kit_carnaval_foliao', 'Carnaval: Folião Tropical', 'carnival', '#ec4899', '#facc15', '#22d3ee', 1180000],
    ['kit_carnaval_samba', 'Carnaval: Destaque Ouro', 'carnival', '#facc15', '#16a34a', '#2563eb', 1420000],
    ['kit_carnaval_pierrot', 'Carnaval: Pierrô Clássico', 'jester', '#f8fafc', '#111827', '#dc2626', 1150000],
    ['kit_carnaval_arlequim', 'Carnaval: Arlequim Festa', 'jester', '#7c3aed', '#facc15', '#ec4899', 1190000],
    ['kit_carnaval_frevo', 'Carnaval: Passista Frevo', 'carnival', '#dc2626', '#facc15', '#2563eb', 1180000],
    ['kit_pascoa_coelho', 'Páscoa: Coelhinho Branco', 'bunny', '#f8fafc', '#f9a8d4', '#facc15', 1090000],
    ['kit_pascoa_choc', 'Páscoa: Coelho Chocolate', 'bunny', '#78350f', '#fde68a', '#ec4899', 1090000],
    ['kit_sao_joao_caipira', 'São João: Caipira Raiz', 'junina', '#dc2626', '#facc15', '#1d4ed8', 1120000],
    ['kit_sao_joao_quadrilha', 'São João: Noivo Quadrilha', 'junina', '#1d4ed8', '#facc15', '#dc2626', 1120000],
    ['kit_sao_joao_rainha', 'São João: Rainha do Milho', 'junina_queen', '#ec4899', '#facc15', '#16a34a', 1180000],
    ['kit_sao_joao_lampiao', 'São João: Rei do Cangaço', 'cangaco_kit', '#92400e', '#facc15', '#dc2626', 1290000],
    ['kit_halloween_vampiro', 'Halloween: Conde Vampiro', 'vampire', '#0f172a', '#991b1b', '#ffffff', 1180000],
    ['kit_halloween_bruxa', 'Halloween: Bruxa Mística', 'witch', '#581c87', '#111827', '#facc15', 1180000],
    ['kit_halloween_abobora', 'Halloween: Rei Abóbora', 'pumpkin', '#ea580c', '#16a34a', '#111827', 1240000],
    ['kit_halloween_esqueleto', 'Halloween: Esqueleto Neon', 'skeleton', '#111827', '#f8fafc', '#22c55e', 1220000],
    ['kit_halloween_fantasma', 'Halloween: Fantasma Nobre', 'ghost', '#e2e8f0', '#38bdf8', '#0f172a', 1080000],
    ['kit_halloween_zumbi', 'Halloween: Zumbi das Cartas', 'zombie', '#3f6212', '#475569', '#dc2626', 1140000],
    ['kit_namorados_cupido', 'Namorados: Cupido Dourado', 'cupid', '#f43f5e', '#ffffff', '#facc15', 1150000],
    ['kit_independencia', '7 de Setembro: Patriota', 'patriot', '#16a34a', '#facc15', '#1d4ed8', 990000],
    ['kit_copa_torcedor', 'Copa do Mundo: Torcedor VIP', 'patriot', '#facc15', '#16a34a', '#1d4ed8', 1290000],
    ['kit_oktoberfest', 'Oktoberfest: Traje Alemão', 'oktober', '#78350f', '#ffffff', '#16a34a', 1120000],
    ['kit_verao_praia', 'Verão: Rei da Praia', 'summer', '#06b6d4', '#facc15', '#f97316', 960000],
    ['kit_inverno_alpino', 'Inverno: Esquiador Alpino', 'winter', '#1d4ed8', '#ffffff', '#ef4444', 1060000],
    ['kit_dia_criancas', 'Dia das Crianças: Super Jogaê', 'superhero', '#2563eb', '#dc2626', '#facc15', 1160000],
    ['kit_aniversario', 'Aniversário: Rei da Festa', 'party', '#7c3aed', '#facc15', '#ec4899', 1050000],
    // Kits Temáticos, Fantasias & Luxo (27)
    ['kit_pirata', 'Fantasia: Capitão Pirata', 'pirate', '#1e293b', '#dc2626', '#facc15', 1390000],
    ['kit_pirata_ouro', 'Fantasia: Corsário de Ouro', 'pirate', '#78350f', '#facc15', '#ffffff', 1680000],
    ['kit_comandante_mar', 'Look: Comandante de Cruzeiro', 'captain', '#f8fafc', '#1e3a8a', '#facc15', 2162580],
    ['kit_astronauta', 'Fantasia: Astronauta Espacial', 'astronaut', '#f1f5f9', '#2563eb', '#ef4444', 1650000],
    ['kit_astronauta_ouro', 'Fantasia: Astronauta Dourado', 'astronaut', '#fef08a', '#d97706', '#1e293b', 2150000],
    ['kit_rei_cartas', 'Realeza: Rei das Cartas', 'king', '#7e22ce', '#facc15', '#dc2626', 2490000],
    ['kit_rainha_copas', 'Realeza: Rainha de Copas', 'queen', '#dc2626', '#facc15', '#ffffff', 2490000],
    ['kit_imperador', 'Realeza: Imperador Supremo', 'king', '#1e3a8a', '#facc15', '#38bdf8', 2690000],
    ['kit_farao', 'História: Faraó Egípcio', 'pharaoh', '#eab308', '#1d4ed8', '#111827', 1890000],
    ['kit_cavaleiro', 'Medieval: Cavaleiro Armadura', 'knight', '#94a3b8', '#dc2626', '#facc15', 1750000],
    ['kit_samurai', 'Oriente: Samurai Lendário', 'samurai', '#991b1b', '#111827', '#facc15', 1820000],
    ['kit_ninja_sombra', 'Oriente: Mestre Ninja', 'ninja_kit', '#0f172a', '#dc2626', '#64748b', 1580000],
    ['kit_viking_rei', 'Nórdico: Rei Viking', 'viking_kit', '#475569', '#78350f', '#facc15', 1690000],
    ['kit_mago_azul', 'Magia: Mago das Estrelas', 'wizard', '#1e3a8a', '#facc15', '#38bdf8', 1620000],
    ['kit_mago_roxo', 'Magia: Feiticeiro Supremo', 'wizard', '#581c87', '#facc15', '#ec4899', 1620000],
    ['kit_super_ouro', 'Herói: Guardião Dourado', 'superhero', '#d97706', '#111827', '#fef08a', 1950000],
    ['kit_super_verde', 'Herói: Raio Esmeralda', 'superhero', '#16a34a', '#111827', '#facc15', 1650000],
    ['kit_cyberpunk', 'Futuro: Cyber Neon 2099', 'cyber', '#0f172a', '#22d3ee', '#ec4899', 1980000],
    ['kit_robo_ouro', 'Futuro: Robô Milionário', 'robot', '#eab308', '#1e293b', '#38bdf8', 2190000],
    ['kit_mafioso', 'Clássico: Poderoso Chefão', 'mafia', '#111827', '#ffffff', '#dc2626', 1790000],
    ['kit_cassino_vip', 'Luxo: Magnata do Cassino', 'gala', '#064e3b', '#facc15', '#ffffff', 2290000],
    ['kit_milionario', 'Luxo: Bilionário Jogaê', 'gala', '#111827', '#facc15', '#38bdf8', 2890000],
    ['kit_cowboy_oeste', 'Faroeste: Xerife do Oeste', 'cowboy_kit', '#78350f', '#facc15', '#dc2626', 1380000],
    ['kit_piloto_elite', 'Velocidade: Piloto Campeão', 'racer_kit', '#dc2626', '#ffffff', '#facc15', 1720000],
    ['kit_anjo_luz', 'Místico: Anjo Guardião', 'angel', '#f8fafc', '#facc15', '#38bdf8', 1850000],
    ['kit_diabinho_vip', 'Místico: Diabinho das Cartas', 'devil', '#991b1b', '#111827', '#facc15', 1680000],
    ['kit_iniciante_jogae', 'Look Oficial Jogaê', 'gala', '#1d4ed8', '#facc15', '#ffffff', 0],
  ]
  for (const [id, name, style, color, color2, accent, price] of kits) {
    add({ id, category: 'kits', slot: 'costume', name, price, style, color, color2, accent })
  }

  return items
}

export const AVATAR_CATALOG = buildCatalog()
export const AVATAR_BY_ID = new Map(AVATAR_CATALOG.map((item) => [item.id, item]))
