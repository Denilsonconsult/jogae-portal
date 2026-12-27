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
    return (
      free.has(itemId) ||
      Boolean(get('SELECT 1 FROM avatar_wardrobe WHERE player=? AND item_id=?', uid, itemId))
    )
  }

  function getConfig(uid) {
    const row = get('SELECT config FROM avatar_loadout WHERE player=?', uid)
    if (!row) return null // O jogador usa um dos retratos clássicos.
    let config
    try {
      config = normalizeAvatarConfig(JSON.parse(row.config))
    } catch {
      return { ...DEFAULT_AVATAR_CONFIG }
    }
    return owns(uid, config.avatarId) ? config : { ...DEFAULT_AVATAR_CONFIG }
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
    limit('avatar-buy:' + uid, 40)
    check(store.enabled, 'A troca de fichas de teste está desativada.', 403)
    const { itemId, bg, confirm } = req.body || {}
    const item = AVATAR_BY_ID.get(itemId)
    check(Boolean(item), 'Avatar não encontrado na loja.', 404)
    check(confirm === item.price, 'O preço mudou. Confira o valor na loja.', 409)

    // Verifica posse e saldo disponível (já sem as reservas de mesa) sob o mesmo bloqueio da compra.
    store.atomic(() => {
      check(!owns(uid, item.id), 'Este avatar já está no seu armário.', 409)
      check(store.summary(uid).chips >= item.price, 'Saldo de teste insuficiente para a troca.', 402)
      const config = normalizeAvatarConfig({ avatarId: item.id, bg: bg ?? getConfig(uid)?.bg })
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
      equip(uid, config)
    })

    res.json({ ok: true, item, ...state(uid) })
  })

  app.post('/api/avatars/equip', (req, res) => {
    limit('avatar-equip:' + req.uid, 80)
    const incoming = req.body?.config
    check(AVATAR_BY_ID.has(incoming?.avatarId), 'Avatar não encontrado.')
    const config = normalizeAvatarConfig(incoming)
    check(owns(req.uid, config.avatarId), 'Escolha um avatar do seu armário.', 403)
    equip(req.uid, config)
    res.json({ ok: true, config })
  })

  return { getConfig }
}
