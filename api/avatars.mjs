import { randomUUID } from 'node:crypto'
import {
  AVATAR_CATALOG,
  AVATAR_BY_ID,
  KIT_AVATARS,
  MODULAR_ITEMS,
  DEFAULT_AVATAR_CONFIG,
  defaultAvatarForGender,
  normalizeAvatarConfig,
  equippedItemIds,
} from '../src/avatar-catalog.mjs'

const free = new Set(AVATAR_CATALOG.filter((item) => !item.price).map((item) => item.id))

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

  function getGender(uid) {
    try {
      const row = get('SELECT gender FROM players WHERE id=?', uid)
      return row?.gender === 'f' ? 'f' : 'm'
    } catch {
      return 'm'
    }
  }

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
      return defaultAvatarForGender(getGender(uid))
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
    const gender = getGender(uid)
    const owned = new Set(free)
    for (const row of all('SELECT item_id FROM avatar_wardrobe WHERE player=?', uid)) {
      if (AVATAR_BY_ID.has(row.item_id)) owned.add(row.item_id)
    }
    return {
      totalItems: AVATAR_CATALOG.length,
      totalKits: KIT_AVATARS.length,
      totalModular: MODULAR_ITEMS.length,
      gender,
      owned: [...owned],
      config: getConfig(uid) || defaultAvatarForGender(gender),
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
    const rawIds = Array.isArray(items) && items.length ? items : itemId ? [itemId] : []
    const uniqueIds = [...new Set(rawIds.filter((id) => typeof id === 'string'))]
    check(uniqueIds.length > 0 && uniqueIds.length <= 15, 'Selecione ao menos um item válido.', 400)

    const resolved = uniqueIds.map((id) => {
      const it = AVATAR_BY_ID.get(id)
      check(Boolean(it), 'Item não encontrado na loja.', 404)
      return it
    })

    const toBuy = resolved.filter((it) => it.price > 0 && !owns(uid, it.id))
    check(toBuy.length > 0, 'Os itens selecionados já estão no seu armário.', 409)

    const total = toBuy.reduce((sum, it) => sum + it.price, 0)
    check(confirm === total, 'O preço mudou. Confira o valor na loja.', 409)

    store.atomic(() => {
      const fresh = toBuy.filter((it) => !owns(uid, it.id))
      check(fresh.length === toBuy.length, 'Um ou mais itens já foram adquiridos.', 409)
      check(store.summary(uid).chips >= total, 'Saldo de fichas insuficiente para a troca.', 402)
      const stamp = Date.now()
      for (const it of fresh) {
        run('INSERT OR IGNORE INTO avatar_wardrobe (player, item_id, stamp) VALUES (?,?,?)', uid, it.id, stamp)
      }
      const label =
        fresh.length === 1
          ? 'Avatar · ' + fresh[0].name
          : `Avatar · ${fresh.length} itens (${fresh[0].name} +${fresh.length - 1})`
      run(
        'INSERT INTO demo_ledger (id,player,amount,label,stamp) VALUES (?,?,?,?,?)',
        randomUUID(),
        uid,
        -total,
        label,
        stamp,
      )
      const current = getConfig(uid) || defaultAvatarForGender(getGender(uid))
      let finalCfg
      if (nextCfg && typeof nextCfg === 'object' && !Array.isArray(nextCfg)) {
        finalCfg = normalizeAvatarConfig(nextCfg)
      } else if (fresh.length === 1 && fresh[0].slot === 'kit') {
        finalCfg = normalizeAvatarConfig({ ...current, mode: 'kit', avatarId: fresh[0].id })
      } else {
        const patch = { ...current, mode: 'custom' }
        for (const it of fresh) {
          if (it.slot && it.slot !== 'kit') patch[it.slot] = it.id
        }
        finalCfg = normalizeAvatarConfig(patch)
      }
      for (const eqId of equippedItemIds(finalCfg)) {
        check(owns(uid, eqId), 'Adquira todos os itens equipados antes de salvar.', 403)
      }
      equip(uid, finalCfg)
    })

    res.json({ ok: true, items: toBuy, item: toBuy[0], total, ...state(uid) })
  })

  app.post('/api/avatars/equip', (req, res) => {
    limit('avatar-equip:' + req.uid, 100)
    const incoming = req.body?.config
    check(incoming && typeof incoming === 'object' && !Array.isArray(incoming), 'Configuração inválida.')
    const cfg = normalizeAvatarConfig(incoming)
    for (const id of equippedItemIds(cfg)) {
      check(owns(req.uid, id), 'Adquira este item na loja antes de equipá-lo.', 403)
    }
    equip(req.uid, cfg)
    res.json({ ok: true, ...state(req.uid) })
  })

  return { getConfig, equip }
}
