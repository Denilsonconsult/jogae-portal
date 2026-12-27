import { randomUUID } from 'node:crypto'
import {
  AVATAR_CATALOG,
  AVATAR_BY_ID,
  DEFAULT_AVATAR_CONFIG,
  equippedItemIds,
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

    const reqIds = Array.isArray(items) && items.length ? [...new Set(items)] : itemId ? [itemId] : []
    check(reqIds.length > 0 && reqIds.length <= 20, 'Selecione ao menos um item válido.')

    const resolved = reqIds.map((id) => AVATAR_BY_ID.get(id)).filter(Boolean)
    check(resolved.length === reqIds.length, 'Item não encontrado na loja.', 404)

    const toBuy = resolved.filter((it) => !owns(uid, it.id))
    check(toBuy.length > 0, 'Estes itens já estão no seu armário.', 409)

    const total = toBuy.reduce((acc, it) => acc + it.price, 0)
    check(confirm === total, 'O valor total mudou. Confira os itens antes de confirmar.', 409)

    store.atomic(() => {
      check(store.summary(uid).chips >= total, 'Saldo de fichas insuficiente para concluir a compra.', 402)
      const stamp = Date.now()
      for (const it of toBuy) {
        run('INSERT OR IGNORE INTO avatar_wardrobe (player, item_id, stamp) VALUES (?,?,?)', uid, it.id, stamp)
      }
      const label =
        toBuy.length === 1
          ? 'Avatar · ' + toBuy[0].name
          : `Avatar · ${toBuy.length} itens (${toBuy[0].name})`
      run(
        'INSERT INTO demo_ledger (id,player,amount,label,stamp) VALUES (?,?,?,?,?)',
        randomUUID(),
        uid,
        -total,
        label,
        stamp,
      )
      if (nextCfg && typeof nextCfg === 'object') {
        const norm = normalizeAvatarConfig(nextCfg)
        const allOk = equippedItemIds(norm).every((id) => owns(uid, id))
        if (allOk) equip(uid, norm)
      } else if (toBuy.length === 1) {
        const cur = getConfig(uid) || { ...DEFAULT_AVATAR_CONFIG }
        const it = toBuy[0]
        const updated =
          it.slot === 'costume'
            ? normalizeAvatarConfig({ ...cur, costume: it.id })
            : normalizeAvatarConfig({ ...cur, costume: null, [it.slot]: it.id })
        equip(uid, updated)
      }
    })

    res.json({ ok: true, bought: toBuy.map((i) => i.id), ...state(uid) })
  })

  app.post('/api/avatars/equip', (req, res) => {
    limit('avatar-equip:' + req.uid, 100)
    const incoming = req.body?.config
    check(incoming && typeof incoming === 'object' && !Array.isArray(incoming), 'Configuração inválida.')
    const cfg = normalizeAvatarConfig(incoming)
    const used = equippedItemIds(cfg)
    const missing = used.find((id) => !owns(req.uid, id))
    check(!missing, 'Adquira todos os itens na loja antes de salvar este visual.', 403)
    equip(req.uid, cfg)
    res.json({ ok: true, ...state(req.uid) })
  })

  return { getConfig }
}
