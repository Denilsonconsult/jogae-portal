import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { DatabaseSync } from 'node:sqlite'
import { setupAvatars } from '../api/avatars.mjs'
import { AVATAR_CATALOG, AVATAR_BY_ID, LOOK_COUNT } from '../src/avatar-catalog.mjs'
import { games } from '../src/data.mjs'

const port = process.env.API_TEST_PORT || 3189
let server
before(async () => {
  server = spawn(process.execPath, ['server.mjs'], {
    env: {
      ...process.env,
      PG_MIRROR: '0',
      REDIS_URL: '',
      ADMIN_PIN: '',
      PUBLIC_ORIGIN: '',
      DB_PATH: ':memory:',
      STORE_MODE: 'demo',
      PORT: port,
    },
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
  assert.equal(order.cents, 1399)
  assert.equal(order.chips, 6718800)
  assert.equal((await a('shop/orders', param)).id, order.id)
  await a('shop/orders', { ...param, method: 'card' }, 409)
  const path = 'shop/orders/' + order.id + '/simulate'
  const confirm = { decision: 'approved' }
  await b(path, confirm, 404)
  assert.equal((await a('me')).chips, 0)
  await Promise.all([a(path, confirm), a(path, confirm)])
  assert.equal((await a('me')).chips, 6718800)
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
  assert.equal(w.chips, 6718550)
  assert.equal(w.frame, 'aqua')
  assert.equal(w.history.length, 2)
  assert.equal(w.orders.length, 3)
  assert.equal((await b('shop')).history.length, 0)
  const round = await a('match', { id: 'bicho' })
  await a('match/' + round.code, { revision: 0, action: '12' })
  assert.equal((await a('me')).chips, 6718550)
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
  assert.equal(profile.chips, 13132200)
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

import { beginRound, progress, afterAction } from '../api/halls.mjs'
const table = { hall: 'aracaju', tableNo: 2, privateTable: false, turnSec: 20, allowSpectators: true }
const list = async (p, game = 'tranca') => (await p('lobbies?hall=aracaju&game=' + game)).tables
async function fund(p, pack = 'p1') {
  const r = await p('shop/orders', { method: 'pix', pack, request: crypto.randomUUID() })
  return (await p('shop/orders/' + r.id + '/simulate', { decision: 'approved' })).wallet
}
test('Salas • cartões públicos, autorização, espectadores e bloqueios', async () => {
  const [a, b, c] = await Promise.all([player(), player(), player()])
  const [A, B, C] = await Promise.all([a('me'), b('me'), c('me')])
  const make = (settings) => a('match', { id: 'tranca', invite: true, ...settings })
  const closed = await make({ ...table, privateTable: true, allowSpectators: false })
  assert.deepEqual(await list(b), [])
  await a('match/' + closed.code + '/leave', {})
  const m = await make(table),
    path = 'match/' + m.code
  await a('match', { id: 'tranca', invite: true, ...table }, 409)
  for (const settings of [
    { ...table, privateTable: true },
    { ...table, tableNo: 0 },
    { ...table, turnSec: 1 },
    { ...table, targetPoints: 25, express: false },
    { ...table, stake: 99 },
  ]) {
    await a('match', { id: 'tranca', invite: true, ...settings }, 400)
  }
  const [r] = await list(b)
  assert.equal(r.players[0].id, A.id)
  assert(!r.code && !r.requests && !r.state && !r.players[0].login)
  const api = 'tables/' + r.ref
  await b(api + '/watch', undefined, 403)
  await a('blocked', { mode: 'block', target: C.id })
  assert.deepEqual(await list(c), [])
  await c(api + '/join', {}, 404)
  await c(path + '/join', {}, 403)
  await a('blocked', { mode: 'unblock', target: C.id })
  assert((await b(api + '/join', {})).pending)
  await a(path + '/manage', { mode: 'approve', target: B.id })
  await c('match-chat/' + m.code, undefined, 403)
  await c('match-chat/' + m.code, { text: 'Fora' }, 403)
  await b('match-chat/' + m.code, { text: 'Oi!' })
  assert.equal((await a('match-chat/' + m.code)).messages[0].text, 'Oi!')
  const watch = await c(api + '/watch')
  assert(!watch.code)
  assert(watch.state.hands.flat().every((card) => card === null))
  assert.equal(typeof watch.state.stock, 'number')
  assert.deepEqual(watch.state.actions, [])
  assert(watch.state.reserve.every(Number.isInteger))
  await c(path, { action: 'stock', revision: 0 }, 403)
  await b('blocked', { mode: 'block', target: C.id })
  await c(api + '/watch', undefined, 404)
  await a(path + '/leave', {})
  assert.deepEqual(await list(a), [])
})
test('Fichas de teste • reserva após confirmação, liquidação única e cancelamento', async () => {
  const a = await player(),
    b = await player(),
    settings = { ...table, stake: 500 }
  const payload = { id: 'buraco', invite: true, ...settings }
  await a('match', payload, 409)
  await Promise.all([fund(a), fund(b)])
  const room = await a('match', payload)
  const path = 'match/' + room.code
  const [r] = await list(b, 'buraco')
  const preview = await b('tables/' + r.ref + '/join', {})
  assert(preview.offer && preview.settings.stake === 500)
  assert.deepEqual((await a(path)).requests, [])
  await a(path + '/manage', { mode: 'bots' }, 409)
  assert((await b(path + '/join', { confirmStake: 500 })).pending)
  assert.equal((await b('me')).held, 0)
  await a(path + '/manage', { mode: 'approve', target: (await b('me')).id })
  assert.equal((await a('me')).held, 500)
  assert.equal((await b('me')).chips, 6718300)
  await b('vip/join', { tierId: 'magnata' }, 402)
  await a(path + '/leave', {})
  await a(path + '/leave', {})
  assert.equal((await a('me')).chips, 6718300)
  assert.equal((await b('me')).chips, 6719300)
  assert.equal((await b('shop')).history.length, 2)
  await fund(a)
  const second = 'match/' + (await a('match', payload)).code
  await b(second + '/join', { confirmStake: 500 })
  await a(second + '/manage', { mode: 'approve', target: (await b('me')).id })
  await a(second + '/manage', { mode: 'block', target: (await b('me')).id })
  assert.equal((await a('me')).chips, 13437100)
  assert.equal((await b('me')).chips, 6719300)
})
test('Relógio e meta • vira turno, começa nova rodada e vence no total acumulado', () => {
  for (const game of games.filter((g) => g.room)) {
    const r = {
      game: game.id,
      settings: { seconds: 20, goal: ['tranca', 'buraco'].includes(game.id) ? 500 : 0 },
      players: [1, 2],
      pairs: false,
    }
    beginRound(r, 100)
    progress(r, 20099)
    assert.equal(r.state.revision, 0)
    progress(r, 20100)
    assert(r.state.revision > 0, game.id)
    if (!r.series) continue
    assert.equal(r.state.turn, 1)
    assert.equal(r.until, 40100)
    Object.assign(r.state, { winner: 0, score: [400, 100] })
    afterAction(r, 1, 20200)
    assert.equal(r.series.round, 2)
    assert.equal(r.state.winner, undefined)
    assert.equal(r.state.turn, 1)
    Object.assign(r.state, { winner: 1, score: [100, 200] })
    afterAction(r, 0, 20300)
    assert.equal(r.state.winner, 0)
    assert.deepEqual(r.series.totals, [500, 300])
  }
})
test('Perfil e amigos • dados mínimos, privacidade de convites e remoção ao bloquear', async () => {
  const a = await player(),
    b = await player()
  const owner = (await a('me')).id,
    target = (await b('me')).id
  const pref = { game: 'rummy', bio: 'Vamos jogar!', invitations: 'friends', visibility: 'friends' }
  await b('profile', { name: 'Lua', avatar: 1, preferences: pref })
  const card = () => a('players/' + target)
  assert(!(await card()).show)
  assert(!('bio' in (await card())))
  const path = 'match/' + (await a('match', { invite: true, id: 'tranca' })).code
  await a(path + '/manage', { mode: 'invite', target }, 403)
  await a('friends', { mode: 'request', target })
  await a('friends', { mode: 'accept', target }, 403)
  await b('friends', { mode: 'accept', target: owner })
  assert.equal((await card()).bio, pref.bio)
  for (const key of ['preferences', 'login', 'chips', 'favorites', 'pw', 'salt'])
    assert(!(key in (await card())))
  await a(path + '/manage', { mode: 'invite', target })
  await b('profile', { name: 'Lua', avatar: 1, preferences: { ...pref, invitations: 'none' } })
  assert.deepEqual((await a(path)).invited, [])
  await b('blocked', { mode: 'block', target: owner })
  await a('players/' + target, undefined, 404)
  assert.deepEqual(await a('friends'), [])
  await a('friends', { mode: 'request', target }, 404)
  await a(path + '/leave', {})
})
test('Segurança • alterar senha encerra outras sessões e preserva perfil', async () => {
  const a = await player(),
    b = await player()
  const login = 'troca_teste',
    current = crypto.randomUUID(),
    password = crypto.randomUUID()
  const id = (await a('account', { login, mode: 'register', password: current })).id
  await b('account', { login, mode: 'login', password: current })
  await a('password', { current: 'invalida', password }, 403)
  await a('password', { current, password })
  assert.equal((await a('me')).id, id)
  await b('history', undefined, 401)
  await b('me')
  await b('account', { login, mode: 'login', password: current }, 401)
  assert.equal((await b('account', { login, mode: 'login', password })).id, id)
})

test('Perfil • valida o avatar escolhido com o novo gênero antes de salvar', async () => {
  const p = await player()
  const data = { name: 'Luísa', avatar: 2, gender: 'f' }
  const avatarConfig = { mode: 'kit', avatarId: 'av_urb_tropical_f' }
  await p('avatars/equip', { config: avatarConfig }, 400)
  const profile = await p('profile', { ...data, avatarConfig })
  assert.equal(profile.avatarConfig.avatarId, avatarConfig.avatarId)
  assert.equal(profile.gender, 'f')
  await p('profile', { ...data, gender: 'm', avatarConfig }, 400)
  await p('profile', { ...data, avatarConfig: { avatarId: 'av_kit_baiana' } }, 403)
  const saved = await p('me')
  assert.equal(saved.avatarConfig.avatarId, avatarConfig.avatarId)
  assert.equal(saved.gender, 'f')
  const classic = await p('profile', { ...data, useClassic: true, avatar: 0 })
  assert.equal(classic.avatar, 2)
  assert.equal(classic.avatarConfig, null)
})

test('Armário • confirma o preço, equipa e não cobra de novo', async () => {
  const p = await player()
  const item = AVATAR_CATALOG.find((i) => i.price > 0)
  const payload = { itemId: item.id, confirm: item.price }
  await p('avatars/buy', payload, 402)
  const initial = await fund(p)
  await p('avatars/buy', { itemId: item.id }, 409)
  await p('avatars/buy', { ...payload, confirm: 1 }, 409)
  await p('avatars/equip', { config: { avatarId: item.id } }, 403)
  const order = await p('avatars/buy', payload)
  assert.equal(order.balance, initial.chips - item.price)
  assert.equal((await p('me')).avatarConfig.avatarId, item.id)
  await p('avatars/buy', payload, 409)
  await p('profile', { name: 'Retrato', avatar: 1, useClassic: true })
  assert.equal((await p('me')).avatarConfig, null)
  assert((await p('avatars')).owned.includes(item.id))
  assert.equal((await p('me')).chips, order.balance)
})

test('Armário • a compra usa o modelo do perfil e preserva o item ao trocar de gênero', async () => {
  const p = await player()
  await fund(p)
  await p('profile', { name: 'Lia', avatar: 2, gender: 'f' })
  const config = { mode: 'custom', hat: 'hat_crown' }
  await p('avatars/looks', { slot: 1, config: { mode: 'custom', hair: 'hair_spiky' } }, 400)
  const crown = AVATAR_CATALOG.find((item) => item.id === config.hat)
  const order = await p('avatars/buy', { itemId: crown.id, confirm: crown.price, config })
  assert.equal(order.item.img, '/art/modular/f/hat_crown.webp')
  assert.equal(order.item.name, 'Tiara de Rubis')
  assert.ok((await p('shop')).history.some((entry) => entry.label.includes('Tiara de Rubis')))
  await p('profile', { name: 'Leo', avatar: 0, gender: 'm' })
  await p('avatars/equip', { config: { ...config, hair: 'hair_bob' } }, 400)
  const equipped = await p('avatars/equip', { config })
  assert.equal(equipped.config.hat, crown.id)
  assert.equal(equipped.balance, order.balance)
})

test('Armário • compras de conjuntos e calçados respeitam o perfil e o preço em fichas', async () => {
  for (const gender of ['m', 'f']) {
    const p = await player()
    const initial = await fund(p)
    if (gender === 'f') await p('profile', { name: 'Lia', avatar: 2, gender })
    const wrong = AVATAR_BY_ID.get(gender === 'm' ? 'shoes_floral' : 'shoes_oxford')
    await p('avatars/buy', { itemId: wrong.id, confirm: wrong.price }, 400)
    const outfit = AVATAR_BY_ID.get(gender === 'm' ? 'resort_m_surf_onda' : 'resort_f_surf_coral')
    const shoes = AVATAR_BY_ID.get(gender === 'm' ? 'shoes_oxford' : 'shoes_floral')
    const config = { mode: 'custom', outfit: outfit.id, shoes: shoes.id, watch: 'watch_azul' }
    await p('avatars/looks', { slot: 15, config }, 403)
    const confirm = outfit.price + shoes.price
    const items = [outfit.id, shoes.id, shoes.id, 'watch_azul']
    const order = await p('avatars/buy', { items, config, confirm })
    assert.equal(order.balance, initial.chips - confirm)
    assert.deepEqual(
      order.items.map((item) => item.id),
      [outfit.id, shoes.id],
    )
    await p('avatars/looks', { slot: 15, config })
    const shirt = AVATAR_BY_ID.get('jrs_new_polo_floresta')
    const changed = await p('avatars/buy', { itemId: shirt.id, confirm: shirt.price })
    assert.equal(changed.balance, order.balance - shirt.price)
    assert.equal(changed.config.outfit, 'outfit_none')
    assert.equal(changed.config.jersey, shirt.id)
    assert.equal(changed.config.shoes, shoes.id)
    assert.equal(changed.config.watch, 'watch_azul')
    assert.deepEqual(changed.looks[15], order.config)
    await p('avatars/buy', { items, config, confirm }, 409)
  }
})

test('Armário • o banco antigo mantém os visuais dos dois perfis ao passar para 16 posições', (t) => {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  db.exec(`
    CREATE TABLE players (id INTEGER PRIMARY KEY);
    INSERT INTO players VALUES (1);
    CREATE TABLE avatar_looks (
      player INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
      gender TEXT NOT NULL CHECK(gender IN ('m', 'f')),
      slot INTEGER NOT NULL CHECK(slot >= 0 AND slot < 8),
      config TEXT NOT NULL,
      PRIMARY KEY(player, gender, slot)
    );
  `)
  const add = (gender, slot, hair) =>
    db
      .prepare('INSERT INTO avatar_looks VALUES (1, ?, ?, ?)')
      .run(gender, slot, JSON.stringify({ mode: 'custom', hair }))
  add('m', 7, 'hair_short')
  add('f', 7, 'hair_bob')
  assert.throws(() => add('m', 8, 'hair_spiky'), /CHECK/)
  const rows = () => db.prepare('SELECT * FROM avatar_looks ORDER BY gender, slot').all()
  const old = rows()
  const init = () =>
    setupAvatars({
      db,
      get: (sql) => db.prepare(sql).get(),
      app: { get() {}, post() {} },
      store: { atomic: (fn) => fn() },
    })
  init()
  assert.deepEqual(rows(), old)
  add('m', 8, 'hair_spiky')
  add('f', 15, 'hair_bun')
  const migrated = rows()
  init()
  assert.deepEqual(rows(), migrated)
  assert.throws(() => add('f', 16, 'hair_pony'), /CHECK/)
})

test('Armário • 16 visuais independentes por pessoa e perfil, sem alterar o avatar em uso', async () => {
  const [p, other] = await Promise.all([player(), player()])
  assert.equal(LOOK_COUNT, 16)
  const empty = Array(LOOK_COUNT).fill(null)
  const start = await p('avatars')
  assert.deepEqual(start.looks, empty)
  const configs = empty.map((_, i) => ({
    mode: 'custom',
    skin: 'skin_' + ((i % 8) + 1),
    hairColor: 'hc_brown',
    bg: i < 8 ? 'bg_ocean' : 'bg_lagoon',
  }))
  for (const [slot, config] of configs.entries()) {
    await p('avatars/looks', { slot, config })
  }
  const saved = await p('avatars')
  assert.deepEqual(saved.config, start.config)
  assert.deepEqual(
    saved.looks.map(({ mode, skin, hairColor, bg }) => ({ mode, skin, hairColor, bg })),
    configs,
  )
  assert.deepEqual((await other('avatars')).looks, empty)
  const female = { name: 'Luísa', avatar: 2, gender: 'f' }
  await p('profile', female)
  assert.deepEqual((await p('avatars')).looks, empty)
  const kit = { mode: 'kit', avatarId: 'av_urb_tropical_f' }
  await p('avatars/looks', { slot: 15, config: kit })
  await p('profile', { ...female, gender: 'm', avatar: 0 })
  assert.deepEqual((await p('avatars')).looks, saved.looks)
  const removed = await p('avatars/looks', { slot: 15, config: null })
  assert.equal(removed.looks[15], null)
  assert.deepEqual(removed.looks.slice(0, 15), saved.looks.slice(0, 15))
  await p('profile', female)
  const restored = (await p('avatars')).looks[15]
  assert.equal(restored.avatarId, kit.avatarId)
  assert.deepEqual((await p('avatars/equip', { config: restored })).config, restored)
})

test('Armário • valida posição, perfil e posse antes de substituir o visual salvo', async () => {
  const p = await player()
  const starter = (await p('avatars')).config
  await p('avatars/looks', { slot: 0, config: starter })
  for (const slot of [-1, 16, 1.2, '0', null]) await p('avatars/looks', { slot, config: null }, 400)
  for (const config of [
    undefined,
    {},
    { mode: 'kit', avatarId: 'av_desconhecido' },
    { mode: 'kit', avatarId: 'av_urb_tropical_f' },
    { mode: 'custom', body: 'body_feminino' },
    { mode: 'custom', hat: 'jrs_br' },
  ]) {
    await p('avatars/looks', { slot: 0, config }, 400)
  }
  const shirt = AVATAR_CATALOG.find((it) => it.id === 'jrs_br')
  const config = { mode: 'custom', jersey: shirt.id, extra: 'extra_none' }
  await p('avatars/looks', { slot: 0, config }, 403)
  assert.deepEqual((await p('avatars')).looks[0], starter)
  await fund(p)
  const order = await p('avatars/buy', { itemId: shirt.id, confirm: shirt.price, config })
  await p('avatars/equip', { config: starter })
  const result = await p('avatars/looks', { slot: 0, config })
  assert.equal(result.looks[0].jersey, shirt.id)
  assert.deepEqual(result.config, starter)
  assert.equal(result.balance, order.balance)
})

test('Clube • bônus, VIP e inscrição semanal têm um lançamento por confirmação', async () => {
  const a = await player(),
    b = await player()
  await a('admin/offers', undefined, 403)
  await a('bonus/claim', {})
  await a('bonus/claim', {}, 409)
  await fund(a)
  const tier = { tierId: 'prata' }
  await a('vip/join', tier)
  await a('vip/join', tier, 409)
  const wallet = await a('vip/daily-bonus', {})
  await a('vip/daily-bonus', {}, 409)
  const [t] = (await a('tournaments')).tournaments
  assert.equal(t.players, 0)
  const payload = { tournamentId: t.id, confirm: t.entryChips }
  await a('tournaments/join', { tournamentId: t.id }, 409)
  await a('tournaments/join', payload)
  await a('tournaments/join', payload, 409)
  assert.equal((await a('me')).chips, wallet.balance - t.entryChips)
  const [entry] = (await b('tournaments')).tournaments
  assert.equal(entry.players, 1)
  assert(!entry.joined)
})
test('Sala • cancelar um pedido durante aprovação nunca registra abandono', async () => {
  const a = await player(),
    b = await player()
  await Promise.all([fund(a), fund(b)])
  const r = await a('match', { id: 'tranca', invite: true, ...table, stake: 500 })
  const path = 'match/' + r.code
  assert.equal((await b(path + '/join', { confirmStake: 500 })).hall, table.hall)
  await a(path + '/manage', { mode: 'approve', target: (await b('me')).id })
  await b(path + '/leave', { waiting: true }, 409)
  assert.equal((await b(path)).state.winner, undefined)
  assert.equal((await b('me')).held, 500)
  await b(path + '/leave', { waiting: false })
  assert.equal((await a(path)).state.winner, 0)
  assert.equal((await b('me')).held, 0)
})
