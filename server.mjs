import { createServer } from 'node:http'
import { setupPresence } from './api/presence.mjs'
import express from 'express'
import { DatabaseSync } from 'node:sqlite'
import { randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { byId, monday } from './src/data.mjs'
import { start, play, view } from './engine/index.mjs'
import { variants } from './src/meld-rules.mjs'

import { setupAccess } from './api/access.mjs'
import { safeHeaders, guard, digest } from './api/safety.mjs'
import { setupStore } from './api/store.mjs'
import { setupLobbies, HALLS } from './api/lobbies.mjs'
import { setupOffers } from './api/offers.mjs'
import { setupVideoSlots } from './api/videoslots.mjs'
import { setupAvatars } from './api/avatars.mjs'
import { classicForProfile, defaultAvatarForGender } from './src/avatar-catalog.mjs'
import { setupClubSuite } from './api/club-suite.mjs'
import { setupProgression } from './api/progression.mjs'
import { setupRealtime } from './api/realtime.mjs'
import { setupPgBridge } from './api/pg-bridge.mjs'
import { community } from './api/community.mjs'
import { setupHalls, beginRound, progress, afterAction } from './api/halls.mjs'
const app = express()
const httpServer = createServer(app)
const realtime = setupRealtime({
  server: httpServer,
  valid: (key) => get('SELECT 1 FROM sessions WHERE key=? AND expires>?', key, Date.now()),
})
let pgBridge = { status: () => ({ postgres: 'starting', lastSyncAt: null }), close: async () => {} }
app.disable('x-powered-by')
if (process.env.RAILWAY_ENVIRONMENT_ID || process.env.CODEX_PREVIEW_HOST || process.env.TRUST_PROXY === '1')
  app.set('trust proxy', 1)
app.use(safeHeaders)
const token = () => randomBytes(24).toString('base64url')
const derive = promisify(scrypt)
const dbFile =
  process.env.DB_PATH ||
  (process.env.RAILWAY_VOLUME_MOUNT_PATH
    ? process.env.RAILWAY_VOLUME_MOUNT_PATH + '/jogae.sqlite'
    : 'data/jogae.sqlite')
if (process.env.RAILWAY_ENVIRONMENT_ID && !process.env.RAILWAY_VOLUME_MOUNT_PATH)
  console.warn('Configure um volume persistente para o banco do Jogaê antes de cadastrar contas.')
if (dbFile !== ':memory:') mkdirSync(dirname(dbFile), { recursive: true })
const db = new DatabaseSync(dbFile)
db.exec(`
  PRAGMA foreign_keys = ON;
  PRAGMA journal_mode = WAL;
  PRAGMA busy_timeout = 3000;
  CREATE TABLE IF NOT EXISTS players (
    id INTEGER PRIMARY KEY, name TEXT, avatar INTEGER DEFAULT 0,
    login TEXT UNIQUE, salt TEXT, pw BLOB, favorites TEXT DEFAULT '[]'
  );
  CREATE TABLE IF NOT EXISTS sessions (
    key TEXT PRIMARY KEY, player INTEGER REFERENCES players(id), expires INTEGER
  );
  CREATE TABLE IF NOT EXISTS scores (
    match TEXT, player INTEGER REFERENCES players(id), game TEXT,
    outcome TEXT, points INTEGER, stamp INTEGER, PRIMARY KEY(match,player)
  );
  CREATE INDEX IF NOT EXISTS recent ON scores(player,stamp DESC);
  CREATE INDEX IF NOT EXISTS weekly ON scores(stamp);
`)
// Atualiza os identificadores de sessão legados sem interromper sessões válidas.
for (const row of db.prepare('SELECT key FROM sessions WHERE length(key)=32').all()) {
  db.prepare('UPDATE sessions SET key=? WHERE key=?').run(digest(row.key), row.key)
}
if (
  !db
    .prepare('PRAGMA table_info(players)')
    .all()
    .some((c) => c.name === 'pw_version')
) {
  db.exec('ALTER TABLE players ADD COLUMN pw_version INTEGER NOT NULL DEFAULT 1')
}
if (!db.prepare('PRAGMA table_info(players)').all().some((c) => c.name === 'gender')) {
  db.exec("ALTER TABLE players ADD COLUMN gender TEXT NOT NULL DEFAULT 'm'")
}
const get = (sql, ...vals) => db.prepare(sql).get(...vals)
const all = (sql, ...vals) => db.prepare(sql).all(...vals)
const run = (sql, ...vals) => db.prepare(sql).run(...vals)
const stats = (id) =>
  get(
    "SELECT count(*) AS matches, coalesce(sum(outcome='win'),0) AS wins, coalesce(sum(points),0) AS points FROM scores WHERE player=?",
    id,
  )
let avatars,
  clubSuite = { getConfig: () => null },
  progression = { getProgression: () => ({ level: 1, xp: 0, nextXp: 100, progressPct: 0, gameLevels: {} }), addXp: () => ({}) }
function profile(id) {
  const p = get('SELECT id,name,avatar,login,favorites,gender FROM players WHERE id=?', id)
  return {
    ...p,
    avatar: classicForProfile(p.avatar, p.gender),
    gender: p.gender === 'f' ? 'f' : 'm',
    preferences: social.prefs(id),
    favorites: JSON.parse(p.favorites),
    avatarConfig: avatars.getConfig(id),
    vip: clubSuite?.getVip?.(id) || null,
    ...progression.getProgression(id),
    ...stats(id),
    ...store.summary(id),
  }
}
function identity(id) {
  const row = get('SELECT id,name,avatar FROM players WHERE id=?', id)
  return (
    row && {
      ...row,
      frame: store.summary(id).frame,
      avatarConfig: avatars.getConfig(id),
      vipTier: clubSuite?.getVip?.(id)?.id || null,
      level: progression.getProgression(id).level,
    }
  )
}
function session(res, id) {
  const key = token()
  const maxAge = 30 * 86400000
  run('INSERT INTO sessions VALUES(?,?,?)', digest(key), id, Date.now() + maxAge)
  res.cookie('jogae_id', key, {
    httpOnly: true,
    sameSite: 'strict',
    maxAge,
    path: '/api',
    secure: res.req.secure || res.req.headers['x-forwarded-proto'] === 'https',
  })
}
const rooms = new Map()
const code = () => Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[randomInt(32)]).join('')
const check = (truth, message = 'Ação inválida.', status = 400) => {
  if (!truth) throw Object.assign(new Error(message), { status })
}
const requests = new Map()
function limit(key, count, windowMs = 60000) {
  if (!(requests.get(key)?.until > Date.now())) requests.set(key, { count: 0, until: Date.now() + windowMs })
  check(++requests.get(key).count <= count, 'Muitas tentativas. Aguarde um pouco e tente novamente.', 429)
}
setInterval(() => {
  for (const [key, r] of rooms) if (Date.now() - r.updated > (r.saved ? 600000 : 3600000)) drop(r)
  for (const [key, r] of requests) if (r.until < Date.now()) requests.delete(key)
  run('DELETE FROM sessions WHERE expires<?', Date.now())
}, 60000).unref()

app.get('/health', (_req, res) => {
  res.set('Cache-Control', 'no-store')
  const ready = !!get("SELECT 1 FROM sqlite_schema WHERE name='players'")
  res.status(ready ? 200 : 503).json({ status: ready ? 'ok' : 'unavailable' })
})
app.use('/api', guard({ check, limit }), express.json({ limit: '4kb', inflate: false, strict: true }))
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store')
  if (req.method !== 'GET')
    check(
      req.is('application/json') &&
        req.get('x-jogae') === '1' &&
        req.body &&
        typeof req.body === 'object' &&
        !Array.isArray(req.body),
    )
  req.key = digest(req.headers.cookie?.match(/(?:^|; *)jogae_id=([\w-]+)/)?.[1] || '')
  req.uid = get('SELECT player FROM sessions WHERE key=? AND expires>?', req.key, Date.now())?.player
  if (!req.uid) {
    check(req.method === 'GET' && req.path === '/me', 'Sua sessão expirou. Recarregue o site.', 401)
    limit('guest:' + req.ip, 300)
    req.uid = run(
      'INSERT INTO players(name) VALUES(?)',
      'Visitante ' + randomInt(1000, 10000),
    ).lastInsertRowid
    session(res, req.uid)
  }
  next()
})
function drop(r) {
  if (r.settings?.stake) store.release(r)
  rooms.delete(r.code)
}
const deps = { drop, app, db, get, run, all, rooms, identity, limit, check }
const store = setupStore(deps)
const social = community({ ...deps, stats })
avatars = setupAvatars({ ...deps, store })
clubSuite = setupClubSuite({ ...deps, store, getAvatarConfig: avatars.getConfig })
progression = setupProgression({ ...deps, store, broadcast: realtime.broadcast })
const access = setupAccess({ ...deps, social })
social.routes(access)
const halls = setupHalls({ ...deps, store, access })
setupPresence({ ...deps, HALLS, social, halls, getAvatarConfig: avatars.getConfig })
setupLobbies({ ...deps, store, access, halls, broadcast: realtime.broadcast })
setupOffers({ ...deps, store, broadcast: realtime.broadcast })
setupVideoSlots({ ...deps, store, progression })
pgBridge = setupPgBridge({ all })
app.get('/api/payments/asaas/status', (_, res) => res.json({ enabled: false }))
app.post('/webhooks/asaas', (_, res) => res.sendStatus(404))
app.get('/api/me', (req, res) => res.json(profile(req.uid)))
app.post('/api/profile', (req, res) => {
  const { name, avatar } = req.body
  check(
    typeof name === 'string' &&
      name.trim().length >= 2 &&
      name.length <= 22 &&
      !/[\x00-\x1f\x7f-\x9f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/.test(name),
    'Escolha um nome de 2 a 22 caracteres.',
  )
  check(Number.isInteger(avatar) && avatar >= 0 && avatar < 6)
  const gender = ['m', 'f'].includes(req.body.gender) ? req.body.gender : avatars.getGender(req.uid)
  const config = req.body.useClassic !== true && req.body.avatarConfig
    ? avatars.validateConfig(req.uid, req.body.avatarConfig, gender)
    : null
  social.edit(req.uid, req.body.preferences)
  if (req.body.useClassic === true) run('DELETE FROM avatar_loadout WHERE player=?', req.uid)
  if (config) avatars.equip(req.uid, config)
  run('UPDATE players SET name=?,avatar=?,gender=? WHERE id=?', name.trim(), classicForProfile(avatar, gender), gender, req.uid)
  res.json(profile(req.uid))
})
let derivations = 0
async function passwordKey(password, salt, version = 2) {
  check(derivations < 5, 'Servidor ocupado. Tente novamente em instantes.', 429)
  derivations++
  try {
    return await derive(password, salt, 64, {
      N: version === 1 ? 16384 : 32768,
      r: 8,
      p: 1,
      maxmem: 64 * 1024 * 1024,
    })
  } finally {
    derivations--
  }
}
app.post('/api/password', async (req, res) => {
  limit('password:' + req.uid, 6, 300000)
  limit('auth:' + req.ip, 90)
  const { current, password } = req.body,
    uid = req.uid
  check(
    typeof current === 'string' &&
      current.length <= 128 &&
      typeof password === 'string' &&
      password.length >= 8 &&
      password.length <= 128 &&
      password !== current,
    'Use uma nova senha de 8 a 128 caracteres.',
  )
  const account = get('SELECT pw,salt,pw_version FROM players WHERE id=? AND login IS NOT NULL', uid)
  check(
    account && timingSafeEqual(await passwordKey(current, account.salt, account.pw_version), account.pw),
    'Confira a senha atual.',
    403,
  )
  const salt = token(),
    pw = await passwordKey(password, salt)
  store.atomic(() => {
    check(
      get('SELECT 1 FROM sessions WHERE key=? AND player=? AND expires>?', req.key, uid, Date.now()),
      'Sessão encerrada.',
      401,
    )
    check(
      run('UPDATE players SET pw=?,salt=?,pw_version=2 WHERE id=? AND salt=?', pw, salt, uid, account.salt)
        .changes === 1,
      'A conta foi atualizada.',
      409,
    )
    run('DELETE FROM sessions WHERE player=?', uid)
    session(res, uid)
  })
  res.json(profile(uid))
})
app.post('/api/account', async (req, res) => {
  limit('login:' + req.uid, 12)
  limit('auth:' + req.ip, 90)
  const { mode, password } = req.body
  check(typeof req.body.login === 'string' && ['register', 'login'].includes(mode))
  const login = req.body.login.toLowerCase().trim()
  check(
    typeof req.body.login === 'string' && /^[a-z0-9._-]{3,24}$/.test(login),
    'Use de 3 a 24 letras sem acento, números, ponto, hífen ou sublinhado.',
  )
  check(
    typeof password === 'string' && password.length >= 8 && password.length <= 128,
    'Use uma senha de 8 a 128 caracteres.',
  )
  limit('account:' + digest(login), 12, 300000)
  const acc = get('SELECT * FROM players WHERE login=?', login)
  const salt = acc?.salt || token()
  const pw = await passwordKey(password, salt, acc?.pw_version || 2)
  check(
    get('SELECT 1 FROM sessions WHERE key=? AND player=? AND expires>?', req.key, req.uid, Date.now()),
    'Sessão encerrada.',
    401,
  )
  let id = req.uid
  if (mode === 'register') {
    check(!get('SELECT login FROM players WHERE id=?', id).login, 'Você já possui uma conta.')
    check(!get('SELECT id FROM players WHERE login=?', login), 'Este usuário já existe. Tente outro.')
    const gender = req.body.gender === 'f' ? 'f' : 'm'
    run(
      "UPDATE players SET login=?,salt=?,pw=?,pw_version=2,gender=?,avatar=?,name=CASE WHEN name LIKE 'Visitante %' THEN ? ELSE name END WHERE id=?",
      login,
      salt,
      pw,
      gender,
      classicForProfile(null, gender),
      login,
      id,
    )
    if (!avatars.getConfig(id)) avatars.equip(id, defaultAvatarForGender(gender))
  } else {
    check(mode === 'login' && acc && timingSafeEqual(pw, acc.pw), 'Usuário ou senha incorretos.', 401)
    id = acc.id
    if (acc.pw_version === 1) {
      const newSalt = token()
      check(
        run(
          'UPDATE players SET salt=?,pw=?,pw_version=2 WHERE id=? AND salt=?',
          newSalt,
          await passwordKey(password, newSalt),
          id,
          salt,
        ).changes === 1,
        'A conta foi atualizada.',
        401,
      )
    }
  }
  if (mode === 'login' && acc.pw_version !== 1)
    check(get('SELECT 1 FROM players WHERE id=? AND salt=?', id, salt), 'A conta foi atualizada.', 401)
  check(run('DELETE FROM sessions WHERE key=?', req.key).changes === 1, 'Sessão encerrada.', 401)
  session(res, id)
  res.json(profile(id))
})
app.post('/api/logout', (req, res) => {
  run('DELETE FROM sessions WHERE key=?', req.key)
  res.clearCookie('jogae_id', { path: '/api' })
  res.json({ ok: true })
})
app.post('/api/logout-all', (req, res) => {
  run('DELETE FROM sessions WHERE player=?', req.uid)
  res.clearCookie('jogae_id', { path: '/api' })
  res.json({ ok: true })
})
app.post('/api/favorite', (req, res) => {
  const { id } = req.body
  check(typeof id === 'string' && Object.hasOwn(byId, id))
  const f = profile(req.uid).favorites
  run(
    'UPDATE players SET favorites=? WHERE id=?',
    JSON.stringify(f.includes(id) ? f.filter((g) => g !== id) : [...f, id]),
    req.uid,
  )
  res.json(profile(req.uid))
})
app.get('/api/history', (req, res) => {
  res.json(
    all('SELECT game,outcome,stamp,points FROM scores WHERE player=? ORDER BY stamp DESC LIMIT 30', req.uid),
  )
})
app.get('/api/ranking', (req, res) => {
  limit('rank:' + req.uid, 60)
  const game = typeof req.query.game === 'string' ? req.query.game : ''
  const period = req.query.period === 'all' ? 0 : monday()
  const rows = all(
    `WITH totals AS (
      SELECT player, sum(points) AS points, sum(outcome='win') AS wins, count(*) AS matches
      FROM scores WHERE stamp>=? AND (?='' OR game=?) GROUP BY player
    ), ranks AS (
      SELECT row_number() OVER(ORDER BY t.points DESC,t.wins DESC,p.id) AS place,
        p.name,p.avatar,p.id,t.points,t.wins,t.matches
      FROM totals t JOIN players p ON t.player=p.id
    ) SELECT * FROM ranks WHERE place<=50 OR id=? ORDER BY place`,
    period,
    game,
    game,
    req.uid,
  )
  res.json(
    rows.map((p) => ({
      ...p,
      frame: store.summary(p.id).frame,
      avatarConfig: avatars.getConfig(p.id),
      vipTier: clubSuite?.getVip?.(p.id)?.id || null,
      level: progression.getProgression(p.id).level,
      winRate: p.matches ? Math.round((p.wins / p.matches) * 100) : 0,
    })),
  )
})

function award(r, id, won) {
  const mult = Number(clubSuite.getVip(id)?.bonusMult?.replace('x', '').replace(',', '.')) || 1
  return won && r.settings?.ranked !== false ? Math.round(byId[r.game].points * mult) : 0
}
function save(r) {
  const s = r.state
  if (!s || s.winner === undefined || r.saved) return
  store.atomic(() => {
    store.settle(r)
    if (r.settings?.ranked === false) return
    for (const [i, id] of r.players.entries()) {
      if (!id) continue
      const outcome = s.winner === -1 ? 'draw' : s.winner === i % 2 ? 'win' : 'loss'
      const points = award(r, id, outcome === 'win')
      run('INSERT OR IGNORE INTO scores VALUES(?,?,?,?,?,?)', r.uuid, id, r.game, outcome, points, Date.now())
      progression.addXp(id, r.game, outcome === 'win' ? 60 : outcome === 'draw' ? 35 : 20)
    }
  })
  r.saved = true
}
function send(r, req, res) {
  const me = r.players.indexOf(req.uid)
  check(me >= 0, 'Essa sala é privada.', 403)
  progress(r)
  const s = r.state
  save(r)
  const names = r.players.map((id, i) =>
    id
      ? identity(id)
      : r.state
        ? { name: ['', 'Robô Jota', 'Robô Lia', 'Robô Max'][i], avatar: [0, 3, 2, 4][i], robot: true }
        : null,
  )
  res.json({
    pairs: r.pairs,
    variant: r.variant,
    settings: r.settings,
    series: r.series,
    until: r.until,
    now: Date.now(),
    seat: me,
    id: r.invite ? r.code : undefined,
    hall: r.hall,
    tableNo: r.tableNo,
    stake: r.settings?.stake || 0,
    turnSec: r.settings?.seconds || 0,
    targetPoints: r.settings?.goal || 0,
    ranked: r.settings?.ranked !== false,
    points: award(r, req.uid, s?.winner === me % 2),
    ...access.info(r, req.uid),
    game: r.game,
    code: r.code,
    invite: r.invite,
    players: names,
    state: s ? view(s, me) : null,
  })
}
function find(req, member = true) {
  check(/^[A-Z2-9]{6}$/.test(req.params.code), 'Código inválido.', 404)
  const r = rooms.get(req.params.code)
  check(r, 'Sala encerrada ou código inválido.', 404)
  if (member) check(r.players.includes(req.uid), 'Você não está nessa sala.', 403)
  return r
}
app.post('/api/match', (req, res) => {
  limit('start:' + req.uid, 50)
  const { id, invite = false, pairs = false } = req.body
  const variant = req.body.variant === undefined && id === 'buraco' ? 'aberto' : req.body.variant
  check(
    variant === undefined ||
      (id === 'buraco' && typeof variant === 'string' && Object.hasOwn(variants, variant)),
    'Modalidade inválida.',
  )
  check(typeof id === 'string' && Object.hasOwn(byId, id))
  check(typeof invite === 'boolean' && (!invite || byId[id].room), 'Este jogo é individual.')
  check(typeof pairs === 'boolean' && (!pairs || byId[id].pairs), 'Esta modalidade não oferece duplas.')
  let key = code()
  while (rooms.has(key)) key = code()
  const config = halls.settings(req.body, id, invite, req.body.only, req.uid)
  const r = {
    game: id,
    settings: config,
    hall: config?.hall,
    tableNo: config?.number,
    uuid: token(),
    code: key,
    pairs,
    variant,
    players: pairs
      ? [req.uid, null, null, null]
      : invite || byId[id].players === 2
        ? [req.uid, null]
        : [req.uid],
    updated: Date.now(),
    invite,
    state: invite ? null : start(id, false, pairs, variant),
  }
  check(rooms.size < 3000, 'Muitas partidas ativas. Tente novamente em instantes.', 503)
  if (invite) access.init(r, req.body.only)
  rooms.set(key, r)
  if (r.hall && !config.private) realtime.broadcast('tables:update', { hall: r.hall })
  send(r, req, res)
})
function join(req, res, publicTable = false) {
  limit('join:' + req.uid, 24)
  limit('join-ip:' + req.ip, 100)
  const r = publicTable ? halls.lookup(req) : find(req, false)
  check(r.invite, 'Essa sala é individual.')
  if (!r.players.includes(req.uid)) {
    access.allowed(r, req.uid)
    if (r.settings?.stake) {
      if (req.body.confirmStake !== r.settings.stake)
        return res.json({
          offer: true,
          game: r.game,
          code: r.code,
          pairs: r.pairs,
          variant: r.variant,
          settings: r.settings,
          host: identity(r.players[0]),
        })
      check(
        store.summary(req.uid).chips >= r.settings.stake,
        'Saldo de teste insuficiente para esta mesa.',
        409,
      )
    }
    return res.json(access.request(r, req.uid))
  }
  send(r, req, res)
}
app.post('/api/match/:code/join', (req, res) => join(req, res))
app.post('/api/tables/:ref/join', (req, res) => join(req, res, true))
app.post('/api/match/:code/manage', (req, res) => {
  limit('manage:' + req.uid, 60)
  const r = find(req)
  const closed = access.manage(r, req.uid, req.body, (room) => {
    store.reserve(room)
    beginRound(room)
    room.requests.clear()
    room.invites.clear()
    room.updated = Date.now()
  })
  if (r.hall && !r.settings.private) realtime.broadcast('tables:update', { hall: r.hall })
  if (closed) return res.json({ closed: true })
  send(r, req, res)
})
app.get('/api/match/:code', (req, res) => {
  const r = find(req, false)
  if (!r.players.includes(req.uid)) {
    check(r.invite && r.requests.has(req.uid), 'O pedido foi encerrado ou recusado.', 403)
    return res.json(access.pending(r, req.uid))
  }
  send(r, req, res)
})
app.post('/api/match/:code', (req, res) => {
  limit('actions:' + req.uid, 360)
  const r = find(req)
  progress(r)
  save(r)
  const s = r.state
  check(!r.saved, 'A partida foi encerrada.', 409)
  check(s, 'Aguarde o outro jogador.')
  const { action, revision } = req.body
  const prior = s.turn
  check(
    revision === s.revision && play(s, r.players.indexOf(req.uid), action),
    'Essa jogada não está mais disponível.',
    409,
  )
  delete s.timedOut
  afterAction(r, prior)
  send(r, req, res)
})
app.post('/api/match/:code/leave', (req, res) => {
  const r = find(req, false)
  if (r.requests?.has(req.uid)) {
    r.requests.delete(req.uid)
    return res.json({ ok: true })
  }
  check(r.players.includes(req.uid), 'Você não está nessa sala.', 403)
  check(
    !req.body.waiting || !r.state || r.saved,
    'A partida acabou de começar. Confirme se deseja sair.',
    409,
  )
  if (!r.state && r.players[0] !== req.uid) {
    r.players[r.players.indexOf(req.uid)] = null
  } else if (!r.state || !r.invite) drop(r)
  else if (!r.saved) {
    const s = r.state
    s.note = 'O outro jogador saiu da sala.'
    s.winner = 1 - (r.players.indexOf(req.uid) % 2)
    s.revision++
    save(r)
  }
  res.json({ ok: true })
})
app.use('/api', (_, res) => res.status(404).json({ error: 'Caminho inválido.' }))
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err)
  if (!err.status) console.error('Erro interno', err.name, err.code || '')
  if (err.type) return res.status(err.status || 400).json({ error: 'Formato ou tamanho inválido.' })
  res
    .status(err.status || 500)
    .json({ error: err.status ? err.message : 'Não foi possível concluir a ação.' })
})
if (process.argv.includes('--dev')) {
  const { createServer } = await import('vite')
  const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'spa' })
  app.use(vite.middlewares)
} else {
  app.use(express.static('dist'))
  app.get('/{*splat}', (_, res) => res.sendFile('index.html', { root: 'dist' }))
}
httpServer.listen(
  Number(process.env.PORT || 3000),
  process.argv.includes('--dev') ? '127.0.0.1' : '0.0.0.0',
  () => console.log('Jogaê no ar na porta ' + (process.env.PORT || 3000)),
)
let stopping = false
async function shutdown() {
  if (stopping) return
  stopping = true
  setTimeout(() => process.exit(1), 9500).unref()
  realtime.close()
  httpServer.close(async () => {
    await pgBridge.close()
    db.close()
    process.exit(0)
  })
}
process.on('SIGTERM', shutdown)
process.on('SIGINT', shutdown)
