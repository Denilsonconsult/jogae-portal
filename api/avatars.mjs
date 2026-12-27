import { randomUUID } from 'node:crypto'
import {
  AVATAR_CATALOG,
  AVATAR_BY_ID,
  DEFAULT_AVATAR_CONFIG,
  normalizeAvatarConfig,
} from '../src/avatar-catalog.mjs'

const free = new Set(AVATAR_CATALOG.filter((item) => item.price === 0).map((item) => item.id))

export function setupAvatars({ app, db, get, all, run, limit, check, store }) {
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

  function owns(uid, itemId) {
    if (free.has(itemId)) return true
    return Boolean(get('SELECT 1 FROM avatar_wardrobe WHERE player=? AND item_id=?', uid, itemId))
  }

  function getConfig(uid) {
    const row = get('SELECT config FROM avatar_loadout WHERE player=?', uid)
    if (!row) return null
    try {
      return normalizeAvatarConfig(JSON.parse(row.config))
    } catch {
      return { ...DEFAULT_AVATAR_CONFIG }
    }
  }

  function equip(uid, config) {
    run(
      'INSERT INTO avatar_loadout (player, config) VALUES (?,?) ON CONFLICT(player) DO UPDATE SET config=excluded.config',
      uid,
      JSON.stringify(config),
    )
  }

  function state(uid) {
    const owned = new Set(free)
    for (const row of all('SELECT item_id FROM avatar_wardrobe WHERE player=?', uid)) {
      if (AVATAR_BY_ID.has(row.item_id)) owned.add(row.item_id)
    }
    return {
      totalItems: AVATAR_CATALOG.length,
      owned: [...owned],
      config: getConfig(uid) || { ...DEFAULT_AVATAR_CONFIG },
      balance: store.enabled ? store.summary(uid).chips : 0,
      demo: Boolean(store.enabled),
    }
  }

  app.get('/api/avatars', (req, res) => res.json(state(req.uid)))

  app.post('/api/avatars/buy', (req, res) => {
    const { uid } = req
    limit('avatar-buy:' + uid, 50)
    check(store.enabled, 'A loja de fichas está desativada no momento.', 403)
    const { itemId, items, config: nextCfg, confirm } = req.body || {}
    const id = itemId || (Array.isArray(items) ? items[0] : null)
    const item = AVATAR_BY_ID.get(id)
    check(Boolean(item), 'Avatar não encontrado na loja.', 404)
    check(confirm === item.price, 'O preço mudou. Confira o valor na loja.', 409)

    store.atomic(() => {
      check(!owns(uid, item.id), 'Este avatar já está no seu armário.', 409)
      check(store.summary(uid).chips >= item.price, 'Saldo de fichas insuficiente para a troca.', 402)
      const stamp = Date.now()
      run('INSERT OR IGNORE INTO avatar_wardrobe (player, item_id, stamp) VALUES (?,?,?)', uid, item.id, stamp)
      run(
        'INSERT INTO demo_ledger (id,player,amount,label,stamp) VALUES (?,?,?,?,?)',
        randomUUID(),
        uid,
        -item.price,
        'Avatar · ' + item.name,
        stamp,
      )
      const bg = nextCfg?.bg ?? getConfig(uid)?.bg
      equip(uid, normalizeAvatarConfig({ avatarId: item.id, bg }))
    })

    res.json({ ok: true, item, ...state(uid) })
  })

  app.post('/api/avatars/equip', (req, res) => {
    limit('avatar-equip:' + req.uid, 100)
    const incoming = req.body?.config
    check(incoming && typeof incoming === 'object' && !Array.isArray(incoming), 'Configuração inválida.')
    const cfg = normalizeAvatarConfig(incoming)
    check(owns(req.uid, cfg.avatarId), 'Adquira este avatar na loja antes de equipá-lo.', 403)
    equip(req.uid, cfg)
    res.json({ ok: true, ...state(req.uid) })
  })

  return { getConfig }
}
