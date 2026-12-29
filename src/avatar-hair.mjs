// Contornos arredondados nas laterais da aba de bonés e chapéus volumosos.
// prettier-ignore
const contours = {
  cacheado: [[-111,60],[-92,40],[-80,38],[-74,32],[-67,31],[-61,30],[-54,31],[-46,27],[46,27],[58,31],[65,30],[72,31],[79,34],[82,38],[92,39],[101,44],[114,51]],
  espiral: [[-111,57],[-97,41],[-89,39],[-83,36],[-75,34],[-68,29],[-64,27],[-58,27],[-52,28],[-45,26],[45,26],[53,28],[63,29],[68,31],[76,33],[87,35],[97,42],[105,52]],
  rabos: [[-110,63],[-87,51],[-83,43],[-79,38],[-74,34],[-65,30],[-56,30],[-46,32],[46,32],[56,30],[65,30],[74,33],[79,37],[83,43],[88,50],[110,60]],
  black: [[-105,78],[-95,64],[-91,58],[-84,55],[-80,49],[-77,45],[-71,44],[-65,37],[-60,36],[-55,31],[-47,27],[47,27],[55,31],[60,36],[67,37],[73,43],[80,46],[84,54],[89,55],[94,59],[105,75]],
  puffs: [[-95,93],[-57,81],[-46,73],[-44,27],[44,27],[46,73],[57,81],[95,93]],
}
contours.nuvem = contours.black
contours.locs = contours.black
contours.caracois = contours.cacheado

// Medidas em pixels na base de 420 × 620, relativas ao eixo central do rosto.
function corte(gender, code, name, price, fit) {
  return {
    id: 'hair_new_' + gender + '_' + code,
    name,
    gender,
    price,
    slot: 'hair',
    sub: 'hair',
    fit,
    hatEdge: contours[code],
  }
}

export const NEW_HAIR = [
  corte('m', 'degrade', 'Cachos em Degradê', 0, [0, -9, 107, 97]),
  corte('m', 'pompadour', 'Pompadour', 60000, [0, -12, 110, 99]),
  corte('m', 'cesar', 'César Texturizado', 40000, [0, -3, 110, 91]),
  corte('m', 'gomina', 'Penteado para Trás', 40000, [0, -6, 107, 92]),
  corte('m', 'cortina', 'Cortina Ondulada', 45000, [0, -9, 125, 98]),
  corte('m', 'twists', 'Twists Curtos', 65000, [0, -14, 121, 103]),
  corte('m', 'militar', 'Militar com Volume', 35000, [0, 0, 103, 85]),
  corte('m', 'rock', 'Topete Rockabilly', 75000, [0, -17, 117, 102]),
  corte('m', 'surfista', 'Ondas de Surfista', 55000, [0, -12, 134, 104]),
  corte('m', 'nago', 'Tranças Nagô', 80000, [0, -7, 111, 96]),
  corte('m', 'flat', 'Afro Quadrado', 60000, [0, -15, 113, 104]),
  corte('m', 'samurai', 'Coque Samurai', 90000, [0, -33, 103, 120]),
  corte('f', 'seda', 'Liso de Seda', 0, [0, 0, 178, 211]),
  corte('f', 'trancas', 'Tranças Gêmeas', 40000, [0, 2, 138, 217]),
  corte('f', 'cacheado', 'Cachos Curtos', 45000, [4, -9, 215, 156]),
  corte('f', 'diva', 'Ondas de Cinema', 80000, [0, -4, 193, 205]),
  corte('f', 'coques', 'Coques Duplos', 55000, [0, -19, 169, 184]),
  corte('f', 'longo', 'Chanel Assimétrico', 48000, [0, -13, 144, 160]),
  corte('f', 'rabos', 'Maria-Chiquinha', 70000, [0, -22, 209, 208]),
  corte('f', 'espiral', 'Espirais Volumosas', 85000, [0, -11, 212, 231]),
  corte('f', 'coroa', 'Tiara de Trança', 85000, [0, -13, 151, 191]),
  corte('f', 'franja', 'Franja Francesa', 58000, [0, -4, 183, 233]),
  corte('f', 'camadas', 'Camadas ao Vento', 65000, [0, 0, 208, 190]),
  corte('f', 'boxeadora', 'Tranças Boxeadoras', 95000, [0, 1, 147, 222]),
  corte('m', 'black', 'Black Power Clássico', 62000, [0, -41, 166, 149]),
  corte('m', 'risco', 'Crespo com Risca', 59000, [0, -20, 108, 104]),
  corte('m', 'ondas', 'Ondas 360', 42000, [0, 6, 98, 77]),
  corte('m', 'esponja', 'Cachos com Esponja', 52000, [0, -8, 109, 92]),
  corte('m', 'raiz', 'Tranças de Raiz', 67000, [0, -6, 110, 90]),
  corte('m', 'falcao', 'Moicano Crespo', 76000, [0, -24, 108, 107]),
  corte('m', 'social', 'Social Curto', 46000, [0, 4, 102, 81]),
  corte('m', 'locs', 'Locs Até os Ombros', 92000, [0, -17, 198, 183]),
  corte('m', 'nuvem', 'Cachos Livres', 64000, [0, -28, 151, 123]),
  corte('m', 'bico', 'Ondulado em V', 48000, [0, 1, 106, 86]),
  corte('m', 'franja', 'Franja de Cachos', 71000, [0, -13, 132, 99]),
  corte('m', 'textura', 'Crespo Baixo', 41000, [0, -4, 105, 86]),
  corte('f', 'black', 'Black Power Redondo', 69000, [0, -43, 194, 178]),
  corte('f', 'puffs', 'Afro Puff Duplo', 72000, [0, -28, 183, 118]),
  corte('f', 'abacaxi', 'Coque Abacaxi', 68000, [0, -47, 123, 196]),
  corte('f', 'ondas', 'Chanel Divino', 74000, [-5, -12, 166, 145]),
  corte('f', 'pixie', 'Pixie com Franja', 44000, [-3, -2, 114, 96]),
  corte('f', 'caracois', 'Caracóis Curtos', 61000, [0, -8, 169, 119]),
  corte('f', 'bantu', 'Coquinhos Bantu', 67000, [0, -9, 135, 102]),
  corte('f', 'bob', 'Chanel de Tranças', 75000, [0, -2, 169, 171]),
  corte('f', 'retro', 'Rolinho Retrô', 70000, [0, -10, 146, 146]),
  corte('f', 'nuvem', 'Black Power Coração', 85000, [-3, -30, 198, 159]),
  corte('f', 'curtinho', 'Crespo Curtinho', 42000, [0, 0, 112, 91]),
  corte('f', 'vintage', 'Ondas de Princesa', 73000, [0, -4, 178, 162]),
]
