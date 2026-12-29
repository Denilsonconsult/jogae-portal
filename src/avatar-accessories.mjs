// Centros dos punhos (x, y), inclinação em graus e escala na base 420 × 620.
// O relógio ocupa o lado esquerdo da imagem, oposto ao objeto de mão.
export const WRIST_FIT = {
  body_atletico: { watch: [120, 325, 4, 1], bracelet: [303, 322, -4, 1] },
  body_musculoso: { watch: [105, 328, 0, 1.29], bracelet: [318, 326, -2, 1.32] },
  body_magro: { watch: [131, 323, 4, 0.81], bracelet: [291, 322, -4, 0.81] },
  body_feminino: { watch: [130, 317, 13, 0.8], bracelet: [290, 317, -13, 0.8] },
}

// Nos pulsos o ajuste parte do centro da pulseira. Nos óculos, da linha dos olhos.
function accessory(slot, id, name, price, fit) {
  return { slot, sub: slot, id, name, price, fit }
}

export const NEW_ACCESSORIES = [
  accessory('watch', 'watch_azul', 'Clássico Azul', 0, [0, 0, 28, 26]),
  accessory('watch', 'watch_rally', 'Rali Vermelho', 55000, [0, 0, 28, 27]),
  accessory('watch', 'watch_ouro', 'Relógio de Ouro', 145000, [0, 0, 28, 27]),
  accessory('watch', 'watch_smart', 'Smartwatch Preto', 90000, [0, 0, 28, 27]),
  accessory('watch', 'watch_couro', 'Couro Caramelo', 40000, [0, 0, 28, 26]),
  accessory('watch', 'watch_rose', 'Quartzo Rosé', 70000, [0, 0, 27, 27]),
  accessory('watch', 'watch_aqua', 'Mergulho Turquesa', 65000, [0, 0, 28, 28]),
  accessory('watch', 'watch_esmeralda', 'Ouro e Esmeralda', 160000, [0, 0, 28, 28]),
  accessory('watch', 'watch_neon', 'Pulso Neon', 110000, [0, 0, 28, 28]),
  accessory('watch', 'watch_aco', 'Cronógrafo de Aço', 115000, [0, 0, 28, 28]),

  accessory('bracelet', 'bracelet_couro', 'Couro Trançado', 0, [0, 0, 27, 13]),
  accessory('bracelet', 'bracelet_ouro', 'Elos de Ouro', 85000, [0, 0, 27, 13]),
  accessory('bracelet', 'bracelet_reggae', 'Tranças Reggae', 35000, [0, 0, 27, 14]),
  accessory('bracelet', 'bracelet_safira', 'Bracelete Safira', 95000, [0, 0, 27, 13]),
  accessory('bracelet', 'bracelet_perolas', 'Pérolas e Coração', 70000, [0, 1, 27, 14]),
  accessory('bracelet', 'bracelet_onix', 'Contas de Ônix', 50000, [0, 0, 27, 14]),
  accessory('bracelet', 'bracelet_rubi', 'Coração de Rubi', 80000, [0, 1, 26, 10]),
  accessory('bracelet', 'bracelet_tecido', 'Trama Turquesa', 45000, [0, 0, 27, 14]),
  accessory('bracelet', 'bracelet_rock', 'Tachas de Prata', 55000, [0, 0, 28, 12]),
  accessory('bracelet', 'bracelet_ametista', 'Cristais de Ametista', 110000, [0, 0, 27, 13]),

  accessory('glasses', 'glass_new_classico', 'Solar Preto', 0, [0, -14, 87, 30]),
  accessory('glasses', 'glass_new_azul', 'Espelho Azul', 80000, [0, -16, 85, 34]),
  accessory('glasses', 'glass_new_ambar', 'Acetato Âmbar', 75000, [0, -16, 86, 35]),
  accessory('glasses', 'glass_new_arcoiris', 'Arco-íris', 90000, [0, -15, 86, 32]),
  accessory('glasses', 'glass_new_verde', 'Lentes Esmeralda', 105000, [0, -17, 81, 36]),
  accessory('glasses', 'glass_new_coracao', 'Solar Coração', 65000, [0, -16, 83, 37]),
  accessory('glasses', 'glass_new_estrela', 'Estrelas Douradas', 95000, [0, -20, 84, 41]),
  accessory('glasses', 'glass_new_borboleta', 'Borboleta Lilás', 85000, [0, -20, 84, 42]),
  accessory('glasses', 'glass_new_fogo', 'Esportivo Solar', 90000, [0, -13, 88, 29]),
  accessory('glasses', 'glass_new_retro', 'Retrô Turquesa', 65000, [0, -17, 85, 36]),
]
