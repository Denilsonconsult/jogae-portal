import { useEffect, useMemo, useState } from 'react'
import {
  Briefcase,
  Check,
  Coins,
  Crown,
  Eye,
  Palette,
  RotateCcw,
  Search,
  Shirt,
  ShoppingBag,
  Smile,
  Sparkles,
  Trophy,
  UserRound,
} from 'lucide-react'
import { api } from './ui'
import {
  AVATAR_CATALOG,
  AVATAR_BY_ID,
  DEFAULT_AVATAR_CONFIG,
  BG_OPTIONS,
} from './avatar-catalog.mjs'
import './avatar-store.css'

const BG_MAP = new Map(BG_OPTIONS.map((b) => [b.id, [b.c1, b.c2]]))
const FREE_SKINS = AVATAR_CATALOG.filter((i) => i.category === 'pele' && i.price === 0)

function shadeHex(hex, percent) {
  const clean = (hex || '#d2996c').replace('#', '')
  if (clean.length !== 6) return hex
  const num = parseInt(clean, 16)
  const r = Math.min(255, Math.max(0, ((num >> 16) & 255) + Math.round(2.55 * percent)))
  const g = Math.min(255, Math.max(0, ((num >> 8) & 255) + Math.round(2.55 * percent)))
  const b = Math.min(255, Math.max(0, (num & 255) + Math.round(2.55 * percent)))
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`
}

// ============================================================================
// CORPO HUMANIZADO (Pernas, Sapatos, Calças, Braços, Mãos e Torso)
// Coordenadas base: viewBox 0 0 120 190 (fullBody) ou 0 0 120 120 (retrato)
// ============================================================================
function getBottomColors(item, kit) {
  if (kit) {
    const st = kit.style
    if (st === 'santa' || st === 'santa_lady') return { pants: kit.color || '#dc2626', cuff: '#ffffff', shoes: '#1e293b', belt: '#1e293b', buckle: '#facc15' }
    if (st === 'captain') return { pants: '#f8fafc', cuff: '#e2e8f0', shoes: '#f8fafc', belt: '#1e3a8a', buckle: '#facc15' }
    if (st === 'pirate') return { pants: '#475569', cuff: '#92400e', shoes: '#78350f', belt: '#dc2626', buckle: '#facc15' }
    if (st === 'vampire') return { pants: '#111827', cuff: '#1e293b', shoes: '#0f172a', belt: '#991b1b', buckle: '#cbd5e1' }
    if (st === 'astronaut') return { pants: '#f1f5f9', cuff: '#94a3b8', shoes: '#334155', belt: '#2563eb', buckle: '#ef4444' }
    if (st === 'king' || st === 'queen') return { pants: kit.color || '#7e22ce', cuff: '#facc15', shoes: '#78350f', belt: '#facc15', buckle: '#dc2626' }
    return { pants: shadeHex(kit.color || '#1e293b', -22), cuff: kit.color2 || '#facc15', shoes: '#1e293b', belt: '#1e293b', buckle: kit.accent || '#facc15' }
  }
  const st = item?.style || 'camiseta'
  const c1 = item?.color || '#1d4ed8'
  if (st === 'vstripes' || st === 'hstripes' || st === 'chest_band' || st === 'sash' || st === 'jersey') {
    return { pants: item?.color2 || '#111827', cuff: c1, shoes: '#0f172a', shorts: true }
  }
  if (st === 'terno' || st === 'blazer' || st === 'toga' || st === 'pilot') {
    return { pants: c1, cuff: shadeHex(c1, -15), shoes: '#111827', belt: '#111827', buckle: '#facc15' }
  }
  if (st === 'vestido') {
    return { dress: true, pants: c1, cuff: item?.color2 || '#facc15', shoes: shadeHex(c1, -24) }
  }
  return { pants: '#1e3a5f', cuff: '#1e293b', shoes: '#1e293b', belt: '#334155', buckle: '#cbd5e1' }
}

function renderHumanBody({ item, kit, skinBase, skinLo, skinLine, fullBody }) {
  const c1 = kit ? kit.color || '#dc2626' : item?.color || '#1d4ed8'
  const c2 = kit ? kit.color2 || '#ffffff' : item?.color2 || '#93c5fd'
  const ac = kit ? kit.accent || '#facc15' : item?.accent || '#facc15'
  const cDark = shadeHex(c1, -22)
  const st = kit ? kit.style : item?.style || 'camiseta'
  const bottom = getBottomColors(item, kit)
  const isSleeveless = !kit && (st === 'regata' || st === 'vestido')

  return (
    <g>
      {/* Capa longa atrás (Vampiro, Bruxa, Mago, Super-Herói, Rei) */}
      {kit && ['vampire', 'witch', 'wizard', 'superhero', 'king', 'queen'].includes(st) && (
        <path
          d={fullBody ? 'M26 90 L14 166 Q60 176 106 166 L94 90 Z' : 'M18 120 L31 82 L60 92 L89 82 L102 120 Z'}
          fill={c2}
          stroke={shadeHex(c2, -25)}
          strokeWidth="1.4"
        />
      )}

      {/* Pernas e Calçados (somente no modo corpo inteiro) */}
      {fullBody && (
        <g>
          {/* Pedestal dourado suave */}
          <ellipse cx="60" cy="176" rx="34" ry="8" fill="#0f172a" opacity="0.22" />
          <ellipse cx="60" cy="173" rx="28" ry="6.5" fill="#facc15" stroke="#b45309" strokeWidth="1.4" />
          <ellipse cx="60" cy="171.5" rx="23" ry="4.5" fill="#fef08a" opacity="0.65" />

          {bottom.dress ? (
            <g>
              {/* Pernas com pele abaixo do vestido */}
              <rect x="44" y="142" width="10" height="24" rx="4" fill={skinBase} stroke={skinLine} strokeWidth="1" />
              <rect x="66" y="142" width="10" height="24" rx="4" fill={skinBase} stroke={skinLine} strokeWidth="1" />
              {/* Saia do vestido */}
              <path d="M38 124 L82 124 L90 152 Q60 158 30 152 Z" fill={bottom.pants} stroke={shadeHex(bottom.pants, -22)} strokeWidth="1.3" />
              <path d="M33 148 Q60 154 87 148" stroke={bottom.cuff} strokeWidth="2.8" fill="none" />
            </g>
          ) : bottom.shorts ? (
            <g>
              {/* Calção esportivo + pernas + meião */}
              <rect x="40" y="123" width="18" height="22" rx="5" fill={bottom.pants} stroke="#0f172a" strokeWidth="1.1" />
              <rect x="62" y="123" width="18" height="22" rx="5" fill={bottom.pants} stroke="#0f172a" strokeWidth="1.1" />
              <rect x="43" y="142" width="11" height="12" fill={skinBase} stroke={skinLine} strokeWidth="0.9" />
              <rect x="66" y="142" width="11" height="12" fill={skinBase} stroke={skinLine} strokeWidth="0.9" />
              <rect x="43" y="152" width="11" height="14" rx="2" fill={bottom.cuff} stroke="#0f172a" strokeWidth="0.9" />
              <rect x="66" y="152" width="11" height="14" rx="2" fill={bottom.cuff} stroke="#0f172a" strokeWidth="0.9" />
            </g>
          ) : (
            <g>
              {/* Calça completa humanizada */}
              <path d="M40 123 L57 123 L56 164 L42 164 Z" fill={bottom.pants} stroke={shadeHex(bottom.pants, -25)} strokeWidth="1.2" />
              <path d="M63 123 L80 123 L78 164 L64 164 Z" fill={bottom.pants} stroke={shadeHex(bottom.pants, -25)} strokeWidth="1.2" />
              {/* Punho/barra (ex.: Papai Noel) */}
              <rect x="40.5" y="157" width="16.5" height="5" rx="2.5" fill={bottom.cuff} />
              <rect x="63" y="157" width="16.5" height="5" rx="2.5" fill={bottom.cuff} />
            </g>
          )}

          {/* Sapatos / Botas detalhados */}
          <path d="M39 164 C39 160, 56 160, 56 165 L56 170 C56 172, 37 172, 37 169 Z" fill={bottom.shoes} stroke="#0f172a" strokeWidth="1.1" />
          <path d="M64 165 C64 160, 81 160, 81 164 L83 169 C83 172, 64 172, 64 170 Z" fill={bottom.shoes} stroke="#0f172a" strokeWidth="1.1" />
          <line x1="41" y1="169" x2="54" y2="169" stroke="#ffffff" strokeWidth="1.2" opacity="0.35" />
          <line x1="66" y1="169" x2="79" y2="169" stroke="#ffffff" strokeWidth="1.2" opacity="0.35" />
        </g>
      )}

      {/* Braços e Mãos Humanizados (com tom de pele dinâmico!) */}
      <g>
        {/* Braço Esquerdo */}
        <path
          d={fullBody ? 'M37 89 C25 94, 21 112, 23 128 L33 128 C33 116, 35 106, 40 100 Z' : 'M36 90 C25 96, 22 110, 22 120 L35 120 L40 101 Z'}
          fill={isSleeveless ? skinBase : c1}
          stroke={isSleeveless ? skinLine : cDark}
          strokeWidth="1.2"
        />
        {/* Braço Direito */}
        <path
          d={fullBody ? 'M83 89 C95 94, 99 112, 97 128 L87 128 C87 116, 85 106, 80 100 Z' : 'M84 90 C95 96, 98 110, 98 120 L85 120 L80 101 Z'}
          fill={isSleeveless ? skinBase : c1}
          stroke={isSleeveless ? skinLine : cDark}
          strokeWidth="1.2"
        />
        {fullBody && (
          <g>
            {/* Punhos das mangas */}
            {!isSleeveless && (
              <>
                <rect x="21.5" y="124" width="12.5" height="4.5" rx="2" fill={c2} />
                <rect x="86" y="124" width="12.5" height="4.5" rx="2" fill={c2} />
              </>
            )}
            {/* Mãos humanizadas com polegar */}
            <circle cx="27.5" cy="132" r="5.5" fill={skinBase} stroke={skinLine} strokeWidth="1" />
            <circle cx="31.5" cy="130" r="2.2" fill={skinBase} stroke={skinLine} strokeWidth="0.8" />
            <circle cx="92.5" cy="132" r="5.5" fill={skinBase} stroke={skinLine} strokeWidth="1" />
            <circle cx="88.5" cy="130" r="2.2" fill={skinBase} stroke={skinLine} strokeWidth="0.8" />
          </g>
        )}
      </g>

      {/* Tronco Principal */}
      <path
        d={
          fullBody
            ? 'M37 88 C43 84, 77 84, 83 88 L82 128 C72 131, 48 131, 38 128 Z'
            : 'M34 89 C42 84, 78 84, 86 89 L88 120 L32 120 Z'
        }
        fill={c1}
        stroke={cDark}
        strokeWidth="1.3"
      />

      {/* Detalhes da Roupa ou Fantasia no Torso */}
      {kit ? (
        st === 'santa' || st === 'santa_lady' ? (
          <g>
            <rect x="55.5" y="86" width="9" height={fullBody ? 43 : 34} fill={c2} />
            <path d="M40 89 Q60 97 80 89" stroke={c2} strokeWidth="5.5" fill="none" strokeLinecap="round" />
            <rect x="38" y="114" width="44" height="7" fill="#1e293b" />
            <rect x="53.5" y="112" width="13" height="11" rx="2" fill={ac} stroke="#92400e" strokeWidth="1.3" />
          </g>
        ) : st === 'pirate' || st === 'captain' || st === 'gala' || st === 'mafia' ? (
          <g>
            <path d="M49 86 L60 112 L71 86 Z" fill={c2} />
            <line x1="39" y1="95" x2="81" y2="118" stroke={ac} strokeWidth="4" />
            <circle cx="48" cy="103" r="2" fill={ac} />
            <circle cx="72" cy="103" r="2" fill={ac} />
            {fullBody && <rect x="38" y="121" width="44" height="6" fill={bottom.belt || '#1e293b'} />}
          </g>
        ) : (
          <g>
            <path d="M41 92 Q60 100 79 92" stroke={c2} strokeWidth="4.5" fill="none" />
            <rect x="55" y="88" width="10" height={fullBody ? 38 : 32} fill={ac} opacity="0.92" />
            <circle cx="60" cy="105" r="4" fill={c2} />
            {fullBody && <rect x="38" y="121" width="44" height="5.5" fill={bottom.belt || '#1e293b'} />}
          </g>
        )
      ) : (
        <g>
          {st === 'vstripes' && (
            <g>
              <rect x="44" y="87" width="6" height={fullBody ? 41 : 33} fill={c2} />
              <rect x="57" y="86" width="6" height={fullBody ? 42 : 34} fill={c2} />
              <rect x="70" y="87" width="6" height={fullBody ? 41 : 33} fill={c2} />
              <circle cx="71" cy="100" r="3.8" fill={ac} stroke="#fff" strokeWidth="1" />
            </g>
          )}
          {st === 'hstripes' && (
            <g>
              <rect x="38" y="96" width="44" height="5.5" fill={c2} />
              <rect x="38" y="108" width="44" height="5.5" fill={c2} />
              <circle cx="71" cy="100" r="3.8" fill={ac} stroke="#fff" strokeWidth="1" />
            </g>
          )}
          {st === 'chest_band' && (
            <g>
              <rect x="38" y="98" width="44" height="7.5" fill={c2} />
              <rect x="38" y="105.5" width="44" height="3.5" fill={ac} />
              <circle cx="60" cy="101.5" r="3.8" fill="#fff" stroke={c2} strokeWidth="1.2" />
            </g>
          )}
          {st === 'sash' && (
            <g>
              <path d="M40 87 L80 124 L72 127 L38 95 Z" fill={c2} />
              <circle cx="71" cy="99" r="3.8" fill={ac} />
            </g>
          )}
          {st === 'jersey' && (
            <g>
              <path d="M48 86 Q60 95 72 86" fill="none" stroke={c2} strokeWidth="3.6" />
              <circle cx="71" cy="100" r="4" fill={c2} stroke={ac} strokeWidth="1.2" />
            </g>
          )}
          {(st === 'terno' || st === 'blazer') && (
            <g>
              <path d="M49 86 L60 112 L71 86 Z" fill={c2} />
              {st === 'terno' && <path d="M57.5 89 L62.5 89 L61.5 112 L60 116 L58.5 112 Z" fill={ac} />}
            </g>
          )}
          {st === 'labcoat' && (
            <g>
              <path d="M49 86 L60 112 L71 86 Z" fill={c2} />
              <path d="M45 88 C45 103, 75 103, 75 88" fill="none" stroke="#334155" strokeWidth="2.3" />
              <circle cx="75" cy="102" r="3" fill={ac} />
            </g>
          )}
          {st === 'polo' && (
            <g>
              <polygon points="48,86 60,97 54,100 44,90" fill={c2} />
              <polygon points="72,86 60,97 66,100 76,90" fill={c2} />
              <line x1="60" y1="97" x2="60" y2="112" stroke={c2} strokeWidth="2" />
            </g>
          )}
          {st === 'jaqueta' && (
            <g>
              <path d="M49 86 L60 115 L71 86 Z" fill={c2} />
              <line x1="60" y1="86" x2="60" y2={fullBody ? 127 : 120} stroke={ac} strokeWidth="2.2" />
            </g>
          )}
          {st === 'moletom' && (
            <g>
              <path d="M44 88 Q60 98 76 88" fill="none" stroke={c2} strokeWidth="3.8" strokeLinecap="round" />
              <line x1="53" y1="94" x2="53" y2="110" stroke={c2} strokeWidth="2" strokeLinecap="round" />
              <line x1="67" y1="94" x2="67" y2="110" stroke={c2} strokeWidth="2" strokeLinecap="round" />
            </g>
          )}
          {(st === 'uniform' || st === 'pilot' || st === 'firefighter') && (
            <g>
              <rect x="37" y="88" width="9" height="3.5" rx="1" fill={c2} />
              <rect x="74" y="88" width="9" height="3.5" rx="1" fill={c2} />
              <circle cx="70" cy="100" r="3.6" fill={c2} />
            </g>
          )}
          {(st === 'chef' || st === 'apron' || st === 'vest' || st === 'toga' || st === 'plaid') && (
            <g>
              <rect x="46" y="90" width="28" height={fullBody ? 36 : 30} rx="3" fill={c2} opacity="0.9" />
              <circle cx="54" cy="98" r="1.9" fill={ac} /><circle cx="66" cy="98" r="1.9" fill={ac} />
              <circle cx="54" cy="108" r="1.9" fill={ac} /><circle cx="66" cy="108" r="1.9" fill={ac} />
            </g>
          )}
          {st === 'camiseta' && (
            <path d="M48 86 Q60 95 72 86" fill="none" stroke={c2} strokeWidth="3.2" />
          )}
          {fullBody && !bottom.dress && (
            <g>
              <rect x="38" y="122" width="44" height="5" fill={bottom.belt || '#1e293b'} />
              <rect x="56" y="121.5" width="8" height="6" rx="1.2" fill={bottom.buckle || '#facc15'} />
            </g>
          )}
        </g>
      )}
    </g>
  )
}

function renderKitHead(kit) {
  const c1 = kit.color || '#dc2626'
  const c2 = kit.color2 || '#ffffff'
  const ac = kit.accent || '#facc15'
  const st = kit.style

  if (st === 'santa') {
    return (
      <g>
        <path d="M35 58 C33 79, 46 90, 60 90 C74 90, 87 79, 85 58 C78 66, 72 68, 60 68 C48 68, 42 66, 35 58 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
        <path d="M47 63 Q60 59 73 63" stroke="#e2e8f0" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M53 67 Q60 71 67 67" stroke="#991b1b" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M32 41 C35 16, 73 10, 89 37 Z" fill={c1} stroke={shadeHex(c1, -22)} strokeWidth="1.1" />
        <rect x="30" y="34" width="60" height="10" rx="5" fill={c2} stroke="#e2e8f0" strokeWidth="1" />
        <circle cx="91" cy="35" r="6" fill={c2} stroke="#e2e8f0" strokeWidth="1" />
      </g>
    )
  }
  if (st === 'santa_lady' || st === 'elf') {
    return (
      <g>
        <path d="M32 41 C35 16, 73 10, 89 37 Z" fill={c1} />
        <rect x="30" y="34" width="60" height="9" rx="4.5" fill={c2} />
        <circle cx="91" cy="35" r="5.5" fill={ac} />
      </g>
    )
  }
  if (st === 'pirate') {
    return (
      <g>
        <line x1="35" y1="44" x2="85" y2="54" stroke="#0f172a" strokeWidth="2.4" />
        <circle cx="49" cy="51" r="6.5" fill="#0f172a" />
        <path d="M23 37 C31 15, 89 15, 97 37 Q60 44 23 37 Z" fill={c1} stroke="#0f172a" strokeWidth="1.2" />
        <path d="M25 37 Q60 44 95 37" stroke={ac} strokeWidth="2.5" fill="none" />
        <circle cx="60" cy="27" r="4.5" fill="#f8fafc" />
      </g>
    )
  }
  if (st === 'captain') {
    return (
      <g>
        <path d="M29 36 C33 17, 87 17, 91 36 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
        <rect x="31" y="33" width="58" height="6" rx="2" fill="#1e3a8a" />
        <circle cx="60" cy="26" r="4.5" fill="#facc15" />
      </g>
    )
  }
  if (st === 'astronaut' || st === 'robot' || st === 'racer_kit') {
    return (
      <g>
        <circle cx="60" cy="52" r="32" fill="#e0f2fe" fillOpacity="0.24" stroke={c1} strokeWidth="4" />
        <path d="M38 38 Q48 26 62 28" stroke="#ffffff" strokeWidth="3.2" fill="none" strokeLinecap="round" opacity="0.72" />
      </g>
    )
  }
  if (st === 'king' || st === 'queen' || st === 'party') {
    return (
      <g>
        <path d="M35 36 L40 15 L51 27 L60 11 L69 27 L80 15 L85 36 Z" fill={c2} stroke="#b45309" strokeWidth="1.8" />
        <circle cx="60" cy="26" r="3.2" fill={ac} />
        <circle cx="46" cy="29" r="2.2" fill="#2563eb" />
        <circle cx="74" cy="29" r="2.2" fill="#16a34a" />
      </g>
    )
  }
  if (st === 'witch' || st === 'wizard') {
    return (
      <g>
        <ellipse cx="60" cy="36" rx="34" ry="7" fill={c1} />
        <polygon points="40,35 60,5 80,35" fill={c1} />
        <rect x="44" y="29" width="32" height="5" fill={ac} />
      </g>
    )
  }
  if (st === 'bunny') {
    return (
      <g>
        <ellipse cx="47" cy="18" rx="6.5" ry="17" fill={c1} stroke="#cbd5e1" strokeWidth="1.5" />
        <ellipse cx="73" cy="18" rx="6.5" ry="17" fill={c1} stroke="#cbd5e1" strokeWidth="1.5" />
        <ellipse cx="47" cy="19" rx="3.2" ry="11" fill={c2} />
        <ellipse cx="73" cy="19" rx="3.2" ry="11" fill={c2} />
      </g>
    )
  }
  if (st === 'junina' || st === 'junina_queen' || st === 'cowboy_kit' || st === 'cangaco_kit') {
    return (
      <g>
        <ellipse cx="60" cy="35" rx="35" ry="7.5" fill={ac} />
        <path d="M38 34 C40 17, 80 17, 82 34 Z" fill={c1} />
        <rect x="40" y="29" width="40" height="4.5" fill={c2} />
      </g>
    )
  }
  if (st === 'carnival' || st === 'jester') {
    return (
      <g>
        <path d="M38 34 Q45 7 54 27" stroke={c1} strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M60 31 Q60 5 60 25" stroke={c2} strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M82 34 Q75 7 66 27" stroke={ac} strokeWidth="7" fill="none" strokeLinecap="round" />
        <rect x="35" y="31" width="50" height="6" rx="3" fill={ac} />
      </g>
    )
  }
  if (st === 'vampire') {
    return (
      <g>
        <path d="M34 45 C34 22, 86 22, 86 45 C78 33, 66 36, 60 40 C54 36, 42 33, 34 45 Z" fill="#111827" />
        <path d="M68 29 Q76 31 82 38" stroke="#f8fafc" strokeWidth="3.2" fill="none" strokeLinecap="round" />
        <g fill="#ffffff">
          <polygon points="54,67 56,72 58,67" />
          <polygon points="62,67 64,72 66,67" />
        </g>
      </g>
    )
  }
  if (st === 'angel') return <ellipse cx="60" cy="17" rx="19" ry="5" fill="none" stroke="#facc15" strokeWidth="3.5" />
  if (st === 'devil') {
    return (
      <g fill="#dc2626">
        <polygon points="40,35 33,17 48,29" />
        <polygon points="80,35 87,17 72,29" />
      </g>
    )
  }
  if (st === 'cyber') {
    return (
      <g>
        <rect x="36" y="45" width="48" height="11" rx="5" fill="#0f172a" stroke={c2} strokeWidth="2" />
        <line x1="42" y1="50" x2="78" y2="50" stroke={ac} strokeWidth="2.5" />
      </g>
    )
  }
  if (st === 'patriot') {
    return (
      <g>
        <rect x="35" y="33" width="50" height="7" rx="3" fill="#16a34a" />
        <polygon points="60,33.5 67,36.5 60,39.5 53,36.5" fill="#facc15" />
      </g>
    )
  }
  return null
}

function renderHairBack(item) {
  if (!item || item.style === 'none') return null
  const c1 = item.color || '#1c1917'
  const c2 = item.color2 || shadeHex(c1, 16)
  const ac = item.accent || c1
  if (item.style === 'blackpower' || item.style === 'cacheado') {
    return (
      <g>
        <circle cx="60" cy="43" r="32" fill={c1} />
        <circle cx="38" cy="46" r="14" fill={c1} />
        <circle cx="82" cy="46" r="14" fill={c1} />
        <path d="M40 24 Q60 15 80 24" stroke={c2} strokeWidth="3" fill="none" opacity="0.4" strokeLinecap="round" />
      </g>
    )
  }
  if (item.style === 'afro_multi') {
    return (
      <g>
        <circle cx="40" cy="36" r="18" fill={c1} />
        <circle cx="60" cy="28" r="19" fill={c2} />
        <circle cx="80" cy="36" r="18" fill={ac} />
        <circle cx="36" cy="50" r="14" fill={c1} />
        <circle cx="84" cy="50" r="14" fill={ac} />
      </g>
    )
  }
  if (item.style === 'longo' || item.style === 'trancas') {
    return (
      <g>
        <rect x="30" y="33" width="60" height="58" rx="23" fill={c1} />
        {item.style === 'trancas' && (
          <g stroke={c2} strokeWidth="2.2" opacity="0.55">
            <line x1="36" y1="54" x2="36" y2="87" />
            <line x1="42" y1="58" x2="42" y2="88" />
            <line x1="78" y1="58" x2="78" y2="88" />
            <line x1="84" y1="54" x2="84" y2="87" />
          </g>
        )}
      </g>
    )
  }
  if (item.style === 'coque') {
    return (
      <g>
        <circle cx="60" cy="18" r="13" fill={c1} />
        <path d="M53 13 Q60 9 67 13" stroke={c2} strokeWidth="2.5" fill="none" opacity="0.45" strokeLinecap="round" />
      </g>
    )
  }
  return null
}

function renderHairFront(item) {
  if (!item || item.style === 'none') return null
  const c1 = item.color || '#1c1917'
  const c2 = item.color2 || shadeHex(c1, 20)
  switch (item.style) {
    case 'curto':
    case 'degrade':
      return (
        <g>
          <path d="M34 46 C34 22, 86 22, 86 46 C77 34, 43 34, 34 46 Z" fill={c1} />
          <path d="M44 29 Q60 23 76 29" stroke={c2} strokeWidth="2.6" fill="none" opacity="0.4" strokeLinecap="round" />
        </g>
      )
    case 'ondulado':
    case 'longo':
    case 'coque':
    case 'trancas':
      return (
        <g>
          <path d="M32 50 C30 22, 90 22, 88 50 C81 36, 68 35, 60 39 C52 35, 39 36, 32 50 Z" fill={c1} />
          <path d="M42 29 Q58 23 75 29" stroke={c2} strokeWidth="2.6" fill="none" opacity="0.4" strokeLinecap="round" />
        </g>
      )
    case 'topete':
      return (
        <g>
          <path d="M33 45 C33 20, 64 13, 87 28 C89 37, 87 45, 84 46 C75 34, 48 34, 33 45 Z" fill={c1} />
          <path d="M45 25 Q64 19 79 26" stroke={c2} strokeWidth="2.8" fill="none" opacity="0.45" strokeLinecap="round" />
        </g>
      )
    case 'moicano':
      return <path d="M50 36 C48 10, 72 10, 70 36 Z" fill={c1} stroke={c2} strokeWidth="2" />
    case 'franja':
      return (
        <g>
          <path d="M33 48 C33 22, 87 22, 87 48 L76 42 L68 46 L60 40 L52 46 L44 42 Z" fill={c1} />
          <path d="M43 29 Q60 24 77 29" stroke={c2} strokeWidth="2.4" fill="none" opacity="0.4" strokeLinecap="round" />
        </g>
      )
    default:
      return null
  }
}

function renderEyes(item) {
  const iris = item?.color || '#3b2314'
  const irisLight = shadeHex(iris, 26)
  const st = item?.style || 'normal'

  if (st === 'piscada') {
    return (
      <g>
        <ellipse cx="48.5" cy="51.5" rx="6.4" ry="4.8" fill="#ffffff" />
        <circle cx="49" cy="51.5" r="3.6" fill={iris} />
        <circle cx="49" cy="51.5" r="1.8" fill="#0f172a" />
        <circle cx="50.5" cy="50" r="1.2" fill="#ffffff" />
        <path d="M42 49.4 Q48.5 45.6 55 49.4" stroke="#1e293b" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M65 51.5 Q71.5 47.2 77.5 51.5" stroke="#1e293b" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </g>
    )
  }
  if (st === 'estrela') {
    return (
      <g>
        <ellipse cx="48.5" cy="51.5" rx="6.4" ry="4.8" fill="#ffffff" />
        <ellipse cx="71.5" cy="51.5" rx="6.4" ry="4.8" fill="#ffffff" />
        <g fill={iris}>
          <polygon points="48.5,46.8 50,50 53.3,50 50.7,52.2 51.6,55.2 48.5,53.3 45.4,55.2 46.3,52.2 43.7,50 47,50" />
          <polygon points="71.5,46.8 73,50 76.3,50 73.7,52.2 74.6,55.2 71.5,53.3 68.4,55.2 69.3,52.2 66.7,50 70,50" />
        </g>
      </g>
    )
  }

  const ry = st === 'grande' ? 5.5 : 4.7
  const rIris = st === 'grande' ? 4 : 3.4
  return (
    <g>
      <ellipse cx="48.5" cy="51.5" rx="6.4" ry={ry} fill="#ffffff" />
      <circle cx="49" cy="51.6" r={rIris} fill={iris} />
      <circle cx="49" cy="52.5" r={rIris * 0.65} fill={irisLight} opacity="0.5" />
      <circle cx="49" cy="51.6" r={rIris * 0.48} fill="#0f172a" />
      <circle cx="50.5" cy="50" r="1.3" fill="#ffffff" />
      <circle cx="47.7" cy="52.7" r="0.65" fill="#ffffff" opacity="0.88" />
      <path d="M42 49.2 Q48.5 45.2 55 49.2" stroke="#1e293b" strokeWidth="2.1" fill="none" strokeLinecap="round" />

      <ellipse cx="71.5" cy="51.5" rx="6.4" ry={ry} fill="#ffffff" />
      <circle cx="71" cy="51.6" r={rIris} fill={iris} />
      <circle cx="71" cy="52.5" r={rIris * 0.65} fill={irisLight} opacity="0.5" />
      <circle cx="71" cy="51.6" r={rIris * 0.48} fill="#0f172a" />
      <circle cx="72.5" cy="50" r="1.3" fill="#ffffff" />
      <circle cx="69.7" cy="52.7" r="0.65" fill="#ffffff" opacity="0.88" />
      <path d="M65 49.2 Q71.5 45.2 78 49.2" stroke="#1e293b" strokeWidth="2.1" fill="none" strokeLinecap="round" />
    </g>
  )
}

function renderFace(item) {
  const st = item?.style || 'smile'
  const c1 = item?.color || '#8c3b2b'
  const c2 = item?.color2 || '#ffffff'
  return (
    <g>
      {st === 'serious' ? (
        <line x1="53" y1="67" x2="67" y2="67" stroke={c1} strokeWidth="2.4" strokeLinecap="round" />
      ) : st === 'smirk' ? (
        <path d="M52 67 Q62 70 70 63.5" stroke={c1} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      ) : st === 'wow' ? (
        <ellipse cx="60" cy="67" rx="4.4" ry="5.2" fill={c2} stroke={c1} strokeWidth="2" />
      ) : st === 'bigsmile' ? (
        <g>
          <path d="M50 64.5 Q60 74.5 70 64.5 Z" fill="#ffffff" stroke={c1} strokeWidth="1.8" />
          <path d="M53 69 Q60 72.5 67 69" stroke="#f43f5e" strokeWidth="1.6" fill="none" opacity="0.7" />
        </g>
      ) : st === 'tongue' ? (
        <g>
          <path d="M51 65 Q60 71 69 65" stroke={c1} strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M56 68 Q60 76 64 68 Z" fill={c2} />
        </g>
      ) : st === 'kiss' || st === 'lips' ? (
        <g>
          <path d="M51.5 66 Q56 63 60 65.5 Q64 63 68.5 66 Q60 72.5 51.5 66 Z" fill={c1} />
          <path d="M55 67 Q60 69.2 65 67" stroke="#ffffff" strokeWidth="1" fill="none" opacity="0.45" />
        </g>
      ) : (
        <g>
          <path d="M51 65 Q60 73.5 69 65 Z" fill="#ffffff" stroke="#8c3b2b" strokeWidth="1.6" />
          <path d="M52 65.5 Q60 68 68 65.5" stroke="#8c3b2b" strokeWidth="1.1" fill="none" opacity="0.35" />
        </g>
      )}

      {st === 'freckles' && (
        <g fill={c1} opacity="0.65">
          <circle cx="42.5" cy="58" r="1.1" /><circle cx="46.5" cy="60" r="1.1" />
          <circle cx="77.5" cy="58" r="1.1" /><circle cx="73.5" cy="60" r="1.1" />
        </g>
      )}
      {st === 'blush' && (
        <g fill={c1} opacity="0.42">
          <ellipse cx="43.5" cy="59" rx="5.8" ry="3.2" />
          <ellipse cx="76.5" cy="59" rx="5.8" ry="3.2" />
        </g>
      )}
      {(st === 'mustache' || st === 'mustache_curl') && (
        <path d="M47.5 62.5 Q54 58.5 60 62.5 Q66 58.5 72.5 62.5 Q66 65.5 60 63.5 Q54 65.5 47.5 62.5 Z" fill={c1} />
      )}
      {st === 'goatee' && <path d="M52 69 C52 77, 68 77, 68 69 C65 72, 55 72, 52 69 Z" fill={c1} />}
      {(st === 'beard' || st === 'longbeard') && (
        <path
          d={
            st === 'longbeard'
              ? 'M36 58 C34 80, 46 92, 60 92 C74 92, 86 80, 84 58 C78 65, 72 67, 60 67 C48 67, 42 65, 36 58 Z'
              : 'M37 59 C38 76, 48 83, 60 83 C72 83, 82 76, 83 59 C77 66, 71 68, 60 68 C49 68, 43 66, 37 59 Z'
          }
          fill={c1}
        />
      )}
      {st === 'paint' && (
        <g>
          <rect x="39" y="57" width="10" height="3" rx="1" fill={c1} />
          <rect x="39" y="60" width="10" height="3" rx="1" fill={c2} />
          <rect x="71" y="57" width="10" height="3" rx="1" fill={c1} />
          <rect x="71" y="60" width="10" height="3" rx="1" fill={c2} />
        </g>
      )}
      {st === 'glitter' && (
        <g>
          <circle cx="43" cy="58" r="2" fill={c1} /><circle cx="47" cy="61" r="1.5" fill={c2} />
          <circle cx="77" cy="58" r="2" fill={c1} /><circle cx="73" cy="61" r="1.5" fill={c2} />
        </g>
      )}
      {st === 'scar' && <line x1="69" y1="44" x2="76" y2="62" stroke={c1} strokeWidth="2.2" strokeLinecap="round" />}
      {st === 'bandaid' && <rect x="52" y="56" width="16" height="5" rx="2" fill={c1} stroke={c2} strokeWidth="1" />}
      {st === 'cheek_star' && <circle cx="75" cy="60" r="3.2" fill={c1} />}
      {st === 'cheek_heart' && <circle cx="75" cy="60" r="3.2" fill={c1} />}
      {st === 'fangs' && (
        <g fill="#ffffff">
          <polygon points="54,66 56,71 58,66" />
          <polygon points="62,66 64,71 66,66" />
        </g>
      )}
    </g>
  )
}

function renderAccessory(item, skin) {
  if (!item || item.style === 'none') return null
  const c1 = item.color || '#1e293b'
  const c2 = item.color2 || '#facc15'
  switch (item.style) {
    case 'glasses_office':
      return (
        <g fill="none" stroke={c1} strokeWidth="2.4">
          <rect x="38.5" y="45" width="17.5" height="11" rx="3" fill={c2} fillOpacity="0.22" />
          <rect x="64" y="45" width="17.5" height="11" rx="3" fill={c2} fillOpacity="0.22" />
          <line x1="56" y1="50" x2="64" y2="50" />
        </g>
      )
    case 'glasses_sun':
      return (
        <g>
          <rect x="37.5" y="45" width="19.5" height="12" rx="4" fill={c1} />
          <rect x="63" y="45" width="19.5" height="12" rx="4" fill={c1} />
          <line x1="57" y1="49" x2="63" y2="49" stroke={c1} strokeWidth="3" />
          <line x1="41" y1="48" x2="48" y2="48" stroke={c2} strokeWidth="1.8" strokeLinecap="round" />
          <line x1="66" y1="48" x2="73" y2="48" stroke={c2} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )
    case 'goggles':
      return (
        <g>
          <rect x="35" y="43" width="50" height="16" rx="7" fill={c1} />
          <rect x="39" y="46" width="42" height="10" rx="5" fill="#0f172a" />
          <line x1="44" y1="49" x2="58" y2="49" stroke={c2} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )
    case 'glasses_heart':
    case 'glasses_star':
      return (
        <g fill={c1} stroke={c2} strokeWidth="1.5">
          <circle cx="48" cy="51" r="8.5" />
          <circle cx="72" cy="51" r="8.5" />
          <line x1="56" y1="50" x2="64" y2="50" stroke={c2} strokeWidth="2.4" />
        </g>
      )
    case 'cap':
      return (
        <g>
          <path d="M34 38 C36 20, 84 20, 86 38 Z" fill={c1} stroke="#cbd5e1" strokeWidth="1" />
          <path d="M32 38 Q60 32 94 40 Q60 44 32 38 Z" fill={c1} />
          <circle cx="60" cy="30" r="4" fill={c2} />
        </g>
      )
    case 'beanie':
    case 'beret':
      return (
        <g>
          <path d="M33 40 C34 18, 86 18, 87 40 Z" fill={c1} />
          <rect x="32" y="34" width="56" height="7" rx="3.5" fill={c2} />
        </g>
      )
    case 'santa_hat':
      return (
        <g>
          <path d="M33 40 C36 18, 72 12, 88 37 Z" fill={c1} />
          <rect x="31" y="34" width="58" height="9" rx="4.5" fill={c2} />
          <circle cx="90" cy="35" r="5.5" fill={c2} />
        </g>
      )
    case 'cowboy':
    case 'straw':
    case 'fedora':
    case 'cangaco':
      return (
        <g>
          <ellipse cx="60" cy="36" rx="36" ry="7" fill={c1} />
          <path d="M38 35 C40 19, 80 19, 82 35 Z" fill={c1} />
          <rect x="40" y="30" width="40" height="4.5" fill={c2} />
        </g>
      )
    case 'tophat':
      return (
        <g>
          <ellipse cx="60" cy="36" rx="32" ry="6" fill={c1} />
          <rect x="40" y="10" width="40" height="26" rx="3" fill={c1} />
          <rect x="40" y="29" width="40" height="5" fill={c2} />
        </g>
      )
    case 'pirate_hat':
      return (
        <g>
          <path d="M24 38 C32 16, 88 16, 96 38 Q60 44 24 38 Z" fill={c1} />
          <path d="M26 38 Q60 44 94 38" stroke={c2} strokeWidth="2.5" fill="none" />
          <circle cx="60" cy="28" r="4.5" fill="#f8fafc" />
        </g>
      )
    case 'witch_hat':
      return (
        <g>
          <ellipse cx="60" cy="37" rx="34" ry="7" fill={c1} />
          <polygon points="40,36 60,6 80,36" fill={c1} />
          <rect x="44" y="30" width="32" height="5" fill={c2} />
        </g>
      )
    case 'chef_hat':
      return (
        <g>
          <circle cx="46" cy="22" r="10" fill={c1} />
          <circle cx="60" cy="18" r="11" fill={c1} />
          <circle cx="74" cy="22" r="10" fill={c1} />
          <rect x="38" y="25" width="44" height="12" rx="3" fill={c1} stroke={c2} strokeWidth="1.5" />
        </g>
      )
    case 'captain_hat':
      return (
        <g>
          <path d="M30 37 C34 18, 86 18, 90 37 Z" fill={c1} />
          <rect x="32" y="34" width="56" height="6" rx="2" fill={c2} />
          <circle cx="60" cy="27" r="4" fill="#facc15" />
        </g>
      )
    case 'helmet':
      return (
        <g>
          <path d="M30 50 C30 18, 90 18, 90 50 L88 68 C88 78, 32 78, 32 68 Z" fill={c1} stroke={c2} strokeWidth="3" />
          <rect x="37" y="43" width="46" height="16" rx="7" fill="#0f172a" />
          <line x1="42" y1="48" x2="62" y2="48" stroke="#38bdf8" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )
    case 'hardhat':
    case 'viking':
      return (
        <g>
          <path d="M32 39 C33 17, 87 17, 88 39 Z" fill={c1} />
          <rect x="29" y="35" width="62" height="5" rx="2.5" fill={c2} />
          {item.style === 'viking' && (
            <g fill="#fef3c7">
              <polygon points="35,32 22,16 40,24" />
              <polygon points="85,32 98,16 80,24" />
            </g>
          )}
        </g>
      )
    case 'headphones':
      return (
        <g>
          <path d="M32 54 C32 20, 88 20, 88 54" fill="none" stroke={c1} strokeWidth="5.5" />
          <rect x="27" y="44" width="9" height="20" rx="4" fill={c1} stroke={c2} strokeWidth="2" />
          <rect x="84" y="44" width="9" height="20" rx="4" fill={c1} stroke={c2} strokeWidth="2" />
        </g>
      )
    case 'bunny_ears':
      return (
        <g>
          <ellipse cx="47" cy="18" rx="6" ry="16" fill={c1} />
          <ellipse cx="73" cy="18" rx="6" ry="16" fill={c1} />
          <ellipse cx="47" cy="19" rx="3" ry="10" fill={c2} />
          <ellipse cx="73" cy="19" rx="3" ry="10" fill={c2} />
        </g>
      )
    case 'ninja':
      return (
        <g>
          <path d="M34 40 C34 20, 86 20, 86 40 L86 64 C86 78, 34 78, 34 64 Z" fill={c1} />
          <rect x="40" y="45" width="40" height="12" rx="5" fill={skin} />
          <circle cx="50" cy="51" r="3.2" fill="#0f172a" />
          <circle cx="70" cy="51" r="3.2" fill="#0f172a" />
          <rect x="34" y="38" width="52" height="5" fill={c2} />
        </g>
      )
    case 'venetian':
    case 'hero_mask':
      return (
        <g>
          <path d="M35 49 C38 40, 52 40, 60 46 C68 40, 82 40, 85 49 C82 59, 68 59, 60 54 C52 59, 38 59, 35 49 Z" fill={c1} stroke={c2} strokeWidth="1.6" />
          <ellipse cx="49" cy="50" rx="5.5" ry="3.5" fill="#0f172a" />
          <ellipse cx="71" cy="50" rx="5.5" ry="3.5" fill="#0f172a" />
        </g>
      )
    case 'eyepatch':
      return (
        <g>
          <line x1="36" y1="45" x2="84" y2="54" stroke={c1} strokeWidth="2.4" />
          <circle cx="49" cy="51" r="6.2" fill={c1} />
        </g>
      )
    case 'monocle':
      return (
        <g>
          <circle cx="71" cy="51" r="7.5" fill="#ffffff" fillOpacity="0.22" stroke={c1} strokeWidth="2.4" />
          <line x1="78" y1="54" x2="83" y2="74" stroke={c1} strokeWidth="1.6" />
        </g>
      )
    case 'crown':
    case 'tiara':
      return (
        <g>
          <path d="M36 37 L41 18 L51 29 L60 14 L69 29 L79 18 L84 37 Z" fill={c1} stroke="#b45309" strokeWidth="1.6" />
          <circle cx="60" cy="27" r="3" fill={c2} />
        </g>
      )
    case 'plumes':
      return (
        <g>
          <path d="M40 35 Q45 10 55 28" stroke={c1} strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M80 35 Q75 10 65 28" stroke={c2} strokeWidth="6" fill="none" strokeLinecap="round" />
          <rect x="36" y="33" width="48" height="5" rx="2.5" fill={c2} />
        </g>
      )
    case 'bandana':
      return (
        <g>
          <rect x="35" y="34" width="50" height="7" rx="3" fill={c1} />
          <circle cx="60" cy="37.5" r="2.5" fill={c2} />
        </g>
      )
    case 'halo':
      return <ellipse cx="60" cy="17" rx="19" ry="5" fill="none" stroke={c1} strokeWidth="3.5" />
    case 'horns':
      return (
        <g fill={c1}>
          <polygon points="40,36 33,18 48,30" />
          <polygon points="80,36 87,18 72,30" />
        </g>
      )
    case 'necklace':
      return <path d="M44 86 Q60 100 76 86" fill="none" stroke={c1} strokeWidth="4" strokeLinecap="round" />
    case 'bowtie':
      return (
        <g>
          <polygon points="48,86 60,92 48,98" fill={c1} />
          <polygon points="72,86 60,92 72,98" fill={c1} />
          <circle cx="60" cy="92" r="3" fill={c2} />
        </g>
      )
    default:
      return null
  }
}

export function CustomAvatarSvg({ config, className = '', previewOnly = null, fullBody = false }) {
  const cfg = { ...DEFAULT_AVATAR_CONFIG, ...(config || {}) }
  const skinItem = AVATAR_BY_ID.get(cfg.skin)
  const eyesItem = AVATAR_BY_ID.get(cfg.eyes)
  const faceItem = AVATAR_BY_ID.get(cfg.face)
  const hairItem = AVATAR_BY_ID.get(cfg.hair)
  const outfitItem = AVATAR_BY_ID.get(cfg.outfit)
  const accItem = AVATAR_BY_ID.get(cfg.accessory)
  const kitItem = cfg.costume && cfg.costume !== 'costume_none' ? AVATAR_BY_ID.get(cfg.costume) : null

  const skinBase = skinItem?.color || '#d2996c'
  const skinHi = shadeHex(skinBase, 16)
  const skinLo = shadeHex(skinBase, -16)
  const skinLine = shadeHex(skinBase, -28)
  const browColor = hairItem?.style !== 'none' && hairItem?.color ? shadeHex(hairItem.color, -10) : '#1e293b'

  const [bg1, bg2] = BG_MAP.get(cfg.bg) || ['#2563eb', '#60a5fa']
  const uid = `${cfg.bg || 'bg'}_${cfg.skin || 'sk'}_${previewOnly || 'm'}_${fullBody ? 'f' : 'p'}`.replace(/[^a-z0-9_]/gi, '')
  const bgId = `bg_${uid}`
  const skId = `sk_${uid}`
  const H = fullBody ? 186 : 120

  return (
    <svg viewBox={`0 0 120 ${H}`} className={'custom-avatar-svg ' + className} aria-hidden="true">
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={bg1} />
          <stop offset="100%" stopColor={bg2} />
        </linearGradient>
        <radialGradient id={skId} cx="42%" cy="35%" r="65%">
          <stop offset="0%" stopColor={skinHi} />
          <stop offset="65%" stopColor={skinBase} />
          <stop offset="100%" stopColor={skinLo} />
        </radialGradient>
      </defs>

      <rect width="120" height={H} rx="22" fill={`url(#${bgId})`} />
      <circle cx="95" cy="24" r="30" fill="#ffffff" opacity="0.14" />
      <circle cx="22" cy={H - 18} r="32" fill="#000000" opacity="0.12" />

      {/* Corpo inteiro humanizado (ou busto para ícones) */}
      {renderHumanBody({ item: outfitItem, kit: kitItem, skinBase, skinLo, skinLine, fullBody })}

      {/* Pescoço com sombra anatômica */}
      <rect x="51" y="73" width="18" height="16" rx="7" fill={skinBase} stroke={skinLine} strokeWidth="0.8" />
      <ellipse cx="60" cy="79" rx="10" ry="4.5" fill={skinLo} opacity="0.72" />

      {/* Orelhas anatômicas */}
      <g>
        <ellipse cx="34.5" cy="54" rx="5.5" ry="7.2" fill={skinBase} stroke={skinLine} strokeWidth="0.9" />
        <path d="M33.5 51 Q31.5 54 34 57" stroke={skinLine} strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.65" />
        <ellipse cx="85.5" cy="54" rx="5.5" ry="7.2" fill={skinBase} stroke={skinLine} strokeWidth="0.9" />
        <path d="M86.5 51 Q88.5 54 86 57" stroke={skinLine} strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.65" />
      </g>

      {/* Cabelo de fundo */}
      {!kitItem && renderHairBack(hairItem)}

      {/* Cabeça humanizada com modelagem 3D */}
      <path
        d="M35.5 49 C35.5 31, 45 25, 60 25 C75 25, 84.5 31, 84.5 49 C84.5 66, 74 79.5, 60 79.5 C46 79.5, 35.5 66, 35.5 49 Z"
        fill={`url(#${skId})`}
        stroke={skinLine}
        strokeWidth="1"
      />
      <ellipse cx="56" cy="36" rx="11" ry="4.5" fill="#ffffff" opacity="0.14" />
      <ellipse cx="43.5" cy="59.5" rx="5.2" ry="2.8" fill="#f43f5e" opacity="0.15" />
      <ellipse cx="76.5" cy="59.5" rx="5.2" ry="2.8" fill="#f43f5e" opacity="0.15" />

      {/* Nariz humanizado */}
      <path d="M59.5 51.5 Q58 57.5 60 59 Q62.5 59.3 63 57.8" fill="none" stroke={skinLine} strokeWidth="1.5" strokeLinecap="round" opacity="0.68" />
      <ellipse cx="60.5" cy="59.2" rx="3.4" ry="1.3" fill={skinLo} opacity="0.4" />

      {/* Sobrancelhas */}
      <path d="M43 44.5 Q48.5 41 55 43.8" stroke={browColor} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M65 43.8 Q71.5 41 77 44.5" stroke={browColor} strokeWidth="2.5" fill="none" strokeLinecap="round" />

      {/* Olhos realistas + Boca/Barba */}
      {renderEyes(eyesItem)}
      {renderFace(faceItem)}

      {/* Cabelo frontal OU Cabeça do Kit */}
      {kitItem ? renderKitHead(kitItem) : renderHairFront(hairItem)}

      {/* Acessório */}
      {renderAccessory(accItem, skinBase)}
    </svg>
  )
}

const TABS = [
  { id: 'kits', label: 'Datas & Kits', Icon: Crown },
  { id: 'pele', label: 'Pele', Icon: Palette },
  { id: 'olhos', label: 'Olhos', Icon: Eye },
  { id: 'rosto', label: 'Rosto', Icon: Smile },
  { id: 'cabelos', label: 'Cabelos', Icon: UserRound },
  { id: 'roupas', label: 'Vestuário', Icon: Shirt },
  { id: 'times', label: 'Times', Icon: Trophy },
  { id: 'profissoes', label: 'Profissões', Icon: Briefcase },
  { id: 'acessorios', label: 'Acessórios', Icon: Sparkles },
]

export function AvatarStore({ ctx }) {
  const [owned, setOwned] = useState(() => new Set(AVATAR_CATALOG.filter((i) => i.price === 0).map((i) => i.id)))
  const [config, setConfig] = useState({ ...DEFAULT_AVATAR_CONFIG })
  const [balance, setBalance] = useState(ctx.user.chips || 0)
  const [tab, setTab] = useState('kits')
  const [filterMode, setFilterMode] = useState('all')
  const [sortBy, setSortBy] = useState('default')
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [buying, setBuying] = useState(null)
  const [confirmItem, setConfirmItem] = useState(null)
  const [err, setErr] = useState('')

  useEffect(() => {
    let alive = true
    api('avatars')
      .then((res) => {
        if (!alive) return
        setOwned(new Set(res.owned || []))
        setConfig({ ...DEFAULT_AVATAR_CONFIG, ...(res.config || {}) })
        setBalance(res.balance ?? ctx.user.chips ?? 0)
      })
      .catch((e) => alive && setErr(e.message))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [])

  const items = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    let list = AVATAR_CATALOG.filter((i) => {
      if (!q && i.category !== tab) return false
      if (q && !i.name.toLowerCase().includes(q)) return false
      if (filterMode === 'owned' && !owned.has(i.id) && i.price > 0) return false
      if (filterMode === 'free' && i.price > 0) return false
      return true
    })
    if (sortBy === 'asc') list = [...list].sort((a, b) => a.price - b.price)
    if (sortBy === 'desc') list = [...list].sort((a, b) => b.price - a.price)
    return list
  }, [tab, searchTerm, filterMode, sortBy, owned])

  function selectItem(item) {
    setErr('')
    if (owned.has(item.id) || item.price === 0) {
      setConfig((prev) => {
        const next = { ...prev, [item.slot]: item.id }
        if (item.slot === 'outfit') next.costume = 'costume_none'
        return next
      })
    } else {
      setConfirmItem(item)
    }
  }

  async function buyItem(item) {
    setErr('')
    setBuying(item.id)
    try {
      const res = await api('avatars/buy', { itemId: item.id })
      setOwned(new Set(res.owned || []))
      setConfig({ ...DEFAULT_AVATAR_CONFIG, ...(res.config || {}) })
      setBalance(res.balance ?? balance)
      setConfirmItem(null)
      await ctx.refresh()
      ctx.notify(`"${item.name}" comprado e equipado!`)
    } catch (e) {
      setErr(e.message)
    } finally {
      setBuying(null)
    }
  }

  async function saveAvatar() {
    setErr('')
    setSaving(true)
    try {
      await api('avatars/equip', { config })
      await ctx.refresh()
      ctx.notify('Avatar salvo com sucesso!')
      ctx.close()
    } catch (e) {
      setErr(e.message)
    } finally {
      setSaving(false)
    }
  }

  const showFullBodyCards = ['kits', 'roupas', 'times', 'profissoes'].includes(tab) && !searchTerm

  return (
    <div className="avstore">
      <div className="avstore-head">
        <div>
          <span className="avstore-kicker">
            <ShoppingBag size={14} /> Loja de Avatares • {AVATAR_CATALOG.length} peças e kits
          </span>
          <h2>Monte seu Avatar Humanizado</h2>
        </div>
        <div className="avstore-wallet">
          <Coins size={16} />
          <strong>{Number(balance).toLocaleString('pt-BR')}</strong>
          <span>fichas</span>
          <button type="button" className="avstore-buychips" onClick={() => ctx.open('loja')}>
            + Fichas
          </button>
        </div>
      </div>

      <div className="avstore-body">
        {/* Coluna Esquerda: Preview CORPO INTEIRO ao vivo */}
        <div className="avstore-preview-col">
          <button
            type="button"
            className="avstore-reset"
            onClick={() => setConfig({ ...DEFAULT_AVATAR_CONFIG })}
            title="Voltar ao padrão"
          >
            <RotateCcw size={14} /> Tirar tudo
          </button>

          <div className="avstore-stage full">
            <CustomAvatarSvg config={config} fullBody className="avstore-stage-svg full" />
            <div className="avstore-stage-name">{ctx.user.name}</div>
          </div>

          <div className="avstore-bgs">
            <span>Tom de pele (troca rápida)</span>
            <div className="avstore-bg-dots">
              {FREE_SKINS.map((sk) => (
                <button
                  key={sk.id}
                  type="button"
                  title={sk.name}
                  className={'avstore-skin-dot' + (config.skin === sk.id ? ' on' : '')}
                  style={{ background: sk.color }}
                  onClick={() => setConfig((prev) => ({ ...prev, skin: sk.id }))}
                />
              ))}
            </div>
          </div>

          <div className="avstore-bgs">
            <span>Cor do fundo</span>
            <div className="avstore-bg-dots">
              {BG_OPTIONS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  title={b.label}
                  className={'avstore-bg-dot' + (config.bg === b.id ? ' on' : '')}
                  style={{ background: `linear-gradient(135deg, ${b.c1}, ${b.c2})` }}
                  onClick={() => setConfig((prev) => ({ ...prev, bg: b.id }))}
                />
              ))}
            </div>
          </div>

          <button type="button" className="avstore-save-btn" disabled={saving} onClick={saveAvatar}>
            <Check size={18} />
            <span>{saving ? 'Salvando...' : 'Salvar Avatar'}</span>
          </button>
        </div>

        {/* Coluna Direita: 9 Abas + Busca + Grade */}
        <div className="avstore-catalog-col">
          <div className="avstore-tabs">
            {TABS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                className={'avstore-tab' + (tab === id && !searchTerm ? ' active' : '')}
                onClick={() => {
                  setSearchTerm('')
                  setTab(id)
                }}
              >
                <Icon size={14} />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <div className="avstore-controls">
            <div className="avstore-search">
              <Search size={14} />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar nos 533 itens (ex.: Natal, Médico, Brasil, Coroa)..."
              />
            </div>
            <div className="avstore-filter-bar">
              <button
                type="button"
                className={'avstore-pill' + (filterMode === 'all' ? ' on' : '')}
                onClick={() => setFilterMode('all')}
              >
                Todos ({items.length})
              </button>
              <button
                type="button"
                className={'avstore-pill' + (filterMode === 'owned' ? ' on' : '')}
                onClick={() => setFilterMode('owned')}
              >
                Armário
              </button>
              <button
                type="button"
                className={'avstore-pill' + (filterMode === 'free' ? ' on' : '')}
                onClick={() => setFilterMode('free')}
              >
                Grátis
              </button>
              <select
                className="avstore-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Ordenar peças"
              >
                <option value="default">Ordenar: Padrão</option>
                <option value="asc">Menor preço</option>
                <option value="desc">Maior preço</option>
              </select>
            </div>
          </div>

          {err && <div className="avstore-err">{err}</div>}

          {loading ? (
            <div className="avstore-loading">Carregando 533 itens da loja...</div>
          ) : items.length === 0 ? (
            <div className="avstore-loading">Nenhuma peça encontrada com esse filtro.</div>
          ) : (
            <div className="avstore-grid">
              {items.map((item) => {
                const isOwned = owned.has(item.id) || item.price === 0
                const isEquipped = config[item.slot] === item.id
                const previewCfg = {
                  ...config,
                  [item.slot]: item.id,
                  ...(item.slot === 'outfit' ? { costume: 'costume_none' } : {}),
                }
                const isFull = showFullBodyCards || ['kits', 'roupas', 'times', 'profissoes'].includes(item.category)
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={
                      'avstore-item' +
                      (isEquipped ? ' equipped' : '') +
                      (!isOwned ? ' locked' : '')
                    }
                    onClick={() => selectItem(item)}
                  >
                    <div className={'avstore-item-thumb' + (isFull ? ' tall' : '')}>
                      <CustomAvatarSvg config={previewCfg} fullBody={isFull} previewOnly={item.id} />
                      {isEquipped && (
                        <span className="avstore-eq-badge">
                          <Check size={12} />
                        </span>
                      )}
                    </div>
                    <div className="avstore-item-name">{item.name}</div>
                    <div className={'avstore-item-price' + (isOwned ? ' free' : '')}>
                      {item.price === 0 ? (
                        <span>Grátis</span>
                      ) : isOwned ? (
                        <span>No seu armário</span>
                      ) : (
                        <>
                          <Coins size={12} />
                          <span>{item.price.toLocaleString('pt-BR')}</span>
                        </>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Modal de confirmação de compra */}
      {confirmItem && (
        <div className="avstore-confirm-backdrop" onClick={() => setConfirmItem(null)}>
          <div className="avstore-confirm-card" onClick={(e) => e.stopPropagation()}>
            <div className="avstore-confirm-thumb tall">
              <CustomAvatarSvg
                config={{
                  ...config,
                  [confirmItem.slot]: confirmItem.id,
                  ...(confirmItem.slot === 'outfit' ? { costume: 'costume_none' } : {}),
                }}
                fullBody
                previewOnly="confirm"
              />
            </div>
            <h3>Comprar "{confirmItem.name}"?</h3>
            <p className="avstore-confirm-price">
              <Coins size={16} /> {confirmItem.price.toLocaleString('pt-BR')} fichas
            </p>
            {balance < confirmItem.price ? (
              <>
                <p className="avstore-confirm-warn">
                  Saldo insuficiente ({balance.toLocaleString('pt-BR')} fichas). Adquira mais fichas na loja!
                </p>
                <div className="avstore-confirm-actions">
                  <button type="button" className="avstore-btn-sec" onClick={() => setConfirmItem(null)}>
                    Voltar
                  </button>
                  <button
                    type="button"
                    className="avstore-btn-gold"
                    onClick={() => {
                      setConfirmItem(null)
                      ctx.open('loja')
                    }}
                  >
                    Ir à Loja de Fichas
                  </button>
                </div>
              </>
            ) : (
              <div className="avstore-confirm-actions">
                <button type="button" className="avstore-btn-sec" onClick={() => setConfirmItem(null)}>
                  Cancelar
                </button>
                <button
                  type="button"
                  className="avstore-btn-buy"
                  disabled={buying === confirmItem.id}
                  onClick={() => buyItem(confirmItem)}
                >
                  {buying === confirmItem.id ? 'Comprando...' : 'Confirmar compra'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
