import { randomUUID } from 'node:crypto'
import {
  AVATAR_CATALOG,
  AVATAR_BY_ID,
  KIT_AVATARS,
  MODULAR_ITEMS,
  MODULAR_SLOTS,
  LOOK_COUNT,
  tryOn,
  avatarForProfile,
  matchesProfile,
  itemForProfile,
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
    CREATE TABLE IF NOT EXISTS avatar_looks (
      player INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
      gender TEXT NOT NULL CHECK(gender IN ('m', 'f')),
      slot INTEGER NOT NULL CHECK(slot >= 0 AND slot < ${LOOK_COUNT}),
      config TEXT NOT NULL,
      PRIMARY KEY(player, gender, slot)
    );
  `)

  // A instalação anterior limitava a tabela a oito vagas. Mantenha as fotos e os dois perfis.
  const schema = get("SELECT sql FROM sqlite_master WHERE type='table' AND name='avatar_looks'")
  if (/slot\s*<\s*8\b/i.test(schema.sql)) {
    store.atomic(() => {
      db.exec(`
        ALTER TABLE avatar_looks RENAME TO avatar_looks_v1;
        CREATE TABLE avatar_looks (
          player INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
          gender TEXT NOT NULL CHECK(gender IN ('m', 'f')),
          slot INTEGER NOT NULL CHECK(slot >= 0 AND slot < ${LOOK_COUNT}),
          config TEXT NOT NULL,
          PRIMARY KEY(player, gender, slot)
        );
        INSERT INTO avatar_looks SELECT player, gender, slot, config FROM avatar_looks_v1;
        DROP TABLE avatar_looks_v1;
      `)
    })
  }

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
      return avatarForProfile(JSON.parse(row.config), getGender(uid))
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
    const totalKits = KIT_AVATARS.filter((item) => matchesProfile(item, gender)).length
    const totalModular = MODULAR_ITEMS.filter((item) => matchesProfile(item, gender)).length
    const looks = Array(LOOK_COUNT).fill(null)
    for (const row of all('SELECT slot, config FROM avatar_looks WHERE player=? AND gender=?', uid, gender)) {
      looks[row.slot] = avatarForProfile(JSON.parse(row.config), gender)
    }
    return {
      totalItems: totalKits + totalModular,
      totalKits,
      totalModular,
      gender,
      looks,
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
    check(
      uniqueIds.length > 0 && uniqueIds.length <= MODULAR_SLOTS.length,
      'Selecione ao menos um item válido.',
      400,
    )

    const gender = getGender(uid)
    const resolved = uniqueIds.map((id) => {
      const it = AVATAR_BY_ID.get(id)
      check(Boolean(it), 'Item não encontrado na loja.', 404)
      check(matchesProfile(it, gender), 'Item incompatível com o perfil.', 400)
      return itemForProfile(it, gender)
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
        run(
          'INSERT OR IGNORE INTO avatar_wardrobe (player, item_id, stamp) VALUES (?,?,?)',
          uid,
          it.id,
          stamp,
        )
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
      const current = getConfig(uid) || defaultAvatarForGender(gender)
      let finalCfg
      if (nextCfg && typeof nextCfg === 'object' && !Array.isArray(nextCfg)) {
        finalCfg = nextCfg
      } else if (fresh.length === 1 && fresh[0].slot === 'kit') {
        finalCfg = { ...current, mode: 'kit', avatarId: fresh[0].id }
      } else {
        finalCfg = { ...current, mode: 'custom' }
        for (const it of fresh) {
          if (it.slot && it.slot !== 'kit') finalCfg = tryOn(finalCfg, it)
        }
      }
      equip(uid, validateConfig(uid, finalCfg, gender))
    })

    res.json({ ok: true, items: toBuy, item: toBuy[0], total, ...state(uid) })
  })

  function validateConfig(uid, incoming, gender = getGender(uid)) {
    check(incoming && typeof incoming === 'object' && !Array.isArray(incoming), 'Configuração inválida.')
    const cfg = normalizeAvatarConfig(
      incoming.mode === 'custom' ? { ...defaultAvatarForGender(gender), ...incoming } : incoming,
    )
    for (const id of equippedItemIds(cfg)) {
      check(matchesProfile(AVATAR_BY_ID.get(id), gender), 'Avatar incompatível com o perfil.', 400)
      check(owns(uid, id), 'Adquira as peças selecionadas antes de usar ou salvar o visual.', 403)
    }
    return cfg
  }

  app.post('/api/avatars/looks', (req, res) => {
    const { uid } = req
    limit('avatar-looks:' + uid, 100)
    const { slot, config } = req.body
    check(Number.isInteger(slot) && slot >= 0 && slot < LOOK_COUNT, 'Posição de visual inválida.')
    const gender = getGender(uid)
    if (config === null) {
      run('DELETE FROM avatar_looks WHERE player=? AND gender=? AND slot=?', uid, gender, slot)
    } else {
      const cfg = validateConfig(uid, config, gender)
      // Não substitua um visual salvo pelo padrão se o catálogo do cliente estiver desatualizado.
      check(config.mode === undefined || config.mode === cfg.mode, 'Modo de avatar inválido.')
      if (cfg.mode === 'kit') {
        check((config.avatarId || config.costume) === cfg.avatarId, 'Avatar inválido.')
      } else {
        for (const key of [...MODULAR_SLOTS, 'hairColor']) {
          check(config[key] === undefined || config[key] === cfg[key], 'Peça inválida.')
        }
      }
      check(config.bg === undefined || config.bg === cfg.bg, 'Fundo inválido.')
      run(
        `INSERT INTO avatar_looks (player, gender, slot, config) VALUES (?,?,?,?)
         ON CONFLICT(player, gender, slot) DO UPDATE SET config=excluded.config`,
        uid,
        gender,
        slot,
        JSON.stringify(cfg),
      )
    }
    res.json({ ok: true, ...state(uid) })
  })

  app.post('/api/avatars/equip', (req, res) => {
    limit('avatar-equip:' + req.uid, 100)
    const cfg = validateConfig(req.uid, req.body?.config)
    equip(req.uid, cfg)
    res.json({ ok: true, ...state(req.uid) })
  })

  return { getConfig, getGender, equip, validateConfig }
}
