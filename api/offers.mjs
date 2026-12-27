import { randomUUID, timingSafeEqual } from 'node:crypto'

function getAdminPin() {
  const secret = process.env.ADMIN_PIN?.trim() || ''
  return secret.length >= 16 ? secret : ''
}

function pinMatches(incoming) {
  const expected = getAdminPin()
  if (!incoming || !expected) return false
  const a = Buffer.from(String(incoming).trim())
  const b = Buffer.from(expected)
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}

export function initOffersSchema(db, get, run) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS special_offers (
      id TEXT PRIMARY KEY,
      badge TEXT NOT NULL DEFAULT 'OFERTA ESPECIAL',
      headline TEXT NOT NULL,
      subtitle TEXT NOT NULL DEFAULT '',
      chips INTEGER NOT NULL,
      bonus_pct INTEGER NOT NULL DEFAULT 0,
      cents INTEGER NOT NULL,
      active INTEGER NOT NULL DEFAULT 1,
      show_popup INTEGER NOT NULL DEFAULT 1,
      expires_at INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    );
  `)
  const count = get('SELECT count(*) AS n FROM special_offers')
  if (!count || count.n === 0) {
    const now = Date.now()
    run(
      `INSERT INTO special_offers
       (id, badge, headline, subtitle, chips, bonus_pct, cents, active, show_popup, expires_at, created_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      'launch-2615',
      'OFERTA ESPECIAL • 2× DOBRO',
      'DOBRO DE FICHAS!',
      '2× mais fichas pelo mesmo preço em todos os pacotes!',
      13132200,
      200,
      2399,
      1,
      1,
      now + 72 * 3600000,
      now,
    )
  } else {
    // Atualiza oferta inicial antiga de 250 mil para a escala milionária 2x
    run(
      `UPDATE special_offers
       SET badge=?, headline=?, subtitle=?, chips=?, bonus_pct=?, cents=?
       WHERE id='launch-2615' AND chips=250000`,
      'OFERTA ESPECIAL • 2× DOBRO',
      'DOBRO DE FICHAS!',
      '2× mais fichas pelo mesmo preço em todos os pacotes!',
      13132200,
      200,
      2399,
    )
  }
}

function serializeOffer(r) {
  return {
    id: r.id,
    badge: r.badge,
    headline: r.headline,
    subtitle: r.subtitle,
    chips: r.chips,
    bonusPct: r.bonus_pct,
    cents: r.cents,
    priceBRL: Number((r.cents / 100).toFixed(2)),
    active: Boolean(r.active),
    showPopup: Boolean(r.show_popup),
    expiresAt: r.expires_at,
    createdAt: r.created_at,
  }
}

export function setupOffers({ app, db, get, run, all, limit, check, broadcast, store }) {
  initOffersSchema(db, get, run)

  // Public: active non-expired offers
  app.get('/api/offers/active', (_req, res) => {
    if (!store.enabled) return res.json({ offers: [] })
    const now = Date.now()
    const rows = all(
      `SELECT * FROM special_offers
       WHERE active=1 AND (expires_at=0 OR expires_at>?)
       ORDER BY show_popup DESC, created_at DESC`,
      now,
    )
    res.json({ offers: rows.map(serializeOffer) })
  })

  // Admin PIN check helper
  function requireAdmin(req) {
    check(getAdminPin(), 'O painel de ofertas está desativado.', 403)
    limit('admin_offers:' + req.ip, 45)
    if (!pinMatches(req.get('x-admin-pin'))) limit('pin-failed:' + req.ip, 6, 300000)
    const pin = req.get('x-admin-pin') || ''
    check(pinMatches(pin), 'PIN de administrador incorreto.', 401)
  }

  app.get('/api/admin/offers', (req, res) => {
    requireAdmin(req)
    const rows = all('SELECT * FROM special_offers ORDER BY created_at DESC')
    res.json({
      offers: rows.map(serializeOffer),
      customPinConfigured: Boolean((process.env.ADMIN_PIN || '').trim()),
    })
  })

  app.post('/api/admin/offers', (req, res) => {
    requireAdmin(req)
    const {
      badge = 'OFERTA ESPECIAL',
      headline,
      subtitle = 'Mais fichas pelo mesmo preço!',
      chips,
      bonusPct = 0,
      priceBRL,
      hoursValid = 48,
      active = true,
      showPopup = true,
    } = req.body || {}

    const cleanHead = typeof headline === 'string' ? headline.trim().slice(0, 60) : ''
    const cleanSub = typeof subtitle === 'string' ? subtitle.trim().slice(0, 120) : ''
    const cleanBadge =
      typeof badge === 'string' && badge.trim() ? badge.trim().slice(0, 32) : 'OFERTA ESPECIAL'
    const numChips = Math.round(Number(chips) || 0)
    const numBonus = Math.max(0, Math.round(Number(bonusPct) || 0))
    const numCents = Math.round((Number(priceBRL) || 0) * 100)
    const numHours = Math.max(0, Number(hoursValid) || 0)

    check(numHours <= 8760 && numBonus <= 10000, 'Confira o prazo e o bônus.')
    check(cleanHead.length >= 2, 'Informe o título em destaque (ex: ATÉ 2615%!).')
    check(numChips >= 100 && numChips <= 2000000000, 'Quantidade de fichas inválida.')
    check(numCents >= 500 && numCents <= 1000000, 'Preço deve ficar entre R$ 5,00 e R$ 10.000,00.')

    const id = 'of-' + randomUUID().slice(0, 8)
    const now = Date.now()
    const expiresAt = numHours > 0 ? now + Math.round(numHours * 3600000) : 0

    run(
      `INSERT INTO special_offers
       (id, badge, headline, subtitle, chips, bonus_pct, cents, active, show_popup, expires_at, created_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      id,
      cleanBadge,
      cleanHead,
      cleanSub,
      numChips,
      numBonus,
      numCents,
      active ? 1 : 0,
      showPopup ? 1 : 0,
      expiresAt,
      now,
    )
    broadcast?.('offers:updated', { id })
    const row = get('SELECT * FROM special_offers WHERE id=?', id)
    res.json({ ok: true, offer: serializeOffer(row) })
  })

  app.post('/api/admin/offers/:id/update', (req, res) => {
    requireAdmin(req)
    const existing = get('SELECT * FROM special_offers WHERE id=?', req.params.id)
    check(existing, 'Oferta não encontrada.', 404)

    const b = req.body || {}
    if (b.extendHours !== undefined)
      check(Number.isFinite(b.extendHours) && b.extendHours > 0 && b.extendHours <= 8760, 'Prazo inválido.')
    const active = b.active !== undefined ? (b.active ? 1 : 0) : existing.active
    const showPopup = b.showPopup !== undefined ? (b.showPopup ? 1 : 0) : existing.show_popup
    const expiresAt =
      b.extendHours !== undefined
        ? Date.now() + Math.max(1, Number(b.extendHours) || 24) * 3600000
        : existing.expires_at

    run(
      'UPDATE special_offers SET active=?, show_popup=?, expires_at=? WHERE id=?',
      active,
      showPopup,
      expiresAt,
      existing.id,
    )
    broadcast?.('offers:updated', { id: existing.id })
    const row = get('SELECT * FROM special_offers WHERE id=?', existing.id)
    res.json({ ok: true, offer: serializeOffer(row) })
  })

  app.post('/api/admin/offers/:id/delete', (req, res) => {
    requireAdmin(req)
    run('DELETE FROM special_offers WHERE id=?', req.params.id)
    broadcast?.('offers:updated', { id: req.params.id })
    res.json({ ok: true })
  })
}
