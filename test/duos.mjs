import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync } from 'node:fs'
import { games, isCardGame } from '../src/data.mjs'
import { start, play, view } from '../engine/index.mjs'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { setTimeout as sleep } from 'node:timers/promises'

const port = process.env.DUO_TEST_PORT || 3210
const url = 'http://127.0.0.1:' + port
const server = spawn(process.execPath, ['server.mjs'], {
  env: {
    ...process.env,
    PG_MIRROR: '0',
    REDIS_URL: '',
    ADMIN_PIN: '',
    PUBLIC_ORIGIN: '',
    PORT: port,
    STORE_MODE: 'demo',
    DB_PATH: ':memory:',
  },
})
let browser
const errors = []
const btn = (p, name) => p.getByRole('button', { name, exact: true })
const snap = async (p, name) => {
  await sleep(250)
  await p.screenshot({ path: 'tests-output/' + name + '.png', animations: 'disabled' })
}
const open = async (name, avatar, width) => {
  const p = await browser.newPage({
    viewport: { width, height: width > 1000 ? 900 : 844 },
    hasTouch: width < 600,
  })
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  p.setDefaultTimeout(7400)
  await p.request.get(url + '/api/me')
  const response = await p.request.post(url + '/api/profile', {
    data: { name, avatar },
    headers: { 'X-Jogae': '1' },
  })
  assert(response.ok())
  await p.goto(url, { waitUntil: 'networkidle' })
  await p.evaluate(() => document.fonts.ready)
  return p
}
const fits = async (p) =>
  assert(
    await p.getByRole('dialog').evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    'Conteúdo ultrapassou a largura do diálogo',
  )
const close = async (p) => {
  await btn(p, 'Fechar').click()
  if (await btn(p, 'Sair').isVisible()) await btn(p, 'Sair').click()
  await p.getByRole('dialog').waitFor({ state: 'hidden' })
  if (await p.locator('.ludi-lobby').isVisible()) {
    await p.getByRole('link', { name: 'Início', exact: true }).click()
  }
}
const playCardGame = async (p, name) => {
  await btn(p, 'Jogar ' + name).click()
  await btn(p.locator('.ludi-topbar'), 'Jogar agora').click()
}
async function room() {
  const members = await Promise.all([
    open('Carlos', 0, 1366),
    open('Beatriz', 1, 390),
    open('Marina', 2, 390),
    open('André', 4, 390),
  ])
  const [a, b, c, d] = members
  await btn(a, 'Jogadores online').click()
  await a.getByText('4 online, incluindo você').waitFor()
  await snap(a, 'online')
  await a.getByLabel('Buscar jogadores').fill('andre')
  assert.equal(await a.locator('.friend-line').count(), 1)
  await a.getByLabel('Buscar jogadores').clear()
  await close(a)
  await a.locator('.categories .create').click()
  await a.getByLabel('Escolha o jogo').selectOption('tranca')
  await a.locator('.modepicker button').last().click()
  await a.locator('form .primary').click()
  const code = await a.locator('.roomcode').innerText()
  const choice = a.getByLabel('Convidar jogador online')
  const target = await choice.locator('option').filter({ hasText: 'Marina' }).getAttribute('value')
  await choice.selectOption(target)
  await btn(a, 'Convidar').click()
  await a.locator('.sent-invite').waitFor()
  await btn(c, 'Jogadores online').click()
  await c.locator('.online-list .invite-now button').first().click()
  await btn(a, 'Na minha dupla').click()
  await c.getByText('Você entrou na sala').waitFor()
  for (const p of [b, d]) {
    await btn(p, 'Entrar em sala').click()
    await p.getByLabel('Código da sala').fill(code)
    await btn(p, 'Entrar na sala').click()
    await p.getByText('Pedido enviado').waitFor()
    await btn(a, 'Na outra dupla').waitFor()
    if (p === d) await snap(a, 'montar-duplas')
    await btn(a, 'Na outra dupla').click()
  }
  await Promise.all(
    members.map(async (p) => {
      await p.locator('.playing.tranca').waitFor()
      assert.equal(await p.locator('.teammate').count(), 4)
      await fits(p)
    }),
  )
  assert.equal(await a.locator('.side0 .teammate span[title]').last().getAttribute('title'), 'Marina')
  console.log('✓ Convite, pesquisa, atribuição dos quatro lugares')
  for (let i = 0; i < 8; i++) {
    const p = members[i % 4]
    await p.locator('.club-stock:enabled').click()
    await p.locator('.meldhand button:enabled').first().waitFor()
    for (let n = 0; n < 2 && (await btn(p, 'Sugerir jogo').isVisible()); n++) {
      await btn(p, 'Sugerir jogo').click()
      const selected = p.locator('.meldhand button[aria-pressed=true]')
      await selected.first().waitFor()
      const cards = await selected.count()
      if (cards >= 3) {
        const labels = await selected.evaluateAll((list) => list.map((el) => el.getAttribute('aria-label')))
        await p.locator('.handtools button').last().click()
        for (const label of labels) {
          await p.getByRole('button', { name: label, exact: true, pressed: false }).first().click()
        }
        await p.locator('.lay-area:enabled').click()
      } else await p.locator('.laid.extend').first().click()
      await selected.first().waitFor({ state: 'hidden' })
      await p.locator('.ours .laid').first().waitFor()
    }
    if (i === 0) await p.locator('.meldhand button').first().dblclick()
    else if (i === 1) {
      await btn(p, 'Escolher carta para descartar').tap()
      await btn(p, 'Cancelar descarte').tap()
      await btn(p, 'Escolher carta para descartar').tap()
      await p.locator('.meldhand button').last().tap()
    } else {
      await p.locator('.meldhand button').first().click()
      await btn(p, 'Descartar').click()
    }
    await p.locator('.meldhand button:disabled').first().waitFor()
  }
  await a.locator('.club-stock:enabled').waitFor()
  await Promise.all(members.map(fits))
  await snap(a, 'duplas')
  await snap(b, 'duplas390')
  assert.equal(await a.locator('.ours .laid').count(), await c.locator('.ours .laid').count())
  await Promise.all(members.map((p) => p.close()))
  console.log('✓ Quatro sessões sincronizadas, oito turnos e três gestos de descarte')
}
async function quick() {
  const p = await open('Jogador', 0, 390)
  for (const g of games.filter((g) => g.pairs)) {
    if (isCardGame(g)) await playCardGame(p, g.name)
    else await btn(p, 'Jogar ' + g.name).click()
    await p.locator('.modepicker button').last().click()
    await p.locator('.teammate.moving').first().waitFor()
    assert.equal(await p.locator('.teammate').count(), 4)
    await fits(p)
    await snap(p, 'dupla-' + g.id)
    if (g.id === 'buraco') {
      for (const name of ['Fechado', 'Fechado STBL']) {
        await btn(p, name).tap()
        await p.getByRole('button', { name, exact: true, pressed: true }).waitFor()
        await fits(p)
        assert.equal(await p.locator('.teammate').count(), 4)
      }
      await p.locator('.quickroom').tap()
      await p.getByRole('button', { name: 'Fechado STBL', exact: true, pressed: true }).waitFor()
      await snap(p, 'sala-buraco')
      await p.locator('form .primary').tap()
      await p.getByText('Monte as duplas').waitFor()
      await btn(p, 'Completar com robôs').tap()
      await p.locator('.club-stock:enabled').waitFor()
      assert.equal(await p.locator('.table-variant').innerText(), 'Fechado STBL')
      await fits(p)
      await close(p)
      console.log('✓ Opções de Buraco mantidas no convite e na sala com robôs')
      continue
    }
    await p.locator('.modepicker button').first().click()
    await p.locator('.versus').waitFor()
    await close(p)
    console.log('✓ Alternância individual e duplas em ' + g.name)
  }
  await p.close()
}
// Exercita a UI com situações específicas usando o próprio motor e mãos fixas.
// Os testes de sala acima rodam contra o servidor sem interceptação.
async function tableExamples() {
  const p = await open('Jogador', 0, 1366)
  let s
  const response = () => ({
    code: 'ABC234',
    game: s.id,
    seat: 0,
    pairs: false,
    invite: false,
    players: [
      { name: 'Jogador', avatar: 0 },
      { name: 'Robô Jota', avatar: 3, robot: true },
    ],
    state: view(s, 0),
  })
  await p.route('**/api/match', (route) => route.fulfill({ json: response() }))
  await p.route('**/api/match/ABC234/leave', (route) => route.fulfill({ json: { ok: true } }))
  await p.route('**/api/match/ABC234', async (route) => {
    if (route.request().method() === 'POST') {
      const data = route.request().postDataJSON()
      assert.equal(s.revision, data.revision)
      assert(play(s, 0, data.action))
    }
    await route.fulfill({ json: response() })
  })
  s = start('tranca')
  Object.assign(s, {
    stock: s.stock.slice(0, 46),
    hands: [
      ['4♠', '5♠', '7♠', '9♠', '6♥', '7♥', '9♥', 'Q♦', 'K♦'],
      ['A♦', 'A♠', '9♣', 'T♥', '4♣', '8♣', 'Q♦', 'K♠'],
    ],
    melds: [
      [
        ['4♣', '5♣', '6♣', '7♣'],
        ['K♠', 'K♥', 'K♣'],
      ],
      [
        ['7♦', '8♦', '9♦', 'T♦', 'J♦'],
        ['6♠', '6♣', '6♥'],
      ],
    ],
    bonus: [0, 0],
    score: [70, 80],
    pile: ['T♥', 'Q♠', '9♣', '6♠'],
    revision: 15,
    round: 7,
  })
  await playCardGame(p, 'Tranca')
  await btn(p, 'Pegar descarte').click()
  await btn(p, 'Cancelar compra do lixo').waitFor()
  assert.equal(s.revision, 15)
  await btn(p, 'Cancelar compra do lixo').click()
  assert.equal(await p.locator('.meldhand [aria-pressed=true]').count(), 0)
  await btn(p, 'Pegar descarte').click()
  await p.locator('.lay-area:enabled').waitFor()
  await snap(p, 'tranca-lixo')
  await p.locator('.lay-area:enabled').click()
  await p.locator('.ours .laid').nth(2).waitFor()
  assert.equal(s.pile.length, 0)
  assert.equal(s.hands[0].length, 10)
  await close(p)
  await p.setViewportSize({ width: 360, height: 800 })
  s = start('rummy')
  Object.assign(s, {
    draw: false,
    round: 8,
    revision: 19,
    pile: ['9♥', 'T♣', '7♠', 'A♥', '6♠', '9♣', '6♦', 'J♦'],
    hands: [
      ['A♠', '4♣', '7♦', 'T♦', 'Q♦'],
      ['9♠', 'A♦'],
    ],
    melds: [[['3♥', '4♥', '5♥']], [['J♠', 'Q♠', 'K♠']]],
  })
  await playCardGame(p, 'Rummy')
  await btn(p, 'Carta A♠').click()
  await p.locator('.theirs .laid.extend').waitFor()
  await fits(p)
  await snap(p, 'rummy-encaixe')
  await p.locator('.theirs .laid.extend').click()
  await p.locator('.theirs .laid .paper').nth(3).waitFor()
  assert.equal(s.melds[1][0].at(-1), 'A♠')
  await p.close()
  console.log('✓ Prévia e cancelamento do lixo, baixa do topo e encaixe adversário')
}
try {
  mkdirSync('tests-output', { recursive: true })
  const [startup] = await once(server.stdout, 'data')
  assert.match(startup.toString(), /Jogaê no ar/)
  browser = await chromium.launch({
    executablePath: process.env.CHROME || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  })
  if (!process.argv.includes('--mesa')) {
    await room()
    await quick()
  }
  await tableExamples()
  assert.deepEqual(errors, [])
} catch (e) {
  if (browser)
    for (const [n, c] of browser.contexts().entries())
      if (c.pages()[0]) await snap(c.pages()[0], 'erro-duplas' + n)
  console.error(errors)
  throw e
} finally {
  await browser?.close()
  server.kill()
}
