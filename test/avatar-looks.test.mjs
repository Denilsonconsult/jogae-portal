import test from 'node:test'
import assert from 'node:assert/strict'
import {
  AVATAR_BY_ID,
  avatarForProfile,
  equippedItemIds,
  matchesProfile,
  tryOn,
} from '../src/avatar-catalog.mjs'
import { looksForProfile } from '../src/avatar-looks.mjs'

for (const gender of ['m', 'f']) {
  test('120 looks editáveis e compatíveis com o perfil ' + gender, () => {
    const looks = looksForProfile(gender, new Set())
    assert.equal(looks.length, 120)
    assert.equal(new Set(looks.map((it) => JSON.stringify(it.config))).size, 120)
    assert.equal(new Set(looks.map((it) => it.name)).size, 120)
    assert.equal(looks[0].price, 0)
    const owned = new Set()
    for (const look of looks) {
      assert.equal(AVATAR_BY_ID.has(look.id), false)
      assert.deepEqual(avatarForProfile(look.config, gender), look.config)
      const items = equippedItemIds(look.config).map((id) => AVATAR_BY_ID.get(id))
      assert.ok(items.every((it) => matchesProfile(it, gender)))
      assert.equal(
        look.price,
        items.reduce((sum, it) => sum + it.price, 0),
      )
      for (const it of items) owned.add(it.id)
      const next = tryOn(look.config, AVATAR_BY_ID.get('pants_jeans'))
      assert.equal(next.outfit, 'outfit_none')
      assert.equal(next.bottom, 'pants_jeans')
    }
    assert.ok(looksForProfile(gender, owned).every((look) => look.price === 0))
    const partial = looksForProfile(gender, new Set([looks[1].config.outfit]))
    assert.equal(partial[1].price, looks[1].price - AVATAR_BY_ID.get(looks[1].config.outfit).price)
  })
}
