import {
  AVATAR_BY_ID,
  BODY_BY_ID,
  BODY_TYPES,
  EYE_BY_ID,
  EYE_OPTIONS,
  FACE_BY_ID,
  FACE_SHAPES,
  HAIR_COLOR_BY_ID,
  HAIR_COLORS,
  JERSEY_BY_ID,
  KIT_BY_ID,
  KIT_AVATARS,
  SKIN_BY_ID,
  SKIN_TONES,
  normalizeAvatarConfig,
} from './avatar-catalog.mjs'

const INK = '#241310'

function renderWings(extra) {
  if (extra === 'extra_wings_gold') {
    return (
      <g opacity="0.96">
        <path d="M150 218 C52 140 24 220 58 312 C90 344 132 320 150 292 Z" fill="url(#c25Gold)" stroke={INK} strokeWidth="5" />
        <path d="M270 218 C368 140 396 220 362 312 C330 344 288 320 270 292 Z" fill="url(#c25Gold)" stroke={INK} strokeWidth="5" />
        <path d="M72 226 L138 258 M64 260 L138 282 M348 226 L282 258 M356 260 L282 282" stroke="#0891b2" strokeWidth="6" strokeLinecap="round" />
      </g>
    )
  }
  if (extra === 'extra_wings_angel') {
    return (
      <g opacity="0.95">
        <path d="M150 220 C58 152 34 226 66 306 C96 334 134 314 150 288 Z" fill="#f8fafc" stroke={INK} strokeWidth="5" />
        <path d="M270 220 C362 152 386 226 354 306 C324 334 286 314 270 288 Z" fill="#f8fafc" stroke={INK} strokeWidth="5" />
      </g>
    )
  }
  return null
}

function renderEyesOverlay(eyeId) {
  const eye = EYE_BY_ID.get(eyeId) || EYE_OPTIONS[0]
  if (eye.id === 'eye_brown') return null // Mantém olhos castanhos pintados originais
  if (eye.style === 'wink') {
    return (
      <g>
        <circle cx="187" cy="91" r="6.5" fill={eye.hex} />
        <circle cx="187" cy="91" r="3" fill="#111" />
        <circle cx="185" cy="89" r="2" fill="#fff" />
        <path d="M222 92 Q233 84 244 92" fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
      </g>
    )
  }
  return (
    <g>
      {eye.style === 'kohl' && (
        <>
          <path d="M170 88 L199 86 L197 97 L174 95 Z" fill="#111827" opacity="0.88" />
          <path d="M250 88 L221 86 L223 97 L246 95 Z" fill="#111827" opacity="0.88" />
        </>
      )}
      <circle cx="187" cy="91" r="6.8" fill={eye.hex} />
      <circle cx="233" cy="91" r="6.8" fill={eye.hex} />
      <circle cx="187" cy="91" r="3.2" fill="#111" />
      <circle cx="233" cy="91" r="3.2" fill="#111" />
      <circle cx="185" cy="88.5" r="2.2" fill="#fff" />
      <circle cx="231" cy="88.5" r="2.2" fill="#fff" />
    </g>
  )
}

function renderHairOverlay(hairId, hairColor) {
  if (!hairId || hairId === 'hair_none') return null
  const item = AVATAR_BY_ID.get(hairId)
  if (item?.colors) {
    const [c1, c2, c3] = item.colors
    return (
      <g>
        <circle cx="164" cy="58" r="32" fill={c1} stroke={INK} strokeWidth="4" />
        <circle cx="182" cy="34" r="30" fill={c1} stroke={INK} strokeWidth="4" />
        <circle cx="210" cy="28" r="32" fill={c2} stroke={INK} strokeWidth="4" />
        <circle cx="238" cy="34" r="30" fill={c3} stroke={INK} strokeWidth="4" />
        <circle cx="256" cy="58" r="32" fill={c3} stroke={INK} strokeWidth="4" />
        <circle cx="174" cy="50" r="24" fill={c1} />
        <circle cx="210" cy="40" r="26" fill={c2} />
        <circle cx="246" cy="50" r="24" fill={c3} />
      </g>
    )
  }
  const c = hairColor.hex
  const hi = hairColor.hi
  if (hairId === 'hair_cleopatra') {
    return (
      <g>
        <path d="M152 84 Q152 16 210 16 Q268 16 268 84 L274 150 L248 150 L250 66 L170 66 L172 150 L146 150 Z" fill="#18181b" stroke={INK} strokeWidth="4" />
        <rect x="160" y="50" width="100" height="12" rx="5" fill="url(#c25Gold)" stroke={INK} strokeWidth="3" />
      </g>
    )
  }
  if (hairId === 'hair_spiky') {
    return (
      <path
        d="M156 72 L148 38 L174 44 L184 8 L206 32 L224 6 L240 34 L270 28 L264 72 Q238 48 210 48 Q182 48 156 72 Z"
        fill={c}
        stroke={INK}
        strokeWidth="4"
        strokeLinejoin="round"
      />
    )
  }
  if (hairId === 'hair_mohawk') {
    return <path d="M192 52 L198 4 L210 18 L222 2 L228 52 Z" fill={c} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
  }
  if (hairId === 'hair_afro') {
    return <path d="M142 74 C132 10 288 10 278 74 Q244 48 210 48 Q176 48 142 74 Z" fill={c} stroke={INK} strokeWidth="4" />
  }
  if (hairId === 'hair_bob' || hairId === 'hair_long') {
    const bot = hairId === 'hair_long' ? 196 : 148
    return (
      <g>
        <path d={`M152 84 Q152 16 210 16 Q268 16 268 84 L272 ${bot} L248 ${bot} L248 64 Q210 46 172 64 L172 ${bot} L148 ${bot} Z`} fill={c} stroke={INK} strokeWidth="4" />
        <path d="M174 36 Q210 24 246 36" fill="none" stroke={hi} strokeWidth="5" strokeLinecap="round" opacity="0.6" />
      </g>
    )
  }
  return (
    <g>
      <path d="M156 72 Q158 18 210 18 Q262 18 264 72 Q236 48 210 48 Q184 48 156 72 Z" fill={c} stroke={INK} strokeWidth="4" />
      <path d="M174 36 Q210 25 246 36" fill="none" stroke={hi} strokeWidth="5" strokeLinecap="round" opacity="0.55" />
    </g>
  )
}

function renderJerseyOverlay(jerseyId, scaleX) {
  if (!jerseyId || jerseyId === 'jrs_none') return null
  const j = JERSEY_BY_ID.get(jerseyId)
  if (!j) return null
  return (
    <g transform={`translate(210, 0) scale(${scaleX}, 1) translate(-210, 0)`}>
      {/* Mangas */}
      <path d="M150 174 L118 212 L144 230 L164 202 Z" fill={j.c1} stroke={INK} strokeWidth="4" />
      <path d="M270 174 L302 212 L276 230 L256 202 Z" fill={j.c1} stroke={INK} strokeWidth="4" />
      {/* Peitoral */}
      <path d="M150 174 Q210 164 270 174 L264 316 Q210 326 156 316 Z" fill={j.c1} stroke={INK} strokeWidth="4.5" />
      {j.stripes && (
        <g opacity="0.88">
          <rect x="172" y="172" width="16" height="144" fill={j.c2} />
          <rect x="202" y="172" width="16" height="146" fill={j.c2} />
          <rect x="232" y="172" width="16" height="144" fill={j.c2} />
        </g>
      )}
      {j.hstripes && (
        <g opacity="0.9">
          <rect x="154" y="206" width="112" height="22" fill={j.c2} />
          <rect x="156" y="254" width="108" height="22" fill={j.c2} />
        </g>
      )}
      {/* Gola */}
      <path d="M180 170 Q210 196 240 170" fill="none" stroke={j.c2} strokeWidth="8" strokeLinecap="round" />
      <path d="M180 170 Q210 196 240 170" fill="none" stroke={INK} strokeWidth="2.5" />
      {/* Escudo */}
      {j.badge && (
        <g>
          <circle cx="236" cy="212" r="15" fill={j.c2} stroke={INK} strokeWidth="3" />
          <text x="236" y="217" textAnchor="middle" fontSize="11.5" fontWeight="900" fill={INK}>
            {j.badge}
          </text>
        </g>
      )}
      {/* Brilho 2.5D */}
      <path d="M168 184 Q210 194 252 184" fill="none" stroke="#fff" strokeWidth="4" opacity="0.22" strokeLinecap="round" />
    </g>
  )
}

function renderHatOverlay(hatId) {
  if (!hatId || hatId === 'hat_none') return null
  if (hatId === 'hat_nemes') {
    return (
      <g>
        <path d="M142 62 Q150 6 210 6 Q270 6 278 62 L292 150 L262 146 L258 60 Q210 46 162 60 L158 146 L128 150 Z" fill="url(#c25Gold)" stroke={INK} strokeWidth="4.5" />
        <path d="M156 32 L264 32 M148 48 L272 48 M140 88 L160 88 M260 88 L280 88 M134 114 L158 114 M262 114 L286 114" stroke="#1d4ed8" strokeWidth="6" />
        <path d="M202 26 Q210 -2 218 26 Z" fill="#facc15" stroke={INK} strokeWidth="3.5" />
      </g>
    )
  }
  if (hatId === 'hat_crown') {
    return (
      <g>
        <path d="M162 46 L168 6 L190 28 L210 0 L230 28 L252 6 L258 46 Z" fill="url(#c25Gold)" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <circle cx="210" cy="28" r="6" fill="#dc2626" />
      </g>
    )
  }
  if (hatId === 'hat_santa') {
    return (
      <g>
        <path d="M156 54 Q188 -4 268 24 Q270 42 258 54 Z" fill="#b91c1c" stroke={INK} strokeWidth="4.5" />
        <rect x="150" y="44" width="120" height="22" rx="11" fill="#f8fafc" stroke={INK} strokeWidth="4" />
        <circle cx="274" cy="28" r="13" fill="#f8fafc" stroke={INK} strokeWidth="4" />
      </g>
    )
  }
  if (hatId === 'hat_cap_red' || hatId === 'hat_cap_white') {
    const c = hatId === 'hat_cap_red' ? '#dc2626' : '#f8fafc'
    return (
      <g>
        <path d="M156 58 Q160 12 210 12 Q260 12 264 58 Z" fill={c} stroke={INK} strokeWidth="4.5" />
        <path d="M154 54 Q212 42 288 56 Q254 68 154 62 Z" fill={c} stroke={INK} strokeWidth="4" />
      </g>
    )
  }
  if (hatId === 'hat_pirate') {
    return (
      <g>
        <path d="M136 58 Q210 -6 284 58 Q246 40 210 46 Q174 40 136 58 Z" fill="#18181b" stroke={INK} strokeWidth="4.5" />
        <circle cx="210" cy="28" r="10" fill="#f8fafc" />
      </g>
    )
  }
  if (hatId === 'hat_cangaceiro') {
    return (
      <g>
        <path d="M144 58 Q210 4 276 58 L262 34 Q210 22 158 34 Z" fill="#92400e" stroke={INK} strokeWidth="4.5" />
        <circle cx="192" cy="36" r="4.5" fill="#facc15" />
        <circle cx="210" cy="31" r="5" fill="#facc15" />
        <circle cx="228" cy="36" r="4.5" fill="#facc15" />
      </g>
    )
  }
  if (hatId === 'hat_sombrero') {
    return (
      <g>
        <ellipse cx="210" cy="48" rx="92" ry="18" fill="#18181b" stroke="#facc15" strokeWidth="4.5" />
        <path d="M172 44 Q210 -6 248 44 Z" fill="#18181b" stroke={INK} strokeWidth="4.5" />
      </g>
    )
  }
  if (hatId === 'hat_viking') {
    return (
      <g>
        <path d="M156 46 Q128 22 142 -2 Q152 20 168 30" fill="#fef3c7" stroke={INK} strokeWidth="4" />
        <path d="M264 46 Q292 22 278 -2 Q268 20 252 30" fill="#fef3c7" stroke={INK} strokeWidth="4" />
        <path d="M158 56 Q162 14 210 14 Q258 14 262 56 Z" fill="#64748b" stroke={INK} strokeWidth="4.5" />
      </g>
    )
  }
  return null
}

function renderGlassesOverlay(glassId) {
  if (!glassId || glassId === 'glass_none') return null
  if (glassId === 'glass_eyepatch') {
    return (
      <g>
        <line x1="160" y1="74" x2="260" y2="96" stroke={INK} strokeWidth="4.5" />
        <ellipse cx="187" cy="91" rx="16" ry="14" fill="#18181b" stroke={INK} strokeWidth="3.5" />
      </g>
    )
  }
  if (glassId === 'glass_visor') {
    return <rect x="162" y="78" width="96" height="26" rx="12" fill="#22d3ee" fillOpacity="0.82" stroke="#7c3aed" strokeWidth="4.5" />
  }
  const fill = glassId === 'glass_juliet' ? '#06b6d4' : '#111827'
  const stroke = glassId === 'glass_aviator' ? '#facc15' : INK
  return (
    <g>
      <rect x="166" y="79" width="38" height="25" rx={glassId === 'glass_round' ? 12 : 6} fill={fill} fillOpacity="0.88" stroke={stroke} strokeWidth="4" />
      <rect x="216" y="79" width="38" height="25" rx={glassId === 'glass_round' ? 12 : 6} fill={fill} fillOpacity="0.88" stroke={stroke} strokeWidth="4" />
      <line x1="204" y1="90" x2="216" y2="90" stroke={stroke} strokeWidth="4" />
      <line x1="172" y1="84" x2="184" y2="96" stroke="#fff" strokeWidth="3" opacity="0.55" />
      <line x1="222" y1="84" x2="234" y2="96" stroke="#fff" strokeWidth="3" opacity="0.55" />
    </g>
  )
}

function renderNeckOverlay(neckId) {
  if (!neckId || neckId === 'neck_none') return null
  if (neckId === 'neck_usekh') {
    return (
      <g>
        <path d="M166 168 Q210 228 254 168 L242 162 Q210 202 178 162 Z" fill="url(#c25Gold)" stroke={INK} strokeWidth="4" />
        <path d="M176 178 Q210 212 244 178" fill="none" stroke="#06b6d4" strokeWidth="6" strokeLinecap="round" />
      </g>
    )
  }
  if (neckId === 'neck_gold') {
    return (
      <g>
        <path d="M182 170 Q210 218 238 170" fill="none" stroke="#facc15" strokeWidth="7" strokeLinecap="round" />
        <circle cx="210" cy="204" r="11" fill="url(#c25Gold)" stroke={INK} strokeWidth="3.5" />
      </g>
    )
  }
  if (neckId === 'neck_medal') {
    return (
      <g>
        <path d="M186 168 L210 212 L234 168" fill="none" stroke="#2563eb" strokeWidth="7" />
        <circle cx="210" cy="214" r="13" fill="url(#c25Gold)" stroke={INK} strokeWidth="3.5" />
      </g>
    )
  }
  if (neckId === 'neck_bowtie') {
    return (
      <g>
        <polygon points="210,176 186,164 186,188" fill="#dc2626" stroke={INK} strokeWidth="3.5" />
        <polygon points="210,176 234,164 234,188" fill="#dc2626" stroke={INK} strokeWidth="3.5" />
        <circle cx="210" cy="176" r="7" fill="#991b1b" stroke={INK} strokeWidth="3" />
      </g>
    )
  }
  return null
}

function renderHandOverlay(handId, scaleX) {
  if (!handId || handId === 'hand_none') return null
  const hx = scaleX > 1.05 ? 314 : 296
  if (handId === 'hand_mic') {
    return (
      <g transform={`translate(${hx}, 290)`}>
        <rect x="4" y="24" width="12" height="44" rx="5" fill="#1e293b" stroke={INK} strokeWidth="3.5" />
        <circle cx="10" cy="14" r="15" fill="url(#c25Gold)" stroke={INK} strokeWidth="3.5" />
        <line x1="-2" y1="14" x2="22" y2="14" stroke="#78350f" strokeWidth="3" />
      </g>
    )
  }
  if (handId === 'hand_ankh') {
    return (
      <g transform={`translate(${hx}, 235)`}>
        <rect x="6" y="38" width="9" height="175" rx="4" fill="url(#c25Gold)" stroke={INK} strokeWidth="3.5" />
        <rect x="-12" y="56" width="45" height="10" rx="5" fill="url(#c25Gold)" stroke={INK} strokeWidth="3.5" />
        <ellipse cx="10.5" cy="22" rx="16" ry="22" fill="none" stroke="#facc15" strokeWidth="8" />
        <ellipse cx="10.5" cy="22" rx="16" ry="22" fill="none" stroke={INK} strokeWidth="3" />
      </g>
    )
  }
  if (handId === 'hand_ball') {
    return (
      <g transform={`translate(${hx - 4}, 322)`}>
        <circle cx="18" cy="18" r="26" fill="#f8fafc" stroke={INK} strokeWidth="4" />
        <polygon points="18,4 29,13 25,26 11,26 7,13" fill="#18181b" />
      </g>
    )
  }
  if (handId === 'hand_cards') {
    return (
      <g transform={`translate(${hx - 10}, 306)`}>
        <rect x="0" y="0" width="24" height="36" rx="4" fill="#fff" stroke={INK} strokeWidth="3" transform="rotate(-14)" />
        <rect x="14" y="-2" width="24" height="36" rx="4" fill="#fff" stroke={INK} strokeWidth="3" transform="rotate(10)" />
        <text x="20" y="22" fontSize="16" fontWeight="900" fill="#dc2626">♥</text>
      </g>
    )
  }
  if (handId === 'hand_guitar') {
    return (
      <g transform={`translate(${hx - 16}, 264)`}>
        <line x1="22" y1="74" x2="54" y2="0" stroke="#92400e" strokeWidth="8" strokeLinecap="round" />
        <ellipse cx="18" cy="76" rx="22" ry="28" fill="#dc2626" stroke={INK} strokeWidth="4" />
        <circle cx="18" cy="74" r="7" fill="#18181b" />
      </g>
    )
  }
  if (handId === 'hand_trophy') {
    return (
      <g transform={`translate(${hx - 8}, 296)`}>
        <path d="M4 6 L40 6 L34 36 L10 36 Z" fill="url(#c25Gold)" stroke={INK} strokeWidth="3.5" />
        <rect x="16" y="36" width="12" height="14" fill="#d97706" stroke={INK} strokeWidth="3" />
        <rect x="8" y="48" width="28" height="8" rx="3" fill="#78350f" stroke={INK} strokeWidth="3" />
      </g>
    )
  }
  return null
}

export function AvatarFigure({ config, mode = 'full', className = '' }) {
  const cfg = normalizeAvatarConfig(config)

  // Modo Kit: 180 Avatares 2.5D em Alta Definição
  if (cfg.mode !== 'custom') {
    const kit = KIT_BY_ID.get(cfg.avatarId) || KIT_AVATARS[0]
    return (
      <img
        src={kit.img}
        alt=""
        className={'jg-full-avatar-img ' + (mode === 'head' ? 'is-head ' : 'is-full ') + className}
        loading={mode === 'full' ? 'lazy' : 'eager'}
        decoding="async"
      />
    )
  }

  // Modo Personalizar: Corpo base 2.5D pintado + camadas alinhadas em alta definição
  const body = BODY_BY_ID.get(cfg.body) || BODY_TYPES[1]
  const skin = SKIN_BY_ID.get(cfg.skin) || SKIN_TONES[2]
  const face = FACE_BY_ID.get(cfg.faceShape) || FACE_SHAPES[0]
  const hairColor = HAIR_COLOR_BY_ID.get(cfg.hairColor) || HAIR_COLORS[0]

  return (
    <div
      className={'jg-custom25-wrap ' + (mode === 'head' ? 'is-head ' : 'is-full ') + className}
      style={{ transform: mode === 'head' ? `scale(${face.scaleX}, ${face.scaleY})` : undefined }}
    >
      {/* Asas atrás do corpo */}
      {cfg.extra && cfg.extra !== 'extra_none' && cfg.extra !== 'extra_halo' && (
        <svg viewBox="0 0 420 620" className="jg-custom25-layer" aria-hidden="true">
          <defs>
            <linearGradient id="c25Gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
          {renderWings(cfg.extra)}
        </svg>
      )}

      {/* Corpo Base 2.5D Pintado Real com calibração de tom de pele */}
      <img
        src={body.img}
        alt=""
        className="jg-custom25-base"
        style={{ filter: skin.filter }}
        decoding="async"
      />

      {/* Camadas 2.5D sobrepostas (Olhos, Camisa, Cabelo, Chapéu, Óculos, Colar, Mão, Auréola) */}
      <svg viewBox="0 0 420 620" className="jg-custom25-layer" aria-hidden="true">
        <defs>
          <linearGradient id="c25Gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
        </defs>
        {renderJerseyOverlay(cfg.jersey, body.scaleX)}
        {renderNeckOverlay(cfg.neck)}
        {renderEyesOverlay(cfg.eyes)}
        {renderHairOverlay(cfg.hair, hairColor)}
        {renderGlassesOverlay(cfg.glasses)}
        {renderHatOverlay(cfg.hat)}
        {mode === 'full' && renderHandOverlay(cfg.hand, body.scaleX)}
        {cfg.extra === 'extra_halo' && (
          <ellipse cx="210" cy="12" rx="44" ry="10" fill="none" stroke="#fde047" strokeWidth="7" />
        )}
      </svg>
    </div>
  )
}
