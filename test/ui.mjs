import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync } from 'node:fs'
import { games } from '../src/data.mjs'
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
  await btn(p, 'Avatar 2').click()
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
async function all(width) {
  const p = await open(width)
  for (const g of games) {
    await btn(p, 'Jogar ' + g.name).click()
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
        case 'bicho':
          await btn(p, 'Gato').click()
          await p.getByRole('button', { name: /Sortear dezenas/ }).click()
          break
        case 'tombola':
        case 'videobingo':
          await btn(p, 'Sortear 5 bolas').click()
          await p.locator('details.drawhistory').waitFor()
          break
        case 'videoslots':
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
  for (const task of tests.length ? tests : ['catalog', '390', '1280', 'room', 'shop', 'moderate']) {
    if (task === 'shop') {
      await shop(390)
      await shop(1280)
    } else if (task === 'moderate') await moderate()
    else if (task === 'room') await multiplayer()
    else if (task === 'catalog') await catalog()
    else await all(+task)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  server.kill()
}
