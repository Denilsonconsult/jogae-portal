// Linha dos tornozelos em cada corpo de 420 × 620. Abaixo dela entram os pés e o calçado.
export const SHOE_CUTOFF = {
  body_atletico: 546,
  body_magro: 548,
  body_musculoso: 544,
  body_feminino: 548,
}

const shoes = [
  ['sneakers', 'azul', 'Tênis Azul Royal', 0],
  ['sneakers', 'basquete', 'Tênis de Basquete', 62000],
  ['sneakers', 'lima', 'Tênis Lima Neon', 46000],
  ['sneakers', 'lilas', 'Tênis Nuvem Lilás', 48000],
  ['sneakers', 'turquesa', 'Tênis Turquesa', 52000],
  ['sneakers', 'lona', 'Tênis de Lona', 42000],
  ['sneakers', 'mostarda', 'Tênis Mostarda', 49000],
  ['sneakers', 'prata', 'Tênis Prata Lunar', 84000],
  ['formal', 'oxford', 'Oxford Preto', 71000, 'm'],
  ['formal', 'brogue', 'Brogue Conhaque', 78000, 'm'],
  ['formal', 'vinho', 'Mocassim Vinho', 65000],
  ['formal', 'marinho', 'Mocassim Marinho', 72000],
  ['sandals', 'caramelo', 'Sandália Caramelo', 42000],
  ['sandals', 'trilha', 'Sandália de Trilha', 45000],
  ['sandals', 'perolas', 'Sandália de Pérolas', 54000, 'f'],
  ['sandals', 'floral', 'Sandália Floral', 48000, 'f'],
  ['sandals', 'palha', 'Alpargata de Palha', 35000],
  ['sandals', 'listras', 'Alpargata Listrada', 41000],
  ['sandals', 'oceano', 'Sandália Oceano', 54000],
  ['sandals', 'trancada', 'Sandália Trançada', 49000],
  ['formal', 'areia', 'Mocassim Areia', 58000],
  ['formal', 'laco', 'Sapatilha com Laço', 53000, 'f'],
  ['formal', 'boneca', 'Sapato Boneca', 62000, 'f'],
  ['formal', 'dourado', 'Salto Dourado', 95000, 'f'],
]

export const NEW_SHOES = shoes.map(([sub, suffix, name, price, gender]) => ({
  id: 'shoes_' + suffix,
  name,
  price,
  sub,
  slot: 'shoes',
  ...(gender && { gender }),
}))
