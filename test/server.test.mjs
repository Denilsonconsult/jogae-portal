import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { games } from '../src/data.mjs'

const port = process.env.API_TEST_PORT || 3189
let server
before(async () => {
  server = spawn(process.execPath, ['server.mjs'], {
    env: { ...process.env, DB_PATH: ':memory:', STORE_MODE: 'demo', PORT: port },
  })
  const [msg] = await once(server.stdout, 'data')
  assert.match(msg.toString(), /Jogaê no ar/)
})
after(() => server?.kill())
async function player() {
  let cookie = ''
  const call = async (path, body, status = 200) => {
    const options = {
      method: body === undefined ? 'GET' : 'POST',
      headers: { Cookie: cookie, 'Content-Type': 'application/json', 'X-Jogae': '1' },
      body: JSON.stringify(body),
    }
    const response = await fetch('http://127.0.0.1:' + port + '/api/' + path, options)
    const key = response.headers.get('set-cookie')
    if (key) cookie = key.split(';')[0]
    const data = await response.json()
    assert.equal(response.status, status, path + ' ' + (data.error || ''))
    return data
  }
  await call('me')
  return call
}
test('Salas para convidados aceitam dois perfis e sincronizam o primeiro lance', async () => {
  const a = await player(),
    b = await player(),
    other = await player()
  for (const g of games.filter((g) => g.room)) {
    const room = await a('match', { invite: true, id: g.id })
    const path = 'match/' + room.code
    assert(!room.state)
    const request = await b(path + '/join', {})
    assert(request.pending)
    assert(!request.state)
    await a(path + '/manage', { mode: 'approve', target: (await b('me')).id })
    const theirs = await b(path)
    assert.equal(theirs.state.me, 1)
    await other(path, undefined, 403)
    await other(path + '/join', {}, 409)
    const { state: s } = await a(path)
    assert.equal(s.me, 0)
    assert.equal(s.revision, 0)
    if (s.hands) assert.ok(s.hands[1].every((c) => c === null))
    const action = { action: s.actions[0], revision: 0 }
    await b(path, action, 409)
    await a(path, { action: 'inválida', revision: 0 }, 409)
    await a(path, action)
    await a(path, action, 409)
    assert.equal((await b(path)).state.revision, 1)
    await a(path + '/leave', {})
    assert.equal((await b(path)).state.winner, 1)
    await a(path + '/leave', {})
    assert.equal((await b('ranking?game=' + g.id))[0].matches, 1)
  }
})
test('Bingo em sala • resultado recebido pelos dois perfis e contabilizado uma única vez', async () => {
  const a = await player(),
    b = await player()
  const players = [a, b]
  const room = await a('match', { invite: true, id: 'tropical' })
  const path = 'match/' + room.code
  await b(path + '/join', {})
  await a(path + '/manage', { mode: 'approve', target: (await b('me')).id })
  let { state: s } = await a(path)
  while (s.winner === undefined) {
    assert(s.revision < 36)
    const p = s.turn
    s = (await players[p](path, { action: 'draw', revision: s.revision })).state
    assert(!s.cards)
    const peer = (await players[1 - p](path)).state
    assert.equal(s.winner, peer.winner)
    assert.deepEqual(s.draws, peer.draws)
  }
  for (const [i, user] of players.entries()) {
    const expected = s.winner === i ? 25 : 0
    await user(path)
    assert.equal((await user('me')).points, expected)
    assert.equal((await user('history')).length, 1)
  }
})
test('Privacidade • convite individual, trava, recusa e bloqueio entre salas', async () => {
  const a = await player(),
    b = await player(),
    c = await player()
  const owner = (await a('me')).id,
    target = (await b('me')).id
  const create = async (only) => 'match/' + (await a('match', { id: 'buraco', invite: true, only })).code
  const first = await create(target)
  await c(first + '/join', {}, 403)
  await b(first + '/join', {})
  await b(first + '/manage', { mode: 'approve', target }, 403)
  assert.deepEqual(
    (await a(first)).requests.map((p) => p.id),
    [target],
  )
  await a(first + '/manage', { mode: 'lock' })
  await b(first, undefined, 403)
  await b(first + '/join', {}, 403)
  await a(first + '/manage', { mode: 'unlock' })
  await b(first + '/join', {})
  await a(first + '/manage', { mode: 'deny', target })
  await b(first + '/join', {}, 403)
  const second = await create()
  await b(second + '/join', {})
  await a(second + '/manage', { mode: 'block', target })
  assert.equal((await a('blocked'))[0].id, target)
  await b('profile', { name: 'Outro nome', avatar: 1 })
  const third = await create()
  await b(third + '/join', {}, 403)
  assert.deepEqual((await a(third)).requests, [])
  const theirRoom = await b('match', { id: 'domino', invite: true })
  await a('match/' + theirRoom.code + '/join', {}, 403)
  await a('blocked', { mode: 'block', target: owner }, 400)
  await a('blocked', { mode: 'unblock', target })
  await b(third + '/join', {})
  const started = await a(third + '/manage', { mode: 'approve', target })
  assert.equal(started.state.me, 0)
  await b(third + '/manage', { mode: 'block', target: owner }, 403)
  assert((await a(third + '/manage', { mode: 'block', target })).closed)
  await b(third, undefined, 404)
  assert.deepEqual(await b('history'), [])
  assert.equal((await a('me')).points, 0)
})
test('Loja • preço do servidor, aprovação única, titularidade, troca e extrato', async () => {
  const a = await player(),
    b = await player()
  const param = { pack: 'p1', method: 'pix', request: '0123456789abcdef'.repeat(2), chips: 999999, cents: 1 }
  await a('shop/orders', { ...param, method: 'invalido' }, 400)
  await a('shop/frame', { id: 'sun', redeem: true }, 409)
  const order = await a('shop/orders', param)
  assert.equal(order.cents, 490)
  assert.equal(order.chips, 500)
  assert.equal((await a('shop/orders', param)).id, order.id)
  await a('shop/orders', { ...param, method: 'card' }, 409)
  const path = 'shop/orders/' + order.id + '/simulate'
  const confirm = { decision: 'approved' }
  await b(path, confirm, 404)
  assert.equal((await a('me')).chips, 0)
  await Promise.all([a(path, confirm), a(path, confirm)])
  assert.equal((await a('me')).chips, 500)
  await a(path, { decision: 'declined' }, 409)
  for (const [method, decision] of [
    ['boleto', 'cancelled'],
    ['card', 'declined'],
  ]) {
    const other = await a('shop/orders', { ...param, method, request: crypto.randomUUID() })
    const checkout = 'shop/orders/' + other.id + '/simulate'
    await a(checkout, { decision })
    await a(checkout, confirm, 409)
  }
  await a('shop/frame', { id: 'aqua' }, 400)
  await a('shop/frame', { id: 'aqua', redeem: true })
  await a('shop/frame', { id: 'basic' })
  const w = await a('shop/frame', { id: 'aqua', redeem: true })
  assert.equal(w.chips, 250)
  assert.equal(w.frame, 'aqua')
  assert.equal(w.history.length, 2)
  assert.equal(w.orders.length, 3)
  assert.equal((await b('shop')).history.length, 0)
  const round = await a('match', { id: 'bicho' })
  await a('match/' + round.code, { revision: 0, action: '12' })
  assert.equal((await a('me')).chips, 250)
})
test('Segurança • sessão, cabeçalhos, origem e limite de corpo', async () => {
  const base = 'http://127.0.0.1:' + port + '/api/'
  const me = await fetch(base + 'me')
  const session = me.headers.get('set-cookie')
  assert.match(session, /HttpOnly/i)
  assert.match(session, /SameSite=Strict/i)
  assert.match(me.headers.get('content-security-policy'), /script-src 'self'/)
  assert.equal(me.headers.get('cache-control'), 'no-store')
  const headers = { 'Content-Type': 'application/json', 'X-Jogae': '1', Cookie: session.split(';')[0] }
  const post = (extra, body = '{}') =>
    fetch(base + 'logout', { method: 'POST', headers: { ...headers, ...extra }, body })
  assert.equal((await post({ Origin: 'https://example.invalid' })).status, 403)
  assert.equal((await post({ 'X-Jogae': '' })).status, 403)
  assert.equal((await post({}, JSON.stringify({ large: 'x'.repeat(4500) }))).status, 413)
  assert.equal((await post({})).status, 200)
  assert.equal((await post({})).status, 401)
})
test('Conta • encerrar todas as sessões e manter saldo, favoritos e bloqueios', async () => {
  const a = await player(),
    b = await player(),
    c = await player()
  const info = { login: 'teste_sessao', password: 'senha_apenas_teste' }
  const target = (await c('me')).id
  const owner = await a('account', { mode: 'register', ...info })
  await a('blocked', { mode: 'block', target })
  await a('favorite', { id: 'joker' })
  const order = await a('shop/orders', { pack: 'p2', method: 'boleto', request: crypto.randomUUID() })
  await a('shop/orders/' + order.id + '/simulate', { decision: 'approved' })
  assert.equal((await b('account', { mode: 'login', ...info })).id, owner.id)
  await b('logout-all', {})
  await a('favorite', { id: 'rummy' }, 401)
  await a('me')
  const profile = await a('account', { mode: 'login', ...info })
  assert.deepEqual(profile.favorites, ['joker'])
  assert.equal(profile.chips, 1200)
  assert.equal((await a('blocked'))[0].id, target)
})

test('Duplas • restrição de perfis, quatro assentos, turno e pontuação da equipe', async () => {
  const people = await Promise.all(Array.from({ length: 5 }, player))
  const [a, b, c, d, other] = people
  const ids = await Promise.all(people.map(async (p) => (await p('me')).id))
  await a('match', { id: 'xadrez', pairs: true }, 400)
  await a('match', { id: 'tranca', invite: true, pairs: true, only: [ids[1], ids[1]] }, 400)
  const { code } = await a('match', { id: 'tranca', invite: true, pairs: true, only: ids.slice(1, 4) })
  const path = 'match/' + code
  await other(path + '/join', {}, 403)
  await c(path + '/join', {})
  await a(path + '/manage', { mode: 'approve', target: ids[2], seat: 2 })
  await b(path + '/join', {})
  await c(path + '/manage', { mode: 'bots' }, 403)
  await a(path + '/manage', { mode: 'approve', target: ids[1], seat: 2 }, 409)
  await a(path + '/manage', { mode: 'approve', target: ids[1], seat: 1 })
  await d(path + '/join', {})
  const first = await a(path + '/manage', { mode: 'approve', target: ids[3], seat: 3 })
  assert.deepEqual(
    first.players.map((p) => p.id),
    ids.slice(0, 4),
  )
  for (let i = 0; i < 4; i++) {
    const p = people[i]
    const { state: s } = await p(path)
    assert.equal(s.turn, i)
    assert.equal(s.me, i)
    assert.equal(s.revision, i * 2)
    s.hands.forEach((h, j) => assert(h.every((card) => (i === j ? !!card : card === null))))
    await people[(i + 2) % 4](path, { action: 'stock', revision: s.revision }, 409)
    await p(path, { action: 'stock', revision: s.revision })
    await p(path, { action: 'discard:0', revision: s.revision + 1 })
  }
  await d(path + '/leave', {})
  for (let i = 0; i < 4; i++) {
    assert.equal((await people[i](path)).state.winner, 0)
    const history = await people[i]('history')
    assert.equal(history.length, 1)
    assert.equal(history[0].outcome, i % 2 ? 'loss' : 'win')
  }
})
test('Online • abas, convites privados, bloqueio mútuo e saída da lista', async () => {
  const [a, b, c] = await Promise.all([player(), player(), player()])
  const host = (await a('me')).id,
    guest = (await b('me')).id,
    third = (await c('me')).id
  const tab = crypto.randomUUID(),
    tab2 = crypto.randomUUID()
  const { code } = await a('match', { id: 'buraco', invite: true, pairs: true })
  const path = 'match/' + code
  await a('online', { tab: 'x' }, 400)
  await a('online', { tab, code })
  await b('online', { tab, code })
  await b('online', { tab: tab2 })
  const list = await c('online', { tab })
  assert.equal(list.count, 3)
  assert.equal(list.counts.buraco, 1)
  assert.equal(list.people.find((p) => p.id === guest).game, null)
  assert(!JSON.stringify(list).includes(code))
  await a(path + '/manage', { mode: 'invite', target: guest })
  assert.equal((await b('online')).invites[0].code, code)
  assert.deepEqual((await c('online')).invites, [])
  await a(path + '/manage', { mode: 'lock' })
  assert.deepEqual((await b('online')).invites, [])
  await a(path + '/manage', { mode: 'unlock' })
  await b(path + '/join', {})
  await c(path + '/join', {})
  await b('blocked', { mode: 'block', target: third })
  await a(path + '/manage', { mode: 'approve', target: guest, seat: 2 })
  assert.deepEqual((await a(path)).requests, [])
  await c(path + '/join', {}, 403)
  await a(path + '/manage', { mode: 'invite', target: third }, 403)
  assert.deepEqual(
    (await c('online')).people.map((p) => p.id),
    [third, host],
  )
  assert.deepEqual(
    (await b('online')).people.map((p) => p.id),
    [guest, host],
  )
  const started = await a(path + '/manage', { mode: 'bots' })
  assert(started.players[1].robot && started.players[3].robot)
  assert.equal(started.players[2].id, guest)
  await b('online', { tab, away: true })
  assert.equal((await a('online')).count, 3)
  await b('online', { tab: tab2, away: true })
  assert.equal((await a('online')).count, 2)
})

test('Buraco • a modalidade é definida pelo anfitrião e confirmada para todos', async () => {
  const a = await player(),
    b = await player()
  await a('match', { id: 'buraco', variant: 'inválido' }, 400)
  await a('match', { id: 'tranca', variant: 'fechado' }, 400)
  const room = await a('match', { id: 'buraco', variant: 'stbl', invite: true })
  assert.equal(room.variant, 'stbl')
  const path = 'match/' + room.code
  const pending = await b(path + '/join', { variant: 'aberto' })
  assert.equal(pending.variant, 'stbl')
  await a(path + '/manage', { mode: 'approve', target: (await b('me')).id })
  const { state } = await b(path)
  assert.equal(state.variant, 'stbl')
  assert.equal(state.stock, 63)
  assert(!state.actions.length)
})
