import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import { spawn } from 'node:child_process'
import WebSocket from 'ws'
const port = process.env.RAILWAY_TEST_PORT || 3191
const url = 'http://127.0.0.1:' + port
const pin = randomUUID()
let server, cookie
before(async () => {
  server = spawn(process.execPath, ['server.mjs'], {
    env: {
      ...process.env,
      DB_PATH: ':memory:',
      STORE_MODE: 'off',
      PORT: port,
      PG_MIRROR: '0',
      REDIS_URL: '',
      PUBLIC_ORIGIN: '',
      ADMIN_PIN: pin,
    },
  })
  const [msg] = await once(server.stdout, 'data')
  assert.match(msg.toString(), /Jogaê no ar/)
  const r = await fetch(url + '/api/me')
  cookie = r.headers.get('set-cookie').split(';')[0]
  assert.equal((await r.json()).demo, false)
})
after(() => server?.kill())
async function api(path, body, status = 200, secret = '') {
  const r = await fetch(url + '/api/' + path, {
    method: body === undefined ? 'GET' : 'POST',
    body: JSON.stringify(body),
    headers: { cookie, 'Content-Type': 'application/json', 'X-Jogae': '1', 'X-Admin-Pin': secret },
  })
  assert.equal(r.status, status, path)
  return r.json()
}
test('Railway • saúde do serviço, loja inativa e ausência de cobranças', async () => {
  const health = await fetch(url + '/health')
  assert.deepEqual(await health.json(), { status: 'ok' })
  assert.equal((await api('payments/asaas/status')).enabled, false)
  await api('shop', undefined, 403)
  for (const path of ['bonus/claim', 'vip/join', 'missions/claim', 'avatars/buy', 'shop/orders'])
    await api(path, {}, 403)
  await api('tournaments/join', { tournamentId: 't_buraco_aracaju', confirm: 50000 }, 403)
})
test('Ofertas • criar, pausar e remover somente com o segredo configurado', async () => {
  const path = 'admin/offers'
  await api(path, undefined, 401)
  const payload = { headline: 'Fichas de teste', chips: 3000, priceBRL: 12.9 }
  const { offer } = await api(path, payload, 200, pin)
  assert.equal(offer.cents, 1290)
  const item = path + '/' + offer.id
  const result = await api(item + '/update', { active: false }, 200, pin)
  assert.equal(result.offer.active, false)
  await api(item + '/delete', {}, 200, pin)
  assert(!(await api(path, undefined, 200, pin)).offers.some((o) => o.id === offer.id))
})
test('WebSocket • exige sessão e origem e só sinaliza a sala atualizada', { timeout: 8000 }, async () => {
  const dial = (origin, session) =>
    new WebSocket('ws://127.0.0.1:' + port + '/api/ws', { origin, headers: { cookie: session } })
  for (const ws of [dial(url, ''), dial('https://example.invalid', cookie)]) {
    const [, res] = await once(ws, 'unexpected-response')
    assert.equal(res.statusCode, 401)
    res.resume()
  }
  const ws = dial(url, cookie)
  try {
    await once(ws, 'open')
    const receipt = once(ws, 'message')
    await api('lobby/chat', { hall: 'aracaju', text: 'Mensagem de teste' })
    const [raw] = await receipt
    assert.deepEqual(JSON.parse(raw.toString()), { type: 'chat:message', payload: { hall: 'aracaju' } })
  } finally {
    ws.terminate()
  }
})
