import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync } from 'node:fs'

import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { setTimeout as sleep } from 'node:timers/promises'

const port = process.env.CLUB_TEST_PORT || 3222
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
const close = async (p) => {
  await btn(p, 'Fechar').click()
  if (await btn(p, 'Sair').isVisible()) await btn(p, 'Sair').click()
  await p.getByRole('dialog').waitFor({ state: 'hidden' })
}
try {
  mkdirSync('tests-output', { recursive: true })
  const [startup] = await once(server.stdout, 'data')
  assert.match(startup.toString(), /Jogaê no ar/)
  browser = await chromium.launch({
    executablePath: process.env.CHROME || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  })

  const a = await open('Luísa', 2, 1440)
  const screen = async (p, n) => {
    await snap(p, n)
    console.log(n, await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]))
  }
  for (const width of [
    320, 360, 390, 421, 600, 661, 720, 761, 820, 980, 1080, 1130, 1241, 1280, 1390, 1440,
  ]) {
    await a.setViewportSize({ width, height: 900 })
    const fits = await a.evaluate(() => {
      const el = document.querySelector('.chipbtn>span:not(.chipstar)')
      const before = el.textContent
      el.parentElement.classList.add('funded')
      el.textContent = '366.480.000'
      const size = document.querySelector('.topbar .profile').getBoundingClientRect()
      const rect = document.documentElement.scrollWidth
      el.textContent = before
      el.parentElement.classList.remove('funded')
      return size.right <= innerWidth + 1 && rect <= innerWidth + 1
    })
    assert(fits, 'Verifique a largura do cabeçalho em ' + width)
  }
  await screen(a, 'inicio')
  for (const width of [390, 720, 1080, 1280]) {
    await a.setViewportSize({ width, height: 850 })
    await screen(a, 'inicio' + width)
  }
  await a.setViewportSize({ width: 1440, height: 900 })
  await btn(a, 'Salas de Tranca').click()
  await a.locator('.ludi-player-row.me').waitFor()
  await screen(a, 'mesas')
  await btn(a, 'Abrir mesa 1').click()
  await screen(a, 'opcoes')
  await a.getByText('Permitir espectadores').click()
  await btn(a, 'Aceitar').click()
  await a.locator('.roomcode').waitFor()
  const [b, c] = await Promise.all([open('Carlos', 0, 390), open('Roberta', 4, 1366)])
  for (const page of [b, c]) {
    await btn(page, 'Salas de Tranca').click()
    await btn(page, 'Pedir entrada').waitFor()
  }
  await screen(b, 'salacelular')
  await screen(c, 'salacheia')
  await btn(c, 'Salas').first().click()
  await c.locator('.ludi-room-row').first().waitFor()
  await screen(c, 'salas')
  await c.keyboard.press('Escape')
  await btn(b, 'Pedir entrada').click()
  await btn(a, 'Aceitar').click()
  await a.locator('.meldhand').waitFor()
  await b.locator('.meldhand').waitFor()
  await screen(a, 'partida')
  await screen(b, 'partidacelular')
  const tableChat = a.locator('dialog.match .card-table-chat')
  await tableChat.locator('input').fill('Olá, Carlos!')
  await btn(tableChat, 'Enviar').click()
  await b.locator('dialog.match .tchat-text').filter({ hasText: 'Olá, Carlos!' }).waitFor()
  assert.equal(await c.locator('.ludi-chat-msg').filter({ hasText: 'Olá, Carlos!' }).count(), 0)
  await btn(c, 'Assistir').click({ timeout: 11000 })
  await c.locator('.watch-table').waitFor()
  assert.equal(await c.locator('.meldhand').count(), 0)
  await screen(c, 'publico')
  await close(c)
  await close(a)
  await btn(b, 'Voltar às mesas').click()
  await b.locator('.ludi-player-row.me').waitFor()
  assert.equal(await b.getByRole('dialog').count(), 0)
  await c.getByRole('link', { name: 'Início' }).click()
  await btn(c, 'Menu do perfil').click()
  await btn(c, 'Meu perfil').click()
  await screen(c, 'perfil')
  await close(c)
  await c.locator('.chipbtn').click()
  await btn(c, 'Revisar pedido').waitFor()
  await screen(c, 'loja')
  await close(c)
  await btn(c, 'Menu do perfil').click()
  await btn(c, 'Loja de Avatares').click()
  await sleep(350)
  await screen(c, 'armario')
  assert.deepEqual(errors, [])
  console.log('OK')
} catch (e) {
  if (browser)
    for (const [n, c] of browser.contexts().entries())
      if (c.pages()[0]) await snap(c.pages()[0], 'erro-clube' + n)
  console.error(errors)
  throw e
} finally {
  await browser?.close()
  server.kill()
}
