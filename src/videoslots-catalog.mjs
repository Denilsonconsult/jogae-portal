// Catálogo e motor unificado dos 240 VideoSlots do Jogaê (12 coleções × 20 máquinas).

export const BET_LEVELS = [500, 1000, 2500, 5000, 7500, 15000, 30000, 50000, 100000]

export const SLOT_COLLECTIONS = [
  {
    id: 'classics',
    label: 'Clássicos 777',
    icon: '7️⃣',
    bg: ['#1b1464', '#0b0c3b'],
    frame: ['#ff2e63', '#ff9a00'],
    accent: '#facc15',
    symbols: [
      { id: 'wild', icon: 'WILD', badge: 'x75', label: 'Wild Multiplicador', color: '#fef08a', bg: 'linear-gradient(135deg,#f59e0b,#b45309)', payout3: 150, payout4: 400, payout5: 1000, isWild: true, mult: 5 },
      { id: 'seven', icon: '7', label: 'Sete Vermelho', color: '#ef4444', bg: 'linear-gradient(135deg,#dc2626,#7f1d1d)', payout3: 60, payout4: 180, payout5: 450 },
      { id: 'diamond', icon: '💎', label: 'Diamante Azul', color: '#38bdf8', bg: 'linear-gradient(135deg,#0284c7,#1e3a8a)', payout3: 35, payout4: 90, payout5: 220 },
      { id: 'bar3', icon: 'BAR', label: 'Triplo BAR', color: '#facc15', bg: 'linear-gradient(135deg,#334155,#0f172a)', payout3: 24, payout4: 60, payout5: 140 },
      { id: 'bell', icon: '🔔', label: 'Sino Dourado', color: '#fbbf24', bg: 'linear-gradient(135deg,#d97706,#78350f)', payout3: 16, payout4: 40, payout5: 90 },
      { id: 'cherry', icon: '🍒', label: 'Cereja Dupla', color: '#fb7185', bg: 'linear-gradient(135deg,#be123c,#4c0519)', payout3: 10, payout4: 24, payout5: 60 },
      { id: 'clover', icon: '🍀', label: 'Trevo da Sorte', color: '#4ade80', bg: 'linear-gradient(135deg,#15803d,#052e16)', payout3: 8, payout4: 18, payout5: 45 },
      { id: 'scatter', icon: '⭐', badge: 'SCATTER', label: 'Estrela Bônus', color: '#fde047', bg: 'linear-gradient(135deg,#7c3aed,#312e81)', payout3: 15, payout4: 45, payout5: 120, isScatter: true },
    ],
    names: [
      'American Sevens', 'Triple Diamond 777', 'Vegas Gold Deluxe', 'Red Hot Sevens', 'Royal Bar Classic',
      'Lucky Bell Express', 'Neon 777 Turbo', 'Super Jackpot Bar', 'Emerald Sevens', 'Flaming 777 Spin',
      'Double Cherry Vegas', 'Platinum Reels', 'Crown Sevens VIP', 'Retro Arcade 777', 'Golden Bell Mania',
      'Diamond Rush Classic', 'Starlight Sevens', 'Mega Multiplier x75', 'High Roller 777', 'Grand Vegas Finale',
    ],
  },
  {
    id: 'mythology',
    label: 'Mitologia',
    icon: '⚡',
    bg: ['#1e1b4b', '#312e81'],
    frame: ['#f59e0b', '#7c3aed'],
    accent: '#fbbf24',
    symbols: [
      { id: 'wild', icon: '⚡', badge: 'WILD', label: 'Raio de Zeus', color: '#fde047', bg: 'linear-gradient(135deg,#eab308,#92400e)', payout3: 120, payout4: 320, payout5: 850, isWild: true, mult: 3 },
      { id: 'scatter', icon: '🏛️', badge: 'SCATTER', label: 'Templo Olimpo', color: '#93c5fd', bg: 'linear-gradient(135deg,#2563eb,#1e3a8a)', payout3: 20, payout4: 60, payout5: 150, isScatter: true },
      { id: 'zeus', icon: '🧙‍♂️', label: 'Zeus Supremo', color: '#fef08a', bg: 'linear-gradient(135deg,#1d4ed8,#312e81)', payout3: 55, payout4: 150, payout5: 400 },
      { id: 'pegasus', icon: '🦄', label: 'Pégaso Real', color: '#f5d0fe', bg: 'linear-gradient(135deg,#9333ea,#4c1d95)', payout3: 36, payout4: 95, payout5: 240 },
      { id: 'laurel', icon: '🏆', label: 'Coroa Louros', color: '#fbbf24', bg: 'linear-gradient(135deg,#b45309,#451a03)', payout3: 24, payout4: 60, payout5: 140 },
      { id: 'omega', icon: 'Ω', label: 'Ômega', color: '#fb923c', bg: 'linear-gradient(135deg,#7c2d12,#431407)', payout3: 14, payout4: 32, payout5: 75 },
      { id: 'sigma', icon: 'Σ', label: 'Sigma', color: '#4ade80', bg: 'linear-gradient(135deg,#166534,#052e16)', payout3: 10, payout4: 24, payout5: 55 },
      { id: 'phi', icon: 'Φ', label: 'Phi', color: '#38bdf8', bg: 'linear-gradient(135deg,#0369a1,#0c4a6e)', payout3: 8, payout4: 20, payout5: 45 },
    ],
    names: [
      'Power of Zeus', 'Athena Wisdom', 'Poseidon Trident', 'Odin Thunder', 'Hades Underworld',
      'Apollo Sun Chariot', 'Valkyrie Wings', 'Medusa Gaze', 'Thor Hammer Spin', 'Pegasus Sky Gold',
      'Minotaur Labyrinth', 'Ares Battle Reels', 'Loki Trickster', 'Hermes Speed', 'Artemis Moon Hunt',
      'Titans Clash 5x3', 'Mount Olympus VIP', 'Kronos Time Spin', 'Hera Royal Crown', 'Prometheus Flame',
    ],
  },
  {
    id: 'farm',
    label: 'Fazenda',
    icon: '🚜',
    bg: ['#14532d', '#064e3b'],
    frame: ['#d97706', '#84cc16'],
    accent: '#a3e635',
    symbols: [
      { id: 'wild', icon: '🐮', badge: 'WILD', label: 'Vaquinha Wild', color: '#fef08a', bg: 'linear-gradient(135deg,#f59e0b,#92400e)', payout3: 110, payout4: 300, payout5: 750, isWild: true, mult: 5 },
      { id: 'scatter', icon: '🚜', badge: 'SCATTER', label: 'Trator Bônus', color: '#fca5a5', bg: 'linear-gradient(135deg,#dc2626,#7f1d1d)', payout3: 18, payout4: 55, payout5: 140, isScatter: true },
      { id: 'pig', icon: '🐷', label: 'Porquinho Feliz', color: '#fbcfe8', bg: 'linear-gradient(135deg,#ec4899,#831843)', payout3: 45, payout4: 120, payout5: 320 },
      { id: 'corn', icon: '🌽', badge: 'x5', label: 'Milho Dourado', color: '#fde047', bg: 'linear-gradient(135deg,#ca8a04,#713f12)', payout3: 32, payout4: 80, payout5: 200 },
      { id: 'pumpkin', icon: '🎃', label: 'Abóbora Gigante', color: '#fb923c', bg: 'linear-gradient(135deg,#ea580c,#7c2d12)', payout3: 22, payout4: 55, payout5: 130 },
      { id: 'tomato', icon: '🍅', label: 'Tomate Fresco', color: '#f87171', bg: 'linear-gradient(135deg,#b91c1c,#450a0a)', payout3: 14, payout4: 34, payout5: 80 },
      { id: 'eggplant', icon: '🍆', label: 'Berinjela', color: '#c084fc', bg: 'linear-gradient(135deg,#7e22ce,#3b0764)', payout3: 10, payout4: 24, payout5: 60 },
      { id: 'sunflower', icon: '🌻', label: 'Girassol', color: '#fde047', bg: 'linear-gradient(135deg,#15803d,#052e16)', payout3: 8, payout4: 20, payout5: 45 },
    ],
    names: [
      'Farm Village', 'Golden Harvest', 'Sunny Barn Jackpot', 'Happy Piggy Reels', 'Cornfield Riches',
      'Honey Bee Meadow', 'Tractor Turbo Spin', 'Rooster Dawn', 'Apple Orchard 5x3', 'Country Fair Gold',
      'Wild Mustang Ranch', 'Milk & Butter', 'Pumpkin Festival', 'Sheep Wool Fortune', 'Green Valley Slots',
      'Strawberry Fields', 'Farmer Market VIP', 'Barn Dance Bonus', 'Sunflower Luck', 'Rodeo Ranchero',
    ],
  },
  {
    id: 'egypt',
    label: 'Egito & Faraós',
    icon: '🏺',
    bg: ['#451a03', '#1c1917'],
    frame: ['#facc15', '#d97706'],
    accent: '#fde047',
    symbols: [
      { id: 'wild', icon: '☥', badge: 'WILD', label: 'Ankh Dourado', color: '#fef08a', bg: 'linear-gradient(135deg,#eab308,#713f12)', payout3: 130, payout4: 350, payout5: 900, isWild: true, mult: 3 },
      { id: 'scatter', icon: '🔺', badge: 'SCATTER', label: 'Pirâmides', color: '#fdba74', bg: 'linear-gradient(135deg,#c2410c,#431407)', payout3: 22, payout4: 65, payout5: 160, isScatter: true },
      { id: 'pharaoh', icon: '👑', label: 'Máscara Faraó', color: '#fde047', bg: 'linear-gradient(135deg,#1d4ed8,#172554)', payout3: 55, payout4: 150, payout5: 420 },
      { id: 'scarab', icon: '🪲', label: 'Escaravelho', color: '#2dd4bf', bg: 'linear-gradient(135deg,#0f766e,#134e4a)', payout3: 36, payout4: 90, payout5: 230 },
      { id: 'eye', icon: '👁️', label: 'Olho de Hórus', color: '#60a5fa', bg: 'linear-gradient(135deg,#1e40af,#0f172a)', payout3: 24, payout4: 60, payout5: 140 },
      { id: 'cat', icon: '🐈‍⬛', label: 'Bastet Sagrada', color: '#facc15', bg: 'linear-gradient(135deg,#334155,#0f172a)', payout3: 15, payout4: 36, payout5: 85 },
      { id: 'vase', icon: '🏺', label: 'Ânfora Real', color: '#fb923c', bg: 'linear-gradient(135deg,#9a3412,#431407)', payout3: 10, payout4: 24, payout5: 60 },
      { id: 'lotus', icon: '🪷', label: 'Lótus do Nilo', color: '#f472b6', bg: 'linear-gradient(135deg,#9d174d,#500724)', payout3: 8, payout4: 20, payout5: 45 },
    ],
    names: [
      'Book of Pharaoh', 'Cleopatra Gold', 'Anubis Rising', 'Nile Scarab Spin', 'Eye of Horus VIP',
      'Sphinx Mystery', 'Pyramid Treasure', 'Tutankhamun Crown', 'Luxor Temple 5x3', 'Sands of Ra',
      'Bastet Fortune', 'Golden Cobra Reels', 'Oasis Jackpot', 'Curse of Mummy', 'Alexandria Jewels',
      'Desert Sun 777', 'Pharaoh Tomb Bonus', 'Queen of Nile', 'Obelisk Riches', 'Valley of Kings',
    ],
  },
  {
    id: 'brasil',
    label: 'Brasil & Carnaval',
    icon: '🇧🇷',
    bg: ['#064e3b', '#1e3a8a'],
    frame: ['#facc15', '#22c55e'],
    accent: '#4ade80',
    symbols: [
      { id: 'wild', icon: '🎭', badge: 'WILD', label: 'Máscara Carnaval', color: '#fde047', bg: 'linear-gradient(135deg,#16a34a,#15803d)', payout3: 125, payout4: 340, payout5: 880, isWild: true, mult: 4 },
      { id: 'scatter', icon: '🥁', badge: 'SCATTER', label: 'Bateria Samba', color: '#fde047', bg: 'linear-gradient(135deg,#2563eb,#1e3a8a)', payout3: 20, payout4: 60, payout5: 150, isScatter: true },
      { id: 'macaw', icon: '🦜', label: 'Arara Azul', color: '#38bdf8', bg: 'linear-gradient(135deg,#0284c7,#0369a1)', payout3: 50, payout4: 140, payout5: 360 },
      { id: 'soccer', icon: '⚽', label: 'Bola de Ouro', color: '#f8fafc', bg: 'linear-gradient(135deg,#15803d,#14532d)', payout3: 36, payout4: 90, payout5: 220 },
      { id: 'accordion', icon: '🪗', label: 'Sanfona Forró', color: '#fb923c', bg: 'linear-gradient(135deg,#c2410c,#7c2d12)', payout3: 24, payout4: 60, payout5: 140 },
      { id: 'coconut', icon: '🥥', label: 'Praia Verão', color: '#4ade80', bg: 'linear-gradient(135deg,#0d9488,#115e59)', payout3: 14, payout4: 34, payout5: 80 },
      { id: 'pineapple', icon: '🍍', label: 'Tropical Gold', color: '#facc15', bg: 'linear-gradient(135deg,#ca8a04,#713f12)', payout3: 10, payout4: 24, payout5: 60 },
      { id: 'hibiscus', icon: '🌺', label: 'Flor do Sertão', color: '#f472b6', bg: 'linear-gradient(135deg,#be185d,#500724)', payout3: 8, payout4: 20, payout5: 45 },
    ],
    names: [
      'Carnaval do Rio', 'Forró Aracaju', 'Tesouro da Amazônia', 'Samba Ouro VIP', 'Copacabana Sunset',
      'Frevo Pernambuco', 'Bahia Axé Spin', 'Cangaço Dourado', 'Pantanal Selvagem', 'Ipanema Beach 777',
      'Festa Junina Reels', 'Capoeira Master', 'Bumba-Meu-Boi', 'Maracanã Gol', 'Fernando de Noronha',
      'Sertão Encantado', 'Lapa Boêmia', 'Pão de Açúcar Gold', 'Cataratas Fortuna', 'Alegria Brasil 5x3',
    ],
  },
  {
    id: 'pirates',
    label: 'Piratas',
    icon: '🏴‍☠️',
    bg: ['#0f172a', '#1e293b'],
    frame: ['#f59e0b', '#dc2626'],
    accent: '#fbbf24',
    symbols: [
      { id: 'wild', icon: '🏴‍☠️', badge: 'WILD', label: 'Bandeira Pirata', color: '#f8fafc', bg: 'linear-gradient(135deg,#dc2626,#450a0a)', payout3: 120, payout4: 320, payout5: 820, isWild: true, mult: 3 },
      { id: 'scatter', icon: '🗺️', badge: 'SCATTER', label: 'Mapa Tesouro', color: '#fde68a', bg: 'linear-gradient(135deg,#b45309,#451a03)', payout3: 20, payout4: 58, payout5: 145, isScatter: true },
      { id: 'chest', icon: '💰', label: 'Baú de Ouro', color: '#fde047', bg: 'linear-gradient(135deg,#ca8a04,#713f12)', payout3: 52, payout4: 140, payout5: 380 },
      { id: 'ship', icon: '⛵', label: 'Galeão Real', color: '#93c5fd', bg: 'linear-gradient(135deg,#1d4ed8,#1e3a8a)', payout3: 34, payout4: 88, payout5: 215 },
      { id: 'compass', icon: '🧭', label: 'Bússola', color: '#fbbf24', bg: 'linear-gradient(135deg,#475569,#0f172a)', payout3: 22, payout4: 56, payout5: 135 },
      { id: 'anchor', icon: '⚓', label: 'Âncora Ferro', color: '#cbd5e1', bg: 'linear-gradient(135deg,#334155,#0f172a)', payout3: 14, payout4: 34, payout5: 80 },
      { id: 'sword', icon: '⚔️', label: 'Sabres', color: '#fca5a5', bg: 'linear-gradient(135deg,#7f1d1d,#450a0a)', payout3: 10, payout4: 24, payout5: 58 },
      { id: 'rum', icon: '🍾', label: 'Garrafa Rum', color: '#86efac', bg: 'linear-gradient(135deg,#166534,#052e16)', payout3: 8, payout4: 18, payout5: 44 },
    ],
    names: [
      'Blackbeard Gold', 'Kraken Island', 'Seven Seas Jackpot', 'Treasure Map 5x3', 'Corsair Queen',
      'Caribbean Plunder', 'Ghost Ship Reels', 'Captain Hook VIP', 'Cannonball Bonus', 'Tortuga Bay',
      'Skull & Crossbones', 'Golden Galleon', 'Mermaid Cove', 'Buccaneer Loot', 'Compass of Fate',
      'Pirate Cove 777', 'Sunken Doubloons', 'Anchor Spin', 'Reef Raiders', 'Admiral Bounty',
    ],
  },
  {
    id: 'orient',
    label: 'Oriente & Dragões',
    icon: '🐉',
    bg: ['#7f1d1d', '#450a0a'],
    frame: ['#facc15', '#ef4444'],
    accent: '#fde047',
    symbols: [
      { id: 'wild', icon: '🐉', badge: 'WILD', label: 'Dragão Imperial', color: '#fde047', bg: 'linear-gradient(135deg,#dc2626,#7f1d1d)', payout3: 135, payout4: 360, payout5: 920, isWild: true, mult: 5 },
      { id: 'scatter', icon: '🏮', badge: 'SCATTER', label: 'Lanterna Sorte', color: '#fca5a5', bg: 'linear-gradient(135deg,#b91c1c,#450a0a)', payout3: 22, payout4: 64, payout5: 160, isScatter: true },
      { id: 'panda', icon: '🐼', label: 'Panda Fortuna', color: '#f8fafc', bg: 'linear-gradient(135deg,#15803d,#052e16)', payout3: 50, payout4: 135, payout5: 350 },
      { id: 'koi', icon: '🎏', label: 'Carpa Koi', color: '#fb923c', bg: 'linear-gradient(135deg,#0284c7,#0c4a6e)', payout3: 34, payout4: 86, payout5: 210 },
      { id: 'fan', icon: '🪭', label: 'Leque Imperial', color: '#f472b6', bg: 'linear-gradient(135deg,#9d174d,#500724)', payout3: 22, payout4: 55, payout5: 130 },
      { id: 'coin', icon: '🪙', label: 'Moeda Jade', color: '#fde047', bg: 'linear-gradient(135deg,#a16207,#422006)', payout3: 14, payout4: 34, payout5: 80 },
      { id: 'sakura', icon: '🌸', label: 'Flor Sakura', color: '#fbcfe8', bg: 'linear-gradient(135deg,#be185d,#500724)', payout3: 10, payout4: 24, payout5: 58 },
      { id: 'bamboo', icon: '🎋', label: 'Bambu Verde', color: '#4ade80', bg: 'linear-gradient(135deg,#166534,#052e16)', payout3: 8, payout4: 18, payout5: 44 },
    ],
    names: [
      'Golden Dragon 888', 'Samurai Honor', 'Lucky Panda Reels', 'Sakura Fortune', 'Emperor Jade',
      'Koi Pond Jackpot', 'Red Lantern VIP', 'Ninja Shadow Spin', 'Dynasty Gold 5x3', 'Lotus Palace',
      'Tiger Temple', 'Kung Fu Riches', 'Geisha Blossoms', 'Great Wall Bonus', 'Fu Manchu Gold',
      'Shogun Treasures', 'Bamboo Luck', 'Phoenix Rising 88', 'Pagoda Mystery', 'Imperial Lion',
    ],
  },
  {
    id: 'west',
    label: 'Faroeste',
    icon: '🤠',
    bg: ['#7c2d12', '#431407'],
    frame: ['#f59e0b', '#b45309'],
    accent: '#fdba74',
    symbols: [
      { id: 'wild', icon: '⭐', badge: 'WILD', label: 'Estrela Xerife', color: '#fde047', bg: 'linear-gradient(135deg,#d97706,#78350f)', payout3: 120, payout4: 320, payout5: 840, isWild: true, mult: 3 },
      { id: 'scatter', icon: '🚂', badge: 'SCATTER', label: 'Expresso Oeste', color: '#93c5fd', bg: 'linear-gradient(135deg,#1e3a8a,#0f172a)', payout3: 20, payout4: 58, payout5: 150, isScatter: true },
      { id: 'cowboy', icon: '🤠', label: 'Pistoleiro', color: '#fdba74', bg: 'linear-gradient(135deg,#9a3412,#431407)', payout3: 50, payout4: 135, payout5: 360 },
      { id: 'horse', icon: '🐎', label: 'Cavalo Selvagem', color: '#fde68a', bg: 'linear-gradient(135deg,#78350f,#451a03)', payout3: 34, payout4: 86, payout5: 215 },
      { id: 'gold', icon: '⛏️', label: 'Mina de Ouro', color: '#fde047', bg: 'linear-gradient(135deg,#a16207,#422006)', payout3: 22, payout4: 56, payout5: 135 },
      { id: 'boot', icon: '🥾', label: 'Bota Texana', color: '#fb923c', bg: 'linear-gradient(135deg,#7c2d12,#431407)', payout3: 14, payout4: 34, payout5: 80 },
      { id: 'cactus', icon: '🌵', label: 'Cacto Deserto', color: '#4ade80', bg: 'linear-gradient(135deg,#15803d,#052e16)', payout3: 10, payout4: 24, payout5: 58 },
      { id: 'horseshoe', icon: '🧲', label: 'Ferradura Sorte', color: '#cbd5e1', bg: 'linear-gradient(135deg,#334155,#0f172a)', payout3: 8, payout4: 18, payout5: 44 },
    ],
    names: [
      'Wild Sheriff', 'Gold Rush Canyon', 'Outlaw Express', 'Texas Saloon 777', 'Desert Mustang',
      'Wanted Dead or Wild', 'Silver Spur VIP', 'Canyon Bandit', 'Bounty Hunter 5x3', 'El Paso Reels',
      'Dynamite Mine', 'High Noon Duel', 'Cowgirl Fortune', 'Stagecoach Loot', 'Cactus Jackpot',
      'Rodeo Stampede', 'Apache Gold', 'Tombstone Bonus', 'Prairie Thunder', 'Frontier Legends',
    ],
  },
  {
    id: 'fruits',
    label: 'Frutas & Doces',
    icon: '🍓',
    bg: ['#831843', '#4c0519'],
    frame: ['#f472b6', '#fbbf24'],
    accent: '#fbcfe8',
    symbols: [
      { id: 'wild', icon: '🍭', badge: 'WILD', label: 'Pirulito Wild', color: '#fef08a', bg: 'linear-gradient(135deg,#ec4899,#9d174d)', payout3: 115, payout4: 310, payout5: 800, isWild: true, mult: 5 },
      { id: 'scatter', icon: '🧁', badge: 'SCATTER', label: 'Cupcake Bônus', color: '#fbcfe8', bg: 'linear-gradient(135deg,#7c3aed,#4c1d95)', payout3: 18, payout4: 55, payout5: 140, isScatter: true },
      { id: 'strawberry', icon: '🍓', label: 'Morango Doce', color: '#fda4af', bg: 'linear-gradient(135deg,#e11d48,#881337)', payout3: 48, payout4: 130, payout5: 340 },
      { id: 'watermelon', icon: '🍉', label: 'Melancia Fresh', color: '#86efac', bg: 'linear-gradient(135deg,#16a34a,#14532d)', payout3: 32, payout4: 82, payout5: 205 },
      { id: 'grape', icon: '🍇', label: 'Uva Real', color: '#d8b4fe', bg: 'linear-gradient(135deg,#7e22ce,#3b0764)', payout3: 22, payout4: 55, payout5: 130 },
      { id: 'orange', icon: '🍊', label: 'Laranja Ouro', color: '#fdba74', bg: 'linear-gradient(135deg,#ea580c,#7c2d12)', payout3: 14, payout4: 34, payout5: 80 },
      { id: 'lemon', icon: '🍋', label: 'Limão Neon', color: '#fef08a', bg: 'linear-gradient(135deg,#ca8a04,#713f12)', payout3: 10, payout4: 24, payout5: 58 },
      { id: 'donut', icon: '🍩', label: 'Donut Glacê', color: '#f9a8d4', bg: 'linear-gradient(135deg,#be185d,#500724)', payout3: 8, payout4: 18, payout5: 44 },
    ],
    names: [
      'Sweet Candy Blast', 'Mega Cherry Spin', 'Tropical Juice 5x3', 'Berry Jackpot', 'Sugar Rush VIP',
      'Fruit Fiesta 777', 'Watermelon Boom', 'Donut Paradise', 'Citrus Splash', 'Gummy Bear Gold',
      'Chocolate Factory', 'Ice Cream Swirl', 'Grape Harvest', 'Tutti Frutti Turbo', 'Cupcake Party',
      'Lollipop Multiplier', 'Kiwi Delight', 'Peach Melba Reels', 'Rainbow Candies', 'Juicy Deluxe',
    ],
  },
  {
    id: 'cyber',
    label: 'Cyber & Espaço',
    icon: '🚀',
    bg: ['#020617', '#1e1b4b'],
    frame: ['#06b6d4', '#a855f7'],
    accent: '#22d3ee',
    symbols: [
      { id: 'wild', icon: '⚡', badge: 'WILD', label: 'Núcleo Cyber', color: '#67e8f9', bg: 'linear-gradient(135deg,#0891b2,#1e3a8a)', payout3: 130, payout4: 350, payout5: 900, isWild: true, mult: 4 },
      { id: 'scatter', icon: '🛸', badge: 'SCATTER', label: 'Nave UFO', color: '#e879f9', bg: 'linear-gradient(135deg,#9333ea,#3b0764)', payout3: 22, payout4: 64, payout5: 160, isScatter: true },
      { id: 'rocket', icon: '🚀', label: 'Foguete Turbo', color: '#fca5a5', bg: 'linear-gradient(135deg,#dc2626,#450a0a)', payout3: 52, payout4: 145, payout5: 370 },
      { id: 'planet', icon: '🪐', label: 'Saturno Neon', color: '#fde047', bg: 'linear-gradient(135deg,#ca8a04,#422006)', payout3: 34, payout4: 88, payout5: 220 },
      { id: 'robot', icon: '🤖', label: 'Robô IA', color: '#93c5fd', bg: 'linear-gradient(135deg,#1d4ed8,#0f172a)', payout3: 24, payout4: 60, payout5: 140 },
      { id: 'alien', icon: '👾', label: 'Pixel Alien', color: '#4ade80', bg: 'linear-gradient(135deg,#15803d,#052e16)', payout3: 15, payout4: 36, payout5: 85 },
      { id: 'comet', icon: '☄️', label: 'Cometa', color: '#fdba74', bg: 'linear-gradient(135deg,#c2410c,#431407)', payout3: 10, payout4: 24, payout5: 58 },
      { id: 'crystal', icon: '🔮', label: 'Cristal Quântico', color: '#c084fc', bg: 'linear-gradient(135deg,#6b21a8,#3b0764)', payout3: 8, payout4: 20, payout5: 46 },
    ],
    names: [
      'Neon Cyber 2099', 'Galactic Star VIP', 'Astro Nova 5x3', 'Laser Matrix', 'Quantum Reels',
      'Cyberpunk City', 'Mars Colony Gold', 'Hyperdrive 777', 'Robo Jackpot', 'Alien Invasion',
      'Supernova Spin', 'Nebula Riches', 'Starship Enterprise', 'Synthwave Beat', 'Gravity Zero',
      'Plasma Core Bonus', 'Cosmos Explorer', 'VR Arcade 3000', 'Black Hole Multiplier', 'Orion Belt',
    ],
  },
  {
    id: 'magic',
    label: 'Fantasia & Magia',
    icon: '🪄',
    bg: ['#3b0764', '#1e1b4b'],
    frame: ['#c084fc', '#facc15'],
    accent: '#e879f9',
    symbols: [
      { id: 'wild', icon: '🪄', badge: 'WILD', label: 'Varinha Mágica', color: '#fef08a', bg: 'linear-gradient(135deg,#9333ea,#4c1d95)', payout3: 125, payout4: 335, payout5: 860, isWild: true, mult: 3 },
      { id: 'scatter', icon: '🏰', badge: 'SCATTER', label: 'Castelo Real', color: '#93c5fd', bg: 'linear-gradient(135deg,#2563eb,#1e3a8a)', payout3: 20, payout4: 60, payout5: 150, isScatter: true },
      { id: 'phoenix', icon: '🔥', label: 'Fênix de Fogo', color: '#fdba74', bg: 'linear-gradient(135deg,#ea580c,#7c2d12)', payout3: 52, payout4: 140, payout5: 370 },
      { id: 'fairy', icon: '🧚', label: 'Fada Cristalina', color: '#f9a8d4', bg: 'linear-gradient(135deg,#db2777,#831843)', payout3: 35, payout4: 90, payout5: 225 },
      { id: 'book', icon: '📖', label: 'Grimório', color: '#fde047', bg: 'linear-gradient(135deg,#b45309,#451a03)', payout3: 24, payout4: 60, payout5: 140 },
      { id: 'potion', icon: '🧪', label: 'Poção Rubi', color: '#4ade80', bg: 'linear-gradient(135deg,#15803d,#052e16)', payout3: 14, payout4: 34, payout5: 82 },
      { id: 'ring', icon: '💍', label: 'Anel Élfico', color: '#67e8f9', bg: 'linear-gradient(135deg,#0284c7,#0c4a6e)', payout3: 10, payout4: 24, payout5: 58 },
      { id: 'owl', icon: '🦉', label: 'Coruja Sábia', color: '#cbd5e1', bg: 'linear-gradient(135deg,#475569,#0f172a)', payout3: 8, payout4: 18, payout5: 44 },
    ],
    names: [
      'Merlin Spells', 'Crystal Fairy', 'Dragon Castle 5x3', 'Phoenix Flame VIP', 'Enchanted Forest',
      'Wizard Tower 777', 'Elven Kingdom', 'Magic Potion Spin', 'Unicorn Dreams', 'Sorcerer Gold',
      'Mystic Owl Reels', 'Rune Stone Bonus', 'Goblin Vault', 'Moonlight Witch', 'Avalon Legends',
      'Starlight Grimoire', 'Alchemist Riches', 'Knight of Fire', 'Arcane Portal', 'Emerald Kingdom',
    ],
  },
  {
    id: 'vip',
    label: 'Esportes & VIP',
    icon: '👑',
    bg: ['#0f172a', '#1e3a8a'],
    frame: ['#facc15', '#3b82f6'],
    accent: '#fde047',
    symbols: [
      { id: 'wild', icon: '👑', badge: 'WILD', label: 'Coroa VIP', color: '#fef08a', bg: 'linear-gradient(135deg,#eab308,#854d0e)', payout3: 140, payout4: 380, payout5: 980, isWild: true, mult: 5 },
      { id: 'scatter', icon: '🏆', badge: 'SCATTER', label: 'Troféu Campeão', color: '#fde047', bg: 'linear-gradient(135deg,#2563eb,#1e3a8a)', payout3: 24, payout4: 68, payout5: 170, isScatter: true },
      { id: 'car', icon: '🏎️', label: 'Fórmula VIP', color: '#fca5a5', bg: 'linear-gradient(135deg,#dc2626,#7f1d1d)', payout3: 55, payout4: 150, payout5: 400 },
      { id: 'watch', icon: '⌚', label: 'Relógio Luxo', color: '#fde68a', bg: 'linear-gradient(135deg,#475569,#0f172a)', payout3: 36, payout4: 95, payout5: 240 },
      { id: 'yacht', icon: '🛥️', label: 'Iate Dourado', color: '#93c5fd', bg: 'linear-gradient(135deg,#0284c7,#0c4a6e)', payout3: 25, payout4: 62, payout5: 150 },
      { id: 'chip', icon: '🎰', label: 'Ficha Diamante', color: '#f472b6', bg: 'linear-gradient(135deg,#be185d,#500724)', payout3: 15, payout4: 36, payout5: 85 },
      { id: 'glove', icon: '🥊', label: 'Campeão Ringue', color: '#fb923c', bg: 'linear-gradient(135deg,#b45309,#451a03)', payout3: 10, payout4: 24, payout5: 60 },
      { id: 'champagne', icon: '🍾', label: 'Brinde Gala', color: '#86efac', bg: 'linear-gradient(135deg,#15803d,#052e16)', payout3: 8, payout4: 20, payout5: 46 },
    ],
    names: [
      'Copa Brasil VIP', 'Royal Poker Chips', 'Grand Prix Turbo', 'Diamond Mansion', 'Golden Yacht Club',
      'Boxing Champion', 'Monte Carlo Gala', 'Super Bowl Spin', 'Tennis Grand Slam', 'Gold Medal 777',
      'Billionaire Vault', 'Red Carpet Reels', 'Jet Set Luxury', 'VIP Lounge 5x3', 'Champagne Jackpot',
      'Black Card Bonus', 'Penthouse Riches', 'Derby Race Gold', 'All-Star Arena', 'Jogaê Crown Finale',
    ],
  },
]

function slugify(str) {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
}

const COLLECTION_COVERS = {
  classics: [8, 23, 25, 33, 22],
  mythology: [2, 13, 39, 4, 15],
  farm: [5, 40, 29, 31, 17],
  egypt: [16, 32, 31, 39, 18],
  brasil: [9, 26, 35, 3, 21],
  pirates: [36, 4, 11, 3, 18],
  orient: [7, 14, 37, 6, 39],
  west: [18, 22, 23, 31, 8],
  fruits: [1, 20, 40, 33, 26],
  cyber: [38, 28, 25, 33, 15],
  magic: [10, 12, 27, 24, 6, 34],
  vip: [30, 21, 22, 35, 23],
}

export const FEATURED_40_MAP = [
  ['sweet_candy_blast', 1, 'DESTAQUE'],
  ['power_of_zeus', 2, ''],
  ['kraken_island', 3, ''],
  ['athena_wisdom', 4, ''],
  ['farm_village', 5, 'NOVO'],
  ['merlin_spells', 6, ''],
  ['emperor_jade', 7, ''],
  ['american_sevens', 8, 'HOT'],
  ['tesouro_da_amazonia', 9, ''],
  ['phoenix_flame_vip', 10, ''],
  ['seven_seas_jackpot', 11, ''],
  ['crystal_fairy', 12, ''],
  ['poseidon_trident', 13, ''],
  ['golden_dragon_888', 14, ''],
  ['sakura_fortune', 15, ''],
  ['book_of_pharaoh', 16, ''],
  ['happy_piggy_reels', 17, ''],
  ['gold_rush_canyon', 18, ''],
  ['cleopatra_gold', 19, ''],
  ['sugar_rush_vip', 20, ''],
  ['carnaval_do_rio', 21, ''],
  ['royal_poker_chips', 22, ''],
  ['red_hot_sevens', 23, ''],
  ['enchanted_forest', 24, ''],
  ['vegas_gold_deluxe', 25, ''],
  ['copacabana_sunset', 26, ''],
  ['dragon_castle_5x3', 27, ''],
  ['galactic_star_vip', 28, ''],
  ['sunny_barn_jackpot', 29, ''],
  ['diamond_mansion', 30, ''],
  ['cornfield_riches', 31, ''],
  ['anubis_rising', 32, ''],
  ['mega_cherry_spin', 33, ''],
  ['hades_underworld', 34, ''],
  ['samba_ouro_vip', 35, ''],
  ['blackbeard_gold', 36, ''],
  ['samurai_honor', 37, ''],
  ['astro_nova_5x3', 38, ''],
  ['odin_thunder', 39, ''],
  ['golden_harvest', 40, 'BÔNUS'],
]
const FEATURED_COVERS = Object.fromEntries(FEATURED_40_MAP.map(([id, n]) => [id, n]))
const FEATURED_ORDER = Object.fromEntries(FEATURED_40_MAP.map(([id, , ], i) => [id, i + 1]))
const FEATURED_RIBBON = Object.fromEntries(FEATURED_40_MAP.map(([id, , r]) => [id, r]))

// Gera exatamente 240 máquinas únicas (12 coleções × 20 máquinas)
export const VIDEO_SLOTS_240 = []
let seq = 0
for (const col of SLOT_COLLECTIONS) {
  col.names.forEach((name, idx) => {
    seq += 1
    const id = slugify(name)
    // American Sevens = 3x1 gigante clássico; Power of Zeus & Farm Village = 5x3; distribuição variada
    let layout = '5x3'
    let archetype = 'standard5x3'
    let lines = 20
    let colHeights = null
    if (id === 'american_sevens' || (col.id === 'classics' && idx % 3 === 0)) {
      layout = '3x1'
      archetype = 'classic3'
      lines = 5
    } else if (id === 'athena_wisdom' || (idx % 5 === 1 && !['power_of_zeus', 'farm_village', 'golden_harvest'].includes(id))) {
      layout = 'staggered'
      archetype = 'staggered'
      lines = 15
      colHeights = [3, 4, 4, 4, 3]
    } else if (id === 'golden_harvest' || (idx % 5 === 3 && !['power_of_zeus', 'farm_village'].includes(id))) {
      layout = '5x4-lock'
      archetype = 'lock5x4'
      lines = 9
    } else if (idx % 4 === 1) {
      layout = '3x3'
      archetype = 'classic3'
      lines = 9
    } else if (id === 'farm_village' || idx % 3 === 2) {
      layout = '5x3'
      archetype = 'standard5x3'
      lines = 15
    } else {
      layout = '5x3'
      archetype = 'standard5x3'
      lines = idx % 2 === 0 ? 20 : 25
    }
    const volatility = idx % 3 === 0 ? 'Alta' : idx % 3 === 1 ? 'Média' : 'Baixa'
    const wildMult = id === 'american_sevens' ? 75 : col.symbols[0].mult || 5
    // Pequena rotação de paleta por máquina para cada gabinete ter personalidade própria
    const hueShift = (idx * 17) % 360
    VIDEO_SLOTS_240.push({
      id,
      index: seq,
      name,
      collection: col.id,
      collectionLabel: col.label,
      collectionIcon: col.icon,
      layout,
      archetype,
      colHeights,
      cols: ['5x3', '5x4-lock', 'staggered'].includes(layout) ? 5 : 3,
      rows: layout === '3x1' ? 1 : ['5x4-lock', 'staggered'].includes(layout) ? 4 : 3,
      lines,
      volatility,
      wildMult,
      hueShift,
      bg: col.bg,
      frame: col.frame,
      accent: col.accent,
      featuredOrder: FEATURED_ORDER[id] || 999,
      ribbon: FEATURED_RIBBON[id] || '',
      cover: `/slots-covers/cover-${String(FEATURED_COVERS[id] ?? (COLLECTION_COVERS[col.id] || [8])[idx % (COLLECTION_COVERS[col.id]?.length || 1)]).padStart(2, '0')}.webp`,
      symbols: col.symbols.map((s) =>
        s.isWild && id === 'american_sevens' ? { ...s, badge: 'x75', mult: 75 } : s,
      ),
    })
  })
}

export const SLOT_BY_ID = new Map(VIDEO_SLOTS_240.map((s) => [s.id, s]))

// Paylines para 5x3 (primeiras N linhas) e 3x3

// 9 linhas do Jogo Base (linha 0 trancada -> usa linhas 1, 2, 3) e 9 linhas dos Giros Grátis (5x4 liberado)
export const LOCK5X4_BASE_LINES = [
  [2, 2, 2, 2, 2],
  [3, 3, 3, 3, 3],
  [1, 1, 1, 1, 1],
  [2, 2, 1, 2, 2],
  [1, 1, 2, 1, 1],
  [2, 1, 2, 1, 2],
  [1, 2, 1, 2, 1],
  [2, 3, 3, 3, 2],
  [1, 3, 3, 3, 1],
]

export const LOCK5X4_FREE_LINES = [
  [0, 0, 0, 0, 0],
  [1, 1, 1, 1, 1],
  [2, 2, 2, 2, 2],
  [3, 3, 3, 3, 3],
  [0, 1, 2, 1, 0],
  [3, 2, 1, 2, 3],
  [1, 0, 1, 2, 1],
  [2, 3, 2, 1, 2],
  [0, 1, 1, 2, 3],
]

// Linhas para grade escalonada 3-4-4-4-3 (col 0 e 4 têm linhas 0..2; col 1,2,3 têm linhas 0..3)
export const STAGGERED_LINES = [
  [1, 1, 1, 1, 1],
  [1, 2, 2, 2, 1],
  [0, 0, 0, 0, 0],
  [2, 3, 3, 3, 2],
  [0, 1, 2, 1, 0],
  [2, 2, 1, 2, 2],
  [0, 1, 1, 1, 0],
  [2, 2, 2, 2, 2],
  [1, 0, 1, 0, 1],
  [1, 3, 2, 3, 1],
  [0, 0, 1, 2, 2],
  [2, 3, 2, 1, 0],
  [1, 1, 2, 1, 1],
  [1, 2, 1, 2, 1],
  [0, 2, 3, 2, 0],
]

const PAYLINES_5X3 = [
  [1, 1, 1, 1, 1],
  [0, 0, 0, 0, 0],
  [2, 2, 2, 2, 2],
  [0, 1, 2, 1, 0],
  [2, 1, 0, 1, 2],
  [0, 0, 1, 2, 2],
  [2, 2, 1, 0, 0],
  [1, 0, 0, 0, 1],
  [1, 2, 2, 2, 1],
  [1, 0, 1, 2, 1],
  [1, 2, 1, 0, 1],
  [0, 1, 1, 1, 0],
  [2, 1, 1, 1, 2],
  [0, 1, 0, 1, 0],
  [2, 1, 2, 1, 2],
  [1, 1, 0, 1, 1],
  [1, 1, 2, 1, 1],
  [0, 2, 0, 2, 0],
  [2, 0, 2, 0, 2],
  [0, 2, 2, 2, 0],
  [2, 0, 0, 0, 2],
  [0, 0, 2, 0, 0],
  [2, 2, 0, 2, 2],
  [1, 0, 2, 0, 1],
  [1, 2, 0, 2, 1],
]

const PAYLINES_3X3 = [
  [1, 1, 1],
  [0, 0, 0],
  [2, 2, 2],
  [0, 1, 2],
  [2, 1, 0],
  [0, 1, 0],
  [2, 1, 2],
  [1, 0, 1],
  [1, 2, 1],
]

// Pesos equilibrados para diversão social (~96% RTP recreativo)
const SYMBOL_WEIGHTS = [4, 7, 10, 13, 16, 18, 20, 12]
const WEIGHT_TOTAL = SYMBOL_WEIGHTS.reduce((a, b) => a + b, 0)

function pickSymbol(symbols, rng) {
  let r = rng() * WEIGHT_TOTAL
  for (let i = 0; i < symbols.length; i++) {
    r -= SYMBOL_WEIGHTS[i] ?? 10
    if (r <= 0) return symbols[i]
  }
  return symbols[symbols.length - 1]
}

export function evaluateSpin(slot, bet, rng = Math.random, opts = {}) {
  const { cols, rows, symbols, lines, layout } = slot
  // grid[row][col]
  const grid = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => pickSymbol(symbols, rng).id),
  )
  const symMap = new Map(symbols.map((s) => [s.id, s]))
  const wildSym = symbols.find((s) => s.isWild)
  const scatterSym = symbols.find((s) => s.isScatter)

  let totalWin = 0
  const winLines = []
  const winCells = new Set()

  if (layout === '3x1') {
    const lineIds = [grid[0][0], grid[0][1], grid[0][2]]
    const nonWild = lineIds.filter((id) => id !== wildSym?.id)
    const wildCount = 3 - nonWild.length
    if (wildCount === 3) {
      const mult = Math.min(slot.wildMult || 75, 75)
      const amount = Math.round(bet * mult)
      totalWin += amount
      winLines.push({ line: 1, symbol: wildSym.id, count: 3, amount })
      ;[0, 1, 2].forEach((c) => winCells.add(`0-${c}`))
    } else if (nonWild.length > 0 && nonWild.every((id) => id === nonWild[0])) {
      const base = symMap.get(nonWild[0])
      const wildBoost = wildCount === 2 ? Math.min(slot.wildMult || 15, 25) : wildCount === 1 ? 3 : 1
      const amount = Math.round((bet / 5) * (base.payout3 || 12) * wildBoost)
      totalWin += amount
      winLines.push({ line: 1, symbol: base.id, count: 3, amount })
      ;[0, 1, 2].forEach((c) => winCells.add(`0-${c}`))
    } else if (wildCount >= 1) {
      // 1 ou 2 Wilds em máquina 3x1 pagam prêmio parcial divertido
      const amount = Math.round(bet * (wildCount === 2 ? 4 : 1.2))
      totalWin += amount
      winLines.push({ line: 1, symbol: wildSym.id, count: wildCount, amount })
      lineIds.forEach((id, c) => {
        if (id === wildSym.id) winCells.add(`0-${c}`)
      })
    }
  } else {
    const isFree = Boolean(opts?.freeSpin)
    const activeLines =
      layout === '5x4-lock'
        ? (isFree ? LOCK5X4_FREE_LINES : LOCK5X4_BASE_LINES)
        : layout === 'staggered'
          ? STAGGERED_LINES.slice(0, lines)
          : (layout === '5x3' ? PAYLINES_5X3 : PAYLINES_3X3).slice(0, lines)
    const lineBet = Math.max(10, bet / activeLines.length)
    activeLines.forEach((pattern, lineIdx) => {
      const ids = pattern.map((r, c) => grid[r][c])
      let target = null
      let matchCount = 0
      let hasWild = false
      for (let c = 0; c < cols; c++) {
        const cur = ids[c]
        if (cur === scatterSym?.id) break
        if (cur === wildSym?.id) {
          hasWild = true
          matchCount++
        } else if (!target) {
          target = cur
          matchCount++
        } else if (cur === target) {
          matchCount++
        } else {
          break
        }
      }
      if (matchCount >= 3) {
        const sym = symMap.get(target || wildSym?.id)
        const basePay = matchCount === 5 ? sym.payout5 : matchCount === 4 ? sym.payout4 : sym.payout3
        const mult = hasWild && target ? (wildSym?.mult || 2) : 1
        const amount = Math.round(lineBet * (basePay || 10) * mult)
        totalWin += amount
        winLines.push({ line: lineIdx + 1, symbol: sym.id, count: matchCount, amount })
        for (let c = 0; c < matchCount; c++) {
          winCells.add(`${pattern[c]}-${c}`)
        }
      }
    })
  }

  // Verifica SCATTER em posições ativas (ignora linha 0 trancada no jogo base de 5x4-lock)
  const scatterStartRow = layout === '5x4-lock' && !opts?.freeSpin ? 1 : 0
  let scatterCount = 0
  if (scatterSym) {
    for (let r = scatterStartRow; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (grid[r][c] === scatterSym.id) scatterCount++
      }
    }
  }
  const freeSpinsWon = scatterCount >= 3 ? (scatterCount >= 5 ? 15 : scatterCount === 4 ? 10 : 5) : 0
  if (scatterCount >= 3) {
    const scatterWin = Math.round(bet * (scatterCount >= 5 ? 25 : scatterCount === 4 ? 8 : 3))
    totalWin += scatterWin
    for (let r = scatterStartRow; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (grid[r][c] === scatterSym.id) winCells.add(`${r}-${c}`)
      }
    }
  }

  // Mini chance de Mega Jackpot quando tira 5x Wild ou 3x Wild em 3x1
  const jackpotHit =
    (layout === '3x1' && grid[0].every((id) => id === wildSym?.id) && rng() < 0.08) ||
    (layout === '5x3' && winLines.some((l) => l.count === 5 && l.symbol === wildSym?.id) && rng() < 0.05)

  // Em grade escalonada 3-4-4-4-3, colunas externas têm apenas 3 células (índice 3 fica null)
  if (layout === 'staggered') {
    grid[3][0] = null
    grid[3][4] = null
  }

  // Em lock5x4, 3 símbolos premium/scatter nos rolos centrais (2,3,4) ativam minigame Pick-3 Bonus!
  let bonusPick = null
  if (layout === '5x4-lock') {
    const startRow = opts?.freeSpin ? 0 : 1
    let midBonusCount = 0
    for (let c = 1; c <= 3; c++) {
      for (let r = startRow; r < rows; r++) {
        if (grid[r][c] === scatterSym?.id || grid[r][c] === symbols[2]?.id) {
          midBonusCount++
          break
        }
      }
    }
    if (midBonusCount >= 3 && rng() < 0.35) {
      bonusPick = {
        picks: 3,
        prizes: [2, 3, 5, 8, 12, 20].map((m) => Math.round(bet * m)),
      }
    }
  }

  return {
    grid,
    win: totalWin,
    winLines,
    winCells: [...winCells],
    freeSpinsWon: layout === '5x4-lock' && freeSpinsWon > 0 ? 7 : freeSpinsWon,
    bonusPick,
    jackpotHit,
  }
}
