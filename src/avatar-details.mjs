// As camadas de brincos e tatuagens já estão alinhadas a cada corpo em art/modular/fit.
function detail(slot, id, name, price) {
  return { slot, sub: slot, id, name, price }
}

export const NEW_DETAILS = [
  detail('earrings', 'earrings_diamante', 'Pontos de Luz', 0),
  detail('earrings', 'earrings_argola', 'Argolas de Ouro', 65000),
  detail('earrings', 'earrings_safira', 'Gotas de Safira', 85000),
  detail('earrings', 'earrings_rubi', 'Corações de Rubi', 70000),
  detail('earrings', 'earrings_perolas', 'Pérolas Clássicas', 55000),
  detail('earrings', 'earrings_estrelas', 'Estrelas Violetas', 75000),
  detail('earrings', 'earrings_nilo', 'Leques do Nilo', 115000),
  detail('earrings', 'earrings_esmeralda', 'Pingentes Esmeralda', 95000),
  detail('earrings', 'earrings_onix', 'Botões de Ônix', 45000),
  detail('earrings', 'earrings_cerejeira', 'Flores de Cerejeira', 90000),

  detail('tattoo', 'tattoo_dragao', 'Dragão Oriental', 150000),
  detail('tattoo', 'tattoo_leao', 'Leão Guardião', 120000),
  detail('tattoo', 'tattoo_rosa', 'Rosa com Espinhos', 80000),
  detail('tattoo', 'tattoo_chamas', 'Braços em Chamas', 130000),
  detail('tattoo', 'tattoo_pena', 'Pena ao Vento', 55000),
  detail('tattoo', 'tattoo_serpente', 'Serpente', 95000),
  detail('tattoo', 'tattoo_ondas', 'Geometria das Ondas', 160000),
  detail('tattoo', 'tattoo_espada', 'Espada e Folhas', 115000),
  detail('tattoo', 'tattoo_borboleta', 'Borboleta', 75000),
  detail('tattoo', 'tattoo_mare', 'Maré Alta', 100000),
]
