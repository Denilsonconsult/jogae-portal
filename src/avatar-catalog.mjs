import { NEW_ACCESSORIES } from './avatar-accessories.mjs'
import { NEW_CLOTHES } from './avatar-bottoms.mjs'
import { NEW_DETAILS } from './avatar-details.mjs'
import { FACES, BROWS, FACE_INK, MAKEUP } from './avatar-faces.mjs'
import { NEW_EXTRAS } from './avatar-extras.mjs'
import { NEW_RESORT } from './avatar-resort.mjs'
import { NEW_HAIR } from './avatar-hair.mjs'
import { NEW_KITS } from './avatar-kits.mjs'
import { NEW_SHOES } from './avatar-shoes.mjs'
import { NEW_TOPS } from './avatar-tops.mjs'

export const LOOK_COUNT = 16
// Catálogo de avatares e peças do estúdio Jogaê.
export const MAIN_TABS = [
  { id: 'especial', label: 'ESPECIAL' },
  { id: 'rosto', label: 'ROSTO' },
  { id: 'cabelo', label: 'CABELO' },
  { id: 'camisas', label: 'CAMISAS' },
  { id: 'chapeus', label: 'CHAPÉUS' },
  { id: 'acessorios', label: 'ACESSÓRIOS' },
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
  { id: 'bg_dawn', name: 'Amanhecer', c1: '#ffe3a6', c2: '#f091a3' },
  { id: 'bg_lagoon', name: 'Lagoa Azul', c1: '#ccfbf1', c2: '#0aa6bd' },
  { id: 'bg_lilac', name: 'Lavanda', c1: '#ede9fe', c2: '#bd96ff' },
  { id: 'bg_lemon', name: 'Lima', c1: '#fffbaf', c2: '#8dd964' },
  { id: 'bg_coral', name: 'Recife de Coral', c1: '#fcdbc7', c2: '#e6665b' },
  { id: 'bg_night', name: 'Aurora Boreal', c1: '#20c997', c2: '#31216a' },
  { id: 'bg_sky', name: 'Céu de Verão', c1: '#fffbec', c2: '#83caf6' },
  { id: 'bg_rose', name: 'Rosa Cristal', c1: '#fce7f3', c2: '#de71b4' },
]

export const BODY_TYPES = [
  {
    id: 'body_atletico',
    name: 'Atlético',
    img: '/art/avatars-base/body_atletico.webp',
    price: 0,
    slot: 'body',
    sub: 'body',
    gender: 'm',
    metrics: { eyeY: 78, lx: 192, rx: 231, neckY: 142, handX: 295, handY: 365 },
  },
  {
    id: 'body_musculoso',
    name: 'Musculoso',
    img: '/art/avatars-base/body_musculoso.webp',
    price: 180000,
    slot: 'body',
    sub: 'body',
    gender: 'm',
    metrics: { eyeY: 76, lx: 191, rx: 230, neckY: 138, handX: 303, handY: 368 },
  },
  {
    id: 'body_magro',
    name: 'Magro',
    img: '/art/avatars-base/body_magro.webp',
    price: 120000,
    slot: 'body',
    sub: 'body',
    gender: 'm',
    metrics: { eyeY: 79, lx: 192, rx: 230, neckY: 144, handX: 284, handY: 360 },
  },
  {
    id: 'body_feminino',
    name: 'Feminino',
    img: '/art/avatars-base/body_feminino.webp',
    price: 0,
    slot: 'body',
    sub: 'body',
    gender: 'f',
    metrics: { eyeY: 83, lx: 188, rx: 230, neckY: 146, handX: 288, handY: 354 },
  },
]

export const SKIN_TONES = [
  { id: 'skin_1', name: 'Porcelana', hex: '#fde2cf', price: 0, slot: 'skin', sub: 'skin' },
  { id: 'skin_2', name: 'Clara', hex: '#f5cba7', price: 0, slot: 'skin', sub: 'skin' },
  { id: 'skin_3', name: 'Dourada', hex: '#e5b288', price: 0, slot: 'skin', sub: 'skin' },
  { id: 'skin_4', name: 'Bronze', hex: '#d19260', price: 0, slot: 'skin', sub: 'skin' },
  { id: 'skin_5', name: 'Morena', hex: '#b87648', price: 0, slot: 'skin', sub: 'skin' },
  { id: 'skin_6', name: 'Castanha', hex: '#945734', price: 0, slot: 'skin', sub: 'skin' },
  { id: 'skin_7', name: 'Escura', hex: '#734024', price: 0, slot: 'skin', sub: 'skin' },
  { id: 'skin_8', name: 'Ébano', hex: '#522c19', price: 0, slot: 'skin', sub: 'skin' },
]

export const FACE_SHAPES = [
  { id: 'face_oval', name: 'Rosto Oval', scaleX: 1.0, scaleY: 1.0, price: 0, slot: 'faceShape', sub: 'skin' },
  { id: 'face_square', name: 'Rosto Quadrado', scaleX: 1.12, scaleY: 0.94, price: 0, slot: 'faceShape', sub: 'skin' },
  { id: 'face_slim', name: 'Rosto Fino', scaleX: 0.88, scaleY: 1.06, price: 0, slot: 'faceShape', sub: 'skin' },
  { id: 'face_round', name: 'Rosto Redondo', scaleX: 1.10, scaleY: 1.04, price: 0, slot: 'faceShape', sub: 'skin' },
  { id: 'face_long', name: 'Rosto Alongado', scaleX: 0.96, scaleY: 1.12, price: 40000, slot: 'faceShape', sub: 'faceShape' },
  { id: 'face_wide', name: 'Rosto Largo', scaleX: 1.16, scaleY: 1, price: 40000, slot: 'faceShape', sub: 'faceShape' },
  { id: 'face_short', name: 'Rosto Curto', scaleX: 0.97, scaleY: 0.91, price: 40000, slot: 'faceShape', sub: 'faceShape' },
  { id: 'face_narrow', name: 'Rosto Estreito', scaleX: 0.86, scaleY: 0.97, price: 40000, slot: 'faceShape', sub: 'faceShape' },
]

export const EYE_OPTIONS = [
  { id: 'eye_brown', name: 'Castanho Clássico', hex: '#5c3317', style: 'classic', price: 0, slot: 'eyes', sub: 'eyes' },
  { id: 'eye_blue', name: 'Azul Brilhante', hex: '#2580e8', style: 'classic', price: 0, slot: 'eyes', sub: 'eyes' },
  { id: 'eye_green', name: 'Verde Esmeralda', hex: '#16a34a', style: 'classic', price: 0, slot: 'eyes', sub: 'eyes' },
  { id: 'eye_amber', name: 'Âmbar Dourado', hex: '#d97706', style: 'sharp', price: 25000, slot: 'eyes', sub: 'eyes' },
  { id: 'eye_kohl', name: 'Egípcio Kohl', hex: '#06b6d4', style: 'kohl', price: 85000, slot: 'eyes', sub: 'eyes', country: 'Egito' },
  { id: 'eye_violet', name: 'Violeta Estelar', hex: '#7c3aed', style: 'sparkle', price: 65000, slot: 'eyes', sub: 'eyes' },
  { id: 'eye_ruby', name: 'Olhar Rubi VIP', hex: '#dc2626', style: 'sharp', price: 95000, slot: 'eyes', sub: 'eyes' },
  { id: 'eye_wink', name: 'Piscadinha Charme', hex: '#0284c7', style: 'wink', price: 45000, slot: 'eyes', sub: 'eyes' },
  { id: 'eye_hazel', name: 'Avelã', hex: '#997439', style: 'classic', price: 30000, slot: 'eyes', sub: 'eyes' },
  { id: 'eye_ice', name: 'Gelo', hex: '#a7e8ff', style: 'classic', price: 35000, slot: 'eyes', sub: 'eyes' },
  { id: 'eye_grey', name: 'Cinza Chumbo', hex: '#5c687c', style: 'classic', price: 40000, slot: 'eyes', sub: 'eyes' },
  { id: 'eye_jade', name: 'Jade', hex: '#08baa1', style: 'classic', price: 45000, slot: 'eyes', sub: 'eyes' },
  { id: 'eye_night', name: 'Azul Profundo', hex: '#213fc9', style: 'classic', price: 50000, slot: 'eyes', sub: 'eyes' },
  { id: 'eye_coral', name: 'Coral Radiante', hex: '#ff704a', style: 'sparkle', price: 55000, slot: 'eyes', sub: 'eyes' },
  { id: 'eye_lilac', name: 'Lilás Lunar', hex: '#cf9ffc', style: 'sparkle', price: 60000, slot: 'eyes', sub: 'eyes' },
  { id: 'eye_mint', name: 'Menta', hex: '#90f79e', style: 'sparkle', price: 65000, slot: 'eyes', sub: 'eyes' },
]

export const HAIR_COLORS = [
  { id: 'hc_black', name: 'Preto', hex: '#1c1923', hi: '#454056' },
  { id: 'hc_brown', name: 'Castanho', hex: '#5a321d', hi: '#8f5838' },
  { id: 'hc_blonde', name: 'Loiro', hex: '#e5b842', hi: '#fef08a' },
  { id: 'hc_red', name: 'Ruivo', hex: '#b83c24', hi: '#f97316' },
  { id: 'hc_white', name: 'Branco', hex: '#e2e8f0', hi: '#ffffff' },
  { id: 'hc_blue', name: 'Azul Neon', hex: '#2563eb', hi: '#60a5fa' },
  { id: 'hc_pink', name: 'Rosa Pop', hex: '#ec4899', hi: '#f9a8d4' },
  { id: 'hc_green', name: 'Verde', hex: '#16a34a', hi: '#4ade80' },
  { id: 'hc_purple', name: 'Roxo', hex: '#7c3aed', hi: '#c084fc' },
  { id: 'hc_gold', name: 'Ouro', hex: '#d97706', hi: '#fde047' },
  { id: 'hc_cocoa', name: 'Chocolate', hex: '#46231d' },
  { id: 'hc_copper', name: 'Cobre', hex: '#c25a29' },
  { id: 'hc_mahogany', name: 'Acaju', hex: '#742039' },
  { id: 'hc_platinum', name: 'Platinado', hex: '#efdcca' },
  { id: 'hc_smoke', name: 'Grafite', hex: '#5d616b' },
  { id: 'hc_lavender', name: 'Lavanda', hex: '#c5a1ea' },
  { id: 'hc_teal', name: 'Turquesa', hex: '#0fb8b3' },
  { id: 'hc_peach', name: 'Pêssego', hex: '#ffac8f' },
  { id: 'hc_navy', name: 'Azul Marinho', hex: '#172b71' },
  { id: 'hc_lime', name: 'Verde Lima', hex: '#a8d632' },
]

export const HAIR_OPTIONS = [
  { id: 'hair_none', name: 'Careca', price: 0, slot: 'hair', sub: 'hair' },
  ...NEW_HAIR,
  { id: 'hair_short', gender: 'm', name: 'Corte Executivo', price: 0, slot: 'hair', sub: 'hair' },
  { id: 'hair_spiky', gender: 'm', name: 'Topete Arrepiado', price: 0, slot: 'hair', sub: 'hair' },
  { id: 'hair_bob', gender: 'f', name: 'Chanel Moderno', price: 0, slot: 'hair', sub: 'hair' },
  { id: 'hair_long', gender: 'f', name: 'Longo Ondulado', price: 45000, slot: 'hair', sub: 'hair' },
  { id: 'hair_afro', gender: 'm', name: 'Black Power', price: 55000, slot: 'hair', sub: 'hair' },
  { id: 'hair_mohawk', gender: 'm', name: 'Moicano Punk', price: 90000, slot: 'hair', sub: 'hair' },
  { id: 'hair_cleopatra', gender: 'f', name: 'Tranças Cleópatra', price: 180000, slot: 'hair', sub: 'hair', country: 'Egito' },
  { id: 'hair_bun', name: 'Coque Alto', gender: 'f', price: 0, slot: 'hair', sub: 'hair' },
  { id: 'hair_pony', name: 'Rabo de Cavalo', gender: 'f', price: 0, slot: 'hair', sub: 'hair' },
  { id: 'wig_brasil', name: 'Peruca Brasil', colors: ['#16a34a', '#facc15', '#1d4ed8'], price: 0, slot: 'hair', sub: 'hair', country: 'Brasil' },
  { id: 'wig_egito', name: 'Peruca Egito', colors: ['#dc2626', '#f8fafc', '#111827'], price: 140000, slot: 'hair', sub: 'hair', country: 'Egito' },
  { id: 'wig_espanha', name: 'Peruca Espanha', colors: ['#dc2626', '#facc15', '#dc2626'], price: 140000, slot: 'hair', sub: 'hair', country: 'Espanha' },
  { id: 'wig_portugal', name: 'Peruca Portugal', colors: ['#15803d', '#dc2626', '#facc15'], price: 140000, slot: 'hair', sub: 'hair', country: 'Portugal' },
  { id: 'wig_argentina', name: 'Peruca Argentina', colors: ['#38bdf8', '#f8fafc', '#38bdf8'], price: 140000, slot: 'hair', sub: 'hair', country: 'Argentina' },
  { id: 'wig_franca', name: 'Peruca França', colors: ['#1d4ed8', '#f8fafc', '#dc2626'], price: 140000, slot: 'hair', sub: 'hair', country: 'França' },
]

export const JERSEY_OPTIONS = [
  ...NEW_TOPS,
  { id: 'jrs_none', name: 'Regata Base', c1: '#1e293b', c2: '#475569', badge: '', price: 0, slot: 'jersey', sub: 'jersey' },
  { id: 'jrs_br', name: 'Seleção Brasil', c1: '#facc15', c2: '#16a34a', badge: 'BR', price: 180000, slot: 'jersey', sub: 'jersey', country: 'Brasil' },
  { id: 'jrs_es', name: 'Seleção Espanha', c1: '#dc2626', c2: '#facc15', badge: 'ES', price: 120000, slot: 'jersey', sub: 'jersey', country: 'Espanha' },
  { id: 'jrs_pt', name: 'Seleção Portugal', c1: '#991b1b', c2: '#15803d', badge: 'PT', price: 120000, slot: 'jersey', sub: 'jersey', country: 'Portugal' },
  { id: 'jrs_ar', name: 'Seleção Argentina', c1: '#38bdf8', c2: '#ffffff', stripes: true, badge: 'AR', price: 120000, slot: 'jersey', sub: 'jersey', country: 'Argentina' },
  { id: 'jrs_it', name: 'Seleção Itália', c1: '#2563eb', c2: '#ffffff', badge: 'IT', price: 120000, slot: 'jersey', sub: 'jersey', country: 'Itália' },
  { id: 'jrs_us', name: 'Seleção EUA', c1: '#f8fafc', c2: '#1d4ed8', badge: 'US', price: 120000, slot: 'jersey', sub: 'jersey', country: 'EUA' },
  { id: 'jrs_ru', name: 'Seleção Rússia', c1: '#b91c1c', c2: '#f8fafc', badge: 'RU', price: 120000, slot: 'jersey', sub: 'jersey', country: 'Rússia' },
  { id: 'jrs_fr', name: 'Seleção França', c1: '#1e3a8a', c2: '#facc15', badge: 'FR', price: 120000, slot: 'jersey', sub: 'jersey', country: 'França' },
  { id: 'jrs_eg', name: 'Seleção Egito', c1: '#dc2626', c2: '#111827', badge: 'EG', price: 120000, slot: 'jersey', sub: 'jersey', country: 'Egito' },
  { id: 'jrs_de', name: 'Seleção Alemanha', c1: '#f8fafc', c2: '#111827', badge: 'DE', price: 120000, slot: 'jersey', sub: 'jersey', country: 'Alemanha' },
  { id: 'jrs_jp', name: 'Seleção Japão', c1: '#1d4ed8', c2: '#dc2626', badge: 'JP', price: 120000, slot: 'jersey', sub: 'jersey', country: 'Japão' },
  { id: 'jrs_fla', name: 'Camisa Rubro-Negro', c1: '#dc2626', c2: '#111827', hstripes: true, badge: 'RN', price: 110000, slot: 'jersey', sub: 'jersey', country: 'Brasil' },
  { id: 'jrs_pal', name: 'Camisa Alviverde', c1: '#15803d', c2: '#ffffff', badge: 'AV', price: 110000, slot: 'jersey', sub: 'jersey', country: 'Brasil' },
  { id: 'jrs_cor', name: 'Camisa Alvinegro', c1: '#f8fafc', c2: '#111827', badge: 'AL', price: 110000, slot: 'jersey', sub: 'jersey', country: 'Brasil' },
  { id: 'jrs_spfc', name: 'Camisa Tricolor SP', c1: '#f8fafc', c2: '#dc2626', hstripes: true, badge: 'SP', price: 110000, slot: 'jersey', sub: 'jersey', country: 'Brasil' },
  { id: 'jrs_gre', name: 'Camisa Imortal', c1: '#0284c7', c2: '#111827', stripes: true, badge: 'RS', price: 110000, slot: 'jersey', sub: 'jersey', country: 'Brasil' },
  { id: 'jrs_bah', name: 'Camisa Esquadrão', c1: '#2563eb', c2: '#dc2626', stripes: true, badge: 'BA', price: 110000, slot: 'jersey', sub: 'jersey', country: 'Brasil' },
  { id: 'jrs_mad', name: 'Clube Madrid Ouro', c1: '#f8fafc', c2: '#eab308', badge: 'RM', price: 140000, slot: 'jersey', sub: 'jersey', country: 'Espanha' },
  { id: 'jrs_cat', name: 'Clube Catalão', c1: '#1d4ed8', c2: '#991b1b', stripes: true, badge: 'BC', price: 140000, slot: 'jersey', sub: 'jersey', country: 'Espanha' },
  { id: 'jrs_par', name: 'Clube Paris', c1: '#1e3a8a', c2: '#dc2626', badge: 'PS', price: 140000, slot: 'jersey', sub: 'jersey', country: 'França' },
  { id: 'jrs_mil', name: 'Clube Milão', c1: '#dc2626', c2: '#111827', stripes: true, badge: 'MI', price: 140000, slot: 'jersey', sub: 'jersey', country: 'Itália' },
  { id: 'jrs_eg_tunic', name: 'Túnica Real Egípcia', c1: '#f8fafc', c2: '#eab308', badge: '☥', price: 190000, slot: 'jersey', sub: 'jersey', country: 'Egito' },
  { id: 'jrs_vip', name: 'Blazer Smoking VIP', c1: '#312e81', c2: '#facc15', badge: 'VIP', price: 210000, slot: 'jersey', sub: 'jersey' },
]

export const HAT_OPTIONS = [
  { id: 'hat_none', name: 'Sem Chapéu', price: 0, slot: 'hat', sub: 'hat' },
  { id: 'hat_cap_red', name: 'Boné Vermelho', price: 0, slot: 'hat', sub: 'hat' },
  { id: 'hat_cap_white', name: 'Boné Branco Jogaê', price: 65000, slot: 'hat', sub: 'hat' },
  { id: 'hat_nemes', name: 'Nemes Faraó Egito', price: 240000, slot: 'hat', sub: 'hat', country: 'Egito' },
  { id: 'hat_crown', name: 'Coroa Real VIP', price: 290000, slot: 'hat', sub: 'hat' },
  { id: 'hat_santa', name: 'Gorro Papai Noel', price: 0, slot: 'hat', sub: 'hat' },
  { id: 'hat_pirate', name: 'Chapéu Pirata', price: 160000, slot: 'hat', sub: 'hat' },
  { id: 'hat_cangaceiro', name: 'Chapéu Cangaceiro', price: 150000, slot: 'hat', sub: 'hat', country: 'Brasil' },
  { id: 'hat_sombrero', name: 'Sombrero Mexicano', price: 160000, slot: 'hat', sub: 'hat', country: 'México' },
  { id: 'hat_viking', name: 'Elmo Viking', price: 190000, slot: 'hat', sub: 'hat', country: 'Noruega' },
]

export const GLASSES_OPTIONS = [
  { id: 'glass_none', name: 'Sem Óculos', price: 0, slot: 'glasses', sub: 'glasses' },
  { id: 'glass_aviator', name: 'Aviador Dourado', price: 85000, slot: 'glasses', sub: 'glasses' },
  { id: 'glass_juliet', name: 'Juliet Espelhado', price: 120000, slot: 'glasses', sub: 'glasses' },
  { id: 'glass_visor', name: 'Viseira Neon', price: 150000, slot: 'glasses', sub: 'glasses' },
  { id: 'glass_round', name: 'Redondo Retrô', price: 65000, slot: 'glasses', sub: 'glasses' },
  { id: 'glass_eyepatch', name: 'Tapa-Olho Pirata', price: 75000, slot: 'glasses', sub: 'glasses' },
]

export const NECK_OPTIONS = [
  { id: 'neck_none', name: 'Sem Colar', price: 0, slot: 'neck', sub: 'neck' },
  { id: 'neck_usekh', name: 'Colar Egípcio Usekh', price: 180000, slot: 'neck', sub: 'neck', country: 'Egito' },
  { id: 'neck_gold', name: 'Corrente de Ouro', price: 140000, slot: 'neck', sub: 'neck' },
  { id: 'neck_medal', name: 'Medalha Campeão', price: 95000, slot: 'neck', sub: 'neck' },
  { id: 'neck_bowtie', name: 'Gravata Borboleta', price: 55000, slot: 'neck', sub: 'neck' },
]

export const HAND_OPTIONS = [
  { id: 'hand_none', name: 'Mãos Livres', price: 0, slot: 'hand', sub: 'hand' },
  { id: 'hand_mic', name: 'Microfone de Ouro', price: 140000, slot: 'hand', sub: 'hand' },
  { id: 'hand_ankh', name: 'Cetro Ankh Egípcio', price: 210000, slot: 'hand', sub: 'hand', country: 'Egito' },
  { id: 'hand_ball', name: 'Bola de Futebol', price: 85000, slot: 'hand', sub: 'hand' },
  { id: 'hand_cards', name: 'Cartas Royal Flush', price: 120000, slot: 'hand', sub: 'hand' },
  { id: 'hand_guitar', name: 'Guitarra Rock', price: 170000, slot: 'hand', sub: 'hand' },
  { id: 'hand_trophy', name: 'Troféu de Ouro', price: 190000, slot: 'hand', sub: 'hand' },
  { id: 'hand_wand', name: 'Varinha de Ametista', price: 130000, slot: 'hand', sub: 'hand' },
  { id: 'hand_tennis', name: 'Raquete de Tênis', price: 78000, slot: 'hand', sub: 'hand' },
  { id: 'hand_umbrella', name: 'Guarda-chuva Esmeralda', price: 53000, slot: 'hand', sub: 'hand' },
  { id: 'hand_basketball', name: 'Bola de Basquete', price: 77000, slot: 'hand', sub: 'hand' },
  { id: 'hand_football', name: 'Bola de Futebol Americano', price: 88000, slot: 'hand', sub: 'hand' },
  { id: 'hand_volleyball', name: 'Bola de Vôlei', price: 66000, slot: 'hand', sub: 'hand' },
  { id: 'extra_wings_butterfly', name: 'Asas de Borboleta', price: 225000, slot: 'extra', sub: 'hand' },
  { id: 'extra_wings_dragon', name: 'Asas de Dragão', price: 280000, slot: 'extra', sub: 'hand' },
  { id: 'extra_halo_stars', name: 'Auréola de Estrelas', price: 175000, slot: 'extra', sub: 'hand' },
  { id: 'extra_none', name: 'Sem Asas ou Auréola', price: 0, slot: 'extra', sub: 'hand' },
  { id: 'extra_wings_gold', name: 'Asas Douradas Hórus', price: 320000, slot: 'extra', sub: 'hand', country: 'Egito' },
  { id: 'extra_wings_angel', name: 'Asas de Anjo', price: 260000, slot: 'extra', sub: 'hand' },
  { id: 'extra_halo', name: 'Auréola Celestial', price: 150000, slot: 'extra', sub: 'hand' },
]


// As variantes compartilham o código de compra para manter os direitos do armário.
const femaleStyles = {
  glass_aviator: 'Óculos Gatinho Rosé',
  hat_cap_red: 'Boina Vermelha com Laço',
  hat_cap_white: 'Boné Floral',
  hat_nemes: 'Diadema do Nilo',
  hat_crown: 'Tiara de Rubis',
  hat_santa: 'Gorro Mamãe Noel',
  hat_pirate: 'Chapéu da Corsária',
  hat_cangaceiro: 'Chapéu Cangaceira',
  hat_sombrero: 'Chapéu de Praia Floral',
  hat_viking: 'Tiara de Valquíria',
  neck_usekh: 'Gargantilha de Safiras',
  neck_gold: 'Pingente Coração',
  neck_medal: 'Colar de Pérolas',
  neck_bowtie: 'Pingente de Diamante Azul',
}

export function itemForProfile(item, gender) {
  if (gender !== 'f' || !item || !(femaleStyles[item.id] || item.id.startsWith('wig_'))) return item
  return { ...item, name: femaleStyles[item.id] || item.name, img: '/art/modular/f/' + item.id + '.webp' }
}

const emptySlots = {
  face: 'Rosto original', brows: 'Sobrancelhas originais', ink: 'Sem tatuagem no rosto',
  makeup: 'Sem maquiagem', tattoo: 'Sem tatuagem no corpo', earrings: 'Sem brincos',
  watch: 'Sem relógio', bracelet: 'Sem pulseira', shoes: 'Tênis básico',
  bottom: 'Parte de baixo básica', outfit: 'Sem peça inteira',
}
export const MODULAR_ITEMS = [
  ...Object.entries(emptySlots).map(([slot, name]) => ({
    id: slot + '_none', slot, sub: slot, name, price: 0,
  })),
  ...FACES, ...BROWS, ...FACE_INK, ...MAKEUP,
  ...NEW_CLOTHES, ...NEW_DETAILS, ...NEW_SHOES, ...NEW_RESORT,

  ...BODY_TYPES,
  ...SKIN_TONES,
  ...FACE_SHAPES,
  ...EYE_OPTIONS,
  ...HAIR_OPTIONS,
  ...JERSEY_OPTIONS,
  ...HAT_OPTIONS,
  ...GLASSES_OPTIONS,
  ...NEW_ACCESSORIES,
  ...NECK_OPTIONS,
  ...NEW_EXTRAS,
  ...HAND_OPTIONS,
].map((it, idx) => {
  const art = !['body', 'skin', 'faceShape', 'eyes', 'face', 'makeup'].includes(it.slot)
    && (!it.id.endsWith('_none') || it.slot === 'jersey')
  return { ...it, img: art ? '/art/modular/' + it.id + '.webp' : it.img, category: 'personalizar', order: 1000 + idx }
})

// 180 AVATARES COMPLETOS 2.5D EM ALTA DEFINIÇÃO (public/art/avatars-full/*.webp)
const RAW_180 = [
  // === 1. BRASIL: TODOS OS 27 ESTADOS (26 ESTADOS + DF) + CULTURAS REGIONAIS (49) ===
  ['av_est_se', 'Sergipe · Forró Aracaju', '/art/avatars-full/est_se.webp', 0, 'brasil', 'Sergipe', true],
  ['av_kit_baiana', 'Bahia · Baiana de Luxo', '/art/avatars-full/kit_baiana.webp', 0, 'brasil', 'Bahia', true],
  ['av_est_pe', 'Pernambuco · Frevo', '/art/avatars-full/est_pe.webp', 0, 'brasil', 'Pernambuco', true],
  ['av_est_ce', 'Ceará · Jangadeiro', '/art/avatars-full/est_ce.webp', 290000, 'brasil', 'Ceará', false],
  ['av_est_ma', 'Maranhão · Bumba-Meu-Boi', '/art/avatars-full/est_ma.webp', 340000, 'brasil', 'Maranhão', true],
  ['av_est_pb', 'Paraíba · Cordelista', '/art/avatars-full/est_pb.webp', 290000, 'brasil', 'Paraíba', false],
  ['av_est_al', 'Alagoas · Rendeira', '/art/avatars-full/est_al.webp', 290000, 'brasil', 'Alagoas', false],
  ['av_est_rn', 'RN · Bugueiro Dunas', '/art/avatars-full/est_rn.webp', 290000, 'brasil', 'Rio G. Norte', false],
  ['av_est_pi', 'Piauí · Capivara', '/art/avatars-full/est_pi.webp', 290000, 'brasil', 'Piauí', false],
  ['av_kit_amazonia', 'Amazonas · Guardiã', '/art/avatars-full/kit_amazonia.webp', 0, 'brasil', 'Amazonas', true],
  ['av_est_pa', 'Pará · Carimbó Belém', '/art/avatars-full/est_pa.webp', 320000, 'brasil', 'Pará', true],
  ['av_est_ac', 'Acre · Guardião Floresta', '/art/avatars-full/est_ac.webp', 290000, 'brasil', 'Acre', false],
  ['av_est_ap', 'Amapá · Equador', '/art/avatars-full/est_ap.webp', 290000, 'brasil', 'Amapá', false],
  ['av_est_ro', 'Rondônia · Ferroviário', '/art/avatars-full/est_ro.webp', 290000, 'brasil', 'Rondônia', false],
  ['av_est_rr', 'Roraima · Alpinista', '/art/avatars-full/est_rr.webp', 290000, 'brasil', 'Roraima', false],
  ['av_est_to', 'Tocantins · Capim Dourado', '/art/avatars-full/est_to.webp', 310000, 'brasil', 'Tocantins', false],
  ['av_est_mg', 'Minas Gerais · Tropeiro', '/art/avatars-full/est_mg.webp', 0, 'brasil', 'Minas Gerais', true],
  ['av_est_es', 'Espírito Santo · Moqueca', '/art/avatars-full/est_es.webp', 290000, 'brasil', 'Espírito Santo', false],
  ['av_est_rj', 'Rio · Vôlei Copacabana', '/art/avatars-full/est_rj.webp', 0, 'brasil', 'Rio de Janeiro', true],
  ['av_est_sp', 'São Paulo · Metrópole', '/art/avatars-full/est_sp.webp', 0, 'brasil', 'São Paulo', true],
  ['av_est_pr', 'Paraná · Araucária', '/art/avatars-full/est_pr.webp', 290000, 'brasil', 'Paraná', false],
  ['av_est_sc', 'Santa Catarina · Oktober', '/art/avatars-full/est_sc.webp', 320000, 'brasil', 'Santa Catarina', false],
  ['av_kit_gaucho', 'Rio G. Sul · Gaúcho', '/art/avatars-full/kit_gaucho.webp', 0, 'brasil', 'Rio G. Sul', true],
  ['av_est_go', 'Goiás · Peão Rodeio', '/art/avatars-full/est_go.webp', 310000, 'brasil', 'Goiás', false],
  ['av_est_mt', 'Mato Grosso · Pantanal', '/art/avatars-full/est_mt.webp', 310000, 'brasil', 'Mato Grosso', false],
  ['av_est_ms', 'MS · Viola Pantaneira', '/art/avatars-full/est_ms.webp', 310000, 'brasil', 'Mato G. Sul', false],
  ['av_est_df', 'Brasília DF · Arquiteto', '/art/avatars-full/est_df.webp', 320000, 'brasil', 'Distrito Federal', false],
  ['av_kit_carnaval', 'Rainha do Carnaval', '/art/avatars-full/kit_carnaval.webp', 0, 'brasil', 'Brasil', true],
  ['av_kit_cangaceira', 'Cangaceira Guerreira', '/art/avatars-full/kit_cangaceira.webp', 460000, 'brasil', 'Nordeste', false],
  ['av_kit_cangaceiro', 'Cangaceiro Raiz', '/art/avatars-full/kit_cangaceiro.webp', 0, 'brasil', 'Nordeste', false],
  ['av_kit_capoeira', 'Mestre Capoeira', '/art/avatars-full/kit_capoeira.webp', 0, 'brasil', 'Brasil', true],
  ['av_kit_surfista', 'Surfista Campeão', '/art/avatars-full/kit_surfista.webp', 360000, 'brasil', 'Litoral', false],
  ['av_urb_sambista_m', 'Sambista Lapa', '/art/avatars-full/urb_sambista_m.webp', 260000, 'brasil', 'Rio', false],
  ['av_urb_sertanejo_m', 'Sertanejo Raiz', '/art/avatars-full/urb_sertanejo_m.webp', 260000, 'brasil', 'Brasil', false],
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

  // === 2. MUNDO & PAÍSES (37) ===
  ['av_kit_farao', 'Egito · Faraó Real', '/art/avatars-full/kit_farao.webp', 0, 'mundo', 'Egito', true],
  ['av_kit_cleopatra', 'Egito · Cleópatra', '/art/avatars-full/kit_cleopatra.webp', 490000, 'mundo', 'Egito', true],
  ['av_kit_anubis', 'Egito · Guerreiro Anúbis', '/art/avatars-full/kit_anubis.webp', 680000, 'mundo', 'Egito', true],
  ['av_kit_explorador_egito', 'Egito · Caçador Pirâmides', '/art/avatars-full/kit_explorador_egito.webp', 480000, 'mundo', 'Egito', false],
  ['av_pais_es_toureiro', 'Espanha · Toureiro', '/art/avatars-full/pais_es_toureiro.webp', 460000, 'mundo', 'Espanha', true],
  ['av_pais_es_flamenca', 'Espanha · Flamenca', '/art/avatars-full/pais_es_flamenca.webp', 460000, 'mundo', 'Espanha', true],
  ['av_pais_pt_navegador', 'Portugal · Navegador', '/art/avatars-full/pais_pt_navegador.webp', 450000, 'mundo', 'Portugal', true],
  ['av_pais_pt_fadista', 'Portugal · Fadista', '/art/avatars-full/pais_pt_fadista.webp', 450000, 'mundo', 'Portugal', false],
  ['av_pais_ar_tango_m', 'Argentina · Tango Gala', '/art/avatars-full/pais_ar_tango_m.webp', 440000, 'mundo', 'Argentina', true],
  ['av_pais_ar_tango_f', 'Argentina · Dama Tango', '/art/avatars-full/pais_ar_tango_f.webp', 440000, 'mundo', 'Argentina', false],
  ['av_pais_it_gondoleiro', 'Itália · Gondoleiro', '/art/avatars-full/pais_it_gondoleiro.webp', 420000, 'mundo', 'Itália', true],
  ['av_pais_it_pizzaiolo', 'Itália · Pizzaiolo', '/art/avatars-full/pais_it_pizzaiolo.webp', 390000, 'mundo', 'Itália', false],
  ['av_kit_gladiador', 'Itália · Gladiador Roma', '/art/avatars-full/kit_gladiador.webp', 540000, 'mundo', 'Itália', false],
  ['av_pais_us_cowboy', 'EUA · Cowboy Texas', '/art/avatars-full/pais_us_cowboy.webp', 430000, 'mundo', 'EUA', true],
  ['av_pais_us_basquete', 'EUA · Astro Basquete', '/art/avatars-full/pais_us_basquete.webp', 460000, 'mundo', 'EUA', false],
  ['av_pais_ru_cossaco', 'Rússia · Cossaco', '/art/avatars-full/pais_ru_cossaco.webp', 480000, 'mundo', 'Rússia', true],
  ['av_pais_ru_czarina', 'Rússia · Czarina Imperial', '/art/avatars-full/pais_ru_czarina.webp', 540000, 'mundo', 'Rússia', true],
  ['av_pais_fr_mosqueteiro', 'França · Mosqueteiro', '/art/avatars-full/pais_fr_mosqueteiro.webp', 490000, 'mundo', 'França', true],
  ['av_pais_fr_paris', 'França · Artista Paris', '/art/avatars-full/pais_fr_paris.webp', 420000, 'mundo', 'França', false],
  ['av_kit_ninja', 'Japão · Ninja Sombrio', '/art/avatars-full/kit_ninja.webp', 0, 'mundo', 'Japão', true],
  ['av_kit_samurai', 'Japão · Samurai Imperial', '/art/avatars-full/kit_samurai.webp', 590000, 'mundo', 'Japão', false],
  ['av_kit_gueixa', 'Japão · Gueixa Floral', '/art/avatars-full/kit_gueixa.webp', 480000, 'mundo', 'Japão', false],
  ['av_kit_viking', 'Noruega · Viking', '/art/avatars-full/kit_viking.webp', 520000, 'mundo', 'Noruega', false],
  ['av_kit_mariachi', 'México · Mariachi', '/art/avatars-full/kit_mariachi.webp', 460000, 'mundo', 'México', false],
  ['av_kit_sheik', 'Arábia · Sheik Real', '/art/avatars-full/kit_sheik.webp', 550000, 'mundo', 'Arábia', false],
  ['av_kit_guarda_real', 'Inglaterra · Guarda Real', '/art/avatars-full/kit_guarda_real.webp', 490000, 'mundo', 'Inglaterra', false],
  ['av_kit_kungfu', 'China · Mestre Kung Fu', '/art/avatars-full/kit_kungfu.webp', 470000, 'mundo', 'China', false],
  ['av_pais_gr_espartano', 'Grécia · Espartano', '/art/avatars-full/pais_gr_espartano.webp', 560000, 'mundo', 'Grécia', false],
  ['av_pais_sco_highlander', 'Escócia · Highlander', '/art/avatars-full/pais_sco_highlander.webp', 450000, 'mundo', 'Escócia', false],
  ['av_pais_in_maraja', 'Índia · Marajá Real', '/art/avatars-full/pais_in_maraja.webp', 540000, 'mundo', 'Índia', false],
  ['av_pais_kr_kpop', 'Coreia · Ídolo K-Pop', '/art/avatars-full/pais_kr_kpop.webp', 490000, 'mundo', 'Coreia', false],
  ['av_pais_co_cafe', 'Colômbia · Cafeicultor', '/art/avatars-full/pais_co_cafe.webp', 390000, 'mundo', 'Colômbia', false],
  ['av_pais_uy_celeste', 'Uruguai · Gaúcho Celeste', '/art/avatars-full/pais_uy_celeste.webp', 390000, 'mundo', 'Uruguai', false],
  ['av_pais_ca_mountie', 'Canadá · Guarda Montada', '/art/avatars-full/pais_ca_mountie.webp', 440000, 'mundo', 'Canadá', false],
  ['av_pais_au_outback', 'Austrália · Outback', '/art/avatars-full/pais_au_outback.webp', 420000, 'mundo', 'Austrália', false],
  ['av_pais_tr_sultao', 'Turquia · Sultão Otomano', '/art/avatars-full/pais_tr_sultao.webp', 540000, 'mundo', 'Turquia', false],
  ['av_pais_pe_andino', 'Peru · Cultura Andina', '/art/avatars-full/pais_pe_andino.webp', 420000, 'mundo', 'Peru', false],

  // === 3. TIMES & SELEÇÕES NACIONAIS E INTERNACIONAIS (48) ===
  ['av_sel_amarela', 'Seleção Brasil Amarela', '/art/avatars-full/sel_amarela.webp', 0, 'times', 'Brasil', true],
  ['av_sel_azul', 'Seleção Brasil Azul', '/art/avatars-full/sel_azul.webp', 0, 'times', 'Brasil', false],
  ['av_sel_branca', 'Seleção Brasil Branca', '/art/avatars-full/sel_branca.webp', 260000, 'times', 'Brasil', false],
  ['av_sel_verde', 'Seleção Brasil Verde', '/art/avatars-full/sel_verde.webp', 260000, 'times', 'Brasil', false],
  ['av_sel_preta', 'Seleção Brasil Preta', '/art/avatars-full/sel_preta.webp', 320000, 'times', 'Brasil', false],
  ['av_sel_espanha', 'Seleção Espanha', '/art/avatars-full/sel_espanha.webp', 310000, 'times', 'Espanha', true],
  ['av_sel_portugal', 'Seleção Portugal', '/art/avatars-full/sel_portugal.webp', 310000, 'times', 'Portugal', true],
  ['av_sel_argentina', 'Seleção Argentina', '/art/avatars-full/sel_argentina.webp', 310000, 'times', 'Argentina', true],
  ['av_sel_italia', 'Seleção Itália', '/art/avatars-full/sel_italia.webp', 310000, 'times', 'Itália', false],
  ['av_sel_eua', 'Seleção EUA', '/art/avatars-full/sel_eua.webp', 310000, 'times', 'EUA', false],
  ['av_sel_russia', 'Seleção Rússia', '/art/avatars-full/sel_russia.webp', 310000, 'times', 'Rússia', false],
  ['av_sel_franca', 'Seleção França', '/art/avatars-full/sel_franca.webp', 310000, 'times', 'França', true],
  ['av_sel_egito', 'Seleção Egito', '/art/avatars-full/sel_egito.webp', 310000, 'times', 'Egito', true],
  ['av_sel_alemanha', 'Seleção Alemanha', '/art/avatars-full/sel_alemanha.webp', 310000, 'times', 'Alemanha', false],
  ['av_sel_japao', 'Seleção Japão', '/art/avatars-full/sel_japao.webp', 310000, 'times', 'Japão', false],
  ['av_sel_mexico', 'Seleção México', '/art/avatars-full/sel_mexico.webp', 310000, 'times', 'México', false],
  ['av_sel_inglaterra', 'Seleção Inglaterra', '/art/avatars-full/sel_inglaterra.webp', 310000, 'times', 'Inglaterra', false],
  ['av_team_fla', 'Clube Rubro-Negro RJ', '/art/avatars-full/team_fla.webp', 290000, 'times', 'Brasil', false],
  ['av_team_pal', 'Clube Alviverde SP', '/art/avatars-full/team_pal.webp', 290000, 'times', 'Brasil', false],
  ['av_team_cor', 'Clube Alvinegro SP', '/art/avatars-full/team_cor.webp', 290000, 'times', 'Brasil', false],
  ['av_team_spfc', 'Clube Tricolor SP', '/art/avatars-full/team_spfc.webp', 290000, 'times', 'Brasil', false],
  ['av_team_bot', 'Clube Estrela Solitária', '/art/avatars-full/team_bot.webp', 290000, 'times', 'Brasil', false],
  ['av_team_flu', 'Clube Tricolor RJ', '/art/avatars-full/team_flu.webp', 290000, 'times', 'Brasil', false],
  ['av_team_vas', 'Clube Cruzmaltino', '/art/avatars-full/team_vas.webp', 290000, 'times', 'Brasil', false],
  ['av_team_gre', 'Clube Imortal RS', '/art/avatars-full/team_gre.webp', 290000, 'times', 'Brasil', false],
  ['av_team_int', 'Clube Colorado RS', '/art/avatars-full/team_int.webp', 290000, 'times', 'Brasil', false],
  ['av_team_cru', 'Clube Celeste MG', '/art/avatars-full/team_cru.webp', 290000, 'times', 'Brasil', false],
  ['av_team_bah', 'Clube Esquadrão BA', '/art/avatars-full/team_bah.webp', 290000, 'times', 'Brasil', false],
  ['av_team_for', 'Clube Leão Tricolor CE', '/art/avatars-full/team_for.webp', 290000, 'times', 'Brasil', false],
  ['av_team_san', 'Clube Peixe Praiano', '/art/avatars-full/team_san.webp', 290000, 'times', 'Brasil', false],
  ['av_team_galo', 'Clube Alvinegro MG', '/art/avatars-full/team_galo.webp', 290000, 'times', 'Brasil', false],
  ['av_team_furacao', 'Clube Furacão PR', '/art/avatars-full/team_furacao.webp', 290000, 'times', 'Brasil', false],
  ['av_team_sport', 'Clube Leão Ilha PE', '/art/avatars-full/team_sport.webp', 290000, 'times', 'Brasil', false],
  ['av_team_ceara', 'Clube Vozão CE', '/art/avatars-full/team_ceara.webp', 290000, 'times', 'Brasil', false],
  ['av_team_goias', 'Clube Esmeraldino GO', '/art/avatars-full/team_goias.webp', 290000, 'times', 'Brasil', false],
  ['av_team_cuiaba', 'Clube Dourado MT', '/art/avatars-full/team_cuiaba.webp', 290000, 'times', 'Brasil', false],
  ['av_clube_madrid', 'Clube Madrid Branco', '/art/avatars-full/clube_madrid.webp', 340000, 'times', 'Espanha', false],
  ['av_clube_catalao', 'Clube Catalão Grená', '/art/avatars-full/clube_catalao.webp', 340000, 'times', 'Espanha', false],
  ['av_clube_paris', 'Clube Paris Azul', '/art/avatars-full/clube_paris.webp', 340000, 'times', 'França', false],
  ['av_clube_milao', 'Clube Milão Rubro', '/art/avatars-full/clube_milao.webp', 340000, 'times', 'Itália', false],
  ['av_clube_londres', 'Clube Londres Red', '/art/avatars-full/clube_londres.webp', 340000, 'times', 'Inglaterra', false],
  ['av_clube_manchester', 'Clube Manchester Azul', '/art/avatars-full/clube_manchester.webp', 340000, 'times', 'Inglaterra', false],
  ['av_clube_lisboa', 'Clube Lisboa Águia', '/art/avatars-full/clube_lisboa.webp', 340000, 'times', 'Portugal', false],
  ['av_clube_porto', 'Clube Porto Dragão', '/art/avatars-full/clube_porto.webp', 340000, 'times', 'Portugal', false],
  ['av_clube_buenos_aires', 'Clube Buenos Aires', '/art/avatars-full/clube_buenos_aires.webp', 340000, 'times', 'Argentina', false],
  ['av_clube_munique', 'Clube Munique Red', '/art/avatars-full/clube_munique.webp', 340000, 'times', 'Alemanha', false],
  ['av_clube_turim', 'Clube Turim Alvinegro', '/art/avatars-full/clube_turim.webp', 340000, 'times', 'Itália', false],
  ['av_clube_amsterda', 'Clube Amsterdã', '/art/avatars-full/clube_amsterda.webp', 340000, 'times', 'Holanda', false],

  // === 4. VIP, PALCO, ESPORTES, PROFISSÕES & FANTASIAS ÉPICAS (49) ===
  ['av_kit_imperador_poker', 'Imperador do Poker', '/art/avatars-full/kit_imperador_poker.webp', 0, 'vip', 'Jogaê VIP', true],
  ['av_kit_dama_copas', 'Rainha de Copas', '/art/avatars-full/kit_dama_copas.webp', 690000, 'vip', 'Jogaê VIP', true],
  ['av_kit_mago_fichas', 'Mago das Fichas', '/art/avatars-full/kit_mago_fichas.webp', 0, 'vip', 'Jogaê VIP', true],
  ['av_kit_mestre_domino', 'Mestre do Tabuleiro', '/art/avatars-full/kit_mestre_domino.webp', 580000, 'vip', 'Jogaê VIP', true],
  ['av_kit_dj_estrela', 'DJ Estrela Palco', '/art/avatars-full/kit_dj_estrela.webp', 540000, 'vip', 'Palco', true],
  ['av_kit_cyber_hacker', 'Cyber Hacker Neon', '/art/avatars-full/kit_cyber_hacker.webp', 620000, 'vip', 'Futuro', true],
  ['av_fan_dragao', 'Cavaleiro Dragão', '/art/avatars-full/fan_dragao.webp', 720000, 'vip', 'Épico', true],
  ['av_fan_fada', 'Fada Cristalina', '/art/avatars-full/fan_fada.webp', 680000, 'vip', 'Épico', true],
  ['av_fan_ciborgue', 'Ciborgue Dourado', '/art/avatars-full/fan_ciborgue.webp', 690000, 'vip', 'Futuro', false],
  ['av_fan_imperatriz', 'Imperatriz Galáctica', '/art/avatars-full/fan_imperatriz.webp', 740000, 'vip', 'Épico', true],
  ['av_fan_lobisomem', 'Lobisomem Urbano', '/art/avatars-full/fan_lobisomem.webp', 520000, 'vip', 'Fantasia', false],
  ['av_fan_fenix', 'Herói Fênix de Fogo', '/art/avatars-full/fan_fenix.webp', 760000, 'vip', 'Épico', true],
  ['av_vip_rockstar', 'Rockstar Guitarra', '/art/avatars-full/vip_rockstar.webp', 540000, 'vip', 'Palco', false],
  ['av_vip_diva_pop', 'Diva Pop Microfone', '/art/avatars-full/vip_diva_pop.webp', 560000, 'vip', 'Palco', false],
  ['av_vip_magico', 'Mágico Ilusionista', '/art/avatars-full/vip_magico.webp', 580000, 'vip', 'Palco', false],
  ['av_vip_juiz', 'Juiz Executivo VIP', '/art/avatars-full/vip_juiz.webp', 420000, 'vip', 'Profissão', false],
  ['av_vip_arquiteta', 'Arquiteta Moderna', '/art/avatars-full/vip_arquiteta.webp', 390000, 'vip', 'Profissão', false],
  ['av_vip_barista', 'Barista Gourmet', '/art/avatars-full/vip_barista.webp', 340000, 'vip', 'Profissão', false],
  ['av_esp_boxe', 'Campeão de Boxe', '/art/avatars-full/esp_boxe.webp', 460000, 'vip', 'Esporte', false],
  ['av_esp_tenis', 'Tenista Grand Slam', '/art/avatars-full/esp_tenis.webp', 420000, 'vip', 'Esporte', false],
  ['av_esp_skate', 'Skatista Street', '/art/avatars-full/esp_skate.webp', 380000, 'vip', 'Esporte', false],
  ['av_esp_jiujitsu', 'Faixa Preta Jiu-Jitsu', '/art/avatars-full/esp_jiujitsu.webp', 450000, 'vip', 'Esporte', false],
  ['av_esp_ciclismo', 'Ciclista Campeão', '/art/avatars-full/esp_ciclismo.webp', 410000, 'vip', 'Esporte', false],
  ['av_esp_natacao', 'Nadador Olímpico', '/art/avatars-full/esp_natacao.webp', 410000, 'vip', 'Esporte', false],
  ['av_kit_cavaleiro_ouro', 'Cavaleiro Ouro', '/art/avatars-full/kit_cavaleiro_ouro.webp', 660000, 'vip', 'Épico', false],
  ['av_kit_feiticeira_estelar', 'Feiticeira Estelar', '/art/avatars-full/kit_feiticeira_estelar.webp', 640000, 'vip', 'Épico', false],
  ['av_kit_rei_vip', 'Rei VIP Coroa', '/art/avatars-full/kit_rei_vip.webp', 750000, 'vip', 'VIP', false],
  ['av_kit_rainha_vip', 'Rainha VIP Ouro', '/art/avatars-full/kit_rainha_vip.webp', 750000, 'vip', 'VIP', false],
  ['av_kit_noel', 'Papai Noel', '/art/avatars-full/kit_noel.webp', 0, 'vip', 'Natal', true],
  ['av_kit_mamae_noel', 'Mamãe Noel', '/art/avatars-full/kit_mamae_noel.webp', 420000, 'vip', 'Natal', false],
  ['av_kit_pirata', 'Capitão Pirata', '/art/avatars-full/kit_pirata.webp', 0, 'vip', 'Aventura', false],
  ['av_kit_comandante', 'Comandante Naval', '/art/avatars-full/kit_comandante.webp', 620000, 'vip', 'Marinha', false],
  ['av_kit_vampiro', 'Conde Vampiro', '/art/avatars-full/kit_vampiro.webp', 0, 'vip', 'Clássico', false],
  ['av_kit_tubarao', 'Fantasia Tubarão', '/art/avatars-full/kit_tubarao.webp', 450000, 'vip', 'Divertido', false],
  ['av_kit_cientista', 'Cientista Maluco', '/art/avatars-full/kit_cientista.webp', 380000, 'vip', 'Ciência', false],
  ['av_kit_anjo', 'Anjo Dourado', '/art/avatars-full/kit_anjo.webp', 590000, 'vip', 'VIP', false],
  ['av_kit_heroi', 'Super-Herói', '/art/avatars-full/kit_heroi.webp', 520000, 'vip', 'Ação', false],
  ['av_kit_astronauta', 'Astronauta Espacial', '/art/avatars-full/kit_astronauta.webp', 560000, 'vip', 'Espaço', false],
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
]

export const KIT_AVATARS = RAW_180.map(([id, name, img, price, category, country, special], idx) => ({
  id,
  name,
  img,
  price,
  category,
  country,
  special,
  slot: 'kit',
  order: idx,
}))


// Perfil e preços do acervo original.
const FEMALE_KIT_IDS = new Set([
  'av_kit_baiana',
  'av_est_al',
  'av_kit_amazonia',
  'av_est_pa',
  'av_est_to',
  'av_est_sc',
  'av_kit_carnaval',
  'av_kit_cangaceira',
  'av_urb_tropical_f',
  'av_urb_gorro_f',
  'av_urb_afro_f',
  'av_urb_fashion_f',
  'av_urb_esqui_f',
  'av_urb_executiva_f',
  'av_perf_vovo_f',
  'av_kit_cleopatra',
  'av_pais_es_flamenca',
  'av_pais_pt_fadista',
  'av_pais_ar_tango_f',
  'av_pais_ru_czarina',
  'av_pais_fr_paris',
  'av_kit_gueixa',
  'av_pais_pe_andino',
  'av_sel_azul',
  'av_sel_branca',
  'av_sel_eua',
  'av_sel_alemanha',
  'av_sel_inglaterra',
  'av_team_cor',
  'av_team_flu',
  'av_team_for',
  'av_team_ceara',
  'av_clube_catalao',
  'av_clube_milao',
  'av_clube_porto',
  'av_clube_turim',
  'av_kit_dama_copas',
  'av_kit_cyber_hacker',
  'av_fan_fada',
  'av_fan_imperatriz',
  'av_vip_diva_pop',
  'av_vip_arquiteta',
  'av_esp_tenis',
  'av_kit_feiticeira_estelar',
  'av_kit_rainha_vip',
  'av_kit_mamae_noel',
  'av_kit_anjo',
  'av_gala_vestido',
  'av_gala_poker_f',
  'av_prof_gamer',
  'av_prof_chef',
  'av_prof_piloto',
  'av_prof_policial',
])
const FREE_STARTER_IDS = new Set(['av_urb_polo_m', 'av_urb_tropical_f'])

for (const kit of KIT_AVATARS) {
  kit.gender = FEMALE_KIT_IDS.has(kit.id) ? 'f' : 'm'
  if (FREE_STARTER_IDS.has(kit.id)) {
    kit.price = 0
    kit.special = true
  } else if (!kit.price || kit.price === 0) {
    kit.price = kit.category === 'vip' ? 380000 : kit.category === 'mundo' ? 320000 : kit.category === 'times' ? 280000 : 240000
  }
}

for (const [i, kit] of NEW_KITS.entries()) KIT_AVATARS.push({ ...kit, order: i - NEW_KITS.length })

const portraits = [
  ['m_brown', 'Corte Alto', 'm'], ['m_deep', 'Esportivo', 'm'],
  ['m_light', 'Clássico', 'm'], ['m_tan', 'Cachos', 'm'],
  ['w_brown', 'Cachos com Faixa', 'f'], ['w_deep', 'Tranças', 'f'],
  ['w_light', 'Ondas Douradas', 'f'], ['w_tan', 'Coral', 'f'],
  ['senior_m', 'Veterano', 'm'], ['senior_w', 'Veterana', 'f'],
  ['style_biker', 'Motociclista', 'f'], ['style_bowtie', 'Gravata Borboleta', 'm'],
  ['style_cap', 'Boné Vermelho', 'm'], ['style_cool_m', 'Óculos Escuros', 'm'],
  ['style_gala_w', 'Noite de Gala', 'f'], ['style_gamer', 'Gamer', 'm'],
  ['style_summer_w', 'Verão', 'f'], ['sport_brasil', 'Torcida Brasil', 'm'],
  ['sport_club', 'Torcida Rubro-Negra', 'm'],
]
for (const [id, name, gender] of portraits) {
  KIT_AVATARS.push({
    id, name: 'Retrato · ' + name, img: '/art/avatars-3d/' + id + '.webp', gender,
    category: 'retratos', slot: 'kit', order: KIT_AVATARS.length, price: 0,
  })
}

export function defaultAvatarForGender(gender = 'm') {
  const isF = gender === 'f'
  return {
    ...DEFAULT_AVATAR_CONFIG,
    mode: 'kit',
    avatarId: isF ? 'av_urb_tropical_f' : 'av_urb_polo_m',
    hair: isF ? 'hair_bob' : 'hair_short',
    body: isF ? 'body_feminino' : 'body_atletico',
  }
}

export const AVATAR_CATALOG = [...KIT_AVATARS, ...MODULAR_ITEMS]
export const AVATAR_BY_ID = new Map(AVATAR_CATALOG.map((it) => [it.id, it]))
export const NEW_FREE_ITEMS = [
  ...NEW_KITS, ...NEW_HAIR, ...NEW_TOPS, ...NEW_CLOTHES, ...NEW_SHOES, ...NEW_DETAILS, ...NEW_ACCESSORIES,
].filter(item => item.price === 0).map(item => AVATAR_BY_ID.get(item.id))
export const KIT_BY_ID = new Map(KIT_AVATARS.map((it) => [it.id, it]))
export const BG_BY_ID = new Map(BG_OPTIONS.map((b) => [b.id, b]))
export const BODY_BY_ID = new Map(BODY_TYPES.map((b) => [b.id, b]))
export const SKIN_BY_ID = new Map(SKIN_TONES.map((s) => [s.id, s]))
export const FACE_BY_ID = new Map(FACE_SHAPES.map((f) => [f.id, f]))
export const EYE_BY_ID = new Map(EYE_OPTIONS.map((e) => [e.id, e]))
export const HAIR_COLOR_BY_ID = new Map(HAIR_COLORS.map((c) => [c.id, c]))
export const JERSEY_BY_ID = new Map(JERSEY_OPTIONS.map((j) => [j.id, j]))

export const MODULAR_SLOTS = ['body', 'skin', 'faceShape', 'eyes', 'hair', 'jersey', 'hat', 'glasses', 'neck', 'hand', 'extra', ...Object.keys(emptySlots)]

export const DEFAULT_AVATAR_CONFIG = {
  mode: 'kit',
  avatarId: 'av_urb_polo_m',
  body: 'body_atletico',
  skin: 'skin_3',
  faceShape: 'face_oval',
  eyes: 'eye_brown',
  hair: 'hair_short',
  hairColor: 'hc_black',
  jersey: 'jrs_none',
  hat: 'hat_none',
  glasses: 'glass_none',
  neck: 'neck_none',
  hand: 'hand_none',
  extra: 'extra_none',
  bg: 'bg_ludi',
  ...Object.fromEntries(Object.keys(emptySlots).map(slot => [slot, slot + '_none'])),
}

export function normalizeAvatarConfig(raw) {
  const out = { ...DEFAULT_AVATAR_CONFIG }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out

  out.mode = raw.mode === 'custom' ? 'custom' : 'kit'
  const candKit = raw.avatarId || raw.costume
  if (typeof candKit === 'string' && KIT_BY_ID.has(candKit)) {
    out.avatarId = candKit
  }
  for (const slot of MODULAR_SLOTS) {
    const v = raw[slot]
    if (typeof v === 'string' && AVATAR_BY_ID.has(v) && AVATAR_BY_ID.get(v).slot === slot) {
      out[slot] = v
    }
  }
  if (out.outfit !== 'outfit_none') {
    out.jersey = 'jrs_none'
    out.bottom = 'bottom_none'
  }
  if (typeof raw.hairColor === 'string' && HAIR_COLOR_BY_ID.has(raw.hairColor)) {
    out.hairColor = raw.hairColor
  }
  if (typeof raw.bg === 'string' && BG_BY_ID.has(raw.bg)) {
    out.bg = raw.bg
  }
  return out
}

// Peças inteiras substituem o conjunto de cima e de baixo, inclusive no cálculo do preço.
export function tryOn(config, item) {
  const next = { ...config, mode: 'custom', [item.slot]: item.id }
  if (item.slot === 'jersey' || item.slot === 'bottom') next.outfit = 'outfit_none'
  return normalizeAvatarConfig(next)
}

export function equippedItemIds(cfg) {
  const norm = normalizeAvatarConfig(cfg)
  if (norm.mode === 'kit') return [norm.avatarId]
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

// Posições dos retratos humanos na imagem avatares.webp.
export const classicPortraits = { m: [0, 5], f: [2, 4] }

export function classicForProfile(avatar, gender) {
  const choices = classicPortraits[gender === 'f' ? 'f' : 'm']
  return choices.includes(avatar) ? avatar : choices[0]
}

export function matchesProfile(item, gender) {
  if (!item) return false
  if (item.slot === 'kit' || item.slot === 'body') return item.gender === gender
  return !item.gender || item.gender === 'u' || item.gender === gender
}

export function avatarForProfile(config, gender) {
  const cfg = normalizeAvatarConfig(config)
  const starter = defaultAvatarForGender(gender)
  if (!matchesProfile(KIT_BY_ID.get(cfg.avatarId), gender)) cfg.avatarId = starter.avatarId
  for (const slot of MODULAR_SLOTS) {
    if (!matchesProfile(AVATAR_BY_ID.get(cfg[slot]), gender)) cfg[slot] = starter[slot]
  }
  return cfg
}
