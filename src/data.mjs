// Métadados usados tanto no catálogo como para validar e pontuar as partidas.
const list = [
  [
    'truco',
    'Truco Paulista',
    'Cartas',
    2,
    60,
    'Ganhe duas das três vazas de cada mão e chegue a 12 pontos.',
    'A ordem crescente é 4, 5, 6, 7, Q, J, K, A, 2, 3. A carta depois da vira é a manilha. Entre manilhas, a ordem é ouros, espadas, copas e paus.',
    'Peça truco para elevar a mão de 1 para 3 pontos. Quem aceitar pode aumentar depois para 6, 9 ou 12. Correr entrega o valor anterior. Nesta mesa rápida não há mão de onze.',
  ],
  [
    'domino',
    'Dominó',
    'Tabuleiro',
    2,
    35,
    'Encaixe as peças para esvaziar sua mão primeiro.',
    'Escolha uma peça que combine com uma das pontas. Quando houver duas opções diferentes, indique o lado. Sem encaixe, compre uma peça por vez ou passe se o monte acabar.',
    'Se todos passarem em sequência, vence o lado com menos pontos nas mãos.',
  ],
  [
    'bingo',
    'Bingo Clássico',
    'Bingo',
    1,
    25,
    'Complete uma linha, coluna ou diagonal em até 45 sorteios.',
    'São 75 bolas e o centro da cartela já está marcado. Sorteie uma bola por vez ou use o modo automático. Toque nos números sorteados para marcá-los.',
    'Se completar uma linha, a vitória é registrada automaticamente. Você ainda pode marcar as bolas no fim do sorteio.',
  ],
  [
    'poker',
    'Poker Texas',
    'Cartas',
    2,
    20,
    'Forme a melhor mão de cinco cartas usando as suas duas cartas e as cinco da mesa.',
    'Nesta mesa de Texas Hold’em, cada lado começa com uma ficha fictícia no pote. A cada etapa você pode passar a vez ou apostar uma ficha. O outro lado pode pagar ou desistir. Não há aumentos.',
    'Da mão mais baixa à mais alta temos carta alta, par, dois pares, trinca, sequência, flush, full house, quadra e straight flush. As fichas só valem nesta mão.',
  ],
  [
    'ludo',
    'Ludo',
    'Tabuleiro',
    2,
    50,
    'Leve seus dois peões até a chegada antes do adversário.',
    'Na corrida rápida, um peão já sai em jogo. Tire 1 ou 6 para liberar o outro. Jogue o dado e selecione um peão. Tirar 6 dá uma jogada extra.',
    'Complete a volta de 24 casas com o número exato. Cair sobre um rival o manda de volta à base, exceto nas casas de saída.',
  ],
  [
    'xadrez',
    'Xadrez',
    'Tabuleiro',
    2,
    80,
    'Dê xeque-mate no rei do adversário. As brancas começam.',
    'Toque em uma peça e depois em uma casa destacada para mover. Para o roque, escolha o rei e a casa de destino. Há captura en passant e escolha de promoção.',
    'A partida segue as regras clássicas de xadrez sem relógio. As regras de repetição tripla e de 50 lances geram empate automático.',
  ],
  [
    'blackjack',
    'Blackjack',
    'Cassino',
    1,
    10,
    'Chegue mais perto de 21 do que a banca sem ultrapassar esse total.',
    'Peça mais cartas ou pare. Figuras valem 10 e o ás vale 1 ou 11. A banca compra até atingir 17.',
    'Ganhe com uma pontuação maior ou quando a banca passar de 21. Um 21 com duas cartas vence um 21 com três ou mais.',
  ],
  [
    'damas',
    'Damas',
    'Tabuleiro',
    2,
    60,
    'Capture todas as peças adversárias ou deixe o rival sem jogadas.',
    'Nesta variante de damas inglesas, as pedras avançam uma casa na diagonal. Pule uma peça adversária para capturá-la. Capturar é obrigatório, inclusive em sequência.',
    'Ao alcançar a última fileira, a pedra vira dama, termina sua vez e pode andar e capturar nos dois sentidos. Após 80 jogadas sem captura nem promoção há empate.',
  ],
  [
    'memoria',
    'Memória',
    'Tabuleiro',
    1,
    30,
    'Encontre os oito pares de figuras em até 16 tentativas.',
    'Vire duas peças por vez. Os pares iguais permanecem visíveis. Se forem diferentes, memorize as posições e continue.',
  ],
  [
    'frutas',
    'Frutas da Sorte',
    'Cassino',
    1,
    5,
    'Consiga três símbolos iguais em até cinco giros.',
    'Gire os três rolos. Cada rolo mostra uma de quatro frutas. O jogo é gratuito e não envolve dinheiro.',
  ],
  [
    'roleta',
    'Roleta',
    'Cassino',
    1,
    5,
    'Escolha uma cor, gire a roleta e acerte onde a bola vai parar.',
    'São 18 números vermelhos, 18 pretos e um zero verde. A rodada vale apenas pontos virtuais.',
  ],
  [
    'paciencia',
    'Paciência',
    'Cartas',
    1,
    100,
    'Organize todo o baralho nas quatro fundações, do ás ao rei, por naipe.',
    'Na mesa, mova cartas ou sequências em ordem decrescente alternando vermelho e preto. Espaços vazios recebem reis. Toque na origem e depois no destino.',
    'Vire uma carta por vez no monte. Quando ele acabar, toque novamente para reciclar. Toque na fundação do mesmo naipe para guardar a carta selecionada.',
  ],
  [
    'tropical',
    'Bingo Tropical',
    'Bingo',
    1,
    25,
    'Forme uma linha, coluna ou diagonal em até 20 sorteios.',
    'A cartela tropical tem 16 números e o sorteio usa 36 bolas. Sorteie uma a uma ou ative o modo automático. Toque em cada número que sair na sua cartela para marcá-lo.',
    'A primeira linha completa garante a vitória. Toda vitória nesta semana soma pontos para o torneio.',
  ],
  [
    'tranca',
    'Tranca',
    'Cartas',
    2,
    80,
    'Distribuição: 2 baralhos ingleses sem curingões, 11 cartas por jogador e 2 mortos de 11 cartas. Baixe sequências do mesmo naipe ou trincas (mínimo 3 cartas) e descarte uma carta no lixo. Para pegar o lixo, é obrigatório usar a carta do topo imediatamente.',
    'Curingas (2): máximo 1 curinga por combinação (exceto Canastra de Curingas com 7 dois). Ao substituir um curinga na sequência, ele desloca para a extremidade direita (cartas mais altas) ou esquerda. Não é permitido limpar canastras já sujas na Tranca.',
    'Canastras (7+ cartas): Suja = 100 pts · Limpa = 200 pts · Real (Ás ao Rei) = 500 pts · Canastra de Curingas (7 dois) = 1.000 pts · Canastra de Ás a Ás = 1.000 pts. Demais cartas = 10 pts.',
    'Três vermelhos e pretos: o 3 preto descartado tranca o lixo. O 3 vermelho baixa automaticamente e repõe carta: +100 pts cada com canastra limpa (os 4 juntos = 800 pts) ou -100 sem ela; sem reposição no monte, vale ±10 pts. Cada 3 na mão ao fim perde 100 pts.',
    'Batidas e fim: Direta (baixa a última carta e já joga o morto), Indireta (descarta a última e usa o morto na próxima rodada) e Final (+100 pts, exige ao menos 1 canastra limpa). Morto não usado perde 100 pts. Em empate, vence quem começou. Ranking: 40 pts (por pontos), 20 pts (Express) e 5 pts na derrota.',
  ],
  [
    'buraco',
    'Buraco',
    'Cartas',
    2,
    80,
    'Aberto aceita sequências do mesmo naipe e deixa pegar o lixo livremente. Fechado permite também trincas de mesmo valor. Fechado STBL aceita apenas sequências.',
    'Nos modos fechados há jokers. Use o topo do lixo na hora para levar o restante. Toque nele e ajuste a seleção sugerida antes de tocar na mesa. Em todos os modos, o 2 pode ser natural no próprio naipe ou servir como curinga.',
    'Esvazie a mão para pegar o morto de 11 cartas. Para bater, faça uma canastra limpa de pelo menos 7 cartas e esvazie a mão novamente. A estrela dourada indica canastra limpa e a cinza, suja.',
    'Canastras limpas valem 200 pontos e sujas, 100. Uma sequência limpa de ás a rei vale 500 e de ás a ás, 1.000. Vence a batida ou o maior placar após 80 turnos ou quando acabam o monte e os mortos.',
  ],
  [
    'joker',
    'Joker Poker',
    'Cartas',
    1,
    20,
    'Forme dois pares ou uma mão superior em uma troca.',
    'Toque nas cartas que deseja manter. As demais serão substituídas. A estrela é um curinga e assume o melhor valor possível, inclusive para formar uma quina.',
  ],
  [
    'bicho',
    'Jogo do Bicho',
    'Cassino',
    1,
    10,
    'Escolha um dos 25 animais e veja se ele aparece no sorteio de cinco dezenas.',
    'Cada animal representa quatro dezenas consecutivas, de 01 a 00. Esta é uma brincadeira de adivinhação, sem apostas, fichas ou prêmios em dinheiro.',
  ],
  [
    'tombola',
    'Tômbola',
    'Bingo',
    2,
    25,
    'Complete os 15 números da sua cartela antes do adversário.',
    'Alternem os sorteios de até cinco bolas. As duas cartelas são marcadas automaticamente a cada número. O globo tem 90 bolas únicas. Se a última bola completar as duas cartelas, há empate.',
  ],
  [
    'videoslots',
    'VideoSlots',
    'Cassino',
    1,
    10,
    'Em até seis giros, alinhe três ou mais símbolos iguais a partir do primeiro rolo.',
    'Valem as três linhas horizontais, os dois caminhos em V e as duas linhas que saem do meio, fazem um desvio de três casas pela fileira de cima ou de baixo e voltam ao meio. São sete linhas no total, sem apostas.',
  ],
  [
    'videobingo',
    'Video Bingo',
    'Bingo',
    1,
    20,
    'Complete uma linha horizontal ou os quatro cantos de uma das duas cartelas.',
    'Sorteie cinco bolas por vez, até 35 de um total de 60. A marcação é automática.',
  ],
  [
    'rummy',
    'Rummy',
    'Cartas',
    2,
    50,
    'Comece com 10 cartas no individual ou 7 por pessoa em duplas. Faça sequências de mesmo naipe ou grupos de 3 ou 4 cartas do mesmo valor. O ás pode vir antes do 2 ou depois do rei.',
    'Compre do monte ou pegue o topo do lixo. Selecione cartas da mão e toque em qualquer jogo destacado na mesa, inclusive do adversário. Descarte uma carta para passar a vez.',
    'O monte é renovado com descartes quando possível. Vence quem esvaziar a mão. Se a rodada terminar sem batida, vence quem tiver menos pontos na mão. O ás vale 15, as figuras valem 10 e as demais cartas valem o número indicado.',
  ],
  [
    'parcheesi',
    'Parcheesi',
    'Tabuleiro',
    2,
    60,
    'Leve seus três peões por uma volta de 32 casas. Um começa em jogo. Para liberar os outros, use um 5 ou a soma 5 dos dois dados.',
    'Depois de lançar, escolha um peão para cada dado. Você pode usar os dois dados no mesmo peão. Um par dá outra vez. Chegue ao fim com o número exato.',
    'Pare sobre um rival para devolver um peão à base dele. As quatro estrelas protegem os peões. Após 500 ações vence quem avançou mais.',
  ],
  [
    'cruzadas',
    'Palavras Cruzadas',
    'Palavras',
    1,
    35,
    'Use as pistas para descobrir as palavras que se cruzam no tabuleiro.',
    'Selecione uma pista ou uma casa, digite a palavra e confirme. Acentos são opcionais. Você pode revelar até três letras e tem quatro chances de errar.',
  ],
]
const pairs = ['tranca', 'buraco', 'rummy', 'truco', 'domino', 'ludo', 'parcheesi']
const extraRules = (id) => [
  ...(['tranca', 'buraco', 'rummy'].includes(id)
    ? [
        'Toque no monte ou no lixo para comprar. Selecione as cartas e toque no espaço livre da sua mesa para baixar. Para completar um jogo, toque nas cartas já baixadas. Para descartar, toque na carta e no lixo, em qualquer ordem, ou dê dois toques rápidos na mesma carta.',
      ]
    : []),
  ...(pairs.includes(id)
    ? [
        'Em duplas, os parceiros sentam em lados opostos e somam pontos juntos. ' +
          (['tranca', 'buraco', 'rummy'].includes(id)
            ? 'Os dois podem baixar cartas nos jogos da dupla.' +
              (id === 'rummy' ? '' : ' Há um morto por dupla.')
            : id === 'truco'
              ? 'Cada jogador põe uma carta por vaza. O jogador seguinte responde ao pedido de truco em nome da dupla.'
              : id === 'domino'
                ? 'Todos recebem sete peças. Se a mesa fechar, contam-se os pontos restantes dos dois parceiros.'
                : 'Depois de terminar com seus peões, use sua vez para mover os do parceiro. A dupla precisa levar todos os peões até a chegada.'),
      ]
    : []),
]
export const games = list.map(([id, name, category, players, points, ...rules], image) => ({
  id,
  name,
  category,
  players,
  points,
  image,
  pairs: pairs.includes(id),
  room: players === 2 || ['bingo', 'tropical'].includes(id),
  rules: ['bingo', 'tropical'].includes(id)
    ? [
        ...rules,
        'Na sala com um amigo, vocês alternam o sorteio e as duas cartelas são marcadas automaticamente. A primeira linha vence, sem limite de sorteios. Se os dois completarem juntos, há empate.',
      ]
    : [...rules, ...extraRules(id)],
}))
export const byId = Object.fromEntries(games.map((g) => [g.id, g]))
// O Blackjack usa o salão de cartas, mas continua na categoria Cassino.
export const isCardGame = (game) => game?.category === 'Cartas' || game?.id === 'blackjack'
export const hasLobby = (game) => Boolean(game?.room || isCardGame(game))
export const featured = ['tropical', 'truco', 'domino']
export const subtitles = [
  'Complete sua cartela e conquiste o topo do ranking!',
  'Capriche no blefe e faça 12 pontos primeiro!',
  'Encaixe suas peças e vença a rodada!',
]
export const suits = ['♦', '♠', '♥', '♣']
export const fruits = ['🍒', '🍇', '🍋', '🍉']
export const symbols = ['🍒', '🥝', '🐳', '⭐', '🌵', '🍉', '🌸', '🦊']
export const red = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]
export const wheel = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22,
  18, 29, 7, 28, 12, 35, 3, 26,
]
export function monday(t = Date.now()) {
  const d = new Date(t - 10800000)
  d.setUTCHours(0, 0, 0, 0)
  return d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)) + 10800000
}
