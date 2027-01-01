import test from 'node:test'
import assert from 'node:assert/strict'
import { start, options, play, view } from '../engine/index.mjs'
import { slotHits } from '../engine/arcade.mjs'
import { slotBets, slotMachines, slotAction, tracks } from '../src/arcade-data.mjs'

// Controla os rolos apenas nos testes, mantendo a validação normal de ações de partida.
function spin(t, state, machine, bet, grid) {
  const { symbols, columns } = slotMachines[machine]
  assert.equal(grid.length, columns * 3)
  const values = grid.map((symbol) => {
    const index = symbols.indexOf(symbol)
    assert.ok(index >= 0)
    return (index + 0.5) / symbols.length
  })
  const random = t.mock.method(Math, 'random', () => values.shift())
  try {
    assert.equal(play(state, 0, slotAction(machine, bet)), true)
    assert.deepEqual(state.boards[machine].grid, grid)
  } finally {
    random.mock.restore()
  }
}

test('VideoSlots • 40 máquinas independentes e créditos locais de demonstração', () => {
  const s = start('videoslots')
  assert.equal(s.boards.length, 40)
  assert.equal(s.credits, 200000)
  assert.equal(s.spins, 0)
  assert.equal(s.payout, 0)
  assert.deepEqual(s.boards[0].grid.slice(3, 6), [7, 8, 7])
  assert.deepEqual(
    s.boards.slice(0, 3).map((b) => b.grid.length),
    [9, 15, 15],
  )
  assert.ok(s.boards.every((b) => !b.spins && !b.hits.length))
  assert.deepEqual(
    slotMachines.slice(0, 3).map((m) => m.lines),
    [[[3, 4, 5]], tracks, tracks],
  )
  assert.equal(slotAction(0, 7500), 'spin')
  assert.equal(slotAction(2, 15000), 'spin:2:15000')
  assert.equal(new Set(view(s, 0).actions).size, slotMachines.length * slotBets.length)
  const original = structuredClone(s)
  for (const bad of [
    'spin:40:500',
    'spin:-1:500',
    'spin:24:7500:10',
    'spin:1:0',
    'spin:0:-500',
    'spin:1:101',
    'spin:1:500:1',
    'spin:1:Infinity',
  ]) {
    assert.equal(play(s, 0, bad), false)
  }
  assert.deepEqual(s, original)
  s.credits = 500
  assert.deepEqual(
    options(s),
    slotMachines.map((_, i) => slotAction(i, 500)),
  )
  assert.equal(play(s, 0, 'spin'), false)
  assert.deepEqual(start('videoslots'), original)
})

test('VideoSlots • somente a faixa central do Sete de Ouro e curingas nas três posições', () => {
  const winner = (row) => slotHits([7, 7, 7, ...row, 9, 9, 9], slotMachines[0].lines)
  assert.deepEqual(winner([1, 3, 1]), [])
  assert.deepEqual(winner([8, 3, 1]), [])
  for (const row of [
    [8, 1, 1],
    [1, 8, 1],
    [1, 1, 8],
    [8, 8, 8],
  ]) {
    assert.deepEqual(winner(row), [[3, 4, 5]])
  }
})

test('VideoSlots • um curinga não vale o jackpot dos três setes naturais', (t) => {
  for (const [row, multiplier] of [
    [[7, 7, 7], 50],
    [[7, 8, 7], 3],
  ]) {
    const s = start('videoslots')
    spin(t, s, 0, 7500, [9, 4, 3, ...row, 1, 9, 7])
    assert.equal(s.winner, 0)
    assert.equal(s.payout, 7500 * multiplier)
    assert.equal(s.credits, 200000 - 7500 + s.payout)
    assert.deepEqual(options(s), [])
    assert.equal(play(s, 0, 'spin:2:1000'), false)
  }
})

test('VideoSlots • várias linhas vencedoras pagam apenas o maior multiplicador', (t) => {
  for (const [row, multiplier] of [
    [[8, 10, 10, 11, 12], 3],
    [[10, 8, 10, 10, 11], 5],
    [[10, 10, 10, 10, 8], 10],
    [[7, 7, 7, 7, 7], 50],
  ]) {
    const s = start('videoslots')
    spin(t, s, 1, 10000, [...row, 9, 9, 9, 4, 3, 11, 12, 3, 9, 4])
    assert.equal(s.winner, 0)
    assert.ok(s.boards[1].hits.length >= 2)
    assert.equal(s.lastMachine, 1)
    assert.equal(s.lastBet, 10000)
    assert.equal(s.payout, 10000 * multiplier)
    assert.equal(s.credits, 190000 + s.payout)
  }
})

test('VideoSlots • as três máquinas clássicas compartilham seis giros e preservam os demais rolos', (t) => {
  const misses = [
    [7, 7, 7, 4, 3, 1, 4, 3, 9],
    [2, 3, 4, 7, 9, 2, 3, 4, 7, 9, 2, 3, 4, 7, 9],
    [0, 1, 2, 3, 4, 0, 1, 2, 3, 4, 0, 1, 2, 3, 4],
  ]
  const s = start('videoslots')
  for (let i = 0; i < 6; i++) {
    const machine = i % 3
    const old = structuredClone(s.boards)
    spin(t, s, machine, 15000, misses[machine])
    assert.equal(s.credits, 200000 - (i + 1) * 15000)
    assert.equal(s.spins, i + 1)
    assert.equal(s.winner, i === 5 ? 1 : undefined)
    for (const [index, board] of s.boards.entries()) {
      if (index !== machine) assert.deepEqual(board, old[index])
    }
  }
  assert.deepEqual(
    s.boards.slice(0, 3).map((b) => b.spins),
    [2, 2, 2],
  )
  assert.equal(play(s, 0, 'spin'), false)
})

test('VideoSlots • cada capa identifica um jogo com linhas e símbolos válidos', () => {
  assert.equal(slotMachines.length, 40)
  assert.equal(new Set(slotMachines.map((m) => m.name)).size, 40)
  assert.deepEqual(
    slotMachines.map((m) => m.cover).sort((a, b) => a - b),
    slotMachines.map((_, i) => i),
  )
  const { boards } = start('videoslots')
  for (const [index, machine] of slotMachines.entries()) {
    const { columns, lines, symbols, cover, sectors, special, payouts, jackpot } = machine
    const { grid } = boards[index]
    if (sectors) {
      assert.equal(sectors.length, 12)
      assert.equal(jackpot, Math.max(...sectors))
      assert.deepEqual(grid, [0])
      continue
    }
    assert.ok([3, 4, 5].includes(columns))
    assert.equal(grid.length, 3 * columns)
    assert.ok(grid.every((symbol) => symbols.includes(symbol)))
    assert.equal(new Set(symbols).size, symbols.length)
    if (index >= 3) {
      assert.equal(special, 13 + cover)
      assert.ok(grid.includes(special))
      assert.ok(jackpot > Math.max(...Object.values(payouts)))
    }
    assert.ok(lines.length > 0)
    assert.equal(new Set(lines.map((line) => line.join())).size, lines.length)
    for (const line of lines) {
      assert.equal(line.length, columns)
      assert.ok(line.every((cell, col) => cell >= 0 && cell < grid.length && cell % columns === col))
    }
  }
})

test('VideoSlots • em cada máquina de rolos valem os multiplicadores da sua tabela', (t) => {
  for (const [index, m] of slotMachines.entries()) {
    if (m.sectors) continue
    const [first, second] = m.symbols.filter((symbol) => symbol !== m.special && symbol !== 8)
    const playRow = (symbol, n, multiplier) => {
      const state = start('videoslots')
      const grid = Array.from({ length: m.columns * 3 }, (_, cell) =>
        cell % m.columns < n ? symbol : second,
      )
      spin(t, state, index, 1000, grid)
      assert.equal(state.winner, 0, m.name)
      assert.equal(state.payout, multiplier * 1000, m.name)
      assert.equal(state.credits, 199000 + state.payout)
      assert.equal(state.lastMachine, index)
      assert.equal(state.lastBet, 1000)
      assert.ok(state.boards[index].hits.length)
    }
    for (let n = 3; n <= m.columns; n++) playRow(first, n, m.payouts[n])
    if (m.special !== null) playRow(m.special, 3, m.jackpot)
  }
})

test('VideoSlots • as duas rodas pagam o setor sorteado pelo servidor e respeitam o limite comum', (t) => {
  const wheels = slotMachines.filter((m) => m.sectors)
  assert.deepEqual(
    wheels.map((m) => m.cover),
    [22, 24],
  )
  for (const machine of wheels) {
    const index = slotMachines.indexOf(machine)
    for (const [sector, multiplier] of machine.sectors.entries()) {
      const state = start('videoslots')
      const random = t.mock.method(Math, 'random', () => (sector + 0.5) / machine.sectors.length)
      try {
        assert.equal(play(state, 0, slotAction(index, 500)), true)
      } finally {
        random.mock.restore()
      }
      assert.equal(state.payout, 500 * multiplier)
      assert.equal(state.credits, 199500 + state.payout)
      assert.equal(state.winner, multiplier ? 0 : undefined)
      assert.deepEqual(state.boards[index], { grid: [sector], hits: [], spins: 1 })
    }
  }
  const state = start('videoslots')
  spin(t, state, 3, 1000, state.boards[3].grid)
  t.mock.method(Math, 'random', () => 0)
  for (let i = 1; i < 6; i++) {
    const machine = wheels[i % wheels.length]
    assert.ok(play(state, 0, slotAction(slotMachines.indexOf(machine), 500)))
  }
  assert.equal(state.spins, 6)
  assert.equal(state.credits, 196500)
  assert.equal(state.winner, 1)
  assert.equal(play(state, 0, 'spin'), false)
})
