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

function renderOutfit(item, skin) {
  const st = item?.style || 'camiseta'
  const c1 = item?.color || '#1d4ed8'
  const c2 = item?.color2 || '#93c5fd'
  const ac = item?.accent || '#facc15'

  if (st === 'regata') {
    return (
      <g>
        <path d="M35 120 L39 88 L48 88 Q60 98 72 88 L81 88 L85 120 Z" fill={c1} />
        <path d="M46 106 L74 106" stroke={c2} strokeWidth="2.8" strokeLinecap="round" />
      </g>
    )
  }
  if (st === 'polo') {
    return (
      <g>
        <path d="M24 120 C26 93, 40 86, 60 86 C80 86, 94 93, 96 120 Z" fill={c1} />
        <polygon points="48,86 60,98 54,101 44,91" fill={c2} />
        <polygon points="72,86 60,98 66,101 76,91" fill={c2} />
        <line x1="60" y1="98" x2="60" y2="112" stroke={c2} strokeWidth="2.2" />
      </g>
    )
  }
  if (st === 'moletom') {
    return (
      <g>
        <path d="M21 120 C24 90, 39 84, 60 84 C81 84, 96 90, 99 120 Z" fill={c1} />
        <path d="M43 87 Q60 98 77 87" fill="none" stroke={c2} strokeWidth="4" strokeLinecap="round" />
        <line x1="53" y1="93" x2="53" y2="110" stroke={c2} strokeWidth="2" />
        <line x1="67" y1="93" x2="67" y2="110" stroke={c2} strokeWidth="2" />
      </g>
    )
  }
  if (st === 'jaqueta') {
    return (
      <g>
        <path d="M22 120 C25 91, 40 85, 60 85 C80 85, 95 91, 98 120 Z" fill={c1} />
        <path d="M48 85 L60 116 L72 85 Z" fill={c2} />
        <line x1="60" y1="86" x2="60" y2="120" stroke={ac} strokeWidth="2.4" />
      </g>
    )
  }
  if (st === 'terno' || st === 'blazer') {
    return (
      <g>
        <path d="M22 120 C25 91, 40 85, 60 85 C80 85, 95 91, 98 120 Z" fill={c1} />
        <path d="M49 85 L60 113 L71 85 Z" fill={c2} />
        {st === 'terno' && <path d="M57 89 L63 89 L62 113 L60 117 L58 113 Z" fill={ac} />}
      </g>
    )
  }
  if (st === 'vestido') {
    return (
      <g>
        <path d="M32 120 C34 95, 44 89, 60 89 C76 89, 86 95, 88 120 Z" fill={c1} />
        <path d="M44 92 Q60 100 76 92" stroke={c2} strokeWidth="3.5" fill="none" />
        <circle cx="60" cy="100" r="3" fill={ac} />
      </g>
    )
  }
  if (st === 'camisa_florida') {
    return (
      <g>
        <path d="M24 120 C26 93, 40 86, 60 86 C80 86, 94 93, 96 120 Z" fill={c1} />
        <circle cx="44" cy="102" r="4" fill={c2} />
        <circle cx="74" cy="104" r="4" fill={ac} />
        <circle cx="58" cy="112" r="3.5" fill="#ffffff" opacity="0.85" />
      </g>
    )
  }
  // Times: listras verticais, horizontais, faixa peito, diagonal, camisa lisa
  if (st === 'vstripes') {
    return (
      <g>
        <path d="M24 120 C26 93, 40 86, 60 86 C80 86, 94 93, 96 120 Z" fill={c1} />
        <rect x="38" y="89" width="7" height="31" fill={c2} />
        <rect x="56" y="86" width="8" height="34" fill={c2} />
        <rect x="75" y="89" width="7" height="31" fill={c2} />
        <circle cx="72" cy="101" r="4" fill={ac} stroke="#fff" strokeWidth="1" />
      </g>
    )
  }
  if (st === 'hstripes') {
    return (
      <g>
        <path d="M24 120 C26 93, 40 86, 60 86 C80 86, 94 93, 96 120 Z" fill={c1} />
        <rect x="28" y="96" width="64" height="6" fill={c2} />
        <rect x="25" y="109" width="70" height="6" fill={c2} />
        <circle cx="72" cy="100" r="4" fill={ac} stroke="#fff" strokeWidth="1" />
      </g>
    )
  }
  if (st === 'chest_band') {
    return (
      <g>
        <path d="M24 120 C26 93, 40 86, 60 86 C80 86, 94 93, 96 120 Z" fill={c1} />
        <rect x="27" y="98" width="66" height="8" fill={c2} />
        <rect x="26" y="106" width="68" height="4" fill={ac} />
        <circle cx="60" cy="102" r="4" fill="#fff" stroke={c2} strokeWidth="1.2" />
      </g>
    )
  }
  if (st === 'sash') {
    return (
      <g>
        <path d="M24 120 C26 93, 40 86, 60 86 C80 86, 94 93, 96 120 Z" fill={c1} />
        <path d="M36 88 L82 120 L70 120 L28 94 Z" fill={c2} />
        <circle cx="72" cy="100" r="4" fill={ac} />
      </g>
    )
  }
  if (st === 'jersey') {
    return (
      <g>
        <path d="M24 120 C26 93, 40 86, 60 86 C80 86, 94 93, 96 120 Z" fill={c1} />
        <path d="M48 86 Q60 95 72 86" fill="none" stroke={c2} strokeWidth="4" />
        <circle cx="72" cy="101" r="4.2" fill={c2} stroke={ac} strokeWidth="1.2" />
      </g>
    )
  }
  // Profissões
  if (st === 'labcoat') {
    return (
      <g>
        <path d="M22 120 C25 91, 40 85, 60 85 C80 85, 95 91, 98 120 Z" fill={c1} stroke="#cbd5e1" strokeWidth="1.5" />
        <path d="M49 85 L60 112 L71 85 Z" fill={c2} />
        <path d="M44 88 C44 103, 76 103, 76 88" fill="none" stroke="#334155" strokeWidth="2.4" />
        <circle cx="76" cy="102" r="3.2" fill={ac} />
      </g>
    )
  }
  if (st === 'scrubs' || st === 'overalls' || st === 'racing') {
    return (
      <g>
        <path d="M23 120 C25 92, 40 86, 60 86 C80 86, 95 92, 97 120 Z" fill={c1} />
        <path d="M48 86 L60 98 L72 86" fill="none" stroke={c2} strokeWidth="3.5" />
        <rect x="66" y="102" width="12" height="8" rx="2" fill={c2} />
        <circle cx="48" cy="105" r="3" fill={ac} />
      </g>
    )
  }
  if (st === 'uniform' || st === 'pilot' || st === 'firefighter') {
    return (
      <g>
        <path d="M22 120 C25 91, 40 85, 60 85 C80 85, 95 91, 98 120 Z" fill={c1} />
        <rect x="28" y="88" width="12" height="4" rx="1" fill={c2} />
        <rect x="80" y="88" width="12" height="4" rx="1" fill={c2} />
        {st === 'firefighter' && <rect x="26" y="105" width="68" height="6" fill={c2} />}
        <polygon points="73,97 75,101 79,101 76,104 77,108 73,106 69,108 70,104 67,101 71,101" fill={c2} />
      </g>
    )
  }
  if (st === 'chef' || st === 'apron' || st === 'vest' || st === 'toga' || st === 'plaid') {
    return (
      <g>
        <path d="M22 120 C25 91, 40 85, 60 85 C80 85, 95 91, 98 120 Z" fill={c1} />
        <rect x="44" y="90" width="32" height="30" rx="3" fill={c2} opacity="0.88" />
        <circle cx="54" cy="98" r="2" fill={ac} />
        <circle cx="66" cy="98" r="2" fill={ac} />
        <circle cx="54" cy="108" r="2" fill={ac} />
        <circle cx="66" cy="108" r="2" fill={ac} />
      </g>
    )
  }
  // Camiseta padrão
  return (
    <g>
      <path d="M24 120 C26 93, 40 86, 60 86 C80 86, 94 93, 96 120 Z" fill={c1} />
      <path d="M48 86 Q60 95 72 86" fill="none" stroke={c2} strokeWidth="3.2" />
    </g>
  )
}

function renderKitTorso(kit) {
  const c1 = kit.color || '#dc2626'
  const c2 = kit.color2 || '#ffffff'
  const ac = kit.accent || '#facc15'
  const st = kit.style

  if (st === 'santa' || st === 'santa_lady') {
    return (
      <g>
        <path d="M22 120 C25 91, 40 85, 60 85 C80 85, 95 91, 98 120 Z" fill={c1} />
        <rect x="55" y="85" width="10" height="35" fill={c2} />
        <rect x="26" y="106" width="68" height="7" fill="#1e293b" />
        <rect x="53" y="104" width="14" height="11" rx="2" fill={ac} stroke="#92400e" strokeWidth="1.4" />
        <path d="M36 88 Q60 96 84 88" stroke={c2} strokeWidth="6" fill="none" strokeLinecap="round" />
      </g>
    )
  }
  if (st === 'vampire' || st === 'witch' || st === 'wizard' || st === 'superhero') {
    return (
      <g>
        <path d="M16 120 L33 74 L60 90 L87 74 L104 120 Z" fill={c2} />
        <path d="M24 120 C28 92, 42 86, 60 86 C78 86, 92 92, 96 120 Z" fill={c1} />
        <polygon points="60,96 63,102 70,102 64,106 66,112 60,108 54,112 56,106 50,102 57,102" fill={ac} />
      </g>
    )
  }
  if (st === 'pirate' || st === 'captain' || st === 'gala' || st === 'mafia') {
    return (
      <g>
        <path d="M22 120 C25 91, 40 85, 60 85 C80 85, 95 91, 98 120 Z" fill={c1} />
        <path d="M48 86 L60 112 L72 86 Z" fill={c2} />
        <line x1="34" y1="95" x2="86" y2="112" stroke={ac} strokeWidth="4.5" />
        <circle cx="44" cy="103" r="2.2" fill={ac} />
        <circle cx="76" cy="103" r="2.2" fill={ac} />
      </g>
    )
  }
  return (
    <g>
      <path d="M20 120 C24 90, 40 84, 60 84 C80 84, 96 90, 100 120 Z" fill={c1} />
      <path d="M28 92 Q60 101 92 92" stroke={c2} strokeWidth="6" fill="none" />
      <rect x="54" y="88" width="12" height="32" fill={ac} />
      <circle cx="60" cy="104" r="4" fill={c2} />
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
        <path d="M36 58 C34 78, 46 88, 60 88 C74 88, 86 78, 84 58 C78 65, 72 67, 60 67 C48 67, 42 65, 36 58 Z" fill="#ffffff" />
        <path d="M47 62 Q60 58 73 62" stroke="#e2e8f0" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M53 66 Q60 70 67 66" stroke="#991b1b" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M33 42 C36 18, 72 12, 88 38 Z" fill={c1} />
        <rect x="31" y="36" width="58" height="10" rx="5" fill={c2} />
        <circle cx="90" cy="36" r="6" fill={c2} />
      </g>
    )
  }
  if (st === 'santa_lady' || st === 'elf') {
    return (
      <g>
        <path d="M33 42 C36 18, 72 12, 88 38 Z" fill={c1} />
        <rect x="31" y="36" width="58" height="9" rx="4.5" fill={c2} />
        <circle cx="90" cy="36" r="5.5" fill={ac} />
      </g>
    )
  }
  if (st === 'pirate') {
    return (
      <g>
        <line x1="36" y1="45" x2="84" y2="54" stroke="#0f172a" strokeWidth="2.4" />
        <circle cx="50" cy="51" r="6" fill="#0f172a" />
        <path d="M24 38 C32 16, 88 16, 96 38 Q60 44 24 38 Z" fill={c1} />
        <path d="M26 38 Q60 44 94 38" stroke={ac} strokeWidth="2.5" fill="none" />
        <circle cx="60" cy="28" r="4.5" fill="#f8fafc" />
      </g>
    )
  }
  if (st === 'captain') {
    return (
      <g>
        <path d="M30 37 C34 18, 86 18, 90 37 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
        <rect x="32" y="34" width="56" height="6" rx="2" fill="#1e3a8a" />
        <circle cx="60" cy="28" r="4.5" fill="#facc15" />
      </g>
    )
  }
  if (st === 'astronaut' || st === 'robot' || st === 'racer_kit') {
    return (
      <g>
        <circle cx="60" cy="52" r="32" fill="#e0f2fe" fillOpacity="0.28" stroke={c1} strokeWidth="4" />
        <path d="M38 38 Q48 26 62 28" stroke="#ffffff" strokeWidth="3.2" fill="none" strokeLinecap="round" opacity="0.7" />
      </g>
    )
  }
  if (st === 'king' || st === 'queen' || st === 'party') {
    return (
      <g>
        <path d="M35 37 L40 16 L51 28 L60 12 L69 28 L80 16 L85 37 Z" fill={c2} stroke="#b45309" strokeWidth="1.8" />
        <circle cx="60" cy="27" r="3.2" fill={ac} />
        <circle cx="46" cy="30" r="2.2" fill="#2563eb" />
        <circle cx="74" cy="30" r="2.2" fill="#16a34a" />
      </g>
    )
  }
  if (st === 'witch' || st === 'wizard') {
    return (
      <g>
        <ellipse cx="60" cy="37" rx="34" ry="7" fill={c1} />
        <polygon points="40,36 60,6 80,36" fill={c1} />
        <rect x="44" y="30" width="32" height="5" fill={ac} />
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
        <ellipse cx="60" cy="36" rx="35" ry="7.5" fill={ac} />
        <path d="M38 35 C40 18, 80 18, 82 35 Z" fill={c1} />
        <rect x="40" y="30" width="40" height="4.5" fill={c2} />
      </g>
    )
  }
  if (st === 'carnival' || st === 'jester') {
    return (
      <g>
        <path d="M38 35 Q45 8 54 28" stroke={c1} strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M60 32 Q60 6 60 26" stroke={c2} strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M82 35 Q75 8 66 28" stroke={ac} strokeWidth="7" fill="none" strokeLinecap="round" />
        <rect x="35" y="32" width="50" height="6" rx="3" fill={ac} />
      </g>
    )
  }
  if (st === 'vampire') {
    return (
      <g fill="#ffffff">
        <polygon points="54,66 56,71 58,66" />
        <polygon points="62,66 64,71 66,66" />
      </g>
    )
  }
  if (st === 'angel') {
    return <ellipse cx="60" cy="18" rx="19" ry="5" fill="none" stroke="#facc15" strokeWidth="3.5" />
  }
  if (st === 'devil') {
    return (
      <g fill="#dc2626">
        <polygon points="40,36 33,18 48,30" />
        <polygon points="80,36 87,18 72,30" />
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
        <rect x="35" y="34" width="50" height="7" rx="3" fill="#16a34a" />
        <polygon points="60,34.5 67,37.5 60,40.5 53,37.5" fill="#facc15" />
      </g>
    )
  }
  return null
}

function renderHairBack(item) {
  if (!item || item.style === 'none') return null
  const c1 = item.color || '#1c1917'
  const c2 = item.color2 || c1
  const ac = item.accent || c1
  if (item.style === 'blackpower' || item.style === 'cacheado') {
    return (
      <g>
        <circle cx="60" cy="43" r="32" fill={c1} />
        <circle cx="38" cy="46" r="14" fill={c1} />
        <circle cx="82" cy="46" r="14" fill={c1} />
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
        <rect x="31" y="34" width="58" height="54" rx="22" fill={c1} />
        {item.style === 'trancas' && (
          <g stroke={c2} strokeWidth="2" opacity="0.55">
            <line x1="36" y1="54" x2="36" y2="85" />
            <line x1="42" y1="58" x2="42" y2="86" />
            <line x1="78" y1="58" x2="78" y2="86" />
            <line x1="84" y1="54" x2="84" y2="85" />
          </g>
        )}
      </g>
    )
  }
  if (item.style === 'coque') {
    return <circle cx="60" cy="18" r="13" fill={c1} />
  }
  return null
}

function renderHairFront(item) {
  if (!item || item.style === 'none') return null
  const c1 = item.color || '#1c1917'
  const c2 = item.color2 || c1
  switch (item.style) {
    case 'curto':
    case 'degrade':
      return <path d="M35 46 C35 25, 85 25, 85 46 C77 35, 43 35, 35 46 Z" fill={c1} />
    case 'ondulado':
    case 'longo':
    case 'coque':
    case 'trancas':
      return <path d="M33 50 C31 24, 89 24, 87 50 C81 36, 68 35, 60 39 C52 35, 39 36, 33 50 Z" fill={c1} />
    case 'topete':
      return <path d="M34 45 C34 21, 64 14, 86 29 C88 38, 86 45, 84 46 C75 34, 48 34, 34 45 Z" fill={c1} stroke={c2} strokeWidth="1" />
    case 'moicano':
      return <path d="M51 36 C49 11, 71 11, 69 36 Z" fill={c1} stroke={c2} strokeWidth="2" />
    case 'franja':
      return <path d="M34 48 C34 23, 86 23, 86 48 L76 42 L68 46 L60 40 L52 46 L44 42 Z" fill={c1} />
    default:
      return null
  }
}

function renderEyes(item) {
  const c = item?.color || '#3b2314'
  const st = item?.style || 'normal'
  if (st === 'piscada') {
    return (
      <g>
        <circle cx="50" cy="51" r="3.6" fill={c} />
        <circle cx="51.2" cy="49.7" r="1.2" fill="#ffffff" />
        <path d="M65 51 Q70 47 75 51" stroke="#1e293b" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      </g>
    )
  }
  if (st === 'estrela') {
    return (
      <g fill={c}>
        <polygon points="50,46 51.5,49.5 55,49.5 52.2,51.8 53.2,55 50,53 46.8,55 47.8,51.8 45,49.5 48.5,49.5" />
        <polygon points="70,46 71.5,49.5 75,49.5 72.2,51.8 73.2,55 70,53 66.8,55 67.8,51.8 65,49.5 68.5,49.5" />
      </g>
    )
  }
  const r = st === 'grande' ? 4.4 : 3.5
  return (
    <g>
      <circle cx="50" cy="51" r={r} fill={c} />
      <circle cx="70" cy="51" r={r} fill={c} />
      <circle cx="51.3" cy="49.6" r="1.4" fill="#ffffff" />
      <circle cx="71.3" cy="49.6" r="1.4" fill="#ffffff" />
    </g>
  )
}

function renderFace(item) {
  const st = item?.style || 'smile'
  const c1 = item?.color || '#7c2d12'
  const c2 = item?.color2 || '#ffffff'
  return (
    <g>
      {st === 'serious' ? (
        <line x1="53" y1="66" x2="67" y2="66" stroke={c1} strokeWidth="2.6" strokeLinecap="round" />
      ) : st === 'smirk' ? (
        <path d="M52 66 Q62 69 70 62" stroke={c1} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      ) : st === 'wow' ? (
        <ellipse cx="60" cy="66" rx="4.5" ry="5.5" fill={c2} stroke={c1} strokeWidth="2" />
      ) : st === 'bigsmile' ? (
        <path d="M50 63 Q60 74 70 63 Z" fill={c2} stroke={c1} strokeWidth="2" />
      ) : st === 'tongue' ? (
        <g>
          <path d="M51 64 Q60 70 69 64" stroke={c1} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M56 67 Q60 75 64 67 Z" fill={c2} />
        </g>
      ) : st === 'kiss' || st === 'lips' ? (
        <path d="M52 65 Q56 62 60 65 Q64 62 68 65 Q60 72 52 65 Z" fill={c1} />
      ) : (
        <path d="M51 64 Q60 71 69 64" stroke="#7c2d12" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      )}

      {st === 'freckles' && (
        <g fill={c1} opacity="0.7">
          <circle cx="43" cy="57" r="1.1" /><circle cx="47" cy="59" r="1.1" />
          <circle cx="77" cy="57" r="1.1" /><circle cx="73" cy="59" r="1.1" />
        </g>
      )}
      {st === 'blush' && (
        <g fill={c1} opacity="0.45">
          <ellipse cx="44" cy="58" rx="5.5" ry="3.2" />
          <ellipse cx="76" cy="58" rx="5.5" ry="3.2" />
        </g>
      )}
      {(st === 'mustache' || st === 'mustache_curl') && (
        <path d="M48 61 Q54 57 60 61 Q66 57 72 61 Q66 64 60 62 Q54 64 48 61 Z" fill={c1} />
      )}
      {st === 'goatee' && (
        <path d="M52 68 C52 76, 68 76, 68 68 C65 71, 55 71, 52 68 Z" fill={c1} />
      )}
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
          <rect x="40" y="56" width="10" height="3" rx="1" fill={c1} />
          <rect x="40" y="59" width="10" height="3" rx="1" fill={c2} />
          <rect x="70" y="56" width="10" height="3" rx="1" fill={c1} />
          <rect x="70" y="59" width="10" height="3" rx="1" fill={c2} />
        </g>
      )}
      {st === 'glitter' && (
        <g>
          <circle cx="43" cy="57" r="2" fill={c1} /><circle cx="47" cy="60" r="1.5" fill={c2} />
          <circle cx="77" cy="57" r="2" fill={c1} /><circle cx="73" cy="60" r="1.5" fill={c2} />
        </g>
      )}
      {st === 'scar' && <line x1="69" y1="44" x2="76" y2="62" stroke={c1} strokeWidth="2.2" strokeLinecap="round" />}
      {st === 'bandaid' && <rect x="52" y="55" width="16" height="5" rx="2" fill={c1} stroke={c2} strokeWidth="1" />}
      {st === 'cheek_star' && <circle cx="74" cy="59" r="3.2" fill={c1} />}
      {st === 'cheek_heart' && <circle cx="74" cy="59" r="3.2" fill={c1} />}
      {st === 'fangs' && (
        <g fill="#ffffff">
          <polygon points="54,65 56,70 58,65" />
          <polygon points="62,65 64,70 66,65" />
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
          <rect x="39" y="45" width="17" height="11" rx="3" fill={c2} fillOpacity="0.24" />
          <rect x="64" y="45" width="17" height="11" rx="3" fill={c2} fillOpacity="0.24" />
          <line x1="56" y1="50" x2="64" y2="50" />
        </g>
      )
    case 'glasses_sun':
      return (
        <g>
          <rect x="38" y="45" width="19" height="12" rx="4" fill={c1} />
          <rect x="63" y="45" width="19" height="12" rx="4" fill={c1} />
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
          <circle cx="50" cy="51" r="6" fill={c1} />
        </g>
      )
    case 'monocle':
      return (
        <g>
          <circle cx="70" cy="51" r="7.5" fill="#ffffff" fillOpacity="0.22" stroke={c1} strokeWidth="2.4" />
          <line x1="77" y1="54" x2="82" y2="74" stroke={c1} strokeWidth="1.6" />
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

export function CustomAvatarSvg({ config, className = '', previewOnly = null }) {
  const cfg = { ...DEFAULT_AVATAR_CONFIG, ...(config || {}) }
  const skinItem = AVATAR_BY_ID.get(cfg.skin)
  const eyesItem = AVATAR_BY_ID.get(cfg.eyes)
  const faceItem = AVATAR_BY_ID.get(cfg.face)
  const hairItem = AVATAR_BY_ID.get(cfg.hair)
  const outfitItem = AVATAR_BY_ID.get(cfg.outfit)
  const accItem = AVATAR_BY_ID.get(cfg.accessory)
  const kitItem = cfg.costume && cfg.costume !== 'costume_none' ? AVATAR_BY_ID.get(cfg.costume) : null

  const skin = skinItem?.color || '#d2996c'
  const [bg1, bg2] = BG_MAP.get(cfg.bg) || ['#2563eb', '#60a5fa']
  const gradId = `avbg_${cfg.bg || 'bg_azul'}_${previewOnly || 'm'}`

  return (
    <svg viewBox="0 0 120 120" className={'custom-avatar-svg ' + className} aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={bg1} />
          <stop offset="100%" stopColor={bg2} />
        </linearGradient>
      </defs>

      <rect width="120" height="120" rx="22" fill={`url(#${gradId})`} />
      <circle cx="96" cy="24" r="24" fill="#ffffff" opacity="0.12" />
      <circle cx="22" cy="102" r="26" fill="#000000" opacity="0.1" />

      {/* Pescoço & Corpo base */}
      <rect x="51" y="74" width="18" height="14" rx="6" fill={skin} />
      <path d="M24 120 C26 93, 40 86, 60 86 C80 86, 94 93, 96 120 Z" fill={skin} />

      {/* Torso: Kit completo OU Roupa */}
      {kitItem ? renderKitTorso(kitItem) : renderOutfit(outfitItem, skin)}

      {/* Orelhas */}
      <circle cx="34" cy="54" r="6" fill={skin} />
      <circle cx="86" cy="54" r="6" fill={skin} />

      {/* Cabelo de fundo */}
      {!kitItem && renderHairBack(hairItem)}

      {/* Cabeça */}
      <ellipse cx="60" cy="53" rx="25" ry="27" fill={skin} />

      {/* Sobrancelhas, Olhos e Expressão / Barba */}
      <path d="M45 44 Q50 41 55 44" stroke="#1e293b" strokeWidth="2.1" fill="none" strokeLinecap="round" />
      <path d="M65 44 Q70 41 75 44" stroke="#1e293b" strokeWidth="2.1" fill="none" strokeLinecap="round" />
      {renderEyes(eyesItem)}
      {renderFace(faceItem)}

      {/* Cabelo frontal OU Cabeça do Kit */}
      {kitItem ? renderKitHead(kitItem) : renderHairFront(hairItem)}

      {/* Acessório */}
      {renderAccessory(accItem, skin)}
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
  const [balance, setBalance] = useState(ctx.user.balance || 0)
  const [tab, setTab] = useState('kits')
  const [filterMode, setFilterMode] = useState('all') // 'all' | 'owned' | 'free'
  const [sortBy, setSortBy] = useState('default') // 'default' | 'asc' | 'desc'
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
        setBalance(res.balance ?? ctx.user.balance ?? 0)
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

  return (
    <div className="avstore">
      <div className="avstore-head">
        <div>
          <span className="avstore-kicker">
            <ShoppingBag size={14} /> Loja de Avatares • {AVATAR_CATALOG.length} peças e kits
          </span>
          <h2>Monte seu Avatar</h2>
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
        {/* Coluna Esquerda: Preview ao vivo */}
        <div className="avstore-preview-col">
          <button
            type="button"
            className="avstore-reset"
            onClick={() => setConfig({ ...DEFAULT_AVATAR_CONFIG })}
            title="Voltar ao padrão"
          >
            <RotateCcw size={14} /> Tirar tudo
          </button>

          <div className="avstore-stage">
            <CustomAvatarSvg config={config} className="avstore-stage-svg" />
            <div className="avstore-stage-name">{ctx.user.name}</div>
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
                    <div className="avstore-item-thumb">
                      <CustomAvatarSvg config={previewCfg} previewOnly={item.id} />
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
            <div className="avstore-confirm-thumb">
              <CustomAvatarSvg
                config={{
                  ...config,
                  [confirmItem.slot]: confirmItem.id,
                  ...(confirmItem.slot === 'outfit' ? { costume: 'costume_none' } : {}),
                }}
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
