import { pick, finish, range } from './util.mjs'

// A inicial maiúscula em cada palavra horizontal assinala o cruzamento.
const themes = [
  [
    ['FLORESTA', 'Área com muitas árvores'],
    ['caFe', 'Bebida preparada com grãos torrados'],
    ['sOl', 'Estrela do dia'],
    ['pEdra', 'Uma rocha pequena'],
    ['gaTo', 'Felino que mia'],
  ],
  [
    ['VIOLINO', 'Instrumento de cordas tocado com arco'],
    ['uVa', 'Fruta que cresce em cachos'],
    ['bOla', 'Rola no campo de futebol'],
    ['rIo', 'Corrente natural de água'],
    ['Ovo', 'Alimento com gema e clara'],
  ],
  [
    ['CAMELO', 'Animal de duas corcovas'],
    ['faCa', 'Talher para cortar'],
    ['liMao', 'Fruta ácida da limonada'],
    ['boLo', 'Doce de aniversário'],
  ],
  [
    ['PASSEIO', 'Caminhada por lazer'],
    ['maPa', 'Guia de ruas e caminhos'],
    ['caSa', 'Lar ou moradia'],
    ['pEixe', 'Animal que respira por brânquias'],
    ['livrO', 'Objeto com páginas para ler'],
  ],
  [
    ['RECEITA', 'Instruções para preparar um prato'],
    ['aRroz', 'Faz dupla com o feijão'],
    ['faCa', 'Utensílio para cortar'],
    ['leIte', 'Bebida produzida pela vaca'],
    ['sAl', 'Tempero de grãos brancos'],
  ],
  [
    ['BATERIA', 'Instrumento musical de tambores e pratos'],
    ['ceBola', 'Legume que faz chorar ao cortar'],
    ['esTrela', 'Ponto brilhante no céu à noite'],
    ['maR', 'Grande extensão de água salgada'],
    ['luA', 'Satélite natural da Terra'],
  ],
  [
    ['ESTRELA', 'Corpo celeste que emite luz própria'],
    ['pEra', 'Fruta com pescoço fino'],
    ['foTo', 'Imagem registrada por uma câmera'],
    ['nEve', 'Cai em flocos no inverno'],
    ['velA', 'Pavio rodeado de cera'],
  ],
  [
    ['ABACAXI', 'Fruta com uma coroa de folhas'],
    ['prAia', 'Faixa de areia à beira-mar'],
    ['pAto', 'Ave que faz quá-quá'],
    ['cArta', 'Mensagem em um envelope'],
    ['sIno', 'Toca na torre da igreja'],
  ],
]
export const puzzles = themes.map(([spine, ...across]) => {
  const start = across.map(([word]) => word.search(/[A-Z]/))
  const column = Math.max(...start)
  const words = [spine, ...across].map(([word, clue], i) => ({
    clue,
    answer: word.toUpperCase(),
    cells: Array.from(word, (_, j) => (i ? [2 * (i - 1), column - start[i - 1] + j] : [j, column])),
  }))
  return {
    height: spine[0].length,
    width: Math.max(...words.flatMap((w) => w.cells.map(([r, c]) => c))) + 1,
    words,
  }
})
const filled = (s, i) => s.words[i].cells.every((key) => s.letters[key])
function reveal(s, i) {
  const w = s.words[i]
  w.cells.forEach((key, j) => (s.letters[key] = w.answer[j]))
}
export const cruzadas = {
  init(s) {
    Object.assign(s, structuredClone(pick(puzzles)), { letters: {}, misses: 0, hints: 3 })
  },
  options(s) {
    const hints = s.hints
      ? range(s.words.length)
          .filter((i) => !filled(s, i))
          .map((i) => 'hint:' + i)
      : []
    return [...hints, 'reveal']
  },
  accepts(s, a) {
    if (typeof a !== 'string' || !/^[0-9]:[A-Z]{2,12}$/.test(a)) return false
    const [n, guess] = a.split(':')
    return s.words[n]?.answer.length === guess.length && !filled(s, n)
  },
  move(s, a) {
    if (a === 'reveal') {
      s.words.forEach((_, i) => reveal(s, i))
      return finish(s, 1, 'Respostas reveladas. Tente um novo desafio!')
    }
    const [x, y] = a.split(':')
    if (x === 'hint') {
      const w = s.words[y],
        j = w.cells.findIndex((k) => !s.letters[k])
      s.letters[w.cells[j]] = w.answer[j]
      s.hints--
      s.note = 'Uma letra revelada.'
    } else if (s.words[x].answer === y) {
      reveal(s, x)
      s.note = 'Muito bem! Palavra correta.'
    } else {
      s.misses++
      s.note = 'Confira a dica e tente de novo.'
    }
    if (s.misses === 4) {
      s.words.forEach((_, i) => reveal(s, i))
      return finish(s, 1, 'Quatro erros. Veja as respostas no tabuleiro.')
    }
    if (s.words.every((_, i) => filled(s, i))) finish(s, 0, 'Todas as palavras foram encontradas!')
  },
  view(v) {
    for (const w of v.words) delete w.answer
  },
}
