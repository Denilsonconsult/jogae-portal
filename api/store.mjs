import { randomUUID } from 'node:crypto'
import { packs, methods, frames } from '../src/shop-data.mjs'

// Simulador isolado. Os créditos de teste não pertencem a uma carteira financeira.
export function setupStore({ app, db, run, all, get, limit, check }) {
  db.exec(`
 CREATE TEMP TABLE demo_hold(match TEXT, player INTEGER, amount INTEGER CHECK(amount>0), PRIMARY KEY(match, player));
 CREATE INDEX demo_held_by ON demo_hold(player);
 CREATE TABLE IF NOT EXISTS demo_orders(
  id TEXT PRIMARY KEY, player INTEGER NOT NULL REFERENCES players(id),
  request TEXT NOT NULL, package TEXT NOT NULL, method TEXT NOT NULL,
  chips INTEGER NOT NULL CHECK(chips>0), cents INTEGER NOT NULL CHECK(cents>0),
  status TEXT NOT NULL CHECK(status IN ('pending','approved','cancelled','declined','expired')),
  stamp INTEGER NOT NULL, UNIQUE(player,request)
 );
 CREATE TABLE IF NOT EXISTS demo_ledger(
   id TEXT PRIMARY KEY, player INTEGER NOT NULL REFERENCES players(id),
   amount INTEGER NOT NULL, label TEXT NOT NULL, stamp INTEGER NOT NULL
 );
 CREATE TABLE IF NOT EXISTS demo_frames(
  player INTEGER REFERENCES players(id), frame TEXT NOT NULL, PRIMARY KEY(player,frame)
 );
 CREATE TABLE IF NOT EXISTS demo_equipped(player INTEGER PRIMARY KEY REFERENCES players(id),frame TEXT NOT NULL);
 CREATE INDEX IF NOT EXISTS ledger_owner ON demo_ledger(player,stamp DESC);
 CREATE INDEX IF NOT EXISTS orders_owner ON demo_orders(player,stamp DESC);
 `)
  const enabled =
    process.env.STORE_MODE === 'demo' || (!process.env.STORE_MODE && process.env.NODE_ENV !== 'production')
  function style(uid) {
    const frame = (enabled && get('SELECT frame FROM demo_equipped WHERE player=?', uid)?.frame) || 'basic'
    return { frame }
  }
  function summary(uid) {
    if (!enabled) return { chips: 0, ...style(uid), demo: false }
    const held = get('SELECT coalesce(sum(amount),0) AS held FROM demo_hold WHERE player=?', uid).held
    const chips =
      get('SELECT coalesce(sum(amount),0) AS chips FROM demo_ledger WHERE player=?', uid).chips - held
    return { chips, held, ...style(uid), demo: true }
  }
  function atomic(fn) {
    db.exec('BEGIN IMMEDIATE')
    try {
      const result = fn()
      db.exec('COMMIT')
      return result
    } catch (e) {
      db.exec('ROLLBACK')
      throw e
    }
  }
  const order = (uid, id) =>
    get('SELECT id,method,chips,cents,status,stamp FROM demo_orders WHERE player=? AND id=?', uid, id)
  const state = (uid) => ({
    ...summary(uid),

    owned: ['basic', ...all('SELECT frame FROM demo_frames WHERE player=?', uid).map((row) => row.frame)],
    orders: all(
      'SELECT id,method,chips,cents,status,stamp FROM demo_orders WHERE player=? ORDER BY stamp DESC LIMIT 30',
      uid,
    ),
    history: all(
      'SELECT amount,label,stamp FROM demo_ledger WHERE player=? ORDER BY stamp DESC LIMIT 100',
      uid,
    ),
  })
  app.use('/api/shop', (req, res, next) => {
    check(enabled, 'O simulador está desativado.', 403)
    if (req.method === 'POST') limit('shop:' + req.uid, 40)
    run(
      "UPDATE demo_orders SET status='expired' WHERE player=? AND status='pending' AND stamp<=?",
      req.uid,
      Date.now() - 1800000,
    )
    next()
  })
  app.get('/api/shop', (req, res) => res.json(state(req.uid)))
  app.post('/api/shop/orders', (req, res) => {
    const { pack, method, request } = req.body
    const p =
      typeof pack === 'string' && pack.startsWith('offer:')
        ? get(
            'SELECT chips,cents FROM special_offers WHERE id=? AND active=1 AND (expires_at=0 OR expires_at>?)',
            pack.slice(6),
            Date.now(),
          )
        : packs.find((v) => v.id === pack)
    check(p && typeof method === 'string' && Object.hasOwn(methods, method))
    check(typeof request === 'string' && /^[\da-f-]{32,40}$/i.test(request))
    const existing = get('SELECT * FROM demo_orders WHERE player=? AND request=?', req.uid, request)
    if (existing) {
      check(existing.package === pack && existing.method === method, 'Pedido já utilizado.', 409)
      return res.json(order(req.uid, existing.id))
    }
    check(
      get("SELECT count(*) AS n FROM demo_orders WHERE player=? AND status='pending'", req.uid).n < 5,
      'Conclua ou cancele um pedido pendente no extrato.',
    )
    const id = randomUUID()
    run(
      "INSERT INTO demo_orders VALUES (?,?,?,?,?,?,?,'pending',?)",
      id,
      req.uid,
      request,
      pack,
      method,
      p.chips,
      p.cents,
      Date.now(),
    )
    res.json(order(req.uid, id))
  })
  app.post('/api/shop/orders/:id/simulate', (req, res) => {
    const { uid } = req,
      { id } = req.params,
      { decision } = req.body
    check(['approved', 'declined', 'cancelled'].includes(decision))
    const record = atomic(() => {
      const row = order(uid, id)
      check(row, 'Pedido não encontrado.', 404)
      if (row.status === decision) return row
      check(row.status === 'pending', 'Este pedido já foi finalizado ou expirou.', 409)
      run("UPDATE demo_orders SET status=? WHERE player=? AND id=? AND status='pending'", decision, uid, id)
      if (decision === 'approved')
        run(
          'INSERT INTO demo_ledger VALUES (?,?,?,?,?)',
          id,
          uid,
          row.chips,
          'Pacote via ' + methods[row.method],
          Date.now(),
        )
      return order(uid, id)
    })
    res.json({ order: record, wallet: state(uid) })
  })
  app.post('/api/shop/frame', (req, res) => {
    const { uid } = req
    const item = frames.find((f) => f.id === req.body.id)
    check(item)
    atomic(() => {
      const owns = !item.price || get('SELECT 1 FROM demo_frames WHERE player=? AND frame=?', uid, item.id)
      if (!owns) {
        check(req.body.redeem === true, 'Confirme a troca de fichas.')
        check(summary(uid).chips >= item.price, 'Saldo insuficiente.', 409)
        run('INSERT INTO demo_frames VALUES(?,?)', uid, item.id)
        run(
          'INSERT INTO demo_ledger VALUES(?,?,?,?,?)',
          randomUUID(),
          uid,
          -item.price,
          'Moldura ' + item.name,
          Date.now(),
        )
      }
      run(
        'INSERT INTO demo_equipped(player,frame) VALUES(?,?) ON CONFLICT(player) DO UPDATE SET frame=excluded.frame',
        uid,
        item.id,
      )
    })
    res.json(state(uid))
  })

  function reserve(r) {
    const amount = r.settings?.stake
    if (!amount) return
    check(enabled && r.players.every(Boolean), 'Mesas com fichas de teste exigem todos os jogadores.', 409)
    atomic(() => {
      for (const uid of r.players) {
        check(
          summary(uid).chips >= amount,
          'Um participante ficou sem saldo de teste. Confira os lugares antes de começar.',
          409,
        )
        run('INSERT INTO demo_hold VALUES(?,?,?)', r.uuid, uid, amount)
      }
    })
  }
  const release = (r) => run('DELETE FROM demo_hold WHERE match=?', r.uuid)
  function settle(r) {
    if (!r.settings?.stake) return
    const winner = r.state.winner
    if (winner !== -1) {
      for (const [seat, uid] of r.players.entries()) {
        const hold = get('SELECT amount FROM demo_hold WHERE match=? AND player=?', r.uuid, uid)
        check(hold?.amount === r.settings.stake, 'Reserva inválida.', 409)
        run(
          'INSERT INTO demo_ledger VALUES(?,?,?,?,?)',
          r.uuid + '-' + uid,
          uid,
          seat % 2 === winner ? hold.amount : -hold.amount,
          'Mesa ' + r.settings.number + ' • partida de teste',
          Date.now(),
        )
      }
    }
    release(r)
  }
  return { style, summary, enabled, reserve, release, settle, atomic }
}
