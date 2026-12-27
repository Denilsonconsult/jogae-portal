import {
  AVATAR_BY_ID,
  COSTUME_BY_ID,
  HAIR_COLOR_BY_ID,
  HAIR_COLORS,
  SKIN_BY_ID,
  SKIN_TONES,
  normalizeAvatarConfig,
} from './avatar-catalog.mjs'

const INK = '#2b1815'

function renderBackExtra(extra) {
  if (extra === 'extra_wings_angel') {
    return (
      <g>
        <path d="M96 155 C44 115 26 150 42 195 C56 218 82 210 96 196 Z" fill="#f8fafc" stroke={INK} strokeWidth="4" />
        <path d="M164 155 C216 115 234 150 218 195 C204 218 178 210 164 196 Z" fill="#f8fafc" stroke={INK} strokeWidth="4" />
        <path d="M52 162 Q72 172 86 178 M48 180 Q68 186 84 190" stroke="#cbd5e1" strokeWidth="3" fill="none" />
        <path d="M208 162 Q188 172 174 178 M212 180 Q192 186 176 190" stroke="#cbd5e1" strokeWidth="3" fill="none" />
      </g>
    )
  }
  if (extra === 'extra_wings_gold') {
    return (
      <g>
        <path d="M96 150 C34 100 18 148 38 205 C56 226 84 214 96 198 Z" fill="url(#pdGold)" stroke={INK} strokeWidth="4" />
        <path d="M164 150 C226 100 242 148 222 205 C204 226 176 214 164 198 Z" fill="url(#pdGold)" stroke={INK} strokeWidth="4" />
        <path d="M44 156 L84 176 M40 176 L84 190 M216 156 L176 176 M220 176 L176 190" stroke="#0891b2" strokeWidth="4" strokeLinecap="round" />
      </g>
    )
  }
  if (extra === 'extra_cape') {
    return (
      <path d="M92 160 L66 286 Q130 302 194 286 L168 160 Z" fill="#b91c1c" stroke={INK} strokeWidth="4" />
    )
  }
  return null
}

function renderShoes(shoesId) {
  const item = AVATAR_BY_ID.get(shoesId) || { c1: '#f8fafc', c2: '#2563eb' }
  const c1 = item.c1 || '#f8fafc'
  const c2 = item.c2 || '#2563eb'
  if (shoesId === 'shoe_eg_sandal') {
    return (
      <g>
        <ellipse cx="104" cy="306" rx="22" ry="11" fill="#d97706" stroke={INK} strokeWidth="4" />
        <ellipse cx="156" cy="306" rx="22" ry="11" fill="#d97706" stroke={INK} strokeWidth="4" />
        <path d="M90 302 L104 294 L118 302 M142 302 L156 294 L170 302" stroke="#fde047" strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
    )
  }
  return (
    <g>
      <path d="M84 298 Q84 286 104 286 L120 286 Q124 298 122 310 L82 310 Q78 306 84 298 Z" fill={c1} stroke={INK} strokeWidth="4" />
      <path d="M176 298 Q176 286 156 286 L140 286 Q136 298 138 310 L178 310 Q182 306 176 298 Z" fill={c1} stroke={INK} strokeWidth="4" />
      <rect x="82" y="305" width="40" height="7" rx="3" fill={c2} stroke={INK} strokeWidth="3" />
      <rect x="138" y="305" width="40" height="7" rx="3" fill={c2} stroke={INK} strokeWidth="3" />
    </g>
  )
}

function renderPants(pantsId, skin) {
  const item = AVATAR_BY_ID.get(pantsId) || { c1: '#1d4ed8', c2: '#1e3a8a' }
  if (item.kilt) {
    return (
      <g>
        <rect x="93" y="255" width="24" height="36" rx="10" fill={skin.hex} stroke={INK} strokeWidth="4" />
        <rect x="143" y="255" width="24" height="36" rx="10" fill={skin.hex} stroke={INK} strokeWidth="4" />
        <path d="M90 226 L170 226 L176 274 L84 274 Z" fill="#f8fafc" stroke={INK} strokeWidth="4" />
        <rect x="89" y="224" width="82" height="14" rx="4" fill="url(#pdGold)" stroke={INK} strokeWidth="3.5" />
        <path d="M120 238 L140 238 L144 274 L116 274 Z" fill="#0ea5e9" stroke={INK} strokeWidth="3" />
        <path d="M124 244 L136 244 M123 254 L137 254 M122 264 L138 264" stroke="#facc15" strokeWidth="3" />
      </g>
    )
  }
  if (item.short) {
    return (
      <g>
        <rect x="94" y="254" width="24" height="38" rx="10" fill={skin.hex} stroke={INK} strokeWidth="4" />
        <rect x="142" y="254" width="24" height="38" rx="10" fill={skin.hex} stroke={INK} strokeWidth="4" />
        <path d="M90 225 L170 225 L174 264 L138 264 L130 248 L122 264 L86 264 Z" fill={item.c1} stroke={INK} strokeWidth="4" />
        <line x1="90" y1="234" x2="170" y2="234" stroke={item.c2} strokeWidth="5" />
      </g>
    )
  }
  return (
    <g>
      <path d="M92 225 L168 225 L170 294 L140 294 L130 250 L120 294 L90 294 Z" fill={item.c1} stroke={INK} strokeWidth="4" />
      <rect x="92" y="224" width="76" height="11" rx="3" fill={item.c2} stroke={INK} strokeWidth="3" />
    </g>
  )
}

function renderTorso(cfg, skin) {
  const dress = AVATAR_BY_ID.get(cfg.dress)
  const shirt = AVATAR_BY_ID.get(cfg.shirt) || { c1: '#2563eb', c2: '#93c5fd' }
  const coat = AVATAR_BY_ID.get(cfg.coat)

  const hasDress = dress && dress.id !== 'dress_none'
  const hasCoat = coat && coat.id !== 'coat_none'

  return (
    <g>
      {/* Braços base */}
      <path d="M88 164 Q66 186 72 224" fill="none" stroke={INK} strokeWidth="24" strokeLinecap="round" />
      <path d="M88 164 Q66 186 72 224" fill="none" stroke={skin.hex} strokeWidth="16" strokeLinecap="round" />
      <path d="M172 164 Q194 186 188 224" fill="none" stroke={INK} strokeWidth="24" strokeLinecap="round" />
      <path d="M172 164 Q194 186 188 224" fill="none" stroke={skin.hex} strokeWidth="16" strokeLinecap="round" />

      {hasDress ? (
        <g>
          <path d="M90 158 Q130 150 170 158 L184 286 Q130 298 76 286 Z" fill={dress.c1} stroke={INK} strokeWidth="4" />
          <path d="M96 158 Q130 184 164 158" fill="none" stroke={dress.c2} strokeWidth="8" strokeLinecap="round" />
          <rect x="86" y="218" width="88" height="14" rx="5" fill={dress.c2} stroke={INK} strokeWidth="3.5" />
          <path d="M118 232 L142 232 L146 286 L114 286 Z" fill={dress.c2} opacity="0.85" stroke={INK} strokeWidth="3" />
        </g>
      ) : (
        <g>
          {/* Mangas */}
          {!shirt.tank && (
            <>
              <path d="M88 158 L68 184 L84 196 L96 174 Z" fill={shirt.c1} stroke={INK} strokeWidth="4" />
              <path d="M172 158 L192 184 L176 196 L164 174 Z" fill={shirt.c1} stroke={INK} strokeWidth="4" />
            </>
          )}
          {/* Camisa / Seleção */}
          <path d="M90 158 Q130 150 170 158 L168 230 L92 230 Z" fill={shirt.c1} stroke={INK} strokeWidth="4" />
          {shirt.stripes && (
            <g opacity="0.85">
              <rect x="104" y="158" width="12" height="70" fill={shirt.c2} />
              <rect x="124" y="158" width="12" height="70" fill={shirt.c2} />
              <rect x="144" y="158" width="12" height="70" fill={shirt.c2} />
            </g>
          )}
          {/* Gola */}
          <path d="M110 156 Q130 174 150 156" fill={skin.hex} stroke={shirt.c2} strokeWidth="6" strokeLinecap="round" />
          <path d="M110 156 Q130 174 150 156" fill="none" stroke={INK} strokeWidth="2.5" />
          {shirt.badge && (
            <g>
              <circle cx="148" cy="184" r="11" fill={shirt.c2} stroke={INK} strokeWidth="2.5" />
              <text x="148" y="188" textAnchor="middle" fontSize="9.5" fontWeight="900" fill={INK}>
                {shirt.badge}
              </text>
            </g>
          )}
        </g>
      )}

      {hasCoat && (
        <g>
          <path d="M88 158 L64 214 L82 220 L98 182 Z" fill={coat.c1} stroke={INK} strokeWidth="4" />
          <path d="M172 158 L196 214 L178 220 L162 182 Z" fill={coat.c1} stroke={INK} strokeWidth="4" />
          <path d="M88 158 L120 158 L120 238 L86 238 Z" fill={coat.c1} stroke={INK} strokeWidth="4" />
          <path d="M172 158 L140 158 L140 238 L174 238 Z" fill={coat.c1} stroke={INK} strokeWidth="4" />
          <rect x="86" y="226" width="88" height="12" rx="4" fill={coat.c2} stroke={INK} strokeWidth="3" />
          <rect x="90" y="204" width="80" height="11" rx="3" fill="#18181b" stroke={INK} strokeWidth="2.5" />
          <rect x="122" y="202" width="16" height="15" rx="3" fill="#facc15" stroke={INK} strokeWidth="2.5" />
        </g>
      )}

      {/* Mãos */}
      <circle cx="72" cy="226" r="11" fill={skin.hex} stroke={INK} strokeWidth="4" />
      <circle cx="188" cy="226" r="11" fill={skin.hex} stroke={INK} strokeWidth="4" />
    </g>
  )
}

function renderNeck(neckId) {
  if (!neckId || neckId === 'neck_none') return null
  if (neckId === 'neck_usekh') {
    return (
      <g>
        <path d="M96 154 Q130 202 164 154 L154 150 Q130 182 106 150 Z" fill="url(#pdGold)" stroke={INK} strokeWidth="3.5" />
        <path d="M104 162 Q130 190 156 162" fill="none" stroke="#06b6d4" strokeWidth="5" strokeLinecap="round" />
        <path d="M110 156 Q130 176 150 156" fill="none" stroke="#dc2626" strokeWidth="3.5" strokeLinecap="round" />
      </g>
    )
  }
  if (neckId === 'neck_gold') {
    return (
      <g>
        <path d="M108 156 Q130 192 152 156" fill="none" stroke="#facc15" strokeWidth="6" strokeLinecap="round" />
        <circle cx="130" cy="182" r="9" fill="url(#pdGold)" stroke={INK} strokeWidth="3" />
      </g>
    )
  }
  if (neckId === 'neck_bowtie') {
    return (
      <g>
        <polygon points="130,162 110,152 110,172" fill="#dc2626" stroke={INK} strokeWidth="3" />
        <polygon points="130,162 150,152 150,172" fill="#dc2626" stroke={INK} strokeWidth="3" />
        <circle cx="130" cy="162" r="6" fill="#991b1b" stroke={INK} strokeWidth="3" />
      </g>
    )
  }
  if (neckId === 'neck_scarf') {
    return (
      <g>
        <rect x="98" y="148" width="64" height="18" rx="9" fill="#dc2626" stroke={INK} strokeWidth="3.5" />
        <rect x="138" y="160" width="16" height="36" rx="5" fill="#dc2626" stroke={INK} strokeWidth="3.5" />
        <line x1="104" y1="157" x2="156" y2="157" stroke="#facc15" strokeWidth="4" />
      </g>
    )
  }
  if (neckId === 'neck_medal') {
    return (
      <g>
        <path d="M112 154 L130 186 L148 154" fill="none" stroke="#2563eb" strokeWidth="6" />
        <circle cx="130" cy="188" r="11" fill="url(#pdGold)" stroke={INK} strokeWidth="3" />
      </g>
    )
  }
  if (neckId === 'neck_lei') {
    return (
      <g>
        {[104, 114, 124, 136, 146, 156].map((x, i) => (
          <circle
            key={x}
            cx={x}
            cy={158 + Math.sin(i * 0.9) * 10}
            r="7"
            fill={i % 2 === 0 ? '#f43f5e' : '#facc15'}
            stroke={INK}
            strokeWidth="2.5"
          />
        ))}
      </g>
    )
  }
  return null
}

function renderEyes(eyeId) {
  const item = AVATAR_BY_ID.get(eyeId) || { iris: '#2580e8' }
  const iris = item.iris || '#2580e8'
  const kohl = eyeId === 'eye_kohl'
  if (eyeId === 'eye_wink') {
    return (
      <g>
        <ellipse cx="109" cy="100" rx="11" ry="12" fill="#fff" stroke={INK} strokeWidth="3" />
        <circle cx="110" cy="101" r="7" fill={iris} />
        <circle cx="110" cy="101" r="3.6" fill={INK} />
        <circle cx="107" cy="97" r="2.6" fill="#fff" />
        <path d="M140 101 Q151 92 162 101" fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
      </g>
    )
  }
  return (
    <g>
      {kohl && (
        <>
          <path d="M90 98 L122 96 L120 108 L96 105 Z" fill="#111827" />
          <path d="M170 98 L138 96 L140 108 L164 105 Z" fill="#111827" />
        </>
      )}
      <ellipse cx="109" cy="100" rx="11" ry="12" fill="#fff" stroke={INK} strokeWidth="3" />
      <ellipse cx="151" cy="100" rx="11" ry="12" fill="#fff" stroke={INK} strokeWidth="3" />
      <circle cx="110" cy="101" r="7" fill={iris} />
      <circle cx="150" cy="101" r="7" fill={iris} />
      <circle cx="110" cy="101" r="3.6" fill={INK} />
      <circle cx="150" cy="101" r="3.6" fill={INK} />
      <circle cx="107" cy="97" r="2.8" fill="#fff" />
      <circle cx="147" cy="97" r="2.8" fill="#fff" />
      {eyeId === 'eye_sparkle' && (
        <>
          <circle cx="113" cy="104" r="1.8" fill="#fff" />
          <circle cx="153" cy="104" r="1.8" fill="#fff" />
        </>
      )}
    </g>
  )
}

function renderBrows(browId, hairColor) {
  const c = browId === 'brow_gold' ? '#eab308' : hairColor.hex
  const w = browId === 'brow_thick' ? 7 : 5
  if (browId === 'brow_angry') {
    return (
      <g stroke={c} strokeWidth={w} strokeLinecap="round" fill="none">
        <path d="M96 81 L122 88" />
        <path d="M164 81 L138 88" />
      </g>
    )
  }
  if (browId === 'brow_arched') {
    return (
      <g stroke={c} strokeWidth={w} strokeLinecap="round" fill="none">
        <path d="M96 84 Q109 74 122 83" />
        <path d="M138 83 Q151 74 164 84" />
      </g>
    )
  }
  if (browId === 'brow_raised') {
    return (
      <g stroke={c} strokeWidth={w} strokeLinecap="round" fill="none">
        <path d="M96 84 Q109 80 122 84" />
        <path d="M138 78 Q151 70 164 78" />
      </g>
    )
  }
  return (
    <g stroke={c} strokeWidth={w} strokeLinecap="round" fill="none">
      <path d="M96 84 Q109 79 122 84" />
      <path d="M138 84 Q151 79 164 84" />
    </g>
  )
}

function renderNose(noseId, skin) {
  if (noseId === 'nose_sharp') {
    return <path d="M130 100 L125 114 L135 114" fill="none" stroke={skin.shade} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
  }
  if (noseId === 'nose_wide') {
    return <ellipse cx="130" cy="112" rx="8" ry="5" fill={skin.shade} />
  }
  if (noseId === 'nose_button') {
    return <circle cx="130" cy="111" r="4.5" fill={skin.shade} />
  }
  return <path d="M126 112 Q130 118 134 112" fill="none" stroke={skin.shade} strokeWidth="3.5" strokeLinecap="round" />
}

function renderMouth(mouthId) {
  if (mouthId === 'mouth_grin') {
    return (
      <g>
        <path d="M111 124 Q130 144 149 124 Z" fill="#fff" stroke={INK} strokeWidth="3" />
        <path d="M117 132 Q130 138 143 132" fill="none" stroke="#f43f5e" strokeWidth="3" />
      </g>
    )
  }
  if (mouthId === 'mouth_gold') {
    return <path d="M111 124 Q130 143 149 124 Z" fill="#facc15" stroke={INK} strokeWidth="3" />
  }
  if (mouthId === 'mouth_lip') {
    return (
      <g>
        <path d="M116 126 Q130 120 144 126 Q130 138 116 126 Z" fill="#e11d48" stroke={INK} strokeWidth="2.5" />
      </g>
    )
  }
  if (mouthId === 'mouth_smirk') {
    return <path d="M116 128 Q134 134 146 122" fill="none" stroke={INK} strokeWidth="3.8" strokeLinecap="round" />
  }
  if (mouthId === 'mouth_cool') {
    return <line x1="118" y1="128" x2="142" y2="128" stroke={INK} strokeWidth="3.8" strokeLinecap="round" />
  }
  return <path d="M114 125 Q130 139 146 125" fill="#fff" stroke={INK} strokeWidth="3" strokeLinecap="round" />
}

function renderBeard(beardId, hairColor) {
  if (!beardId || beardId === 'beard_none') return null
  if (beardId === 'beard_santa') {
    return (
      <path
        d="M84 114 Q82 160 130 172 Q178 160 176 114 Q162 126 146 122 Q130 114 114 122 Q98 126 84 114 Z"
        fill="#f8fafc"
        stroke={INK}
        strokeWidth="3.5"
      />
    )
  }
  if (beardId === 'beard_pharaoh') {
    return (
      <g>
        <path d="M121 142 L139 142 L135 178 Q130 184 125 178 Z" fill="url(#pdGold)" stroke={INK} strokeWidth="3" />
        <line x1="123" y1="152" x2="137" y2="152" stroke="#1d4ed8" strokeWidth="3" />
        <line x1="124" y1="162" x2="136" y2="162" stroke="#1d4ed8" strokeWidth="3" />
        <line x1="125" y1="172" x2="135" y2="172" stroke="#1d4ed8" strokeWidth="3" />
      </g>
    )
  }
  if (beardId === 'beard_mariachi') {
    return (
      <path
        d="M130 120 Q114 114 102 126 Q116 128 130 124 Q144 128 158 126 Q146 114 130 120 Z"
        fill={hairColor.hex}
        stroke={INK}
        strokeWidth="2.5"
      />
    )
  }
  if (beardId === 'beard_viking') {
    return (
      <g>
        <path d="M88 118 Q130 176 172 118 Q154 134 130 134 Q106 134 88 118 Z" fill={hairColor.hex} stroke={INK} strokeWidth="3.5" />
        <rect x="122" y="150" width="16" height="22" rx="6" fill={hairColor.hex} stroke={INK} strokeWidth="3" />
        <line x1="122" y1="162" x2="138" y2="162" stroke="#facc15" strokeWidth="4" />
      </g>
    )
  }
  if (beardId === 'beard_goatee') {
    return <path d="M116 134 Q130 154 144 134 Q130 142 116 134 Z" fill={hairColor.hex} stroke={INK} strokeWidth="2.5" />
  }
  return <path d="M90 122 Q130 156 170 122" fill="none" stroke={hairColor.hex} strokeWidth="8" opacity="0.45" strokeLinecap="round" />
}

function renderHair(hairId, hairColor) {
  if (!hairId || hairId === 'hair_none') return null
  const item = AVATAR_BY_ID.get(hairId)
  // Perucas Afro de Países (estilo Ludijogos image_74c9ef!)
  if (item?.colors) {
    const [c1, c2, c3] = item.colors
    return (
      <g>
        <circle cx="88" cy="76" r="26" fill={c1} stroke={INK} strokeWidth="3.5" />
        <circle cx="102" cy="54" r="24" fill={c1} stroke={INK} strokeWidth="3.5" />
        <circle cx="130" cy="48" r="26" fill={c2} stroke={INK} strokeWidth="3.5" />
        <circle cx="158" cy="54" r="24" fill={c3} stroke={INK} strokeWidth="3.5" />
        <circle cx="172" cy="76" r="26" fill={c3} stroke={INK} strokeWidth="3.5" />
        <circle cx="96" cy="68" r="20" fill={c1} />
        <circle cx="130" cy="58" r="21" fill={c2} />
        <circle cx="164" cy="68" r="20" fill={c3} />
      </g>
    )
  }
  const c = hairColor.hex
  const hi = hairColor.hi
  if (hairId === 'hair_cleopatra') {
    return (
      <g>
        <path d="M78 96 Q78 44 130 44 Q182 44 182 96 L186 144 L164 144 L166 84 L94 84 L96 144 L74 144 Z" fill="#18181b" stroke={INK} strokeWidth="3.5" />
        <rect x="86" y="70" width="88" height="9" rx="4" fill="url(#pdGold)" stroke={INK} strokeWidth="2.5" />
        <circle cx="84" cy="142" r="5" fill="#facc15" />
        <circle cx="176" cy="142" r="5" fill="#facc15" />
      </g>
    )
  }
  if (hairId === 'hair_spiky') {
    return (
      <path
        d="M84 86 L76 62 L98 66 L106 38 L126 56 L142 36 L154 58 L178 52 L172 86 Q152 68 130 68 Q108 68 84 86 Z"
        fill={c}
        stroke={INK}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
    )
  }
  if (hairId === 'hair_mohawk') {
    return <path d="M116 66 L120 26 L130 38 L140 24 L144 66 Z" fill={c} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
  }
  if (hairId === 'hair_afro') {
    return (
      <g>
        <circle cx="130" cy="68" r="54" fill={c} stroke={INK} strokeWidth="4" />
        <path d="M94 86 Q130 62 166 86 Q160 116 130 116 Q100 116 94 86 Z" fill="none" />
      </g>
    )
  }
  if (hairId === 'hair_bob' || hairId === 'hair_long') {
    const bot = hairId === 'hair_long' ? 168 : 138
    return (
      <g>
        <path d={`M80 96 Q80 42 130 42 Q180 42 180 96 L184 ${bot} L164 ${bot} L164 82 Q130 66 96 82 L96 ${bot} L76 ${bot} Z`} fill={c} stroke={INK} strokeWidth="3.5" />
        <path d="M98 62 Q130 52 162 62" fill="none" stroke={hi} strokeWidth="4" strokeLinecap="round" opacity="0.6" />
      </g>
    )
  }
  if (hairId === 'hair_geisha') {
    return (
      <g>
        <circle cx="130" cy="40" r="24" fill="#18181b" stroke={INK} strokeWidth="3.5" />
        <line x1="96" y1="36" x2="164" y2="44" stroke="#facc15" strokeWidth="4" strokeLinecap="round" />
        <circle cx="102" cy="48" r="8" fill="#f43f5e" stroke={INK} strokeWidth="2.5" />
        <path d="M84 88 Q86 48 130 48 Q174 48 176 88 Q152 68 130 68 Q108 68 84 88 Z" fill="#18181b" stroke={INK} strokeWidth="3.5" />
      </g>
    )
  }
  if (hairId === 'hair_ponytail') {
    return (
      <g>
        <path d="M158 54 Q194 46 196 106 Q178 96 164 78 Z" fill={c} stroke={INK} strokeWidth="3.5" />
        <path d="M84 88 Q86 44 130 44 Q174 44 176 88 Q150 68 130 68 Q110 68 84 88 Z" fill={c} stroke={INK} strokeWidth="3.5" />
      </g>
    )
  }
  // Corte Clássico / Slick / Dreads
  return (
    <g>
      <path d="M84 88 Q84 44 130 44 Q176 44 176 88 Q152 68 130 68 Q108 68 84 88 Z" fill={c} stroke={INK} strokeWidth="3.5" />
      <path d="M100 58 Q130 49 158 58" fill="none" stroke={hi} strokeWidth="4" strokeLinecap="round" opacity="0.55" />
    </g>
  )
}

function renderGlasses(glassId) {
  if (!glassId || glassId === 'glass_none') return null
  if (glassId === 'glass_eyepatch') {
    return (
      <g>
        <line x1="88" y1="84" x2="172" y2="104" stroke={INK} strokeWidth="4" />
        <ellipse cx="109" cy="100" rx="14" ry="13" fill="#18181b" stroke={INK} strokeWidth="3" />
      </g>
    )
  }
  if (glassId === 'glass_visor') {
    return <rect x="88" y="88" width="84" height="22" rx="10" fill="#22d3ee" fillOpacity="0.78" stroke="#7c3aed" strokeWidth="4" />
  }
  if (glassId === 'glass_monocle') {
    return (
      <g>
        <circle cx="151" cy="100" r="14" fill="#bae6fd" fillOpacity="0.45" stroke="#eab308" strokeWidth="4" />
        <path d="M165 104 Q172 132 162 150" fill="none" stroke="#eab308" strokeWidth="2.5" />
      </g>
    )
  }
  const fill = glassId === 'glass_juliet' ? '#06b6d4' : glassId === 'glass_star' ? '#f43f5e' : '#111827'
  const stroke = glassId === 'glass_aviator' ? '#facc15' : INK
  return (
    <g>
      <rect x="92" y="89" width="33" height="22" rx={glassId === 'glass_round' ? 11 : 6} fill={fill} fillOpacity="0.88" stroke={stroke} strokeWidth="3.5" />
      <rect x="135" y="89" width="33" height="22" rx={glassId === 'glass_round' ? 11 : 6} fill={fill} fillOpacity="0.88" stroke={stroke} strokeWidth="3.5" />
      <line x1="125" y1="98" x2="135" y2="98" stroke={stroke} strokeWidth="3.5" />
      <line x1="97" y1="94" x2="107" y2="104" stroke="#fff" strokeWidth="2.5" opacity="0.55" />
      <line x1="140" y1="94" x2="150" y2="104" stroke="#fff" strokeWidth="2.5" opacity="0.55" />
    </g>
  )
}

function renderHat(hatId) {
  if (!hatId || hatId === 'hat_none') return null
  if (hatId === 'hat_nemes') {
    return (
      <g>
        <path d="M72 78 Q78 32 130 32 Q182 32 188 78 L196 144 L172 140 L170 76 Q130 64 90 76 L88 140 L64 144 Z" fill="url(#pdGold)" stroke={INK} strokeWidth="4" />
        <path d="M84 54 L176 54 M78 66 L182 66 M72 96 L88 96 M172 96 L188 96 M68 114 L88 114 M172 114 L192 114" stroke="#1d4ed8" strokeWidth="5" />
        <path d="M124 48 Q130 22 136 48 Z" fill="#facc15" stroke={INK} strokeWidth="3" />
      </g>
    )
  }
  if (hatId === 'hat_cleopatra_crown') {
    return (
      <g>
        <rect x="86" y="58" width="88" height="12" rx="5" fill="url(#pdGold)" stroke={INK} strokeWidth="3" />
        <circle cx="130" cy="54" r="9" fill="#06b6d4" stroke="#facc15" strokeWidth="4" />
      </g>
    )
  }
  if (hatId === 'hat_santa') {
    return (
      <g>
        <path d="M84 72 Q110 18 176 46 Q178 60 168 72 Z" fill="#b91c1c" stroke={INK} strokeWidth="4" />
        <rect x="80" y="64" width="100" height="18" rx="9" fill="#f8fafc" stroke={INK} strokeWidth="3.5" />
        <circle cx="182" cy="50" r="11" fill="#f8fafc" stroke={INK} strokeWidth="3.5" />
      </g>
    )
  }
  if (hatId === 'hat_reindeer') {
    return (
      <g stroke="#78350f" strokeWidth="7" strokeLinecap="round" fill="none">
        <path d="M104 58 L92 28 M96 42 L82 36 M100 36 L108 26" />
        <path d="M156 58 L168 28 M164 42 L178 36 M160 36 L152 26" />
      </g>
    )
  }
  if (hatId === 'hat_cap_red' || hatId === 'hat_cap_white') {
    const c = hatId === 'hat_cap_red' ? '#dc2626' : '#f8fafc'
    return (
      <g>
        <path d="M84 74 Q86 38 130 38 Q174 38 176 74 Z" fill={c} stroke={INK} strokeWidth="4" />
        <path d="M82 72 Q132 62 194 74 Q166 84 82 78 Z" fill={c} stroke={INK} strokeWidth="3.5" />
      </g>
    )
  }
  if (hatId === 'hat_crown') {
    return (
      <g>
        <path d="M90 66 L94 34 L112 52 L130 26 L148 52 L166 34 L170 66 Z" fill="url(#pdGold)" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <circle cx="130" cy="52" r="5" fill="#dc2626" />
      </g>
    )
  }
  if (hatId === 'hat_sombrero') {
    return (
      <g>
        <ellipse cx="130" cy="64" rx="76" ry="15" fill="#18181b" stroke="#facc15" strokeWidth="4" />
        <path d="M98 62 Q130 16 162 62 Z" fill="#18181b" stroke={INK} strokeWidth="4" />
        <line x1="98" y1="54" x2="162" y2="54" stroke="#dc2626" strokeWidth="5" />
      </g>
    )
  }
  if (hatId === 'hat_pirate') {
    return (
      <g>
        <path d="M72 72 Q130 20 188 72 Q158 58 130 62 Q102 58 72 72 Z" fill="#27272a" stroke={INK} strokeWidth="4" />
        <circle cx="130" cy="48" r="8" fill="#f8fafc" />
      </g>
    )
  }
  if (hatId === 'hat_viking') {
    return (
      <g>
        <path d="M84 62 Q62 42 74 22 Q82 40 94 48" fill="#fef3c7" stroke={INK} strokeWidth="3.5" />
        <path d="M176 62 Q198 42 186 22 Q178 40 166 48" fill="#fef3c7" stroke={INK} strokeWidth="3.5" />
        <path d="M86 72 Q88 36 130 36 Q172 36 174 72 Z" fill="#64748b" stroke={INK} strokeWidth="4" />
      </g>
    )
  }
  if (hatId === 'hat_cangaceiro') {
    return (
      <g>
        <path d="M78 72 Q130 28 182 72 L172 52 Q130 42 88 52 Z" fill="#92400e" stroke={INK} strokeWidth="4" />
        <circle cx="114" cy="54" r="3.5" fill="#facc15" />
        <circle cx="130" cy="50" r="4" fill="#facc15" />
        <circle cx="146" cy="54" r="3.5" fill="#facc15" />
      </g>
    )
  }
  if (hatId === 'hat_ninja') {
    return (
      <g>
        <rect x="84" y="60" width="92" height="16" rx="6" fill="#18181b" stroke={INK} strokeWidth="3" />
        <rect x="110" y="62" width="40" height="12" rx="3" fill="#cbd5e1" stroke={INK} strokeWidth="2.5" />
      </g>
    )
  }
  // Capacete / Boina / Cartola
  return (
    <g>
      <path d="M86 72 Q90 32 130 32 Q170 32 174 72 Z" fill={hatId === 'hat_helmet' ? '#16a34a' : '#18181b'} stroke={INK} strokeWidth="4" />
      <rect x="78" y="66" width="104" height="10" rx="5" fill="#facc15" stroke={INK} strokeWidth="3" />
    </g>
  )
}

function renderHandProp(handId) {
  if (!handId || handId === 'hand_none') return null
  if (handId === 'hand_mic') {
    return (
      <g transform="translate(184, 182)">
        <rect x="2" y="18" width="9" height="32" rx="4" fill="#1e293b" stroke={INK} strokeWidth="3" />
        <circle cx="6.5" cy="12" r="11" fill="#94a3b8" stroke={INK} strokeWidth="3" />
        <line x1="-2" y1="12" x2="15" y2="12" stroke="#334155" strokeWidth="2.5" />
      </g>
    )
  }
  if (handId === 'hand_ankh') {
    return (
      <g transform="translate(186, 152)">
        <rect x="4" y="28" width="7" height="122" rx="3" fill="url(#pdGold)" stroke={INK} strokeWidth="3" />
        <rect x="-10" y="42" width="35" height="8" rx="4" fill="url(#pdGold)" stroke={INK} strokeWidth="3" />
        <ellipse cx="7.5" cy="18" rx="13" ry="18" fill="none" stroke="#facc15" strokeWidth="7" />
        <ellipse cx="7.5" cy="18" rx="13" ry="18" fill="none" stroke={INK} strokeWidth="2.5" />
      </g>
    )
  }
  if (handId === 'hand_ball') {
    return (
      <g transform="translate(188, 212)">
        <circle cx="12" cy="12" r="18" fill="#f8fafc" stroke={INK} strokeWidth="3.5" />
        <polygon points="12,3 19,9 16,17 8,17 5,9" fill="#18181b" />
      </g>
    )
  }
  if (handId === 'hand_cards') {
    return (
      <g transform="translate(180, 198)">
        <rect x="0" y="0" width="18" height="26" rx="3" fill="#fff" stroke={INK} strokeWidth="2.5" transform="rotate(-12)" />
        <rect x="10" y="-2" width="18" height="26" rx="3" fill="#fff" stroke={INK} strokeWidth="2.5" transform="rotate(10)" />
        <text x="16" y="16" fontSize="12" fontWeight="900" fill="#dc2626">♥</text>
      </g>
    )
  }
  if (handId === 'hand_pizza') {
    return (
      <g transform="translate(184, 198)">
        <polygon points="14,0 30,28 -2,28" fill="#facc15" stroke={INK} strokeWidth="3" />
        <line x1="-2" y1="28" x2="30" y2="28" stroke="#d97706" strokeWidth="6" strokeLinecap="round" />
        <circle cx="14" cy="14" r="3.2" fill="#dc2626" />
        <circle cx="9" cy="22" r="2.8" fill="#dc2626" />
        <circle cx="19" cy="21" r="2.8" fill="#dc2626" />
      </g>
    )
  }
  if (handId === 'hand_trophy') {
    return (
      <g transform="translate(182, 192)">
        <path d="M2 4 L26 4 L22 24 L6 24 Z" fill="url(#pdGold)" stroke={INK} strokeWidth="3" />
        <rect x="10" y="24" width="8" height="10" fill="#d97706" stroke={INK} strokeWidth="2.5" />
        <rect x="4" y="32" width="20" height="6" rx="2" fill="#78350f" stroke={INK} strokeWidth="2.5" />
      </g>
    )
  }
  if (handId === 'hand_katana') {
    return (
      <g transform="translate(184, 150)">
        <line x1="8" y1="86" x2="26" y2="4" stroke="#e2e8f0" strokeWidth="6" strokeLinecap="round" />
        <line x1="2" y1="68" x2="18" y2="72" stroke="#facc15" strokeWidth="5" strokeLinecap="round" />
        <line x1="8" y1="70" x2="4" y2="92" stroke="#18181b" strokeWidth="6" strokeLinecap="round" />
      </g>
    )
  }
  if (handId === 'hand_guitar') {
    return (
      <g transform="translate(174, 180)">
        <line x1="16" y1="48" x2="38" y2="0" stroke="#92400e" strokeWidth="6" strokeLinecap="round" />
        <ellipse cx="14" cy="50" rx="14" ry="18" fill="#dc2626" stroke={INK} strokeWidth="3.5" />
        <circle cx="14" cy="48" r="5" fill="#18181b" />
      </g>
    )
  }
  if (handId === 'hand_fan') {
    return (
      <g transform="translate(182, 196)">
        <path d="M10 28 L-6 4 Q12 -6 30 4 Z" fill="#f43f5e" stroke="#facc15" strokeWidth="3" />
      </g>
    )
  }
  // Bandeiras de Países
  const flagMap = {
    hand_flag_br: ['#16a34a', '#facc15', '#1d4ed8'],
    hand_flag_eg: ['#dc2626', '#f8fafc', '#111827'],
    hand_flag_jp: ['#f8fafc', '#dc2626', '#f8fafc'],
  }
  const fc = flagMap[handId] || ['#16a34a', '#facc15', '#1d4ed8']
  return (
    <g transform="translate(186, 168)">
      <line x1="4" y1="0" x2="4" y2="72" stroke="#78350f" strokeWidth="4.5" strokeLinecap="round" />
      <rect x="6" y="4" width="38" height="24" rx="3" fill={fc[0]} stroke={INK} strokeWidth="2.5" />
      <rect x="6" y="12" width="38" height="8" fill={fc[1]} />
      <rect x="6" y="20" width="38" height="8" fill={fc[2]} />
    </g>
  )
}

function renderFrontExtra(extra) {
  if (extra === 'extra_halo') {
    return <ellipse cx="130" cy="24" rx="34" ry="8" fill="none" stroke="#fde047" strokeWidth="6" />
  }
  if (extra === 'extra_pet_cat') {
    return (
      <g transform="translate(22, 248)">
        <ellipse cx="24" cy="46" rx="15" ry="18" fill="#18181b" stroke={INK} strokeWidth="3" />
        <circle cx="24" cy="24" r="13" fill="#18181b" stroke={INK} strokeWidth="3" />
        <polygon points="14,16 11,4 21,12" fill="#18181b" stroke={INK} strokeWidth="2.5" />
        <polygon points="34,16 37,4 27,12" fill="#18181b" stroke={INK} strokeWidth="2.5" />
        <circle cx="19" cy="23" r="2.5" fill="#22d3ee" />
        <circle cx="29" cy="23" r="2.5" fill="#22d3ee" />
        <path d="M15 36 Q24 42 33 36" fill="none" stroke="#facc15" strokeWidth="4" />
      </g>
    )
  }
  if (extra === 'extra_pet_macaw') {
    return (
      <g transform="translate(20, 244)">
        <ellipse cx="24" cy="44" rx="14" ry="18" fill="#2563eb" stroke={INK} strokeWidth="3" />
        <circle cx="24" cy="24" r="12" fill="#dc2626" stroke={INK} strokeWidth="3" />
        <polygon points="24,24 34,27 24,31" fill="#facc15" stroke={INK} strokeWidth="2" />
      </g>
    )
  }
  if (extra === 'extra_pet_panda') {
    return (
      <g transform="translate(20, 248)">
        <ellipse cx="24" cy="46" rx="16" ry="17" fill="#f8fafc" stroke={INK} strokeWidth="3" />
        <circle cx="24" cy="24" r="14" fill="#f8fafc" stroke={INK} strokeWidth="3" />
        <circle cx="13" cy="13" r="5" fill="#18181b" />
        <circle cx="35" cy="13" r="5" fill="#18181b" />
        <circle cx="19" cy="24" r="3.5" fill="#18181b" />
        <circle cx="29" cy="24" r="3.5" fill="#18181b" />
      </g>
    )
  }
  return null
}

export function AvatarFigure({ config, mode = 'full', className = '' }) {
  const cfg = normalizeAvatarConfig(config)
  if (cfg.costume && COSTUME_BY_ID.has(cfg.costume)) {
    const c = COSTUME_BY_ID.get(cfg.costume)
    return (
      <img
        src={c.img}
        alt=""
        className={'jg-full-avatar-img ' + (mode === 'head' ? 'is-head ' : 'is-full ') + className}
        loading={mode === 'full' ? 'lazy' : 'eager'}
        decoding="async"
      />
    )
  }

  const skin = SKIN_BY_ID.get(cfg.skin) || SKIN_TONES[4]
  const hairColor = HAIR_COLOR_BY_ID.get(cfg.hairColor) || HAIR_COLORS[0]
  const vb = mode === 'head' ? '48 16 164 164' : '12 10 236 312'

  return (
    <svg viewBox={vb} className={'jg-paperdoll-svg ' + className} aria-hidden="true">
      <defs>
        <linearGradient id="pdGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <radialGradient id="pdFaceShade" cx="45%" cy="35%" r="65%">
          <stop offset="0%" stopColor={skin.hex} />
          <stop offset="100%" stopColor={skin.shade} />
        </radialGradient>
      </defs>

      {mode === 'full' && <ellipse cx="130" cy="310" rx="54" ry="9" fill="#000" opacity="0.16" />}
      {renderBackExtra(cfg.extra)}
      {mode === 'full' && renderShoes(cfg.shoes)}
      {mode === 'full' && renderPants(cfg.pants, skin)}
      {renderTorso(cfg, skin)}
      {renderNeck(cfg.neck)}

      {/* Pescoço e Cabeça */}
      <rect x="118" y="138" width="24" height="22" rx="10" fill={skin.shade} stroke={INK} strokeWidth="3.5" />
      <circle cx="80" cy="104" r="11" fill={skin.hex} stroke={INK} strokeWidth="3.5" />
      <circle cx="180" cy="104" r="11" fill={skin.hex} stroke={INK} strokeWidth="3.5" />
      <ellipse cx="130" cy="100" rx="48" ry="50" fill="url(#pdFaceShade)" stroke={INK} strokeWidth="4" />

      {/* Bochechas */}
      <ellipse cx="98" cy="114" rx="7" ry="4" fill={skin.blush} opacity="0.5" />
      <ellipse cx="162" cy="114" rx="7" ry="4" fill={skin.blush} opacity="0.5" />

      {renderEyes(cfg.eyes)}
      {renderBrows(cfg.brows, hairColor)}
      {renderNose(cfg.nose, skin)}
      {renderBeard(cfg.beard, hairColor)}
      {renderMouth(cfg.mouth)}
      {renderGlasses(cfg.glasses)}
      {renderHair(cfg.hair, hairColor)}
      {renderHat(cfg.hat)}
      {mode === 'full' && renderHandProp(cfg.hand)}
      {renderFrontExtra(cfg.extra)}
    </svg>
  )
}

// Miniatura isolada para os cards da Loja e Armário (exatamente como nas telas do Ludijogos)
export function ItemThumb({ item, config }) {
  if (item.slot === 'costume' && item.img) {
    return <img src={item.img} alt="" className="ludi-card-costume-img" loading="lazy" decoding="async" />
  }
  const cfg = normalizeAvatarConfig(config)
  const skin = SKIN_BY_ID.get(item.slot === 'skin' ? item.id : cfg.skin) || SKIN_TONES[4]
  const hairColor = HAIR_COLOR_BY_ID.get(cfg.hairColor) || HAIR_COLORS[0]

  if (item.slot === 'skin') {
    return (
      <svg viewBox="62 42 136 118" className="ludi-thumb-svg" aria-hidden="true">
        <circle cx="80" cy="104" r="11" fill={skin.hex} stroke={INK} strokeWidth="4" />
        <circle cx="180" cy="104" r="11" fill={skin.hex} stroke={INK} strokeWidth="4" />
        <ellipse cx="130" cy="100" rx="48" ry="50" fill={skin.hex} stroke={INK} strokeWidth="4" />
      </svg>
    )
  }
  if (['brows', 'eyes', 'nose', 'mouth', 'beard'].includes(item.slot)) {
    return (
      <svg viewBox="62 42 136 128" className="ludi-thumb-svg" aria-hidden="true">
        <circle cx="80" cy="104" r="11" fill={skin.hex} stroke={INK} strokeWidth="3.5" />
        <circle cx="180" cy="104" r="11" fill={skin.hex} stroke={INK} strokeWidth="3.5" />
        <ellipse cx="130" cy="100" rx="48" ry="50" fill={skin.hex} stroke={INK} strokeWidth="4" />
        {item.slot === 'brows' && renderBrows(item.id, hairColor)}
        {item.slot === 'eyes' && renderEyes(item.id)}
        {item.slot === 'nose' && renderNose(item.id, skin)}
        {item.slot === 'mouth' && renderMouth(item.id)}
        {item.slot === 'beard' && renderBeard(item.id, hairColor)}
      </svg>
    )
  }
  if (item.slot === 'hair') {
    return (
      <svg viewBox="56 20 148 148" className="ludi-thumb-svg" aria-hidden="true">
        <rect x="116" y="138" width="28" height="22" rx="8" fill={skin.shade} stroke={INK} strokeWidth="3" />
        <circle cx="80" cy="104" r="11" fill={skin.hex} stroke={INK} strokeWidth="3.5" />
        <circle cx="180" cy="104" r="11" fill={skin.hex} stroke={INK} strokeWidth="3.5" />
        <ellipse cx="130" cy="100" rx="48" ry="50" fill={skin.hex} stroke={INK} strokeWidth="4" />
        {renderHair(item.id, hairColor)}
      </svg>
    )
  }
  if (item.slot === 'hat') {
    return (
      <svg viewBox="56 14 148 110" className="ludi-thumb-svg" aria-hidden="true">
        <defs>
          <linearGradient id="pdGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
        </defs>
        {item.id === 'hat_none' ? (
          <text x="130" y="76" textAnchor="middle" fontSize="28" fontWeight="900" fill="#64748b">∅</text>
        ) : (
          renderHat(item.id)
        )}
      </svg>
    )
  }
  if (item.slot === 'glasses') {
    return (
      <svg viewBox="76 68 108 66" className="ludi-thumb-svg" aria-hidden="true">
        {item.id === 'glass_none' ? (
          <text x="130" y="108" textAnchor="middle" fontSize="26" fontWeight="900" fill="#64748b">∅</text>
        ) : (
          renderGlasses(item.id)
        )}
      </svg>
    )
  }
  if (item.slot === 'neck') {
    return (
      <svg viewBox="80 134 100 72" className="ludi-thumb-svg" aria-hidden="true">
        <defs>
          <linearGradient id="pdGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
        </defs>
        {item.id === 'neck_none' ? (
          <text x="130" y="178" textAnchor="middle" fontSize="26" fontWeight="900" fill="#64748b">∅</text>
        ) : (
          renderNeck(item.id)
        )}
      </svg>
    )
  }
  if (item.slot === 'shoes') {
    return (
      <svg viewBox="70 274 120 48" className="ludi-thumb-svg" aria-hidden="true">
        {renderShoes(item.id)}
      </svg>
    )
  }
  if (item.slot === 'hand') {
    return (
      <svg viewBox="162 146 72 110" className="ludi-thumb-svg" aria-hidden="true">
        <defs>
          <linearGradient id="pdGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
        </defs>
        {item.id === 'hand_none' ? (
          <text x="198" y="208" textAnchor="middle" fontSize="26" fontWeight="900" fill="#64748b">∅</text>
        ) : (
          renderHandProp(item.id)
        )}
      </svg>
    )
  }
  if (item.slot === 'extra') {
    return (
      <svg viewBox="12 10 236 300" className="ludi-thumb-svg" aria-hidden="true">
        <defs>
          <linearGradient id="pdGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
        </defs>
        {item.id === 'extra_none' ? (
          <text x="130" y="168" textAnchor="middle" fontSize="54" fontWeight="900" fill="#64748b">∅</text>
        ) : (
          <>
            {renderBackExtra(item.id)}
            {renderFrontExtra(item.id)}
          </>
        )}
      </svg>
    )
  }
  // shirt / pants / dress / coat
  if (item.slot === 'pants') {
    return (
      <svg viewBox="72 216 116 90" className="ludi-thumb-svg" aria-hidden="true">
        <defs>
          <linearGradient id="pdGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
        </defs>
        {renderPants(item.id, skin)}
      </svg>
    )
  }
  if (item.slot === 'shirt' || item.slot === 'dress' || item.slot === 'coat') {
    const previewCfg = {
      ...cfg,
      costume: null,
      shirt: item.slot === 'shirt' ? item.id : 'shirt_basic',
      dress: item.slot === 'dress' ? item.id : 'dress_none',
      coat: item.slot === 'coat' ? item.id : 'coat_none',
    }
    return (
      <svg viewBox="56 144 148 148" className="ludi-thumb-svg" aria-hidden="true">
        {renderTorso(previewCfg, skin)}
      </svg>
    )
  }
  return null
}
