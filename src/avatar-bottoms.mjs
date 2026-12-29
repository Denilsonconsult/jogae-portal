// A parte de baixo combina com qualquer camisa. As peças inteiras vestem o corpo todo.
function pieces(sub, rows, gender) {
  const slot = sub === 'dress' || sub === 'jumpsuit' ? 'outfit' : 'bottom'
  return rows.map(([code, name, price, profile = gender]) => ({
    id: sub + '_' + code,
    name,
    price,
    gender: profile,
    slot,
    sub,
  }))
}

export const NEW_CLOTHES = [
  ...pieces('pants', [
    ['jeans', 'Jeans Índigo', 0],
    ['social', 'Calça de Alfaiataria', 65000],
    ['marfim', 'Sarja Marfim', 50000],
    ['cargo', 'Cargo Oliva', 60000],
    ['sport', 'Jogger Marinho', 48000],
    ['caqui', 'Chino Caqui', 50000],
    ['vinho', 'Calça Vinho com Corrente', 80000],
    ['gelo', 'Jeans Delavê', 50000],
    ['roxa', 'Jogger Violeta', 55000],
  ]),
  ...pieces(
    'bermuda',
    [
      ['jeans', 'Bermuda Jeans', 0],
      ['cargo', 'Bermuda Cargo', 45000],
      ['basquete', 'Bermuda Basquete', 55000],
      ['selva', 'Bermuda Camuflada', 55000],
      ['azul', 'Bermuda Royal', 40000],
      ['praia', 'Bermuda Tropical', 65000],
      ['branca', 'Bermuda de Linho', 55000],
      ['vermelha', 'Bermuda Rubi', 35000],
    ],
    'm',
  ),
  ...pieces(
    'shorts',
    [
      ['jeans', 'Shorts Jeans', 0],
      ['pink', 'Shorts Pink', 35000],
      ['social', 'Shorts de Alfaiataria', 55000],
      ['coral', 'Shorts Coral com Laço', 45000],
      ['lilas', 'Shorts Lilás', 32000],
      ['menta', 'Shorts Menta', 38000],
      ['flor', 'Shorts Floral', 55000],
      ['margarida', 'Shorts Bordado', 65000],
    ],
    'f',
  ),
  ...pieces(
    'skirt',
    [
      ['tenis', 'Saia de Tênis', 0],
      ['jeans', 'Saia Jeans', 40000],
      ['rubi', 'Saia Rodada Rubi', 65000],
      ['lilas', 'Saia Plissada Lilás', 55000],
      ['couro', 'Saia de Couro', 75000],
      ['tropical', 'Saia Transpassada', 60000],
      ['xadrez', 'Saia Xadrez Rosa', 45000],
      ['noite', 'Saia Céu Estrelado', 80000],
    ],
    'f',
  ),
  ...pieces(
    'dress',
    [
      ['vermelho', 'Vestido Rubi', 0],
      ['azul', 'Vestido Margaridas', 85000],
      ['violeta', 'Vestido de Festa', 115000],
      ['preto', 'Vestido Noite de Gala', 125000],
    ],
    'f',
  ),
  ...pieces('jumpsuit', [
    ['jeans', 'Macacão Jeans', 0],
    ['rally', 'Macacão de Corrida', 110000],
    ['esmeralda', 'Macacão Esmeralda', 95000, 'f'],
    ['laranja', 'Macacão Espacial', 130000],
  ]),
]
