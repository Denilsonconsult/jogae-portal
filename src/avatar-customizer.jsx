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

const DEFAULT_METRICS = {
  eyeY: 79,
  lx: 186,
  rx: 236,
  neckY: 142,
  shoulderL: 132,
  shoulderR: 290,
  waistL: 158,
  waistR: 264,
  torsoTop: 154,
  torsoBot: 314,
  handX: 298,
  handY: 296,
}

function renderWings(extra, m) {
  const y0 = m.torsoTop + 44
  if (extra === 'extra_wings_gold') {
    return (
      <g opacity="0.96">
        <path d={`M156 ${y0} C52 ${y0 - 78} 22 ${y0 + 6} 56 ${y0 + 96} C88 ${y0 + 128} 134 ${y0 + 104} 156 ${y0 + 74} Z`} fill="url(#c25Gold)" stroke={INK} strokeWidth="5" />
        <path d={`M264 ${y0} C368 ${y0 - 78} 398 ${y0 + 6} 364 ${y0 + 96} C332 ${y0 + 128} 286 ${y0 + 104} 264 ${y0 + 74} Z`} fill="url(#c25Gold)" stroke={INK} strokeWidth="5" />
        <path d={`M72 ${y0 + 10} L142 ${y0 + 42} M64 ${y0 + 44} L142 ${y0 + 66} M348 ${y0 + 10} L278 ${y0 + 42} M356 ${y0 + 44} L278 ${y0 + 66}`} stroke="#0891b2" strokeWidth="6" strokeLinecap="round" />
      </g>
    )
  }
  if (extra === 'extra_wings_angel') {
    return (
      <g opacity="0.95">
        <path d={`M156 ${y0 + 2} C58 ${y0 - 66} 34 ${y0 + 10} 66 ${y0 + 90} C96 ${y0 + 118} 134 ${y0 + 98} 156 ${y0 + 70} Z`} fill="#f8fafc" stroke={INK} strokeWidth="5" />
        <path d={`M264 ${y0 + 2} C362 ${y0 - 66} 386 ${y0 + 10} 354 ${y0 + 90} C324 ${y0 + 118} 286 ${y0 + 98} 264 ${y0 + 70} Z`} fill="#f8fafc" stroke={INK} strokeWidth="5" />
      </g>
    )
  }
  return null
}

function renderEyesOverlay(eyeId, m) {
  const eye = EYE_BY_ID.get(eyeId) || EYE_OPTIONS[0]
  if (eye.id === 'eye_brown') return null
  const { lx, rx, eyeY } = m
  if (eye.style === 'wink') {
    return (
      <g>
        <circle cx={lx} cy={eyeY} r="6.5" fill={eye.hex} />
        <circle cx={lx} cy={eyeY} r="3" fill="#111" />
        <circle cx={lx - 2} cy={eyeY - 2} r="2" fill="#fff" />
        <path d={`M${rx - 10} ${eyeY + 1} Q${rx} ${eyeY - 8} ${rx + 10} ${eyeY + 1}`} fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
      </g>
    )
  }
  return (
    <g>
      {eye.style === 'kohl' && (
        <>
          <path d={`M${lx - 15} ${eyeY - 3} L${lx + 11} ${eyeY - 5} L${lx + 9} ${eyeY + 6} L${lx - 12} ${eyeY + 4} Z`} fill="#111827" opacity="0.86" />
          <path d={`M${rx + 15} ${eyeY - 3} L${rx - 11} ${eyeY - 5} L${rx - 9} ${eyeY + 6} L${rx + 12} ${eyeY + 4} Z`} fill="#111827" opacity="0.86" />
        </>
      )}
      <circle cx={lx} cy={eyeY} r="6.5" fill={eye.hex} />
      <circle cx={rx} cy={eyeY} r="6.5" fill={eye.hex} />
      <circle cx={lx} cy={eyeY} r="3.1" fill="#111" />
      <circle cx={rx} cy={eyeY} r="3.1" fill="#111" />
      <circle cx={lx - 2} cy={eyeY - 2} r="2.1" fill="#fff" />
      <circle cx={rx - 2} cy={eyeY - 2} r="2.1" fill="#fff" />
    </g>
  )
}

function renderHairOverlay(hairId, hairColor, m) {
  if (!hairId || hairId === 'hair_none') return null
  const dy = m.eyeY - 79
  const item = AVATAR_BY_ID.get(hairId)
  if (item?.colors) {
    const [c1, c2, c3] = item.colors
    return (
      <g transform={`translate(0, ${dy})`}>
        <circle cx="164" cy="48" r="28" fill={c1} stroke={INK} strokeWidth="4" />
        <circle cx="182" cy="26" r="28" fill={c1} stroke={INK} strokeWidth="4" />
        <circle cx="210" cy="20" r="30" fill={c2} stroke={INK} strokeWidth="4" />
        <circle cx="238" cy="26" r="28" fill={c3} stroke={INK} strokeWidth="4" />
        <circle cx="256" cy="48" r="28" fill={c3} stroke={INK} strokeWidth="4" />
        <circle cx="176" cy="42" r="22" fill={c1} />
        <circle cx="210" cy="34" r="24" fill={c2} />
        <circle cx="244" cy="42" r="22" fill={c3} />
      </g>
    )
  }
  const c = hairColor.hex
  const hi = hairColor.hi
  if (hairId === 'hair_cleopatra') {
    return (
      <g transform={`translate(0, ${dy})`}>
        <path d="M158 74 Q158 12 210 12 Q262 12 262 74 L268 142 L246 142 L246 58 L174 58 L174 142 L152 142 Z" fill="#18181b" stroke={INK} strokeWidth="4" />
        <rect x="164" y="42" width="92" height="11" rx="5" fill="url(#c25Gold)" stroke={INK} strokeWidth="3" />
      </g>
    )
  }
  if (hairId === 'hair_spiky') {
    return (
      <path
        transform={`translate(0, ${dy})`}
        d="M164 62 L156 30 L178 38 L188 6 L208 26 L224 4 L238 28 L264 24 L256 62 Q234 40 210 40 Q186 40 164 62 Z"
        fill={c}
        stroke={INK}
        strokeWidth="4"
        strokeLinejoin="round"
      />
    )
  }
  if (hairId === 'hair_mohawk') {
    return (
      <path
        transform={`translate(0, ${dy})`}
        d="M194 46 L199 2 L210 15 L221 0 L226 46 Z"
        fill={c}
        stroke={INK}
        strokeWidth="4"
        strokeLinejoin="round"
      />
    )
  }
  if (hairId === 'hair_afro') {
    return (
      <path
        transform={`translate(0, ${dy})`}
        d="M148 64 C138 6 282 6 272 64 Q242 40 210 40 Q178 40 148 64 Z"
        fill={c}
        stroke={INK}
        strokeWidth="4"
      />
    )
  }
  if (hairId === 'hair_bob' || hairId === 'hair_long') {
    const bot = hairId === 'hair_long' ? 186 : 140
    return (
      <g transform={`translate(0, ${dy})`}>
        <path d={`M158 74 Q158 12 210 12 Q262 12 262 74 L266 ${bot} L246 ${bot} L246 56 Q210 40 174 56 L174 ${bot} L154 ${bot} Z`} fill={c} stroke={INK} strokeWidth="4" />
        <path d="M178 30 Q210 19 242 30" fill="none" stroke={hi} strokeWidth="5" strokeLinecap="round" opacity="0.6" />
      </g>
    )
  }
  return (
    <g transform={`translate(0, ${dy})`}>
      <path d="M164 62 Q164 14 210 14 Q256 14 256 62 Q234 40 210 40 Q186 40 164 62 Z" fill={c} stroke={INK} strokeWidth="4" />
      <path d="M178 30 Q210 20 242 30" fill="none" stroke={hi} strokeWidth="5" strokeLinecap="round" opacity="0.55" />
    </g>
  )
}

function renderJerseyOverlay(jerseyId, m) {
  if (!jerseyId || jerseyId === 'jrs_none') return null
  const j = JERSEY_BY_ID.get(jerseyId)
  if (!j) return null
  const { shoulderL, shoulderR, waistL, waistR, torsoTop, torsoBot } = m
  const neckL = 186
  const neckR = 234
  const sleeveOutL = shoulderL - 18
  const sleeveOutR = shoulderR + 18
  const sleeveBotY = torsoTop + 62
  const armpitL = waistL - 4
  const armpitR = waistR + 4
  const armpitY = torsoTop + 56
  const clipId = 'jrsClip_' + jerseyId + '_' + shoulderL

  const silhouette = `
    M ${neckL} ${torsoTop}
    Q 210 ${torsoTop + 22} ${neckR} ${torsoTop}
    L ${shoulderR} ${torsoTop + 14}
    L ${sleeveOutR} ${sleeveBotY}
    L ${armpitR + 10} ${sleeveBotY + 12}
    L ${armpitR} ${armpitY}
    L ${waistR} ${torsoBot}
    Q 210 ${torsoBot + 12} ${waistL} ${torsoBot}
    L ${armpitL} ${armpitY}
    L ${armpitL - 10} ${sleeveBotY + 12}
    L ${sleeveOutL} ${sleeveBotY}
    L ${shoulderL} ${torsoTop + 14}
    Z
  `

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <path d={silhouette} />
        </clipPath>
        <linearGradient id={'jrsShade_' + clipId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.22" />
          <stop offset="28%" stopColor="#ffffff" stopOpacity="0.14" />
          <stop offset="72%" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.24" />
        </linearGradient>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        <rect x={sleeveOutL - 10} y={torsoTop - 10} width={sleeveOutR - sleeveOutL + 20} height={torsoBot - torsoTop + 30} fill={j.c1} />
        {j.stripes && (
          <g opacity="0.9">
            <rect x="172" y={torsoTop} width="16" height={torsoBot - torsoTop + 20} fill={j.c2} />
            <rect x="202" y={torsoTop} width="16" height={torsoBot - torsoTop + 20} fill={j.c2} />
            <rect x="232" y={torsoTop} width="16" height={torsoBot - torsoTop + 20} fill={j.c2} />
          </g>
        )}
        {j.hstripes && (
          <g opacity="0.92">
            <rect x={sleeveOutL} y={torsoTop + 34} width={sleeveOutR - sleeveOutL} height="22" fill={j.c2} />
            <rect x={sleeveOutL} y={torsoTop + 82} width={sleeveOutR - sleeveOutL} height="22" fill={j.c2} />
            <rect x={sleeveOutL} y={torsoTop + 130} width={sleeveOutR - sleeveOutL} height="22" fill={j.c2} />
          </g>
        )}
        {/* Sombreamento 2.5D para integrar ao corpo pintado */}
        <rect x={sleeveOutL - 10} y={torsoTop - 10} width={sleeveOutR - sleeveOutL + 20} height={torsoBot - torsoTop + 30} fill={`url(#jrsShade_${clipId})`} />
      </g>

      {/* Contorno limpo + gola */}
      <path d={silhouette} fill="none" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d={`M ${neckL} ${torsoTop} Q 210 ${torsoTop + 24} ${neckR} ${torsoTop}`} fill="none" stroke={j.c2} strokeWidth="7" strokeLinecap="round" />
      <path d={`M ${neckL} ${torsoTop} Q 210 ${torsoTop + 24} ${neckR} ${torsoTop}`} fill="none" stroke={INK} strokeWidth="2.2" />

      {/* Escudo no peito esquerdo */}
      {j.badge && (
        <g>
          <circle cx={234} cy={torsoTop + 44} r="14" fill={j.c2} stroke={INK} strokeWidth="2.8" />
          <text x={234} y={torsoTop + 48.5} textAnchor="middle" fontSize="11" fontWeight="900" fill={INK}>
            {j.badge}
          </text>
        </g>
      )}
    </g>
  )
}

function renderHatOverlay(hatId, m) {
  if (!hatId || hatId === 'hat_none') return null
  const dy = m.eyeY - 79
  if (hatId === 'hat_nemes') {
    return (
      <g transform={`translate(0, ${dy})`}>
        <path d="M148 54 Q156 4 210 4 Q264 4 272 54 L286 138 L258 134 L254 52 Q210 38 166 52 L162 134 L134 138 Z" fill="url(#c25Gold)" stroke={INK} strokeWidth="4.5" />
        <path d="M160 26 L260 26 M152 42 L268 42 M146 80 L164 80 M256 80 L274 80 M140 106 L162 106 M258 106 L280 106" stroke="#1d4ed8" strokeWidth="5.5" />
        <path d="M202 22 Q210 -4 218 22 Z" fill="#facc15" stroke={INK} strokeWidth="3.5" />
      </g>
    )
  }
  if (hatId === 'hat_crown') {
    return (
      <g transform={`translate(0, ${dy})`}>
        <path d="M168 38 L173 2 L192 22 L210 -4 L228 22 L247 2 L252 38 Z" fill="url(#c25Gold)" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <circle cx="210" cy="22" r="5.5" fill="#dc2626" />
      </g>
    )
  }
  if (hatId === 'hat_santa') {
    return (
      <g transform={`translate(0, ${dy})`}>
        <path d="M162 46 Q192 -8 264 18 Q266 36 254 46 Z" fill="#b91c1c" stroke={INK} strokeWidth="4.5" />
        <rect x="156" y="36" width="108" height="20" rx="10" fill="#f8fafc" stroke={INK} strokeWidth="4" />
        <circle cx="270" cy="22" r="12" fill="#f8fafc" stroke={INK} strokeWidth="4" />
      </g>
    )
  }
  if (hatId === 'hat_cap_red' || hatId === 'hat_cap_white') {
    const c = hatId === 'hat_cap_red' ? '#dc2626' : '#f8fafc'
    return (
      <g transform={`translate(0, ${dy})`}>
        <path d="M162 50 Q166 8 210 8 Q254 8 258 50 Z" fill={c} stroke={INK} strokeWidth="4.5" />
        <path d="M160 46 Q214 36 282 48 Q250 60 160 54 Z" fill={c} stroke={INK} strokeWidth="4" />
      </g>
    )
  }
  if (hatId === 'hat_pirate') {
    return (
      <g transform={`translate(0, ${dy})`}>
        <path d="M142 50 Q210 -10 278 50 Q244 34 210 40 Q176 34 142 50 Z" fill="#18181b" stroke={INK} strokeWidth="4.5" />
        <circle cx="210" cy="22" r="9.5" fill="#f8fafc" />
      </g>
    )
  }
  if (hatId === 'hat_cangaceiro') {
    return (
      <g transform={`translate(0, ${dy})`}>
        <path d="M148 50 Q210 0 272 50 L258 28 Q210 16 162 28 Z" fill="#92400e" stroke={INK} strokeWidth="4.5" />
        <circle cx="192" cy="30" r="4" fill="#facc15" />
        <circle cx="210" cy="25" r="4.5" fill="#facc15" />
        <circle cx="228" cy="30" r="4" fill="#facc15" />
      </g>
    )
  }
  if (hatId === 'hat_sombrero') {
    return (
      <g transform={`translate(0, ${dy})`}>
        <ellipse cx="210" cy="40" rx="86" ry="16" fill="#18181b" stroke="#facc15" strokeWidth="4.5" />
        <path d="M174 36 Q210 -10 246 36 Z" fill="#18181b" stroke={INK} strokeWidth="4.5" />
      </g>
    )
  }
  if (hatId === 'hat_viking') {
    return (
      <g transform={`translate(0, ${dy})`}>
        <path d="M162 38 Q134 16 148 -6 Q158 14 172 24" fill="#fef3c7" stroke={INK} strokeWidth="4" />
        <path d="M258 38 Q286 16 272 -6 Q262 14 248 24" fill="#fef3c7" stroke={INK} strokeWidth="4" />
        <path d="M164 48 Q168 10 210 10 Q252 10 256 48 Z" fill="#64748b" stroke={INK} strokeWidth="4.5" />
      </g>
    )
  }
  return null
}

function renderGlassesOverlay(glassId, m) {
  if (!glassId || glassId === 'glass_none') return null
  const { lx, rx, eyeY } = m
  const midX = (lx + rx) / 2
  const lensW = 34
  const lensH = 22
  if (glassId === 'glass_eyepatch') {
    return (
      <g>
        <line x1={lx - 24} y1={eyeY - 14} x2={rx + 22} y2={eyeY + 6} stroke={INK} strokeWidth="4" />
        <ellipse cx={lx} cy={eyeY} rx="15" ry="13" fill="#18181b" stroke={INK} strokeWidth="3.5" />
      </g>
    )
  }
  if (glassId === 'glass_visor') {
    return (
      <rect
        x={lx - 22}
        y={eyeY - 12}
        width={rx - lx + 44}
        height="24"
        rx="11"
        fill="#22d3ee"
        fillOpacity="0.82"
        stroke="#7c3aed"
        strokeWidth="4"
      />
    )
  }
  const fill = glassId === 'glass_juliet' ? '#06b6d4' : '#111827'
  const stroke = glassId === 'glass_aviator' ? '#facc15' : INK
  return (
    <g>
      <rect x={lx - lensW / 2} y={eyeY - lensH / 2} width={lensW} height={lensH} rx={glassId === 'glass_round' ? 11 : 6} fill={fill} fillOpacity="0.88" stroke={stroke} strokeWidth="3.8" />
      <rect x={rx - lensW / 2} y={eyeY - lensH / 2} width={lensW} height={lensH} rx={glassId === 'glass_round' ? 11 : 6} fill={fill} fillOpacity="0.88" stroke={stroke} strokeWidth="3.8" />
      <line x1={lx + lensW / 2} y1={eyeY - 1} x2={rx - lensW / 2} y2={eyeY - 1} stroke={stroke} strokeWidth="3.8" />
      <line x1={midX - 24} y1={eyeY - 6} x2={midX - 14} y2={eyeY + 4} stroke="#fff" strokeWidth="2.8" opacity="0.55" />
      <line x1={midX + 16} y1={eyeY - 6} x2={midX + 26} y2={eyeY + 4} stroke="#fff" strokeWidth="2.8" opacity="0.55" />
    </g>
  )
}

function renderNeckOverlay(neckId, m) {
  if (!neckId || neckId === 'neck_none') return null
  const ny = m.neckY + 12
  if (neckId === 'neck_usekh') {
    return (
      <g>
        <path d={`M170 ${ny} Q210 ${ny + 54} 250 ${ny} L239 ${ny - 6} Q210 ${ny + 32} 181 ${ny - 6} Z`} fill="url(#c25Gold)" stroke={INK} strokeWidth="3.8" />
        <path d={`M179 ${ny + 10} Q210 ${ny + 42} 241 ${ny + 10}`} fill="none" stroke="#06b6d4" strokeWidth="5.5" strokeLinecap="round" />
      </g>
    )
  }
  if (neckId === 'neck_gold') {
    return (
      <g>
        <path d={`M184 ${ny} Q210 ${ny + 44} 236 ${ny}`} fill="none" stroke="#facc15" strokeWidth="6.5" strokeLinecap="round" />
        <circle cx="210" cy={ny + 32} r="10.5" fill="url(#c25Gold)" stroke={INK} strokeWidth="3.2" />
      </g>
    )
  }
  if (neckId === 'neck_medal') {
    return (
      <g>
        <path d={`M188 ${ny} L210 ${ny + 40} L232 ${ny}`} fill="none" stroke="#2563eb" strokeWidth="6.5" />
        <circle cx="210" cy={ny + 42} r="12" fill="url(#c25Gold)" stroke={INK} strokeWidth="3.2" />
      </g>
    )
  }
  if (neckId === 'neck_bowtie') {
    return (
      <g>
        <polygon points={`210,${ny + 6} 188,${ny - 5} 188,${ny + 17}`} fill="#dc2626" stroke={INK} strokeWidth="3.2" />
        <polygon points={`210,${ny + 6} 232,${ny - 5} 232,${ny + 17}`} fill="#dc2626" stroke={INK} strokeWidth="3.2" />
        <circle cx="210" cy={ny + 6} r="6.5" fill="#991b1b" stroke={INK} strokeWidth="2.8" />
      </g>
    )
  }
  return null
}

function renderHandOverlay(handId, m) {
  if (!handId || handId === 'hand_none') return null
  const { handX: hx, handY: hy } = m
  if (handId === 'hand_mic') {
    return (
      <g transform={`translate(${hx}, ${hy})`}>
        <rect x="4" y="24" width="12" height="44" rx="5" fill="#1e293b" stroke={INK} strokeWidth="3.5" />
        <circle cx="10" cy="14" r="15" fill="url(#c25Gold)" stroke={INK} strokeWidth="3.5" />
        <line x1="-2" y1="14" x2="22" y2="14" stroke="#78350f" strokeWidth="3" />
      </g>
    )
  }
  if (handId === 'hand_ankh') {
    return (
      <g transform={`translate(${hx}, ${hy - 55})`}>
        <rect x="6" y="38" width="9" height="175" rx="4" fill="url(#c25Gold)" stroke={INK} strokeWidth="3.5" />
        <rect x="-12" y="56" width="45" height="10" rx="5" fill="url(#c25Gold)" stroke={INK} strokeWidth="3.5" />
        <ellipse cx="10.5" cy="22" rx="16" ry="22" fill="none" stroke="#facc15" strokeWidth="8" />
        <ellipse cx="10.5" cy="22" rx="16" ry="22" fill="none" stroke={INK} strokeWidth="3" />
      </g>
    )
  }
  if (handId === 'hand_ball') {
    return (
      <g transform={`translate(${hx - 4}, ${hy + 26})`}>
        <circle cx="18" cy="18" r="25" fill="#f8fafc" stroke={INK} strokeWidth="4" />
        <polygon points="18,4 29,13 25,26 11,26 7,13" fill="#18181b" />
      </g>
    )
  }
  if (handId === 'hand_cards') {
    return (
      <g transform={`translate(${hx - 10}, ${hy + 10})`}>
        <rect x="0" y="0" width="24" height="36" rx="4" fill="#fff" stroke={INK} strokeWidth="3" transform="rotate(-14)" />
        <rect x="14" y="-2" width="24" height="36" rx="4" fill="#fff" stroke={INK} strokeWidth="3" transform="rotate(10)" />
        <text x="20" y="22" fontSize="16" fontWeight="900" fill="#dc2626">♥</text>
      </g>
    )
  }
  if (handId === 'hand_guitar') {
    return (
      <g transform={`translate(${hx - 16}, ${hy - 28})`}>
        <line x1="22" y1="74" x2="54" y2="0" stroke="#92400e" strokeWidth="8" strokeLinecap="round" />
        <ellipse cx="18" cy="76" rx="22" ry="28" fill="#dc2626" stroke={INK} strokeWidth="4" />
        <circle cx="18" cy="74" r="7" fill="#18181b" />
      </g>
    )
  }
  if (handId === 'hand_trophy') {
    return (
      <g transform={`translate(${hx - 8}, ${hy + 4})`}>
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

  // Modo Personalizar: Corpo base 2.5D pintado + camadas alinhadas pixel-a-pixel por biotipo
  const body = BODY_BY_ID.get(cfg.body) || BODY_TYPES[0]
  const m = body.metrics || DEFAULT_METRICS
  const skin = SKIN_BY_ID.get(cfg.skin) || SKIN_TONES[2]
  const face = FACE_BY_ID.get(cfg.faceShape) || FACE_SHAPES[0]
  const hairColor = HAIR_COLOR_BY_ID.get(cfg.hairColor) || HAIR_COLORS[0]

  const baseZoom = mode === 'head' ? 1.72 : 1.0
  const sx = (baseZoom * (face.scaleX || 1)).toFixed(3)
  const sy = (baseZoom * (face.scaleY || 1)).toFixed(3)

  return (
    <div
      className={'jg-custom25-wrap ' + (mode === 'head' ? 'is-head ' : 'is-full ') + className}
      style={{
        transform: `scale(${sx}, ${sy})`,
        transformOrigin: mode === 'head' ? '50% 13%' : '50% 50%',
      }}
    >
      {/* Asas atrás do corpo */}
      {cfg.extra && cfg.extra !== 'extra_none' && cfg.extra !== 'extra_halo' && (
        <svg viewBox="0 0 420 620" className="jg-custom25-wings" aria-hidden="true">
          <defs>
            <linearGradient id="c25Gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
          {renderWings(cfg.extra, m)}
        </svg>
      )}

      {/* Corpo Base 2.5D Pintado Real com calibração de tom de pele */}
      <img
        src={body.img}
        alt=""
        className="jg-custom25-base"
        style={{ filter: skin.filter === 'none' ? undefined : skin.filter }}
        decoding="async"
      />

      {/* Camadas 2.5D sobrepostas (Camisa, Colar, Olhos, Cabelo, Óculos, Chapéu, Mão, Auréola) */}
      <svg viewBox="0 0 420 620" className="jg-custom25-layer" aria-hidden="true">
        <defs>
          <linearGradient id="c25Gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
        </defs>
        {renderJerseyOverlay(cfg.jersey, m)}
        {renderNeckOverlay(cfg.neck, m)}
        {renderEyesOverlay(cfg.eyes, m)}
        {renderHairOverlay(cfg.hair, hairColor, m)}
        {renderGlassesOverlay(cfg.glasses, m)}
        {renderHatOverlay(cfg.hat, m)}
        {mode === 'full' && renderHandOverlay(cfg.hand, m)}
        {cfg.extra === 'extra_halo' && (
          <ellipse cx="210" cy={m.eyeY - 68} rx="42" ry="9" fill="none" stroke="#fde047" strokeWidth="6.5" />
        )}
      </svg>
    </div>
  )
}
