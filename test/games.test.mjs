import test from 'node:test'
import assert from 'node:assert/strict'
import { start, options, view, play, auto } from '../engine/index.mjs'
import { pick } from '../engine/util.mjs'
import { pokerScore } from '../engine/cards.mjs'
import { byId, games, monday } from '../src/data.mjs'

for (const g of games) {
  test(g.name + ' • validação e partida', () => {
    const count = g.id === 'xadrez' ? 3 : g.id === 'paciencia' ? 1 : 40
    for (let i = 0; i < count; i++) {
      const s = start(g.id)
      const first = structuredClone(s)
      assert.equal(play(s, 1, 'x'), false)
      assert.equal(play(s, 0, 'x'), false)
      assert.deepEqual(s, first)
      while (s.winner === undefined && s.revision < 1300) {
        const v = view(s, 0)
        assert.ok(v.stock === undefined || typeof v.stock === 'number')
        if (g.players === 2 && v.hands) assert(v.hands[1].every((x) => x === null))
        if (s.turn === 1) {
          assert.equal(v.actions.length, 0)
          assert.equal(auto(s), true)
        } else {
          assert.ok(v.actions.length, 'jogo travado em ' + s.id)
          assert.equal(play(s, 0, pick(v.actions)), true)
        }
        if (s.id === 'domino') {
          assert.equal(s.hands.flat().length + s.stock.length + s.line.length, 28)
          for (let j = 1; j < s.line.length; j++) assert.equal(s.line[j - 1][1], s.line[j][0])
        }
        if (s.id === 'paciencia') {
          assert.equal(
            new Set([...s.waste, ...s.stock, ...s.columns.flat(), ...s.foundation.flat()]).size,
            52,
          )
          if (s.revision >= 32) break
        }
      }
      if (s.id !== 'paciencia') {
        assert.ok([-1, 0, 1].includes(s.winner), s.id + ' sem resultado')
        assert.equal(options(s).length, 0)
        assert.equal(play(s, 0, 'draw'), false)
      }
    }
  })
}
test('Abertura e mate do louco', () => {
  const s = start('xadrez')
  for (const a of ['f2f3', 'e7e5', 'g2g4', 'd8h4']) assert(play(s, s.turn, a))
  assert.equal(s.winner, 1)
})
test('Mãos do poker e desempate', () => {
  const score = (m) => pokerScore(m.split(' ')).score
  assert(score('A♦ 2♣ 3♥ 4♦ 5♠') < score('6♦ 2♣ 3♥ 4♦ 5♠'))
  assert(score('T♥ J♥ Q♥ K♥ A♥ 4♣ 2♦') > score('J♦ J♥ J♠ J♣ A♦ 3♦ 5♥'))
  assert(score('4♦ 4♥ A♠ 5♠ 3♣') > score('4♠ 4♣ K♠ Q♠ T♣'))
})
test('Bingo tropical • vitória na diagonal', () => {
  const s = start('tropical')
  for (const i of [0, 5, 10, 15]) {
    const n = s.card[i]
    s.stock.push(n)
    assert(play(s, 0, 'draw'))
    assert(play(s, 0, String(n)))
  }
  assert.equal(s.winner, 0)
})
test('Paciência • última carta e fundação', () => {
  const s = start('paciencia')
  s.stock = []
  s.waste = ['K♥']
  s.columns = Array.from({ length: 7 }, () => [])
  s.hidden = Array(7).fill(0)
  s.foundation = ['♦', '♠', '♥', '♣'].map((n) => [...'A23456789TJQK'].map((x) => x + n))
  s.foundation[2].pop()
  assert(play(s, 0, 'w:0>f2'))
  assert.equal(s.winner, 0)
})
test('Semana de Brasília', () => {
  assert.equal(monday(Date.parse('2026-01-05T02:59Z')), Date.parse('2025-12-29T03:00Z'))
  assert.equal(monday(Date.parse('2026-01-05T03:00Z')), Date.parse('2026-01-05T03:00Z'))
})
for (const id of ['bingo', 'tropical'])
  test(id + ' • sala privada e cartelas independentes', () => {
    for (let i = 0; i < 120; i++) {
      const s = start(id, true)
      while (s.winner === undefined) {
        assert(!view(s, 1).cards)
        assert.deepEqual(view(s, 0).draws, view(s, 1).draws)
        const p = s.turn
        assert(!play(s, 1 - p, 'draw'))
        assert(play(s, p, 'draw'))
        assert.equal(s.turn, 1 - p)
        assert(s.revision <= s.limit)
      }
      for (const p of [0, 1]) {
        const v = view(s, p)
        assert.equal(Boolean(v.line), s.winner === p || s.winner === -1)
      }
    }
  })

import { meld } from '../engine/melds.mjs'
import { wildPoker, slotHits } from '../engine/arcade.mjs'
import { group } from '../src/arcade-data.mjs'
import { puzzles } from '../engine/words.mjs'
test('Buraco, Tranca e Rummy • jogos aceitos e recusados', () => {
  assert.deepEqual(meld('buraco', ['2♥', '7♠', '9♠']), ['7♠', '2♥', '9♠'])
  assert(!meld('buraco', ['7♠', '7♣', '7♦']))
  assert(!meld('buraco', ['7♠', '7♠', '8♠']))
  assert(!meld('buraco', ['7♠', '2♥', '2♣']))
  assert(meld('tranca', ['7♠', '7♣', '7♦']))
  assert(meld('rummy', ['A♣', '2♣', '3♣']))
  assert(!meld('rummy', ['7♠', '2♥', '9♠']))
  const s = start('tranca')
  s.pile = ['3♠']
  assert.deepEqual(options(s), ['stock'])
  assert.deepEqual(view(s, 0).reserve, [11, 11])
})
test('Buraco • retirada do morto, canastra limpa e batida', () => {
  const s = start('buraco')
  s.draw = false
  s.hands[0] = ['4♦', '5♦', '6♦']
  s.reserve[0] = ['7♦', '8♦', '9♦', 'T♦']
  assert(play(s, 0, 'set:0:1:2'))
  assert.equal(s.hands[0].length, 4)
  assert.equal(s.reserve[0].length, 0)
  for (let i = 0; i < 4; i++) assert(play(s, 0, 'add:0:0'))
  assert.equal(s.winner, 0)
  assert(s.score[0] >= 300)
})
test('Joker Poker, VideoSlots e animais • combinações e limites de dezenas', () => {
  assert.equal(wildPoker(['A♥', 'A♣', 'A♠', 'A♦', '★']).name, 'Quina')
  assert(wildPoker(['9♥', 'T♥', 'J♥', 'Q♥', '★']).score >= 8 * 15 ** 5)
  assert.equal(slotHits([1, 1, 1, 2, 3, 2, 3, 4, 1, 2, 1, 2, 3, 4, 5]).length, 1)
  assert.deepEqual([0, 1, 4, 5, 96, 97, 99].map(group), [24, 0, 0, 1, 23, 24, 24])
})
test('Tômbola • cartelas balanceadas e ocultas, sorteio sem repetição', () => {
  const s = start('tombola', true)
  for (const card of s.cards) {
    assert.equal(new Set(card.filter(Boolean)).size, 15)
    for (let i = 0; i < 3; i++) assert.equal(card.slice(i * 9, i * 9 + 9).filter(Boolean).length, 5)
    for (let i = 0; i < 9; i++) {
      const ns = [card[i], card[9 + i], card[18 + i]].filter(Boolean)
      assert(ns.length && ns.every((n) => Math.min(8, Math.floor(n / 10)) === i))
    }
  }
  assert(!view(s, 0).cards)
  while (s.winner === undefined) assert(play(s, s.turn, 'draw'))
  assert.equal(new Set(s.draws).size, s.draws.length)
  assert.equal(Math.max(...s.counts), 15)
})
test('Palavras Cruzadas • todas as grades têm solução, respostas ocultas', () => {
  for (const puzzle of puzzles) {
    const s = Object.assign(start('cruzadas'), structuredClone(puzzle))
    assert(view(s, 0).words.every((w) => !w.answer))
    assert(!play(s, 0, '4:'))
    assert(!play(s, 0, '9:ABC'))
    for (const [i, w] of s.words.entries()) {
      assert(play(s, 0, i + ':' + w.answer))
    }
    assert.equal(s.winner, 0)
    for (const w of s.words) assert.equal(w.cells.map((c) => s.letters[c]).join(''), w.answer)
    assert(!play(s, 0, '0:' + s.words[0].answer))
  }
})
test('Parcheesi • saída com soma 5, captura e chegada exata', () => {
  const s = start('parcheesi')
  s.dice = [2, 3]
  s.left = [...s.dice]
  assert(play(s, 0, '1:both'))
  assert.equal(s.pawns[0][1], 0)
  s.pawns = [
    [20, -1, -1],
    [2, 32, 32],
  ]
  s.dice = [2, 4]
  s.left = [...s.dice]
  assert(play(s, 1, '0:0'))
  assert.equal(s.pawns[0][0], -1)
  s.pawns[1][0] = 29
  s.dice = [4, 3]
  s.left = [...s.dice]
  assert(!play(s, 1, '0:0'))
  assert(play(s, 1, '0:1'))
  assert.equal(s.winner, 1)
})

for (const g of games.filter((g) => g.pairs)) {
  test(g.name + ' • partida em duplas, vez e sigilo da mão', () => {
    for (let i = 0; i < 5; i++) {
      const s = start(g.id, true, true)
      for (let p = 0; p < 4; p++) {
        const v = view(s, p)
        if (v.hands) {
          assert.equal(v.hands.length, 4)
          v.hands.forEach((hand, j) =>
            j === p ? assert.deepEqual(hand, s.hands[j]) : assert(hand.every((c) => c === null)),
          )
        }
        if (p !== s.turn) assert.deepEqual(v.actions, [])
      }
      while (s.winner === undefined && s.revision < 1300) {
        assert(s.turn >= 0 && s.turn < 4)
        assert(auto(s))
      }
      assert([-1, 0, 1].includes(s.winner))
      assert.deepEqual(options(s), [])
    }
  })
}
test('Dupla de Buraco • baixar e completar com várias cartas, sem repetir índices', () => {
  const s = start('buraco', true, true)
  s.hands[0] = ['4♥', '5♥', '6♥', '7♥', 'J♣']
  s.draw = false
  assert(!play(s, 0, 'set:0:0:1:2'))
  assert(!play(s, 0, 'set:0:1:2:8'))
  assert(play(s, 0, 'set:0:1:2:3'))
  assert.deepEqual(s.melds[0][0], ['4♥', '5♥', '6♥', '7♥'])
  s.hands[1] = ['8♥', '9♥', 'T♥', 'J♠']
  s.turn = 1
  assert(!play(s, 1, 'add:0:0:1:2'))
  s.hands[2] = ['8♥', '9♥', 'T♥', 'Q♦']
  s.turn = 2
  assert(!play(s, 2, 'add:0:1:0'))
  assert(play(s, 2, 'add:0:0:1:2'))
  assert.deepEqual(view(s, 3).melds[0][0], ['4♥', '5♥', '6♥', '7♥', '8♥', '9♥', 'T♥'])
  assert.deepEqual(s.hands[2], ['Q♦'])
  assert(s.score[0] >= 200)
})
test('Compra do lixo • Buraco aberto leva tudo, Rummy leva só o topo', () => {
  for (const id of ['buraco', 'rummy']) {
    const s = start(id)
    const n = s.hands[0].length
    s.pile = ['7♣', '3♠']
    s.pile.push('Q♦')
    assert(play(s, 0, 'pile'))
    assert.equal(s.hands[0].length, n + (id === 'rummy' ? 1 : 3))
    assert.equal(s.pile.length, id === 'rummy' ? 2 : 0)
    assert(!play(s, 0, 'stock'))
  }
})

test('Tranca • lixo oculto, uso imediato e recusa sem alterar a mão', () => {
  const s = start('tranca')
  s.hands[0] = ['4♣', '5♣', 'Q♠']
  s.pile = ['7♠', '4♥', '6♣']
  const visible = view(s, 0)
  assert.deepEqual(visible.pile, ['6♣'])
  assert.equal(visible.pileCount, 3)
  assert.deepEqual(view(s, 1).pile, ['6♣'])
  assert(visible.actions.includes('take:0:1'))
  const before = structuredClone(s)
  for (const a of ['pile', 'take:0:0', 'take:0:2', 'take:0', 'fit:0', 'add:0:0', 'take:1:2:3'])
    assert(!play(s, 0, a))
  assert.deepEqual(s, before)
  assert(play(s, 0, 'take:0:1'))
  assert.deepEqual(s.melds[0], [['4♣', '5♣', '6♣']])
  assert.deepEqual(s.hands[0].sort(), ['7♠', '4♥', 'Q♠'].sort())
  assert.equal(s.pile.length, 0)
  assert(!s.draw)
  assert(!play(s, 0, 'stock'))
  assert(play(s, 0, 'discard:0'))
})
test('Tranca • encaixe na combinação do parceiro, bloqueio com três preto', () => {
  const s = start('tranca', true, true)
  s.melds[0] = [['4♣', '5♣', '6♣']]
  s.turn = 2
  s.pile = ['3♣']
  assert(!play(s, 2, 'fit:0'))
  assert.deepEqual(options(s), ['stock'])
  s.pile = ['7♣']
  assert(options(s).includes('fit:0'))
  assert(play(s, 2, 'fit:0'))
  assert.deepEqual(s.melds[0][0], ['4♣', '5♣', '6♣', '7♣'])
  assert.equal(s.hands[2].length, 11)
})
test('Buraco • modalidades, ás alto, curinga e dois natural', () => {
  for (const mode of ['aberto', 'fechado', 'stbl']) {
    const s = start('buraco', true, true, mode)
    const d = [...s.stock, ...s.hands.flat(), ...s.pile, ...s.reserve.flat()]
    assert.equal(d.length, mode === 'aberto' ? 104 : 108)
    assert.equal(d.filter((c) => c === 'J★').length, mode === 'aberto' ? 0 : 4)
    assert.equal(!!meld('buraco', ['T♠', 'T♣', 'T♥'], mode), mode === 'fechado')
    assert.deepEqual(meld('buraco', ['A♥', 'K♥', 'Q♥'], mode), ['Q♥', 'K♥', 'A♥'])
    assert.deepEqual(meld('buraco', ['5♣', 'J★', '7♣'], 'fechado'), ['5♣', 'J★', '7♣'])
    s.draw = false
    s.reserve[0] = []
    s.hands[0] = ['A♣', '2♣', '3♣', '4♣', '5♣', '6♣', '7♣']
    assert(play(s, 0, 'set:0:1:2:3:4:5:6'))
    assert.equal(s.winner, 0)
  }
})
test('Tranca • canastra suja não permite bater e os três vermelhos mudam de sinal', () => {
  const s = start('tranca')
  s.bonus = [2, 0]
  s.draw = false
  s.reserve[0] = []
  s.hands[0] = ['4♠', '5♠', '6♠', '7♠', '8♠', '9♠', '2♥', 'K♦']
  assert(play(s, 0, 'set:0:1:2:3:4:5:6'))
  assert.equal(s.score[0], -30)
  assert(!play(s, 0, 'discard:0'))
  assert(options(s).includes('pass'))
  s.melds[0][0][6] = 'T♠'
  assert(play(s, 0, 'discard:0'))
  assert.equal(s.winner, 0)
  assert.equal(s.score[0], 570)
})
test('Rummy • sete cartas em duplas, encaixe na mesa adversária e renovação do monte', () => {
  const s = start('rummy', true, true)
  assert(s.hands.every((h) => h.length === 7))
  s.draw = false
  s.hands[0] = ['A♣', '5♠', 'Q♦']
  s.melds[1] = [['J♣', 'Q♣', 'K♣']]
  s.pile = ['7♦', '3♥']
  s.stock = []
  assert(!play(s, 0, 'other:0:1'))
  assert(play(s, 0, 'other:0:0'))
  assert.deepEqual(s.melds[1][0], ['J♣', 'Q♣', 'K♣', 'A♣'])
  assert(play(s, 0, 'discard:0'))
  assert.equal(s.stock.length, 2)
  assert.deepEqual(s.pile, ['5♠'])
  assert.equal(s.turn, 1)
  const t = start('buraco')
  t.draw = false
  t.hands[0] = ['A♣', '5♠']
  t.melds[1] = [['J♣', 'Q♣', 'K♣']]
  assert(!play(t, 0, 'other:0:0'))
})
test('Buraco fechado • robôs concluem a rodada e todas as cartas são preservadas', () => {
  for (const variant of ['fechado', 'stbl'])
    for (const pairs of [false, true]) {
      const s = start('buraco', true, pairs, variant)
      while (s.winner === undefined && s.revision < 600) {
        assert(auto(s))
        assert.equal(
          s.pile.length +
            s.stock.length +
            s.reserve.flat().length +
            s.hands.flat().length +
            s.melds.flat(2).length,
          108,
        )
      }
      assert([-1, 0, 1].includes(s.winner))
    }
})
