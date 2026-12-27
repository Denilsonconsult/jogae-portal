import { randomUUID } from 'node:crypto'
import {
  AVATAR_CATALOG,
  AVATAR_BY_ID,
  DEFAULT_AVATAR_CONFIG,
  normalizeAvatarConfig,
  equippedItemIds,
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
    return (
      !itemId ||
      free.has(itemId) ||
      Boolean(get('SELECT 1 FROM avatar_wardrobe WHERE player=? AND item_id=?', uid, itemId))
    )
  }

  function sanitizeOwned(uid, raw) {
    const cfg = normalizeAvatarConfig(raw)
    if (!owns(uid, cfg.eyes)) cfg.eyes = DEFAULT_AVATAR_CONFIG.eyes
    if (!owns(uid, cfg.hair)) cfg.hair = DEFAULT_AVATAR_CONFIG.hair
    if (!owns(uid, cfg.outfit)) cfg.outfit = DEFAULT_AVATAR_CONFIG.outfit
    if (!owns(uid, cfg.hat)) cfg.hat = DEFAULT_AVATAR_CONFIG.hat
    if (cfg.costume && !owns(uid, cfg.costume)) cfg.costume = null
    if (!owns(uid, cfg.pet)) cfg.pet = DEFAULT_AVATAR_CONFIG.pet
    return cfg
  }

  function getConfig(uid) {
    const row = get('SELECT config FROM avatar_loadout WHERE player=?', uid)
    if (!row) return { ...DEFAULT_AVATAR_CONFIG }
    try {
      return sanitizeOwned(uid, JSON.parse(row.config))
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
      config: getConfig(uid),
      balance: store.enabled ? store.summary(uid).chips : 0,
      demo: Boolean(store.enabled),
    }
  }

  app.get('/api/avatars', (req, res) => res.json(state(req.uid)))

  app.post('/api/avatars/buy', (req, res) => {
    const { uid } = req
    limit('avatar-buy:' + uid, 40)
    check(store.enabled, 'A troca de fichas de teste está desativada.', 403)
    const { itemId, config: incomingCfg, confirm } = req.body || {}
    const item = AVATAR_BY_ID.get(itemId)
    check(Boolean(item), 'Item de avatar não encontrado na loja.', 404)
    check(confirm === item.price, 'O preço mudou. Confira o valor na loja.', 409)

    store.atomic(() => {
      check(!owns(uid, item.id), 'Este item já está no seu armário.', 409)
      check(store.summary(uid).chips >= item.price, 'Saldo de fichas insuficiente para a troca.', 402)
      const stamp = Date.now()
      run('INSERT INTO avatar_wardrobe (player, item_id, stamp) VALUES (?,?,?)', uid, item.id, stamp)
      run(
        'INSERT INTO demo_ledger (id,player,amount,label,stamp) VALUES (?,?,?,?,?)',
        randomUUID(),
        uid,
        -item.price,
        'Avatar · ' + item.name,
        stamp,
      )
      const base = incomingCfg && typeof incomingCfg === 'object' ? { ...getConfig(uid), ...incomingCfg } : getConfig(uid)
      if (item.slot === 'costume') {
        base.costume = item.id
      } else {
        base[item.slot] = item.id
        if (item.slot === 'outfit') base.costume = null
      }
      equip(uid, sanitizeOwned(uid, base))
    })

    res.json({ ok: true, item, ...state(uid) })
  })

  app.post('/api/avatars/equip', (req, res) => {
    limit('avatar-equip:' + req.uid, 80)
    const incoming = req.body?.config
    check(incoming && typeof incoming === 'object' && !Array.isArray(incoming), 'Configuração inválida.')
    const cfg = normalizeAvatarConfig(incoming)
    for (const id of equippedItemIds(cfg)) {
      check(owns(req.uid, id), 'Adquira este item na loja antes de equipá-lo.', 403)
    }
    equip(req.uid, cfg)
    res.json({ ok: true, ...state(req.uid) })
  })

  return { getConfig }
}
