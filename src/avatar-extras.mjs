// Os chapéus usam o topo da cabeça, os colares usam a altura do pescoço de cada corpo.
function extra(slot, gender, id, name, price, fit) {
  if (slot === 'neck' && gender === 'm') {
    const [, , width, height] = fit
    const fitByBody = {
      body_magro: [0, 5, width - 7, height - 5],
      body_musculoso: [0, -5, width + 14, height + 5],
    }
    return { slot, sub: slot, gender, id, name, price, fit, fitByBody }
  }
  return { slot, sub: slot, gender, id, name, price, fit }
}

export const NEW_EXTRAS = [
  extra('hat', 'm', 'hat_new_cowboy', 'Chapéu de Boiadeiro', 125000, [0, -38, 158, 93]),
  extra('hat', 'm', 'hat_new_fedora', 'Fedora Carmim', 100000, [0, -35, 145, 91]),
  extra('hat', 'm', 'hat_new_neve', 'Gorro Floco de Neve', 60000, [0, -13, 112, 78]),
  extra('hat', 'm', 'hat_new_panama', 'Panamá de Palha', 110000, [0, -37, 163, 94]),
  extra('hat', 'm', 'hat_new_cartola', 'Cartola de Mágico', 165000, [0, -44, 144, 99]),
  extra('hat', 'm', 'hat_new_safari', 'Chapéu de Safári', 95000, [0, -31, 156, 87]),
  extra('hat', 'm', 'hat_new_camuflado', 'Chapéu Camuflado', 75000, [0, -36, 148, 92]),
  extra('hat', 'm', 'hat_new_capitao', 'Quepe de Capitão', 155000, [0, -38, 144, 93]),
  extra('hat', 'm', 'hat_new_samurai', 'Elmo de Samurai', 240000, [0, -43, 172, 132]),

  extra('hat', 'f', 'hat_new_cowgirl', 'Chapéu de Boiadeira', 125000, [0, -36, 157, 92]),
  extra('hat', 'f', 'hat_new_feiticeira', 'Feiticeira da Lua', 195000, [0, -44, 169, 110]),
  extra('hat', 'f', 'hat_new_pompom', 'Gorro Lilás com Pompom', 85000, [0, -38, 113, 102]),
  extra('hat', 'f', 'hat_new_centaureas', 'Chapéu de Centáureas', 145000, [0, -40, 171, 107]),
  extra('hat', 'f', 'hat_new_xadrez', 'Xadrez de Margaridas', 75000, [0, -35, 147, 96]),
  extra('hat', 'f', 'hat_new_alpino', 'Chapéu Alpino Floral', 110000, [0, -39, 156, 99]),
  extra('hat', 'f', 'hat_new_cloche', 'Cloche Azul Real', 130000, [0, -30, 133, 97]),
  extra('hat', 'f', 'hat_new_gatinha', 'Gatinha de Veludo', 115000, [0, -36, 134, 98]),
  extra('hat', 'f', 'hat_new_turbante', 'Turbante Esmeralda', 220000, [0, -42, 125, 117]),

  extra('neck', 'm', 'neck_new_ancora', 'Âncora de Prata', 90000, [0, 0, 59, 62]),
  extra('neck', 'm', 'neck_new_tubarao', 'Dente de Tubarão', 70000, [0, 0, 60, 64]),
  extra('neck', 'm', 'neck_new_leao', 'Leão de Ouro e Ônix', 175000, [0, 0, 61, 63]),
  extra('neck', 'm', 'neck_new_placas', 'Placas Militares', 80000, [0, 0, 60, 71]),

  extra('neck', 'f', 'neck_new_borboleta', 'Borboleta de Rubi', 145000, [1, 5, 47, 48]),
  extra('neck', 'f', 'neck_new_estrela', 'Estrela do Mar', 85000, [1, 4, 46, 47]),
  extra('neck', 'f', 'neck_new_ametista', 'Gargantilha de Ametista', 110000, [1, -3, 37, 32]),
  extra('neck', 'f', 'neck_new_margaridas', 'Colar de Margaridas', 95000, [1, 5, 47, 40]),
]
