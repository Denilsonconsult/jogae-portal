import test from 'node:test'
import assert from 'node:assert/strict'
import { meld, clean, isJokerCanasta, lockedPile, combination } from '../src/meld-rules.mjs'
import { melds } from '../engine/melds.mjs'

test('Tranca: 2 baralhos sem curingões, 11 cartas por jogador e 2 mortos de 11 cartas', () => {
  const s = { id: 'tranca', pairs: false, turn: 0 }
  melds.init(s)
  assert.equal(s.hands.length, 2)
  assert.equal(s.hands[0].length, 11)
  assert.equal(s.hands[1].length, 11)
  assert.equal(s.reserve[0].length, 11)
  assert.equal(s.reserve[1].length, 11)
  const all = [...s.hands.flat(), ...s.reserve.flat(), ...s.stock, ...s.pile]
  assert.ok(!all.includes('J★'), 'Tranca não usa curingões (J★)')
})

test('Tranca: 3 preto no topo do lixo bloqueia compra do lixo', () => {
  assert.equal(lockedPile({ id: 'tranca', pile: ['3♠'] }), true)
  assert.equal(lockedPile({ id: 'tranca', pile: ['3♣'] }), true)
  assert.equal(lockedPile({ id: 'tranca', pile: ['7♥'] }), false)
})

test('Tranca: Canastra de Curingas (7 dois) é aceita e vale 1000 pontos + conta para batida', () => {
  const sevenTwos = ['2♠', '2♥', '2♦', '2♣', '2♠', '2♥', '2♦']
  const res = meld('tranca', sevenTwos)
  assert.ok(res && res.length === 7)
  assert.equal(isJokerCanasta('tranca', res), true)
  assert.equal(clean('tranca', res), true)
})

test('Tranca: Canastra Real com Ás alto (2..K..A) vale 500 pontos e Ás a Ás vale 1000', () => {
  const realHigh = ['2♠', '3♠', '4♠', '5♠', '6♠', '7♠', '8♠', '9♠', 'T♠', 'J♠', 'Q♠', 'K♠', 'A♠']
  const aceToAce = ['A♠', '2♠', '3♠', '4♠', '5♠', '6♠', '7♠', '8♠', '9♠', 'T♠', 'J♠', 'Q♠', 'K♠', 'A♠']
  assert.ok(meld('tranca', realHigh))
  assert.ok(meld('tranca', aceToAce))
  assert.equal(clean('tranca', realHigh), true)
  assert.equal(clean('tranca', aceToAce), true)

  const s = {
    id: 'tranca',
    hands: [['4♥'], ['5♣']],
    reserve: [[], []],
    stock: ['6♦', '7♦'],
    pile: ['8♣'],
    melds: [[realHigh], [aceToAce]],
    score: [0, 0],
    bonus: [0, 0],
    unreplaced: [0, 0],
    deadLost: [false, false],
    draw: false,
    turn: 0,
    round: 1,
  }
  melds.move(s, 'discard:0') // batida final do jogador 0 com Canastra Real (500 + 130 + 100 batida = 730)
  assert.equal(s.winner, 0)
  assert.equal(s.score[0], 730)
  assert.equal(s.score[1], 1130) // 1000 (ás a ás) + 140 - 10 (5♣ na mão) = 1130
})

test('Tranca: não se pode limpar canastra já suja (7+ cartas com curinga)', () => {
  // Canastra suja de 7 cartas com 2♠ atuando como curinga no lugar do 6♠
  const dirtyCanasta = ['3♠', '4♠', '5♠', '2♠', '7♠', '8♠', '9♠']
  assert.equal(clean('tranca', dirtyCanasta), false)
  const s = {
    id: 'tranca',
    hands: [['6♠', 'K♥'], ['9♦']],
    reserve: [[], []],
    stock: ['Q♣'],
    pile: ['J♦'],
    melds: [[dirtyCanasta], []],
    draw: false,
    turn: 0,
  }
  const updated = combination(s, [0], 0, 'hand')
  assert.ok(updated, 'deve permitir encaixar o 6♠ deslocando o curinga 2♠ para a extremidade')
  assert.equal(clean('tranca', updated), false, 'canastra suja na Tranca não pode virar limpa')
  assert.equal(updated.at(-1), '2♠', 'curinga deve deslocar para a extremidade direita (cartas mais altas)')
})

test('Tranca: em caso de empate por pontos, vence quem começou a partida (equipe 0)', () => {
  const s = {
    id: 'tranca',
    hands: [['4♥', '5♥'], ['4♣', '5♣']],
    reserve: [[], []],
    stock: [],
    pile: ['9♦'],
    melds: [[], []],
    score: [0, 0],
    bonus: [0, 0],
    unreplaced: [0, 0],
    deadLost: [false, false],
    draw: false,
    turn: 0,
    round: 80,
  }
  melds.move(s, 'discard:0')
  assert.equal(s.score[0], -10)
  assert.equal(s.score[1], -20)

  // Cenário de empate exato (-20 x -20)
  const sTie = {
    id: 'tranca',
    hands: [['4♥', '5♥', '6♥'], ['4♣', '5♣']],
    reserve: [[], []],
    stock: [],
    pile: ['9♦'],
    melds: [[], []],
    score: [0, 0],
    bonus: [0, 0],
    unreplaced: [0, 0],
    deadLost: [false, false],
    draw: false,
    turn: 0,
    round: 80,
  }
  melds.move(sTie, 'discard:0')
  assert.equal(sTie.score[0], sTie.score[1])
  assert.equal(sTie.winner, 0, 'empate na Tranca dá vitória à equipe que começou')
})
