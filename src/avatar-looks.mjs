import {
  AVATAR_BY_ID,
  MODULAR_ITEMS,
  avatarForProfile,
  defaultAvatarForGender,
  equippedItemIds,
  matchesProfile,
} from './avatar-catalog.mjs'

// Combinações editáveis. O servidor recebe somente os IDs das peças efetivamente vestidas.
function compose(gender) {
  const female = gender === 'f'
  const collection = MODULAR_ITEMS.filter((it) => !it.id.endsWith('_none') && matchesProfile(it, gender))
  const groups = new Map()
  for (const item of collection) {
    if (!groups.has(item.sub)) groups.set(item.sub, [])
    groups.get(item.sub).push(item)
  }
  const styles = [
    ['Passeio', 'polo', 'pants', 'sneakers', 'watch'],
    ['Na praia', 'beach', null, 'sandals', 'glasses'],
    ['Surfe', 'surf', null, 'sandals', 'tattoo'],
    ['Na piscina', 'pool', null, 'sandals', 'bracelet'],
    ['Fim de tarde', 'tank', female ? 'shorts' : 'bermuda', 'sneakers', 'ink'],
    ['Centro', 'casual', 'pants', 'formal', 'watch'],
    ['Aventura', 'jumpsuit', null, 'sneakers', 'hat'],
    ['Torcida', 'jersey', female ? 'skirt' : 'bermuda', 'sneakers', 'bracelet'],
    ['Festival', 'tank', 'pants', 'sneakers', 'neck'],
    ['Noite', female ? 'dress' : 'polo', female ? null : 'pants', 'formal', 'earrings'],
    ['Férias', 'casual', female ? 'skirt' : 'bermuda', 'sandals', 'glasses'],
    ['Na quadra', 'jersey', female ? 'shorts' : 'bermuda', 'sneakers', 'tattoo'],
    ['Black Power', 'casual', 'pants', 'sneakers', 'earrings'],
    ['No palco', 'tank', female ? 'skirt' : 'pants', 'formal', 'tattoo'],
    ['Fantasia', female ? 'dress' : 'jumpsuit', null, 'formal', 'neck'],
  ]
  const series = ['Rio', 'Natal', 'Santos', 'Vitória', 'Recife', 'Maceió', 'Paraty', 'Salvador']
  return series.flatMap((title, row) =>
    styles.map(([name, top, bottom, shoes, detail], col) => {
      const order = row * styles.length + col
      const config = {
        ...defaultAvatarForGender(gender),
        mode: 'custom',
        skin: 'skin_' + (1 + ((row + 5 * col + 2) % 8)),
      }
      function put(group, index) {
        const choices = groups.get(group)
        const item = choices[index % choices.length]
        config[item.slot] = item.id
      }
      put(top, row + col)
      if (bottom) put(bottom, row + 3 * col)
      put(shoes, row + 5 * col)
      put(detail, row + 3 * col)
      put('hair', order % 24)
      if (order) {
        put('body', row + col)
        if (row % 2) put('face', col + row)
        if (col % 3 === 0) put('brows', row + col)
        if (female && [5, 8, 9, 10, 12, 13, 14].includes(col)) put('makeup', row + col)
        if (col === 11) config.hand = row % 2 ? 'hand_volleyball' : 'hand_basketball'
        config.hairColor = ['hc_black', 'hc_brown', 'hc_blonde', 'hc_red'][Math.floor(order / 5) % 4]
        if (col === 12) {
          config.hair =
            row % 2 ? (female ? 'hair_new_f_nuvem' : 'hair_afro') : 'hair_new_' + gender + '_black'
          config.hairColor = 'hc_black'
          put('bracelet', row)
        }
        if (col === 13) {
          config.hand = row % 2 ? 'hand_mic' : 'hand_guitar'
          put('ink', row)
        }
        if (col === 14) {
          config.extra = [
            'extra_wings_butterfly',
            'extra_wings_dragon',
            'extra_wings_gold',
            'extra_wings_angel',
          ][row % 4]
          config.hand = row % 2 ? 'hand_wand' : 'hand_ankh'
        }
      }
      return {
        id: 'look_' + gender + '_' + order,
        name: name + ' · ' + title,
        config: avatarForProfile(config, gender),
        gender,
        category: 'looks',
        slot: 'look',
        order,
      }
    }),
  )
}

const presets = new Map()

export function looksForProfile(gender, owned) {
  if (!presets.has(gender)) presets.set(gender, compose(gender))
  return presets.get(gender).map((look) => ({
    ...look,
    price: equippedItemIds(look.config).reduce(
      (sum, id) => sum + (owned.has(id) ? 0 : AVATAR_BY_ID.get(id).price),
      0,
    ),
  }))
}
