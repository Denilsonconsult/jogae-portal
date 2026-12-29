function personagem(code, gender, name, price) {
  return {
    id: 'av_nov_' + code,
    name,
    gender,
    price,
    img: '/art/avatars-full/nov_' + code + '.webp',
    category: 'novos',
    special: true,
    slot: 'kit',
  }
}

export const NEW_KITS = [
  personagem('skatista', 'm', 'Skatista da Praça', 0),
  personagem('automobilista', 'm', 'Piloto Verde e Amarelo', 320000),
  personagem('fotografo', 'm', 'Fotógrafo Urbano', 0),
  personagem('barista', 'm', 'Barista do Centro', 210000),
  personagem('bombeiro', 'm', 'Bombeiro de Plantão', 290000),
  personagem('saxofonista', 'm', 'Mestre do Sax', 315000),
  personagem('cavaleiro', 'm', 'Cavaleiro de Safira', 480000),
  personagem('astronomo', 'm', 'Astrônomo Imperial', 460000),
  personagem('inventor', 'm', 'Inventor a Vapor', 390000),
  personagem('nordico', 'm', 'Guardião do Norte', 440000),
  personagem('druida', 'm', 'Druida da Floresta', 475000),
  personagem('comandante', 'm', 'Comandante Orbital', 520000),
  personagem('solar', 'f', 'Passeio de Verão', 0),
  personagem('musica', 'f', 'Ritmo Urbano', 230000),
  personagem('patinadora', 'f', 'Patinadora Retrô', 270000),
  personagem('veterinaria', 'f', 'Veterinária dos Gatos', 315000),
  personagem('artista', 'f', 'Pintora do Ateliê', 0),
  personagem('mecanica', 'f', 'Mecânica de Corrida', 280000),
  personagem('paladina', 'f', 'Paladina do Sol', 480000),
  personagem('lua', 'f', 'Dama da Lua', 510000),
  personagem('inventora', 'f', 'Relojoeira a Vapor', 390000),
  personagem('botanica', 'f', 'Exploradora das Orquídeas', 310000),
  personagem('gelo', 'f', 'Monarca do Inverno', 450000),
  personagem('astronauta', 'f', 'Astronauta Violeta', 520000),
]
