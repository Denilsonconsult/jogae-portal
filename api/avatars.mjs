import { randomUUID } from 'node:crypto'
import {
  AVATAR_CATALOG,
  AVATAR_BY_ID,
  DEFAULT_AVATAR_CONFIG,
  BG_OPTIONS,
} from '../src/avatar-catalog.mjs'

const ALLOWED_BGS = new Set(BG_OPTIONS.map((b) => b.id))
const SLOTS = ['skin', 'eyes', 'face', 'hair', 'outfit', 'accessory', 'costume']

export function setupAvatars({ app, db, get, all, run, limit, check }) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS avatar_wardrobe (
      player INTEGER REFERENCES players(id),
      item_id TEXT NOT NULL,
      stamp INTEGER NOT NULL,
      PRIMARY KEY(player, item_id)
    );
    CREATE TABLE IF NOT EXISTS avatar_loadout (
      player INTEGER PRIMARY KEY REFERENCES players(id),
      config TEXT NOT NULL
    );
  `)

  function getOwnedSet(playerId) {
    const owned = new Set(AVATAR_CATALOG.filter((i) => i.price === 0).map((i) => i.id))
    const rows = all('SELECT item_id FROM avatar_wardrobe WHERE player=?', playerId)
    for (const r of rows) owned.add(r.item_id)
    return owned
  }

  function getConfig(playerId) {
    const row = get('SELECT config FROM avatar_loadout WHERE player=?', playerId)
    if (!row?.config) return null
    try {
      const parsed = JSON.parse(row.config)
      return { ...DEFAULT_AVATAR_CONFIG, ...parsed }
    } catch {
      return null
    }
  }

  function getBalance(playerId) {
    const r = get('SELECT coalesce(sum(amount),0) AS bal FROM demo_ledger WHERE player=?', playerId)
    return Math.max(0, r?.bal || 0)
  }

  app.get('/api/avatars', (req, res) => {
    const owned = Array.from(getOwnedSet(req.uid))
    const config = getConfig(req.uid) || { ...DEFAULT_AVATAR_CONFIG }
    res.json({
      totalItems: AVATAR_CATALOG.length,
      owned,
      config,
      balance: getBalance(req.uid),
    })
  })

  app.post('/api/avatars/buy', (req, res) => {
    limit('avatar-buy:' + req.uid, 40)
    const { itemId } = req.body || {}
    const item = AVATAR_BY_ID.get(itemId)
    check(Boolean(item), 'Peça de avatar não encontrada.', 404)

    const ownedSet = getOwnedSet(req.uid)
    check(!ownedSet.has(item.id), 'Você já possui esta peça no seu armário.', 409)

    const currentBal = getBalance(req.uid)
    check(currentBal >= item.price, 'Fichas insuficientes. Adquira um pacote na Loja de Fichas!', 402)

    const currentConfig = getConfig(req.uid) || { ...DEFAULT_AVATAR_CONFIG }
    const nextConfig = { ...currentConfig, [item.slot]: item.id }
    if (item.slot === 'outfit') nextConfig.costume = 'costume_none'

    db.exec('BEGIN IMMEDIATE')
    try {
      const balAgain = getBalance(req.uid)
      check(balAgain >= item.price, 'Fichas insuficientes.', 402)
      run(
        'INSERT INTO demo_ledger VALUES (?,?,?,?,?)',
        randomUUID(),
        req.uid,
        -item.price,
        `Avatar: ${item.name}`,
        Date.now(),
      )
      run(
        'INSERT OR IGNORE INTO avatar_wardrobe (player, item_id, stamp) VALUES (?,?,?)',
        req.uid,
        item.id,
        Date.now(),
      )
      run(
        'INSERT INTO avatar_loadout (player, config) VALUES (?,?) ON CONFLICT(player) DO UPDATE SET config=excluded.config',
        req.uid,
        JSON.stringify(nextConfig),
      )
      db.exec('COMMIT')
    } catch (e) {
      db.exec('ROLLBACK')
      throw e
    }

    res.json({
      ok: true,
      item,
      owned: Array.from(getOwnedSet(req.uid)),
      config: nextConfig,
      balance: getBalance(req.uid),
    })
  })

  app.post('/api/avatars/equip', (req, res) => {
    limit('avatar-equip:' + req.uid, 80)
    const incoming = req.body?.config
    check(incoming && typeof incoming === 'object', 'Configuração de avatar inválida.')

    const ownedSet = getOwnedSet(req.uid)
    const next = { ...DEFAULT_AVATAR_CONFIG }

    for (const slot of SLOTS) {
      if (typeof incoming[slot] === 'string') {
        const item = AVATAR_BY_ID.get(incoming[slot])
        if (!item || item.slot !== slot) continue
        check(ownedSet.has(item.id), `Compre "${item.name}" antes de equipar.`)
        next[slot] = item.id
      }
    }
    if (typeof incoming.bg === 'string' && ALLOWED_BGS.has(incoming.bg)) {
      next.bg = incoming.bg
    }
    if (incoming.gender === 'f' || incoming.gender === 'm') {
      next.gender = incoming.gender
    }

    run(
      'INSERT INTO avatar_loadout (player, config) VALUES (?,?) ON CONFLICT(player) DO UPDATE SET config=excluded.config',
      req.uid,
      JSON.stringify(next),
    )

    res.json({ ok: true, config: next })
  })

  return { getConfig }
}
