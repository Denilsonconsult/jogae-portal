import { randomUUID, timingSafeEqual } from 'node:crypto'
import express from 'express'
import { packs, methods } from '../src/shop-data.mjs'

const BILLING_MAP = {
  pix: 'PIX',
  boleto: 'BOLETO',
  card: 'CREDIT_CARD',
  paypal: 'UNDEFINED',
}

function getConfig() {
  const apiKey = (process.env.ASAAS_API_KEY || '').trim()
  const webhookToken = (process.env.ASAAS_WEBHOOK_TOKEN || '').trim()
  const envFlag = (process.env.ASAAS_ENV || '').trim().toLowerCase()
  const isProd = envFlag === 'production' || (envFlag !== 'sandbox' && apiKey.startsWith('$aact_prod'))
  const baseUrl = isProd ? 'https://api.asaas.com/v3' : 'https://api-sandbox.asaas.com/v3'
  return { enabled: Boolean(apiKey), apiKey, webhookToken, env: isProd ? 'production' : 'sandbox', baseUrl }
}

function safeEqual(a, b) {
  if (!a || !b) return false
  const ba = Buffer.from(String(a))
  const bb = Buffer.from(String(b))
  if (ba.length !== bb.length) return false
  return timingSafeEqual(ba, bb)
}

function dueDatePlus(days = 2) {
  const d = new Date(Date.now() + days * 86400000 - 3 * 3600000)
  return d.toISOString().slice(0, 10)
}

async function asaasFetch(cfg, path, { method = 'GET', body } = {}) {
  const headers = {
    accept: 'application/json',
    access_token: cfg.apiKey,
    'User-Agent': 'JogaePortal/3.1',
  }
  if (body !== undefined) headers['content-type'] = 'application/json'
  const res = await fetch(cfg.baseUrl + path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  const text = await res.text()
  let data = {}
  try {
    data = text ? JSON.parse(text) : {}
  } catch {
    data = { raw: text }
  }
  if (!res.ok) {
    const msg = data?.errors?.[0]?.description || data?.message || 'Erro ao comunicar com o Asaas.'
    throw Object.assign(new Error(msg), { status: res.status >= 400 && res.status < 500 ? 400 : 502 })
  }
  return data
}

export function initAsaasSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS asaas_customers (
      player INTEGER PRIMARY KEY REFERENCES players(id),
      customer_id TEXT NOT NULL,
      name TEXT,
      cpf_cnpj TEXT,
      email TEXT
    );
    CREATE TABLE IF NOT EXISTS asaas_orders (
      id TEXT PRIMARY KEY,
      asaas_id TEXT UNIQUE NOT NULL,
      player INTEGER NOT NULL REFERENCES players(id),
      package TEXT NOT NULL,
      method TEXT NOT NULL,
      chips INTEGER NOT NULL,
      cents INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      invoice_url TEXT,
      pix_qr TEXT,
      pix_copy TEXT,
      boleto_line TEXT,
      stamp INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS asaas_webhook_events (
      event_id TEXT PRIMARY KEY,
      payment_id TEXT,
      event TEXT,
      stamp INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS asaas_orders_owner ON asaas_orders(player, stamp DESC);
  `)
}

export function creditAsaasOrder({ db, get, run, asaasId, broadcast, syncPg }) {
  db.exec('BEGIN IMMEDIATE')
  try {
    const row = get('SELECT * FROM asaas_orders WHERE asaas_id=?', asaasId)
    if (!row) {
      db.exec('COMMIT')
      return null
    }
    if (row.status === 'approved') {
      db.exec('COMMIT')
      return row
    }
    run("UPDATE asaas_orders SET status='approved' WHERE asaas_id=?", asaasId)
    run(
      'INSERT OR IGNORE INTO demo_ledger VALUES (?,?,?,?,?)',
      'asaas:' + asaasId,
      row.player,
      row.chips,
      'Compra Asaas (' + (methods[row.method] || row.method) + ')',
      Date.now(),
    )
    db.exec('COMMIT')
    broadcast?.('wallet:updated', { player: row.player, chips: row.chips })
    syncPg?.()
    return { ...row, status: 'approved' }
  } catch (e) {
    db.exec('ROLLBACK')
    throw e
  }
}

export function mountAsaasWebhook({ app, db, get, run, broadcast, syncPg }) {
  initAsaasSchema(db)
  app.post('/webhooks/asaas', express.json({ limit: '64kb' }), (req, res) => {
    const cfg = getConfig()
    if (!cfg.enabled || !cfg.webhookToken) {
      return res.status(503).json({ error: 'Asaas webhook não configurado.' })
    }
    const incoming = req.get('asaas-access-token') || ''
    if (!safeEqual(incoming, cfg.webhookToken)) {
      return res.status(401).json({ error: 'Token de webhook inválido.' })
    }
    const { id: eventId, event, payment } = req.body || {}
    const paymentId = payment?.id
    if (!event || !paymentId) return res.status(200).json({ ok: true, ignored: true })

    // Idempotência por eventId
    if (eventId) {
      const seen = get('SELECT event_id FROM asaas_webhook_events WHERE event_id=?', String(eventId))
      if (seen) return res.status(200).json({ ok: true, duplicate: true })
      run(
        'INSERT OR IGNORE INTO asaas_webhook_events VALUES (?,?,?,?)',
        String(eventId),
        String(paymentId),
        String(event),
        Date.now(),
      )
    }

    if (event === 'PAYMENT_RECEIVED' || event === 'PAYMENT_CONFIRMED') {
      creditAsaasOrder({ db, get, run, asaasId: String(paymentId), broadcast, syncPg })
    } else if (event === 'PAYMENT_OVERDUE') {
      run("UPDATE asaas_orders SET status='expired' WHERE asaas_id=? AND status='pending'", String(paymentId))
    } else if (event === 'PAYMENT_DELETED' || event === 'PAYMENT_REFUNDED') {
      run("UPDATE asaas_orders SET status='cancelled' WHERE asaas_id=? AND status='pending'", String(paymentId))
    }

    return res.status(200).json({ ok: true })
  })
}

export function setupAsaasRoutes({ app, db, get, run, all, limit, check, broadcast, syncPg }) {
  initAsaasSchema(db)

  app.get('/api/payments/asaas/status', (_req, res) => {
    const cfg = getConfig()
    res.json({ enabled: cfg.enabled, env: cfg.env })
  })

  app.post('/api/payments/asaas/checkout', async (req, res, next) => {
    try {
      const cfg = getConfig()
      check(cfg.enabled, 'Pagamentos Asaas ainda não foram configurados.', 503)
      limit('asaas_checkout:' + req.uid, 12)

      const { pack, method, name, cpfCnpj, email } = req.body || {}
      let p = packs.find((v) => v.id === pack)
      if (!p && typeof pack === 'string' && pack.startsWith('offer:')) {
        const offerId = pack.slice(6)
        const off = get(
          'SELECT * FROM special_offers WHERE id=? AND active=1 AND (expires_at=0 OR expires_at>?)',
          offerId,
          Date.now(),
        )
        if (off) {
          p = { id: 'offer:' + off.id, chips: off.chips, cents: off.cents, label: off.headline }
        }
      }
      check(p, 'Pacote ou oferta de fichas inválida ou expirada.')
      check(typeof method === 'string' && Object.hasOwn(BILLING_MAP, method), 'Forma de pagamento inválida.')

      const cleanName = typeof name === 'string' ? name.trim() : ''
      const cleanDoc = typeof cpfCnpj === 'string' ? cpfCnpj.replace(/\D/g, '') : ''
      const cleanEmail = typeof email === 'string' ? email.trim() : ''
      check(cleanName.length >= 3 && cleanName.length <= 80, 'Informe seu nome completo.')
      check(cleanDoc.length === 11 || cleanDoc.length === 14, 'Informe um CPF (11 dígitos) ou CNPJ (14 dígitos) válido.')

      // Criar ou reaproveitar cliente no Asaas
      let cust = get('SELECT * FROM asaas_customers WHERE player=?', req.uid)
      let customerId = cust?.customer_id
      if (!customerId || cust.cpf_cnpj !== cleanDoc) {
        const created = await asaasFetch(cfg, '/customers', {
          method: 'POST',
          body: {
            name: cleanName,
            cpfCnpj: cleanDoc,
            email: cleanEmail || undefined,
            externalReference: 'jogae_player_' + req.uid,
          },
        })
        customerId = created.id
        run(
          `INSERT INTO asaas_customers (player, customer_id, name, cpf_cnpj, email)
           VALUES (?,?,?,?,?)
           ON CONFLICT(player) DO UPDATE SET customer_id=excluded.customer_id, name=excluded.name, cpf_cnpj=excluded.cpf_cnpj, email=excluded.email`,
          req.uid,
          customerId,
          cleanName,
          cleanDoc,
          cleanEmail,
        )
      }

      const orderId = randomUUID()
      const billingType = BILLING_MAP[method]
      const value = Number((p.cents / 100).toFixed(2))
      const payment = await asaasFetch(cfg, '/payments', {
        method: 'POST',
        body: {
          customer: customerId,
          billingType,
          value,
          dueDate: dueDatePlus(2),
          description: `Jogaê — ${p.chips.toLocaleString('pt-BR')} fichas`,
          externalReference: orderId,
        },
      })

      let pixQr = null
      let pixCopy = null
      let boletoLine = null

      if (billingType === 'PIX') {
        try {
          const qr = await asaasFetch(cfg, `/payments/${payment.id}/pixQrCode`)
          pixQr = qr.encodedImage || null
          pixCopy = qr.payload || null
        } catch (err) {
          console.error('Aviso QR Code Pix:', err.message)
        }
      } else if (billingType === 'BOLETO') {
        try {
          const field = await asaasFetch(cfg, `/payments/${payment.id}/identificationField`)
          boletoLine = field.identificationField || null
        } catch {}
      }

      const invoiceUrl = payment.invoiceUrl || payment.bankSlipUrl || null
      run(
        `INSERT INTO asaas_orders
         (id, asaas_id, player, package, method, chips, cents, status, invoice_url, pix_qr, pix_copy, boleto_line, stamp)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        orderId,
        payment.id,
        req.uid,
        p.id,
        method,
        p.chips,
        p.cents,
        'pending',
        invoiceUrl,
        pixQr,
        pixCopy,
        boletoLine,
        Date.now(),
      )

      res.json({
        id: orderId,
        asaasId: payment.id,
        method,
        chips: p.chips,
        cents: p.cents,
        status: 'pending',
        invoiceUrl,
        pixQr,
        pixCopy,
        boletoLine,
        env: cfg.env,
      })
    } catch (err) {
      next(err)
    }
  })

  app.get('/api/payments/asaas/order/:id', async (req, res, next) => {
    try {
      const cfg = getConfig()
      const row = get('SELECT * FROM asaas_orders WHERE id=? AND player=?', req.params.id, req.uid)
      check(row, 'Pedido não encontrado.', 404)

      if (row.status === 'pending' && cfg.enabled) {
        try {
          const live = await asaasFetch(cfg, `/payments/${row.asaas_id}`)
          if (live.status === 'RECEIVED' || live.status === 'CONFIRMED' || live.status === 'RECEIVED_IN_CASH') {
            creditAsaasOrder({ db, get, run, asaasId: row.asaas_id, broadcast, syncPg })
            row.status = 'approved'
          } else if (live.status === 'OVERDUE') {
            run("UPDATE asaas_orders SET status='expired' WHERE id=?", row.id)
            row.status = 'expired'
          } else if (live.status === 'REFUNDED') {
            run("UPDATE asaas_orders SET status='cancelled' WHERE id=?", row.id)
            row.status = 'cancelled'
          }
        } catch {}
      }

      res.json({
        id: row.id,
        asaasId: row.asaas_id,
        method: row.method,
        chips: row.chips,
        cents: row.cents,
        status: row.status,
        invoiceUrl: row.invoice_url,
        pixQr: row.pix_qr,
        pixCopy: row.pix_copy,
        boletoLine: row.boleto_line,
      })
    } catch (err) {
      next(err)
    }
  })
}
