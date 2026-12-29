import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  AVATAR_BY_ID,
  AVATAR_CATALOG,
  KIT_AVATARS,
  BODY_TYPES,
  SKIN_TONES,
  MODULAR_ITEMS,
  MODULAR_SLOTS,
  HAIR_OPTIONS,
  JERSEY_OPTIONS,
  itemForProfile,
  matchesProfile,
  avatarForProfile,
  defaultAvatarForGender,
  normalizeAvatarConfig,
  equippedItemIds,
  tryOn,
} from '../src/avatar-catalog.mjs'
import { applyEbony } from '../src/ebony.mjs'

function readWebP(path) {
  const data = readFileSync(new URL('../public' + path, import.meta.url))
  assert.equal(data.toString('ascii', 8, 12), 'WEBP', path)
  assert.equal(data.readUInt32LE(4) + 8, data.length, path)
  return data
}

// Os corpos e as camisas são sobrepostos no mesmo quadro de 420 × 620.
function checkLayer(path) {
  const data = readWebP('/art/modular/' + path)
  const format = data.toString('ascii', 12, 16)
  if (format === 'VP8L') {
    const size = data.readUInt32LE(21)
    assert.deepEqual([(size & 0x3fff) + 1, ((size >>> 14) & 0x3fff) + 1], [420, 620], path)
  } else {
    assert.equal(format, 'VP8X', path)
    assert.deepEqual([data.readUIntLE(24, 3) + 1, data.readUIntLE(27, 3) + 1], [420, 620], path)
  }
}

test('O armário mantém os itens gratuitos anteriores e ganha exatamente 20 novos itens grátis', () => {
  // Catálogo anterior, sem as opções de remover peças.
  const previous = new Set([
    ...KIT_AVATARS.filter((item) => item.category === 'retratos').map((item) => item.id),
    'av_urb_tropical_f',
    'av_urb_polo_m',
    'body_atletico',
    'body_feminino',
    ...SKIN_TONES.map((item) => item.id),
    'face_oval',
    'face_square',
    'face_slim',
    'face_round',
    'eye_brown',
    'eye_blue',
    'eye_green',
    'hair_short',
    'hair_spiky',
    'hair_bob',
    'hair_bun',
    'hair_pony',
    'wig_brasil',
    'hat_cap_red',
    'hat_santa',
  ])
  assert.equal(AVATAR_BY_ID.size, AVATAR_CATALOG.length)
  for (const id of previous) assert.equal(AVATAR_BY_ID.get(id)?.price, 0, id)
  const added = AVATAR_CATALOG.filter((item) => !previous.has(item.id) && !item.id.endsWith('_none'))
  assert.equal(added.filter((item) => !item.price).length, 20)
  for (const item of AVATAR_CATALOG) {
    assert.ok(Number.isInteger(item.price) && item.price >= 0, item.id)
    if (item.id.endsWith('_none')) assert.equal(item.price, 0, item.id)
  }
})

test('As peças da vitrine usam arquivos WebP e as 20 variantes femininas preservam a compra', () => {
  const pieces = MODULAR_ITEMS.filter(
    (item) =>
      !['body', 'skin', 'faceShape', 'eyes', 'face', 'makeup'].includes(item.slot) &&
      (!item.id.endsWith('_none') || item.slot === 'jersey'),
  )
  assert.equal(new Set(pieces.map((item) => item.img)).size, pieces.length)
  const variants = new Set()
  for (const item of pieces) {
    assert.match(item.img, /^\/art\/modular\/.+\.webp$/, item.id)
    const base = readWebP(item.img)
    const female = itemForProfile(item, 'f')
    assert.equal(itemForProfile(item, 'm').img, item.img)
    const unisexStyle = ['hat', 'neck'].includes(item.slot) && !item.gender
    if (!unisexStyle && !item.id.startsWith('wig_') && item.id !== 'glass_aviator') continue
    assert.equal(female.id, item.id)
    assert.equal(female.price, item.price)
    assert.equal(female.img, '/art/modular/f/' + item.id + '.webp')
    assert.ok(!base.equals(readWebP(female.img)), item.id)
    variants.add(female.img)
  }
  assert.equal(variants.size, 20)
})

test('Todas as roupas, calçados e detalhes ajustados cabem no quadro de cada corpo compatível', () => {
  const fitted = MODULAR_ITEMS.filter(
    (item) =>
      ['jersey', 'bottom', 'outfit', 'shoes', 'earrings', 'tattoo'].includes(item.slot) &&
      !item.id.endsWith('_none'),
  )
  assert.equal(BODY_TYPES.length * SKIN_TONES.length, 32)
  assert.equal(JERSEY_OPTIONS.filter((item) => !item.id.startsWith('jrs_new_')).length, 24)
  for (const body of BODY_TYPES) {
    for (const skin of SKIN_TONES) {
      checkLayer(`bodies/${body.id}_${skin.id}.webp`)
      checkLayer(`feet/${body.id}_${skin.id}.webp`)
      readWebP(`/art/modular/faces/${body.id}_${skin.id}_brows.webp`)
    }
    for (const item of fitted) {
      if (matchesProfile(item, body.gender)) checkLayer(`fit/${body.id}/${item.id}.webp`)
    }
  }
})

test('Os rostos dos dois perfis têm variações de pele e camadas para troca de sobrancelhas', () => {
  for (const gender of ['m', 'f']) {
    const faces = MODULAR_ITEMS.filter((item) => item.slot === 'face' && item.gender === gender)
    assert.equal(new Set(faces.map((item) => item.country)).size, 8)
    for (const face of faces) {
      for (const skin of SKIN_TONES) {
        const path = `/art/modular/faces/${face.id}_${skin.id}`
        readWebP(path + '.webp')
        readWebP(path + '_brows.webp')
      }
    }
  }
})

test('O catálogo inclui as novas categorias e separa os modelos de cada perfil', () => {
  const counts = {
    brows: 12,
    ink: 12,
    makeup: 12,
    pants: 9,
    bermuda: 8,
    shorts: 8,
    skirt: 8,
    dress: 4,
    jumpsuit: 4,
    earrings: 10,
    tattoo: 10,
    sneakers: 8,
    formal: 8,
    sandals: 8,
    polo: 8,
    casual: 8,
    tank: 8,
    watch: 10,
    bracelet: 10,
    surf: 8,
    pool: 8,
    beach: 8,
    intimates: 8,
  }
  const items = MODULAR_ITEMS.filter((item) => !item.id.endsWith('_none'))
  for (const [sub, expected] of Object.entries(counts)) {
    assert.equal(items.filter((item) => item.sub === sub).length, expected, sub)
  }
  assert.equal(items.filter((item) => ['hand', 'extra'].includes(item.slot)).length, 18)
  for (const gender of ['m', 'f']) {
    const visible = items.filter((item) => matchesProfile(item, gender))
    for (const sub of ['surf', 'pool', 'beach', 'intimates']) {
      assert.equal(visible.filter((item) => item.sub === sub).length, 4, sub)
    }
    const exclusive = gender === 'f' ? ['bermuda'] : ['shorts', 'skirt', 'dress', 'makeup']
    assert.ok(!visible.some((item) => exclusive.includes(item.sub)))
    for (const item of items) {
      assert.ok(MODULAR_SLOTS.includes(item.slot), item.id)
      if (!['m', 'f'].includes(item.gender)) continue
      const allowed = item.gender === gender
      assert.equal(matchesProfile(item, gender), allowed, item.id)
      const starter = defaultAvatarForGender(gender)
      const cfg = avatarForProfile(tryOn(starter, item), gender)
      assert.equal(cfg[item.slot], allowed ? item.id : starter[item.slot], item.id)
    }
    const kits = KIT_AVATARS.filter((item) => item.category === 'novos' && matchesProfile(item, gender))
    assert.equal(kits.length, 12)
    for (const kit of kits) readWebP(kit.img)
  }
})

test('Peças inteiras substituem as duas partes da roupa e preservam calçados e acessórios', () => {
  for (const gender of ['m', 'f']) {
    const shirt = AVATAR_BY_ID.get('jrs_new_polo_floresta')
    const bottom = AVATAR_BY_ID.get(gender === 'm' ? 'bermuda_cargo' : 'skirt_noite')
    const shoes = AVATAR_BY_ID.get(gender === 'm' ? 'shoes_oxford' : 'shoes_floral')
    const watch = AVATAR_BY_ID.get('watch_azul')
    const separate = [shirt, bottom, shoes, watch].reduce(tryOn, defaultAvatarForGender(gender))
    assert.equal(separate.jersey, shirt.id)
    assert.equal(separate.bottom, bottom.id)
    const outfits = MODULAR_ITEMS.filter(
      (item) => item.slot === 'outfit' && item.id !== 'outfit_none' && matchesProfile(item, gender),
    )
    assert.ok(outfits.length > 0)
    for (const outfit of outfits) {
      const full = tryOn(separate, outfit)
      assert.deepEqual(normalizeAvatarConfig({ ...separate, outfit: outfit.id }), full)
      assert.equal(full.jersey, 'jrs_none')
      assert.equal(full.bottom, 'bottom_none')
      const paid = equippedItemIds(full).filter((id) => AVATAR_BY_ID.get(id).price)
      assert.deepEqual(new Set(paid), new Set([shoes.id, ...(outfit.price ? [outfit.id] : [])]))
      for (const part of [shirt, bottom]) {
        const changed = tryOn(full, part)
        assert.equal(changed.outfit, 'outfit_none')
        assert.equal(changed[part.slot], part.id)
        assert.equal(changed.shoes, shoes.id)
        assert.equal(changed.watch, watch.id)
      }
    }
  }
})

test('Os 19 retratos legados são gratuitos e continuam equipáveis pelo identificador original', () => {
  const portraits = KIT_AVATARS.filter((item) => item.category === 'retratos')
  assert.equal(new Set(portraits.map((item) => item.id)).size, 19)
  for (const portrait of portraits) {
    assert.equal(portrait.price, 0)
    assert.equal(portrait.img, '/art/avatars-3d/' + portrait.id + '.webp')
    readWebP(portrait.img)
    const cfg = avatarForProfile({ mode: 'kit', avatarId: portrait.id }, portrait.gender)
    assert.deepEqual(equippedItemIds(cfg), [portrait.id])
  }
})

test('Cada perfil só aceita seus cortes e corrige cabelos incompatíveis em visuais antigos', () => {
  for (const gender of ['m', 'f']) {
    const start = defaultAvatarForGender(gender)
    assert.equal(start.hair, gender === 'm' ? 'hair_short' : 'hair_bob')
    for (const item of HAIR_OPTIONS) {
      const shared = item.id === 'hair_none' || item.id.startsWith('wig_')
      const allowed = shared || item.gender === gender
      assert.equal(matchesProfile(item, gender), allowed, item.id)
      const cfg = avatarForProfile({ ...start, mode: 'custom', hair: item.id }, gender)
      assert.equal(cfg.hair, allowed ? item.id : start.hair)
    }
  }
})

test('A troca de chapéu preserva o cabelo e descarta IDs de outra categoria', () => {
  const before = normalizeAvatarConfig({ mode: 'custom', hair: 'hair_spiky', hat: 'hat_cap_red' })
  const after = normalizeAvatarConfig({ ...before, hat: 'hat_santa', glasses: 'hat_cap_red' })
  assert.equal(after.hair, before.hair)
  assert.equal(after.glasses, 'glass_none')
  assert.deepEqual(
    equippedItemIds(after).filter((id) => id.startsWith('hat_')),
    ['hat_santa'],
  )
})

test('Cada corpo e avatar aparece em um único perfil', () => {
  for (const item of [...KIT_AVATARS, ...BODY_TYPES]) {
    assert.notEqual(matchesProfile(item, 'm'), matchesProfile(item, 'f'), item.id)
  }
  for (const gender of ['m', 'f']) {
    const other = defaultAvatarForGender(gender === 'f' ? 'm' : 'f')
    assert.deepEqual(avatarForProfile(other, gender), defaultAvatarForGender(gender))
    const kits = KIT_AVATARS.filter((item) => matchesProfile(item, gender))
    assert.equal(kits.filter((item) => !item.price && item.category !== 'retratos').length, 3)
    assert.ok(kits.some((item) => item.category === 'times'))
  }
})

test('Ébano preserva a roupa, a transparência e as luzes da pele', () => {
  const data = new Uint8ClampedArray([240, 180, 130, 255, 210, 140, 90, 128, 30, 40, 50, 255])
  applyEbony(data)
  assert.ok(data[0] < 100 && data[0] > data[4])
  assert.deepEqual([...data.slice(7)], [128, 30, 40, 50, 255])
})

test('Ébano mantém o branco dos olhos e escurece o mesmo tom fora do olho', () => {
  const data = new Uint8ClampedArray(4 * 30)
  data.set([255, 225, 212, 255])
  data.set([255, 225, 212, 255], 4 * 29)
  applyEbony(data, 30, { lx: 0, rx: 12, eyeY: 0 })
  assert.equal(data[0], 255)
  assert.ok(data[4 * 29] < 150)
})
