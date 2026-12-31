import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  BET_LEVELS,
  SLOT_COLLECTIONS,
  VIDEO_SLOTS_240,
  SLOT_BY_ID,
  LOCK5X4_BASE_LINES,
  LOCK5X4_FREE_LINES,
  STAGGERED_LINES,
  evaluateSpin,
} from '../src/videoslots-catalog.mjs'

test('catálogo possui exatamente 240 VideoSlots únicos em 12 coleções × 20 e cobre os 4 arquétipos', () => {
  assert.equal(SLOT_COLLECTIONS.length, 12)
  assert.equal(VIDEO_SLOTS_240.length, 240)
  assert.equal(SLOT_BY_ID.size, 240)
  const archetypes = new Set(VIDEO_SLOTS_240.map((s) => s.archetype))
  for (const expected of ['classic3', 'staggered', 'lock5x4', 'standard5x3']) {
    assert.ok(archetypes.has(expected), `arquétipo ${expected} deve existir no catálogo`)
  }
  for (const col of SLOT_COLLECTIONS) {
    assert.equal(col.names.length, 20, `coleção ${col.id} deve ter 20 máquinas`)
    assert.ok(col.symbols.length >= 8, `coleção ${col.id} deve ter ao menos 8 símbolos`)
    assert.ok(col.symbols.some((s) => s.isWild), `coleção ${col.id} precisa de símbolo WILD`)
    assert.ok(col.symbols.some((s) => s.isScatter), `coleção ${col.id} precisa de símbolo SCATTER`)
  }
})

test('máquinas padrão da sala (American Sevens, Power of Zeus, Farm Village) existem com layouts corretos', () => {
  const sevens = SLOT_BY_ID.get('american_sevens')
  const zeus = SLOT_BY_ID.get('power_of_zeus')
  const farm = SLOT_BY_ID.get('farm_village')

  assert.ok(sevens, 'american_sevens deve existir')
  assert.equal(sevens.layout, '3x1')
  assert.equal(sevens.archetype, 'classic3')
  assert.equal(sevens.cols, 3)
  assert.equal(sevens.rows, 1)
  assert.equal(sevens.wildMult, 75)

  assert.ok(zeus, 'power_of_zeus deve existir')
  assert.equal(zeus.layout, '5x3')
  assert.equal(zeus.cols, 5)
  assert.equal(zeus.rows, 3)

  assert.ok(farm, 'farm_village deve existir')
  assert.equal(farm.layout, '5x3')
  assert.equal(farm.lines, 15)
})

test('arquétipo escalonado 3-4-4-4-3 (Athena Wisdom) mascara cantos inferiores e usa 15 linhas', () => {
  const athena = SLOT_BY_ID.get('athena_wisdom')
  assert.ok(athena, 'athena_wisdom deve existir')
  assert.equal(athena.layout, 'staggered')
  assert.equal(athena.archetype, 'staggered')
  assert.deepEqual(athena.colHeights, [3, 4, 4, 4, 3])
  assert.equal(athena.cols, 5)
  assert.equal(athena.rows, 4)
  assert.equal(athena.lines, 15)
  assert.equal(STAGGERED_LINES.length, 15)

  const res = evaluateSpin(athena, BET_LEVELS[4], () => 0)
  assert.equal(res.grid.length, 4)
  assert.equal(res.grid[3][0], null)
  assert.equal(res.grid[3][4], null)
  assert.ok(!res.winCells.includes('3-0'))
  assert.ok(!res.winCells.includes('3-4'))
  assert.ok(res.win > 0)
})

test('arquétipo 5x4 com 4ª linha trancada (Golden Harvest) destranca linha 0 nos 7 Giros Grátis', () => {
  const harvest = SLOT_BY_ID.get('golden_harvest')
  assert.ok(harvest, 'golden_harvest deve existir')
  assert.equal(harvest.layout, '5x4-lock')
  assert.equal(harvest.archetype, 'lock5x4')
  assert.equal(harvest.cols, 5)
  assert.equal(harvest.rows, 4)
  assert.equal(harvest.lines, 9)
  assert.equal(LOCK5X4_BASE_LINES.length, 9)
  assert.equal(LOCK5X4_FREE_LINES.length, 9)

  // Jogo base: linha 0 trancada não entra em winCells
  const baseRes = evaluateSpin(harvest, BET_LEVELS[4], () => 0, { freeSpin: false })
  assert.ok(baseRes.win > 0)
  assert.ok(baseRes.winCells.every((cell) => !cell.startsWith('0-')), 'linha 0 deve ficar trancada no jogo base')

  // Giros Grátis: linha 0 liberada participa das paylines
  const freeRes = evaluateSpin(harvest, BET_LEVELS[4], () => 0, { freeSpin: true })
  assert.ok(freeRes.win > 0)
  assert.ok(freeRes.winCells.some((cell) => cell.startsWith('0-')), 'linha 0 deve destrancar nos Giros Grátis')

  // 3+ Scatters em 5x4-lock concedem exatamente 7 Giros Grátis (rng = 0.05 cai no 2º símbolo = SCATTER)
  const scatterRes = evaluateSpin(harvest, BET_LEVELS[4], () => 0.05, { freeSpin: false })
  assert.equal(scatterRes.freeSpinsWon, 7)
})

test('evaluateSpin produz grade válida e prêmios consistentes para todos os arquétipos', () => {
  const sampleIds = ['american_sevens', 'power_of_zeus', 'farm_village', 'athena_wisdom', 'golden_harvest']
  for (const id of sampleIds) {
    const slot = SLOT_BY_ID.get(id)
    assert.ok(slot, `slot ${id} deve existir`)
    const res = evaluateSpin(slot, BET_LEVELS[4])
    assert.equal(res.grid.length, slot.rows)
    for (const row of res.grid) {
      assert.equal(row.length, slot.cols)
    }
    assert.ok(Number.isInteger(res.win) && res.win >= 0)
    assert.ok(Array.isArray(res.winLines))
    assert.ok(Array.isArray(res.winCells))
    assert.ok(Number.isInteger(res.freeSpinsWon) && res.freeSpinsWon >= 0)
  }
})

test('3x1 paga multiplicador WILD x75 quando tira 3 Wilds', () => {
  const sevens = SLOT_BY_ID.get('american_sevens')
  const res = evaluateSpin(sevens, 1000, () => 0)
  assert.equal(res.grid[0].join(','), 'wild,wild,wild')
  assert.equal(res.win, 75000)
  assert.equal(res.winCells.length, 3)
})

test('todos os 240 VideoSlots possuem capa vertical WebP válida em public/slots-covers', () => {
  for (const slot of VIDEO_SLOTS_240) {
    assert.ok(slot.cover && slot.cover.startsWith('/slots-covers/cover-'), `capa ausente em ${slot.id}`)
    const filePath = path.join('public', slot.cover.replace(/^\//, ''))
    assert.ok(fs.existsSync(filePath), `arquivo de capa não encontrado: ${filePath}`)
  }
})

test('os 40 jogos em destaque na vitrine possuem 40 capas verticais únicas sem repetição', () => {
  const featured = VIDEO_SLOTS_240.filter((s) => s.featuredOrder <= 40)
  assert.equal(featured.length, 40)
  const covers = new Set(featured.map((s) => s.cover))
  assert.equal(covers.size, 40)
})
