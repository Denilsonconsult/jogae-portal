import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync } from 'node:fs'
import { games, isCardGame } from '../src/data.mjs'
import { slotMachines, slotAction, slotDefaultBet } from '../src/arcade-data.mjs'
import { spawn } from 'node:child_process'
import { setTimeout as sleep } from 'node:timers/promises'
const port = process.env.TEST_PORT || 3199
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
  stdio: 'inherit',
})
const errors = []
let browser, removedGuest, closedRoom
const btn = (p, name) => p.getByRole('button', { name, exact: true })
const open = async (width = 1280) => {
  const p = await browser.newPage({
    viewport: { width, height: width > 1000 ? 852 : 844 },
    hasTouch: width < 600,
  })
  p.setDefaultTimeout(4600)
  p.on('pageerror', (e) => {
    console.error(e)
    errors.push(e.message)
  })
  p.on('response', (r) => {
    if (r.status() === 404 && r.request().method() === 'GET' && r.url() === closedRoom && p === removedGuest)
      return
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  await p.goto(url, { waitUntil: 'networkidle' })
  await p.evaluate(() => document.fonts.ready)
  return p
}
const snap = async (p, name) =>
  p.screenshot({ path: 'tests-output/' + name + '.png', animations: 'disabled' })
const close = async (p) => {
  await btn(p, 'Fechar').click()
  if (await btn(p, 'Sair').isVisible()) await btn(p, 'Sair').click()
  await p.getByRole('dialog').waitFor({ state: 'hidden' })
}
async function studio() {
  for (const gender of ['m', 'f']) {
    const p = await open(1366)
    const female = gender === 'f'
    const request = async (path, data) => {
      const response = await p.request.post(url + '/api/' + path, { data, headers: { 'X-Jogae': '1' } })
      assert(response.ok(), path)
      return response.json()
    }
    await request('profile', { gender, avatar: female ? 2 : 0, name: 'Teste' })
    const order = await request('shop/orders', { pack: 'p1', method: 'pix', request: crypto.randomUUID() })
    await request('shop/orders/' + order.id + '/simulate', { decision: 'approved' })
    await p.reload({ waitUntil: 'networkidle' })
    await btn(p, 'Menu do perfil').click()
    await btn(p, 'Loja de Avatares').click()
    const tab = (name) => p.getByRole('tab', { name, exact: true }).click()
    const pick = (name) =>
      p
        .locator('.av-try')
        .and(p.getByTitle(name, { exact: true }))
        .click()
    const preview = p.locator('.av-portrait')
    const slot = (name) => preview.locator('[data-slot="' + name + '"]')
    const capture = async (name) => {
      await p
        .locator('.ludi-stage img')
        .evaluateAll((imgs) =>
          Promise.all(imgs.filter((i) => i.loading !== 'lazy' || i.complete).map((i) => i.decode())),
        )
      await p
        .locator('.avatar-store-modal')
        .screenshot({ path: 'tests-output/' + name + '-' + gender + '.png', animations: 'disabled' })
    }
    await tab('CABELO')
    assert.equal(await p.getByRole('tab').count(), 6)
    assert.equal(await p.getByTitle(female ? 'Corte Executivo' : 'Chanel Moderno').count(), 0)
    await pick(female ? 'Longo Ondulado' : 'Topete Arrepiado')
    await capture('cabelo')
    await tab('CAMISAS')
    await pick('Seleção Brasil')
    assert.equal(
      await slot('jersey').getAttribute('src'),
      '/art/modular/fit/body_' + (female ? 'feminino' : 'atletico') + '/jrs_br.webp',
    )
    await capture('camisas')
    await tab('CHAPÉUS')
    await pick(female ? 'Boina Vermelha com Laço' : 'Boné Vermelho')
    await pick(female ? 'Gorro Mamãe Noel' : 'Gorro Papai Noel')
    assert.equal(await slot('hat').count(), 1)
    assert.match(await slot('hat').getAttribute('src'), /hat_santa.webp$/)
    await p.getByTitle('Desfazer').click()
    assert.match(await slot('hat').getAttribute('src'), /hat_cap_red.webp$/)
    await p.locator('.ludi-card.is-owned .av-clear').click()
    assert.equal(await slot('hat').count(), 0)
    await pick(female ? 'Tiara de Rubis' : 'Boné Branco Jogaê')
    await capture('chapeus')
    await p.getByTitle('Abrir Meu Armário').click()
    assert.equal(await slot('hat').count(), 0)
    assert.equal(await slot('jersey').count(), 0)
    await p.getByTitle('Desfazer').click()
    assert.equal(await slot('hat').count(), 1)
    await tab('ACESSÓRIOS')
    await pick(female ? 'Óculos Gatinho Rosé' : 'Redondo Retrô')
    await btn(p, 'Colares').click()
    await pick(female ? 'Pingente Coração' : 'Corrente de Ouro')
    await btn(p, 'Mão e Asas').click()
    await pick('Microfone de Ouro')
    await pick(female ? 'Asas de Anjo' : 'Asas Douradas Hórus')
    await capture('acessorios')
    for (const key of ['body', 'hair', 'hat', 'jersey', 'glasses', 'neck', 'hand', 'extra']) {
      assert.equal(await slot(key).count(), 1, key)
    }
    await p.locator('.av-apply').click()
    await btn(p, 'Confirmar e vestir').click()
    await btn(p, 'EQUIPADO').waitFor()
    await p.locator('.av-looks').click()
    assert.equal(await p.locator('.av-slot').count(), 16)
    await btn(p, 'Salvar Visual 16').click()
    await p.locator('.av-popup').waitFor({ state: 'hidden' })
    await p.getByTitle('Tirar tudo').click()
    assert.equal(await preview.locator('[data-slot]').count(), 1)
    await p.locator('.av-looks').click()
    await btn(p, 'Visual 16').click()
    assert.equal(await slot('hand').count(), 1)
    await p.getByTitle('Abrir Meu Armário').click()
    await tab('ESPECIAL')
    await btn(p, 'Retratos').click()
    assert.equal(await p.locator('.av-try').count(), female ? 8 : 11)
    await p.locator('.av-try').first().click()
    await preview.locator('img.mod-legacy').waitFor()
    await p.setViewportSize({ width: 390, height: 844 })
    await capture('retratos')
    await p.getByTitle('Abrir Loja').click()
    const filter = async (id) => p.getByLabel('Escolher categoria').selectOption(id)
    await filter('free')
    assert.equal(await p.locator('.av-try').count(), female ? 16 : 14)
    assert.equal(await p.locator('.ludi-card:not(.is-owned)').count(), 0)
    await filter('looks')
    assert.equal(await p.locator('.av-try').count(), 120)
    await pick('Passeio · Rio')
    await btn(p, 'USAR AVATAR').waitFor()
    await pick('Surfe · Rio')
    await slot('outfit').waitFor()
    await capture('looks-mobile')
    await p.setViewportSize({ width: 1366, height: 852 })
    await capture('looks')
    await tab('CAMISAS')
    await filter('pants')
    await pick('Jeans Índigo')
    assert.equal(await slot('outfit').count(), 0)
    await filter('polo')
    await pick('Polo Safira')
    assert.equal(await slot('jersey').count(), 1)
    assert.equal(await slot('bottom').count(), 1)
    for (const group of ['intimates', 'pool', 'surf', 'beach']) {
      await filter(group)
      await p.locator('.av-try').first().click()
      assert.equal((await slot('jersey').count()) + (await slot('bottom').count()), 0)
      assert.equal(await slot('outfit').count(), 1)
      assert.match(
        await slot('outfit').getAttribute('src'),
        new RegExp('resort_' + gender + '_' + group + '_'),
      )
    }
    await capture('praia')
    await filter('sandals')
    await pick('Sandália Caramelo')
    assert.equal(await slot('shoes').count(), 1)
    await tab('CABELO')
    assert.equal(await p.locator('.av-colors button').count(), 20)
    for (const style of ['curl', 'short', 'braid', 'wig', 'afro']) {
      await p.getByLabel('Estilo de cabelo').selectOption(style)
      assert.ok((await p.locator('.av-try').count()) >= 3)
    }
    await pick(female ? 'Black Power Redondo' : 'Black Power Clássico')
    await tab('ROSTO')
    await pick('Ébano')
    await filter('face')
    await pick(female ? 'Lia · Brasil' : 'Caio · Brasil')
    await filter('brows')
    await pick('Com Risco')
    await filter('ink')
    await pick('Raio')
    assert.equal(await p.locator('option[value="makeup"]').count(), Number(female))
    if (female) {
      await filter('makeup')
      await pick('Cereja')
    }
    await p.getByTitle('Ampliar rosto').click()
    await capture('rosto-ampliado')
    await tab('ACESSÓRIOS')
    for (const [type, name] of [
      ['earrings', 'Argolas de Ouro'],
      ['watch', 'Rali Vermelho'],
      ['bracelet', 'Couro Trançado'],
      ['tattoo', 'Braços em Chamas'],
    ]) {
      await filter(type)
      await pick(name)
    }
    for (const type of ['earrings', 'watch', 'bracelet', 'tattoo', 'brows', 'ink', 'face', 'outfit', 'shoes'])
      assert.equal(await slot(type).count(), 1, type)
    await capture('verao')
    await p.locator('.av-apply').click()
    const bill = await p.locator('.av-purchase').innerText()
    assert.doesNotMatch(bill, /Surfe|Polo Safira|Jeans Índigo|Natação/)
    assert.match(bill, /Praia/)
    await btn(p, 'Voltar').click()
    await p.close()
  }
  console.log('✓ Avatares, acessórios, compras e armários nos dois perfis')
}
async function catalog() {
  const p = await open()
  await btn(p, 'Favoritar • Dominó').click()
  await btn(p, 'Tirar dos favoritos • Dominó').waitFor()
  await p.reload({ waitUntil: 'networkidle' })
  await btn(p, 'Favoritos').click()
  assert.equal(await p.locator('.gamecard').count(), 1)
  await p.getByLabel('Buscar jogos').fill('domino')
  assert.equal(await p.locator('.gamecard').count(), 1)
  await btn(p, 'Limpar busca').click()
  await btn(p, 'Próximo destaque').click()
  await p.getByRole('heading', { name: 'Truco Paulista', level: 1 }).waitFor()
  await sleep(340)
  await snap(p, 'banner2')
  await btn(p, 'Próximo destaque').click()
  await sleep(340)
  await snap(p, 'banner3')
  await btn(p, 'Próximo destaque').click()
  await btn(p, 'Como jogar').click()
  await btn(p, 'Jogar agora').last().click()
  await btn(p, 'Sortear bola').click()
  await p.getByText('1 / 20', { exact: true }).waitFor()
  await sleep(350)
  await snap(p, 'tropical')
  await close(p)
  await p.getByText('Torneios', { exact: true }).click()
  await snap(p, 'tournaments')
  await btn(p, 'Ranking do jogo').first().click()
  await p.getByRole('heading', { name: /Ranking por Jogo/ }).waitFor()
  await btn(p, 'Menu do perfil').click()
  await btn(p, 'Meu perfil').click()
  await p.getByLabel('Apelido').fill('Jogador teste')
  await btn(p, 'Avatar 6').click()
  await btn(p, 'Salvar perfil').click()
  await btn(p, 'Menu do perfil').click()
  await p.locator('.popover').getByText('Jogador teste', { exact: true }).waitFor()
  await btn(p, 'Entrar ou criar conta').click()
  await btn(p, 'Criar conta').click()
  await p.getByLabel('Usuário', { exact: true }).fill('test_player')
  await p.getByLabel('Senha', { exact: true }).fill('test-password')
  await btn(p, 'Criar minha conta').click()
  await btn(p, 'Menu do perfil').click()
  await btn(p, 'Sair da conta').click()
  await p.getByText('Você saiu da conta.').waitFor()
  await btn(p, 'Menu do perfil').click()
  await btn(p, 'Entrar ou criar conta').click()
  await p.getByLabel('Usuário', { exact: true }).fill('test_player')
  await p.getByLabel('Senha', { exact: true }).fill('test-password')
  await btn(p, 'Entrar').last().click()
  await p.getByText('Você entrou na conta.').waitFor()
  await p.close()
  console.log('✓ Catálogo, perfil e conta')
}
const home = (p) => p.getByRole('link', { name: 'Início', exact: true }).click()
const quickPlay = (p) => btn(p.locator('.ludi-topbar'), 'Jogar agora').click()

async function cards() {
  const cardGames = games.filter((g) => g.category === 'Cartas' || g.id === 'blackjack')
  const p = await open()
  const starts = []
  p.on('request', (request) => {
    if (request.method() === 'POST' && request.url() === url + '/api/match') {
      starts.push(request.postDataJSON().id)
    }
  })
  const selector = p.getByLabel('Escolher jogo da sala')
  const hall = p.locator('.ludi-lobby')
  const checkHall = async (game) => {
    await p.waitForURL(url + '/#salas/' + game.id + '/aracaju')
    await hall.locator('.ludi-player-row.me').waitFor()
    assert.equal(await selector.inputValue(), game.id)
    assert.equal(await p.locator('dialog.match').count(), 0)
    assert.equal(await hall.locator('.ludi-tier-pill').count(), 4)
    assert.ok((await hall.locator('.ludi-table-card').count()) >= 4)
    assert.equal(await hall.locator('.ludi-sidebar').count(), 1)
    if (p.viewportSize().width >= 1280) {
      const tables = hall.locator('.ludi-table-card')
      const [left, right, below] = await Promise.all([0, 1, 2].map((i) => tables.nth(i).boundingBox()))
      const side = await hall.locator('.ludi-sidebar').boundingBox()
      assert.ok(left.y === right.y && left.x + left.width <= right.x, game.name)
      assert.ok(below.x === left.x && below.y >= left.y + left.height, game.name)
      assert.ok(side.x >= right.x + right.width, game.name)
    }
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), game.name)
  }
  for (const [index, game] of cardGames.entries()) {
    await btn(p, 'Jogar ' + game.name).click()
    await checkHall(game)
    assert.equal(starts.length, index, 'A capa não deve iniciar uma partida de ' + game.name)
    if (game.id === 'tranca') {
      await snap(p, 'salas-cartas')
      await hall.getByLabel('Mensagem pública da sala').fill('Bom jogo, pessoal!')
      await btn(hall, 'Enviar').click()
      await hall.locator('.ludi-chat-msg').filter({ hasText: 'Bom jogo, pessoal!' }).waitFor()
      const tiers = hall.locator('.ludi-tier-pill')
      await tiers.nth(1).click()
      await p.waitForURL(url + '/#salas/tranca/mare-alta')
      await hall.locator('.ludi-player-row.me').waitFor()
      await tiers.first().click()
      await checkHall(game)
    }
    await btn(p, 'Abrir mesa 1').click()
    if (game.room) {
      const options = p.locator('.ludi-modal.options-modal')
      await options.waitFor()
      await btn(options, 'Cancelar').click()
      assert.equal(starts.length, index)
      await quickPlay(p)
    }
    await p.locator('.playing.' + game.id).waitFor()
    assert.equal(starts.at(-1), game.id)
    await p.locator('dialog.match .ludi-sidebar').waitFor()
    assert.equal(await p.locator('dialog.match .jg-side-panel').count(), 0)
    if (game.id === 'tranca') {
      const table = p.locator('dialog.match')
      await table.locator('.ludi-chat-msg').filter({ hasText: 'Bom jogo, pessoal!' }).waitFor()
      await btn(table, 'Comprar do monte').click()
      await btn(table, 'Salas').click()
      await btn(table, 'Continuar').click()
      await btn(table, 'Salas').click()
      await btn(table, 'Sair').click()
      await table.waitFor({ state: 'hidden' })
    } else await close(p)
    await checkHall(game)
    await home(p)
  }
  await p.setViewportSize({ width: 390, height: 844 })
  await btn(p, 'Jogar Tranca').click()
  for (const game of cardGames) {
    await selector.selectOption(game.id)
    await checkHall(game)
  }
  await snap(p, 'salas-cartas390')
  assert.equal(starts.length, cardGames.length)
  await selector.selectOption('paciencia')
  await hall.locator('.ludi-tier-pill').nth(1).click()
  await p.waitForURL(url + '/#salas/paciencia/mare-alta')
  await p.reload({ waitUntil: 'networkidle' })
  assert.equal(await selector.inputValue(), 'paciencia')
  await btn(p, 'Criar mesa').click()
  await p.locator('.playing.paciencia').waitFor()
  await btn(p.locator('dialog.match'), 'Salas').click()
  await p.locator('dialog.match').waitFor({ state: 'hidden' })
  assert.equal(p.url(), url + '/#salas/paciencia/mare-alta')
  await home(p)
  await btn(p, 'Jogar Dominó').click()
  await p.locator('.playing.domino').waitFor()
  assert.equal(await hall.count(), 0)
  await p.close()
  console.log('✓ Salão de cartas, partidas individuais e multijogador, troca de jogo no celular')
}
async function slots(width) {
  const p = await open(width)
  const profile = async () => (await p.request.get(url + '/api/me')).json()
  const before = await profile()
  const dialog = p.locator('dialog.match')
  const gallery = dialog.locator('.vs-gallery')
  const card = (cover) => gallery.locator(`.vs-card[data-cover="${cover}"]`)
  const machines = dialog.locator('.playing.videoslots .vs-machine')
  const cabinet = (i) => dialog.locator(`.playing.videoslots .vs-machine[data-index="${i}"]`)
  const main = cabinet(0)
  const spin = main.getByRole('button', { name: /Girar •/ })
  const start = async (button, index) => {
    const [response] = await Promise.all([
      p.waitForResponse((r) => r.url() === url + '/api/match' && r.request().method() === 'POST'),
      button.click(),
    ])
    const { state } = await response.json()
    assert.equal(state.credits, 200000)
    assert.equal(state.spins, 0)
    await dialog.locator('.outcome').waitFor({ state: 'hidden' })
    if (index === undefined) await gallery.waitFor()
    else await cabinet(index).and(dialog.locator('.vs-large')).waitFor()
    return state
  }
  const pick = async (cover) => {
    const index = slotMachines.findIndex((m) => m.cover === cover)
    await card(cover).click()
    const machine = cabinet(index).and(dialog.locator('.vs-large'))
    await machine.waitFor()
    assert.equal(await machine.getAttribute('aria-label'), slotMachines[index].name)
    assert.equal(await machine.locator('.vs-reel').count(), slotMachines[index].columns)
    return index
  }
  const play = async (button, action) => {
    const [response] = await Promise.all([
      p.waitForResponse(
        (r) =>
          r.url().startsWith(url + '/api/match/') &&
          r.request().method() === 'POST' &&
          r.request().postDataJSON().action?.startsWith('spin'),
      ),
      button.click(),
    ])
    assert.match(response.request().postDataJSON().action, action)
    const { state, stake } = await response.json()
    assert.equal(stake, 0)
    return state
  }
  const openGame = btn(p, 'Jogar VideoSlots')
  const restart = btn(dialog, 'Jogar novamente')
  await start(openGame)
  const covers = await gallery
    .locator('.vs-card')
    .evaluateAll((cards) => cards.map((el) => Number(el.dataset.cover)))
  assert.deepEqual(
    covers,
    Array.from({ length: 40 }, (_, i) => i),
  )
  assert.ok(await dialog.evaluate((d) => d.scrollWidth <= d.clientWidth + 1), 'Galeria ' + width)
  assert.equal(await machines.count(), 0)
  await snap(p, 'slots-galeria' + width)
  const slider = gallery.locator('input[type="range"]')
  // O zoom da capa selecionada não pode deslocar as páginas mais distantes.
  if (width === 1280) {
    for (let i = 0; i <= 35; i += 5) {
      await slider.evaluate((input, value) => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, value)
        input.dispatchEvent(new Event('input', { bubbles: true }))
      }, i)
      await p.waitForFunction((start) => {
        const rail = document.querySelector('.vs-rail').getBoundingClientRect()
        return Array.from(document.querySelectorAll('.vs-card'))
          .slice(start, start + 5)
          .every((card) => {
            const r = card.getBoundingClientRect()
            return r.left >= rail.left && r.right <= rail.right
          })
      }, i)
    }
    await slider.press('Home')
  }
  await btn(gallery, 'Próximos jogos').click()
  await p.waitForFunction(() => Number(document.querySelector('.vs-gallery input[type="range"]').value) > 0)
  await slider.press('End')
  await p.waitForFunction(() => {
    const card = document.querySelector('.vs-card[data-cover="39"]').getBoundingClientRect()
    return card.left >= 0 && card.right <= innerWidth + 1
  })
  await pick(39)
  await btn(dialog, 'Voltar à galeria').click()
  await pick(7)
  assert.equal(await dialog.locator('.jg-side-panel, .ludi-sidebar').count(), 0)
  assert.equal(await machines.count(), 3)
  for (const [i, reels] of [3, 5, 5].entries()) {
    assert.equal(await cabinet(i).locator('.vs-reel').count(), reels)
    assert.equal(await cabinet(i).locator('.vs-cell').count(), reels * 3)
  }
  assert.ok(await btn(cabinet(2), 'Girar Pomar Tropical').isVisible())
  assert.ok(await dialog.evaluate((d) => d.scrollWidth <= d.clientWidth + 1), 'VideoSlots ' + width)
  await snap(p, 'slots-jogo' + width)
  await btn(dialog, 'Como jogar').click()
  await dialog.locator('.vs-guide').waitFor()
  assert.equal(await dialog.locator('.vs-guide svg[aria-label^="Linha "]').count(), 1)
  await btn(dialog, 'Voltar à partida').click()
  await btn(dialog, 'Como jogar Templo Real').click()
  await dialog.locator('.vs-guide').waitFor()
  assert.equal(await dialog.locator('.vs-guide svg[aria-label^="Linha "]').count(), 7)
  await btn(dialog, 'Voltar à partida').click()
  await dialog.locator('.vs-collapse').click()
  assert.equal(await machines.count(), 1)
  await dialog.locator('.vs-collapse').click()
  assert.equal(await machines.count(), 3)
  const bet = main.locator('.vs-bet-value')
  assert.equal(await bet.innerText(), '7.500')
  for (const [label, value] of [
    ['Aumentar aposta', '10.000'],
    ['Aposta máxima', '15.000'],
    ['Diminuir aposta', '10.000'],
  ]) {
    await btn(main, label).click()
    assert.equal(await bet.innerText(), value)
  }
  let state = await play(btn(cabinet(1), 'Girar Templo Real'), /^spin:1:[0-9]+$/)
  assert.equal(state.spins, 1)
  assert.equal(state.credits, 200000 - 7500 + state.payout)
  assert.deepEqual(
    state.boards.map((board) => board.spins),
    slotMachines.map((_, i) => Number(i === 1)),
  )
  if (state.winner !== undefined) state = await start(restart, 0)
  const secondarySpins = state.spins
  for (let n = secondarySpins + 1; n <= 6; n++) {
    state = await play(spin, secondarySpins ? /^spin:0:10000$/ : /^spin$/)
    assert.equal(state.spins, n)
    assert.deepEqual(
      state.boards.map((board) => board.spins),
      slotMachines.map((_, i) => (i === 0 ? n - secondarySpins : i === 1 ? secondarySpins : 0)),
    )
    if (state.winner !== undefined) break
  }
  assert.notEqual(state.winner, undefined)
  if (width === 390) {
    await restart.waitFor()
    await p.setViewportSize({ width: 640, height: 320 })
    await p.waitForFunction(() =>
      [...document.querySelectorAll('.result button')].every((el) => {
        const rect = el.getBoundingClientRect()
        return rect.top >= 0 && rect.bottom <= innerHeight
      }),
    )
    await p.setViewportSize({ width: 390, height: 844 })
  }
  state = await start(restart, 0)
  assert.ok(await spin.isEnabled())
  for (const cover of [0, 22]) {
    await btn(dialog, 'Voltar à galeria').click()
    const index = await pick(cover)
    const machine = slotMachines[index]
    assert.equal(await cabinet(index).locator('.vs-wheel').count(), Number(Boolean(machine.sectors)))
    await btn(dialog, 'Como jogar').click()
    await dialog.locator('.vs-guide').waitFor()
    assert.equal(await dialog.locator('.vs-guide svg[aria-label^="Linha "]').count(), machine.lines.length)
    await btn(dialog, 'Voltar à partida').click()
    await snap(p, 'slots-' + cover + '-' + width)
    const priorSpins = state.spins
    const priorBalance = state.credits
    state = await play(
      cabinet(index).locator('.vs-spin'),
      new RegExp('^' + slotAction(index, slotDefaultBet) + '$'),
    )
    assert.equal(state.spins, priorSpins + 1)
    assert.equal(state.lastMachine, index)
    assert.equal(state.boards[index].spins, 1)
    assert.equal(state.credits, priorBalance - slotDefaultBet + state.payout)
    if (machine.sectors)
      assert.equal(state.payout, slotDefaultBet * machine.sectors[state.boards[index].grid[0]])
    if (state.winner !== undefined) state = await start(restart, index)
    else await cabinet(index).locator('.vs-spin:enabled').waitFor()
  }
  // A conta nova pode subir de nível após duas vitórias. Só esse bônus entra no extrato.
  const after = await profile()
  const { history } = await (await p.request.get(url + '/api/shop')).json()
  assert.equal(history.length, after.level - before.level)
  for (const entry of history) {
    assert.match(entry.label, /^Subiu para Nível /)
    assert.equal(entry.amount, Number(entry.label.split(' ').at(-1)) * 10000)
  }
  assert.equal(after.chips, before.chips + history.reduce((sum, entry) => sum + entry.amount, 0))
  await close(p)
  await openGame.waitFor()
  assert.equal(await p.locator('.ludi-lobby').count(), 0)
  await p.close()
  console.log('✓ VideoSlots com 40 capas, rolos, roda, créditos compartilhados e reinício em ' + width)
}
async function all(width) {
  const p = await open(width)
  for (const g of games) {
    await btn(p, 'Jogar ' + g.name).click()
    if (isCardGame(g)) await quickPlay(p)
    const play = p.locator('.playing')
    await play.waitFor()
    await sleep(320)
    assert.ok(
      await p.locator('dialog').evaluate((d) => d.scrollWidth <= d.clientWidth + 1),
      'Overflow ' + width + ' ' + g.id,
    )
    await snap(p, g.id + width)
    if (!(await p.locator('.outcome').isVisible())) {
      switch (g.id) {
        case 'tranca':
        case 'rummy':
        case 'buraco':
          await btn(p, 'Comprar do monte').click()
          await p.locator('.meldhand button').first().click()
          await btn(p, 'Descartar').click()
          break
        case 'joker':
          await p.locator('.poker-draw button').first().click()
          await btn(p, 'Trocar 4 cartas').click()
          break
        case 'bicho': {
          const bonus = await p.request.post(url + '/api/bonus/claim', {
            headers: { 'X-Jogae': '1' },
            data: {},
          })
          assert.ok(bonus.ok())
          await play.getByRole('button', { name: /Gato/ }).click()
          await btn(play, 'Sortear agora').click()
          await play.locator('.jg-bicho-outcome').waitFor()
          break
        }
        case 'tombola':
        case 'videobingo':
          await btn(p, 'Sortear 5 bolas').click()
          await p.locator('details.drawhistory').waitFor()
          break
        case 'videoslots':
          await play.locator('.vs-card[data-cover="7"]').click()
          await p.getByRole('button', { name: /Girar •/ }).click()
          break
        case 'parcheesi':
          await btn(p, 'Jogar dados').click()
          await p.locator('.pawn.canMove').first().click()
          break
        case 'cruzadas':
          await btn(p, 'Letra (3)').click()
          await btn(p, 'Letra (2)').waitFor()
          break
        case 'truco':
          await p.locator('.hand button').first().click()
          break
        case 'domino':
          await p.locator('.rack button').first().click()
          break
        case 'bingo':
        case 'tropical':
          await btn(p, 'Sortear bola').click()
          break
        case 'xadrez':
          await btn(p, 'e2 peão das brancas').click()
          await btn(p, 'e4').click()
          break
        case 'damas':
          await btn(p, 'a3 pedra branca').click()
          await btn(p, 'b4').click()
          break
        case 'ludo':
          await btn(p, 'Jogar dado').click()
          await p.locator('.pawn.canMove').first().click()
          break
        case 'poker':
          await btn(p, 'Mesa').click()
          break
        case 'blackjack':
          if (await btn(p, 'Parar').isEnabled()) await btn(p, 'Parar').click()
          break
        case 'memoria':
          await p.locator('.memorygrid button').first().click()
          break
        case 'paciencia':
          await btn(p, 'Virar carta do monte').click()
          break
        case 'frutas':
          await btn(p, 'Girar').click()
          break
        case 'roleta':
          await btn(p, 'Girar roleta').click()
          await p.locator('.outcome').waitFor()
          await btn(p, 'Jogar novamente').click()
          await btn(p, 'Girar roleta').waitFor({ state: 'visible' })
          break
      }
    }
    await sleep(150)
    await close(p)
    if (isCardGame(g)) await home(p)
    console.log('✓ ' + width + ' ' + g.name)
  }
  await p.close()
}
async function multiplayer() {
  const a = await open(1280),
    b = await open(390)
  await a.locator('.categories .create').click()
  await a.getByLabel('Escolha o jogo').selectOption('xadrez')
  await a.locator('form .primary').click()
  const code = await a.locator('.roomcode').innerText()
  await btn(b, 'Entrar em sala').click()
  await b.getByLabel('Código da sala').fill(code)
  await btn(b, 'Entrar na sala').click()
  await b.getByText('Pedido enviado').waitFor()
  await btn(a, 'Aceitar').waitFor()
  await snap(a, 'sala')
  await btn(a, 'Aceitar').click()
  for (const [page, from, to] of [
    [a, 'f2', 'f3'],
    [b, 'e7', 'e5'],
    [a, 'g2', 'g4'],
    [b, 'd8', 'h4'],
  ]) {
    await page.getByText('Sua vez', { exact: true }).waitFor()
    await page.getByRole('button', { name: new RegExp('^' + from + ' ') }).click()
    await btn(page, to).click()
  }
  await a.getByText('Você perdeu', { exact: true }).waitFor()
  await b.getByText('Você venceu!', { exact: true }).waitFor()
  await close(b)
  await b.getByText('Ranking', { exact: true }).click()
  await b.locator('.ranking .mine').getByText('80', { exact: true }).waitFor()
  await snap(b, 'rank')
  await a.close()
  await b.close()
  console.log('✓ Sala com dois navegadores e placar após xeque-mate')
}
async function shop(width) {
  const p = await open(width)
  const balance = p.locator('.chipbtn')
  await balance.click()
  await btn(p, 'Revisar pedido').waitFor()
  await sleep(260)
  await snap(p, 'loja' + width)
  assert(await p.locator('dialog').evaluate((d) => d.scrollWidth <= d.clientWidth + 1))
  for (const [method, action] of [
    ['Pix', 'Simular aprovação'],
    ['Cartão', 'Simular recusa'],
    ['Boleto', 'Cancelar pedido'],
  ]) {
    await btn(p, method).click()
    await btn(p, 'Revisar pedido').click()
    await btn(p, 'Continuar com ' + method).click()
    await btn(p, action).click()
    await p
      .getByRole('heading', { name: method === 'Pix' ? 'Fichas creditadas' : 'Pedido encerrado' })
      .waitFor()
    await btn(p, 'Voltar à loja').click()
  }
  await btn(p, 'Molduras').click()
  await p.locator('.frames button').nth(1).click()
  await btn(p, 'Confirmar troca').click()
  await p.locator('.frames .equipped .frame-aqua').waitFor()
  await snap(p, 'molduras' + width)
  await btn(p, 'Extrato').click()
  await p.getByText('Moldura Oceano').first().waitFor()
  await snap(p, 'extrato' + width)
  await close(p)
  await p.reload({ waitUntil: 'networkidle' })
  assert((await balance.innerText()).includes('950'))
  await p
    .getByRole('heading', { name: 'Novidades' })
    .evaluate((n) => n.scrollIntoView({ block: 'start', behavior: 'instant' }))
  await sleep(260)
  await snap(p, 'novidades' + width)
  await p.close()
  console.log('✓ Loja, três métodos, moldura e extrato em ' + width)
}
async function moderate() {
  const a = await open(390),
    b = await open(1280)
  await a.getByRole('link', { name: 'Salas', exact: true }).click()
  await btn(a, 'Criar sala privada').click()
  await a.getByLabel('Escolha o jogo').selectOption('tranca')
  await a.locator('form .primary').click()
  const code = await a.locator('.roomcode').innerText()
  await btn(a, 'Trancar').click()
  await btn(a, 'Destrancar').click()
  await btn(a, 'Trancar').waitFor()
  await btn(b, 'Entrar em sala').click()
  await b.getByLabel('Código da sala').fill(code)
  await btn(b, 'Entrar na sala').click()
  await btn(a, 'Aceitar').waitFor()
  await snap(a, 'entrada390')
  await btn(a, 'Aceitar').click()
  await b.locator('.meldhand').waitFor()
  await btn(a, 'Bloquear jogador').click()
  removedGuest = b
  closedRoom = url + '/api/match/' + code
  await btn(a, 'Bloquear perfil').click()
  await btn(a, 'Menu do perfil').click()
  await btn(a, 'Jogadores bloqueados').click()
  await btn(a, 'Desbloquear').waitFor()
  await snap(a, 'bloqueados390')
  await btn(b, 'Voltar ao início').waitFor()
  await btn(a, 'Desbloquear').click()
  await a.getByText('Você não bloqueou ninguém.').waitFor()
  await a.close()
  await b.close()
  console.log('✓ Trancar e destrancar, aprovar, bloquear durante a partida e desbloquear')
}
try {
  mkdirSync('tests-output', { recursive: true })
  browser = await chromium.launch({
    executablePath: process.env.CHROME || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  })
  await sleep(400)
  const tests = process.argv.slice(2)
  for (const task of tests.length
    ? tests
    : ['catalog', 'studio', 'cards', 'slots', '390', '1280', 'room', 'shop', 'moderate']) {
    if (task === 'shop') {
      await shop(390)
      await shop(1280)
    } else if (task === 'slots') {
      await slots(390)
      await slots(1280)
    } else if (task === 'moderate') await moderate()
    else if (task === 'room') await multiplayer()
    else if (task === 'cards') await cards()
    else if (task === 'studio') await studio()
    else if (task === 'catalog') await catalog()
    else await all(+task)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  server.kill()
}
