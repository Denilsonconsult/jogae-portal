import { useId } from 'react'
import { AVATAR_BY_ID, SKIN_BY_ID, normalizeAvatarConfig } from './avatar-catalog.mjs'

export function FullBodyAvatarSvg({ config, mode = 'full', className = '' }) {
  const uid = useId().replace(/:/g, '')
  const c = normalizeAvatarConfig(config)
  const isFemale = c.body === 'female'
  const skin = SKIN_BY_ID.get(c.skin) || { color: '#e2a374', shade: '#be7b4a' }
  const eyes = AVATAR_BY_ID.get(c.eyes) || { color: '#2563eb' }
  const hair = AVATAR_BY_ID.get(c.hair) || { style: 'spiky', color: '#fef08a' }
  const outfit = AVATAR_BY_ID.get(c.outfit) || { c1: '#facc15', c2: '#16a34a', shorts: '#1d4ed8' }
  const hat = AVATAR_BY_ID.get(c.hat) || { style: 'none' }
  const costume = c.costume ? AVATAR_BY_ID.get(c.costume) : null
  const pet = c.pet ? AVATAR_BY_ID.get(c.pet) : null

  const cId = costume?.id || null
  const isShark = cId === 'costume_shark'
  const isAngel = cId === 'costume_angel'
  const isSanta = cId === 'costume_santa'
  const isPirate = cId === 'costume_pirate'
  const isCaptain = cId === 'costume_captain'
  const isVampire = cId === 'costume_vampire'
  const isKing = cId === 'costume_king'
  const isScientist = cId === 'costume_scientist'
  const isSki = cId === 'costume_ski'
  const isCangaceiro = cId === 'costume_cangaceiro'
  const isJersey = !cId && Boolean(outfit.jersey)
  const isDress = !cId && outfit.style === 'dress'

  // Cores principais da roupa ou fantasia
  const topC1 = costume ? costume.c1 : outfit.c1
  const topC2 = costume ? costume.c2 : outfit.c2
  const bottomColor = isSanta
    ? '#dc2626'
    : isShark
      ? '#64748b'
      : isCaptain
        ? '#f8fafc'
        : isVampire
          ? '#0f172a'
          : isKing
            ? '#581c87'
            : isScientist
              ? '#a16207'
              : isSki
                ? '#1d4ed8'
                : isPirate
                  ? '#451a03'
                  : isCangaceiro
                    ? '#78350f'
                    : isAngel
                      ? '#fde047'
                      : outfit.shorts || '#1e293b'

  const shoeColor = isSanta || isPirate || isVampire || isCangaceiro
    ? '#18181b'
    : isAngel
      ? '#f59e0b'
      : isCaptain
        ? '#f8fafc'
        : isJersey
          ? topC1
          : '#1e293b'

  const viewBox = mode === 'head' ? '34 14 152 152' : '0 0 220 355'

  return (
    <svg
      viewBox={viewBox}
      className={'jg-full-avatar-svg ' + (mode === 'head' ? 'is-head ' : 'is-full ') + className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`sk-${uid}`} cx="42%" cy="35%" r="65%">
          <stop offset="0%" stopColor={skin.color} />
          <stop offset="100%" stopColor={skin.shade} />
        </radialGradient>
        <linearGradient id={`tp-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={topC1} />
          <stop offset="100%" stopColor={topC1} stopOpacity="0.82" />
        </linearGradient>
        <linearGradient id={`hr-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isScientist ? '#f5f5f4' : isSanta ? '#ffffff' : hair.color} />
          <stop offset="100%" stopColor={isScientist ? '#a8a29e' : isSanta ? '#cbd5e1' : hair.color} />
        </linearGradient>
        <clipPath id={`torso-${uid}`}>
          {isFemale ? (
            <path d="M84 154 C84 146 136 146 136 154 L131 206 C131 214 89 214 89 206 Z" />
          ) : (
            <path d="M74 152 C74 144 146 144 146 152 L140 218 C140 224 80 224 80 218 Z" />
          )}
        </clipPath>
      </defs>

      {/* SOMBRA OVAL NO CHÃO */}
      <ellipse cx="110" cy="338" rx="48" ry="10" fill="rgba(0,0,0,0.34)" />

      {/* CAMADA TRASEIRA: ASAS / CAPA / CABELO LONGO */}
      {isAngel && (
        <g>
          <path d="M90 160 C35 120 20 175 45 215 C55 232 82 215 92 195 Z" fill="#fef08a" stroke="#ca8a04" strokeWidth="2.5" />
          <path d="M130 160 C185 120 200 175 175 215 C165 232 138 215 128 195 Z" fill="#fef08a" stroke="#ca8a04" strokeWidth="2.5" />
          <path d="M84 172 C46 148 40 185 56 208" fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M136 172 C174 148 180 185 164 208" fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {(isVampire || isKing) && (
        <path
          d="M78 148 L52 292 Q110 310 168 292 L142 148 Z"
          fill={isVampire ? '#1e1b4b' : '#7e22ce'}
          stroke={isVampire ? '#b91c1c' : '#fbbf24'}
          strokeWidth="3.5"
        />
      )}
      {isVampire && (
        <path d="M74 150 L60 112 L94 134 L126 134 L160 112 L146 150 Z" fill="#991b1b" stroke="#1e1b4b" strokeWidth="2.5" />
      )}
      {!isShark && (hair.style === 'long' || hair.style === 'ponytail' || hair.style === 'curly') && (
        <g>
          {hair.style === 'long' && (
            <path d="M64 82 C54 122 56 168 68 186 L152 186 C164 168 166 122 156 82 Z" fill={`url(#hr-${uid})`} stroke="#1e1b4b" strokeWidth="2.2" />
          )}
          {hair.style === 'ponytail' && (
            <path d="M138 56 C166 52 178 90 164 138 C154 128 146 105 142 82 Z" fill={`url(#hr-${uid})`} stroke="#1e1b4b" strokeWidth="2.2" />
          )}
          {hair.style === 'curly' && (
            <ellipse cx="110" cy="108" rx="56" ry="52" fill={`url(#hr-${uid})`} stroke="#1e1b4b" strokeWidth="2.2" />
          )}
        </g>
      )}

      {/* PERNAS E CALÇADOS */}
      {isFemale ? (
        <g>
          {/* Pernas femininas esguias */}
          <path d="M92 212 L84 316 L97 316 L106 218 Z" fill={isDress || isAngel || isSanta ? `url(#sk-${uid})` : bottomColor} stroke="#1e1b4b" strokeWidth="2.2" />
          <path d="M128 212 L136 316 L123 316 L114 218 Z" fill={isDress || isAngel || isSanta ? `url(#sk-${uid})` : bottomColor} stroke="#1e1b4b" strokeWidth="2.2" />
          {isJersey && (
            <>
              <rect x="84" y="266" width="14" height="48" rx="4" fill={topC1} stroke="#1e1b4b" strokeWidth="2" />
              <rect x="122" y="266" width="14" height="48" rx="4" fill={topC1} stroke="#1e1b4b" strokeWidth="2" />
            </>
          )}
          {/* Botas / Saltos / Chuteiras */}
          <path d="M78 312 L99 312 L101 332 L72 332 Q72 320 78 312 Z" fill={shoeColor} stroke="#1e1b4b" strokeWidth="2.2" />
          <path d="M121 312 L142 312 Q148 320 148 332 L119 332 Z" fill={shoeColor} stroke="#1e1b4b" strokeWidth="2.2" />
        </g>
      ) : (
        <g>
          {/* Pernas masculinas atléticas */}
          <path d="M84 212 L78 314 L98 314 L106 222 Z" fill={isJersey || outfit.style === 'tank' ? `url(#sk-${uid})` : bottomColor} stroke="#1e1b4b" strokeWidth="2.2" />
          <path d="M136 212 L142 314 L122 314 L114 222 Z" fill={isJersey || outfit.style === 'tank' ? `url(#sk-${uid})` : bottomColor} stroke="#1e1b4b" strokeWidth="2.2" />
          {/* Calção esportivo ou bermuda */}
          {(isJersey || outfit.style === 'tank') && (
            <path d="M80 212 L140 212 L144 260 L114 260 L110 242 L106 260 L76 260 Z" fill={bottomColor} stroke="#1e1b4b" strokeWidth="2.2" />
          )}
          {isJersey && (
            <>
              <rect x="79" y="276" width="19" height="38" rx="4" fill={topC1} stroke="#1e1b4b" strokeWidth="2" />
              <rect x="122" y="276" width="19" height="38" rx="4" fill={topC1} stroke="#1e1b4b" strokeWidth="2" />
            </>
          )}
          {/* Tênis / Botas / Chuteiras */}
          <path d="M74 310 L100 310 L102 334 L66 334 Q66 318 74 310 Z" fill={shoeColor} stroke="#1e1b4b" strokeWidth="2.2" />
          <path d="M120 310 L146 310 Q154 318 154 334 L118 334 Z" fill={shoeColor} stroke="#1e1b4b" strokeWidth="2.2" />
          <path d="M68 329 L101 329" stroke="#ffffff" strokeWidth="2.5" />
          <path d="M119 329 L152 329" stroke="#ffffff" strokeWidth="2.5" />
        </g>
      )}

      {/* BRAÇOS & POSE EXPRESSIVA */}
      {isFemale ? (
        <g>
          {/* Braço esquerdo na cintura (pose confiante da referência!) */}
          <path d="M84 156 L58 184 L79 208" fill="none" stroke={`url(#sk-${uid})`} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M84 156 L58 184 L79 208" fill="none" stroke="#1e1b4b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.35" />
          {/* Braço direito acenando */}
          <path d="M136 156 L162 174 L172 146" fill="none" stroke={`url(#sk-${uid})`} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="173" cy="142" r="8" fill={skin.color} stroke="#1e1b4b" strokeWidth="2" />
        </g>
      ) : (
        <g>
          {/* Braço esquerdo erguido (segurando bola no futebol ou acenando) */}
          <path d="M76 156 L54 176 L46 146" fill="none" stroke={isShark ? '#64748b' : `url(#sk-${uid})`} strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="45" cy="142" r="9" fill={isShark ? '#64748b' : skin.color} stroke="#1e1b4b" strokeWidth="2" />
          {/* Braço direito firme */}
          <path d="M144 156 L164 188 L156 218" fill="none" stroke={isShark ? '#64748b' : `url(#sk-${uid})`} strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="155" cy="221" r="9" fill={isShark ? '#64748b' : skin.color} stroke="#1e1b4b" strokeWidth="2" />
        </g>
      )}

      {/* BOLA DE FUTEBOL NA MÃO PARA CAMISAS DE TIME */}
      {isJersey && (
        <g transform="translate(36, 114)">
          <circle cx="0" cy="0" r="15" fill="#ffffff" stroke="#111827" strokeWidth="2.2" />
          <polygon points="0,-6 6,-2 4,5 -4,5 -6,-2" fill="#111827" />
          <path d="M0,-6 L0,-15 M6,-2 L14,-5 M4,5 L10,12 M-4,5 L-10,12 M-6,-2 L-14,-5" stroke="#111827" strokeWidth="1.6" />
        </g>
      )}

      {/* TRONCO / ROUPA / FANTASIA */}
      <g clipPath={`url(#torso-${uid})`}>
        <rect x="65" y="140" width="90" height="90" fill={`url(#tp-${uid})`} />
        {/* Estampas de Camisa de Time */}
        {isJersey && outfit.pattern === 'hstripes' && (
          <>
            <rect x="65" y="160" width="90" height="12" fill={topC2} />
            <rect x="65" y="184" width="90" height="12" fill={topC2} />
            <rect x="65" y="208" width="90" height="12" fill={topC2} />
          </>
        )}
        {isJersey && outfit.pattern === 'vstripes' && (
          <>
            <rect x="82" y="140" width="12" height="90" fill={topC2} />
            <rect x="104" y="140" width="12" height="90" fill={topC2} />
            <rect x="126" y="140" width="12" height="90" fill={topC2} />
          </>
        )}
        {isJersey && outfit.pattern === 'chestband' && (
          <>
            <rect x="65" y="170" width="90" height="10" fill={topC2} />
            <rect x="65" y="182" width="90" height="10" fill={outfit.c3 || '#111827'} />
          </>
        )}
        {isJersey && outfit.pattern === 'sash' && (
          <path d="M72 145 L148 220 L132 225 L66 158 Z" fill={topC2} />
        )}
        {/* Detalhes de Smoking / Cientista / Médico / Comandante / Noel / Tubarão */}
        {(outfit.style === 'smoking' || isVampire) && (
          <>
            <polygon points="96,148 124,148 110,192" fill="#ffffff" />
            <polygon points="103,155 117,155 110,164" fill={isVampire ? '#dc2626' : '#111827'} />
          </>
        )}
        {(outfit.style === 'doctor' || isScientist) && (
          <>
            <rect x="98" y="148" width="24" height="76" fill={isScientist ? '#b45309' : '#0284c7'} />
            <polygon points="107,152 113,152 110,180" fill="#dc2626" />
          </>
        )}
        {isCaptain && (
          <>
            <line x1="110" y1="150" x2="110" y2="220" stroke="#cbd5e1" strokeWidth="2" />
            <circle cx="102" cy="170" r="3" fill="#eab308" />
            <circle cx="118" cy="170" r="3" fill="#eab308" />
            <circle cx="102" cy="188" r="3" fill="#eab308" />
            <circle cx="118" cy="188" r="3" fill="#eab308" />
          </>
        )}
        {isSanta && (
          <>
            <rect x="103" y="146" width="14" height="76" fill="#ffffff" />
            <rect x="70" y="194" width="80" height="10" fill="#18181b" />
            <rect x="102" y="192" width="16" height="14" rx="2" fill="none" stroke="#facc15" strokeWidth="3" />
          </>
        )}
        {isShark && <ellipse cx="110" cy="190" rx="22" ry="32" fill="#f1f5f9" />}
        {isPirate && (
          <>
            <rect x="70" y="196" width="80" height="10" fill="#dc2626" />
            <path d="M84 148 L136 208" stroke="#f59e0b" strokeWidth="7" />
          </>
        )}
      </g>

      {/* Contorno do Tronco + Saia/Vestido */}
      {isFemale ? (
        <path d="M84 154 C84 146 136 146 136 154 L131 206 C131 214 89 214 89 206 Z" fill="none" stroke="#1e1b4b" strokeWidth="2.4" />
      ) : (
        <path d="M74 152 C74 144 146 144 146 152 L140 218 C140 224 80 224 80 218 Z" fill="none" stroke="#1e1b4b" strokeWidth="2.4" />
      )}
      {(isDress || (isFemale && (isSanta || isAngel))) && (
        <path
          d="M89 204 L131 204 L146 276 Q110 288 74 276 Z"
          fill={isSanta ? '#dc2626' : isAngel ? '#fde047' : topC1}
          stroke={isSanta ? '#ffffff' : topC2}
          strokeWidth="3.5"
        />
      )}
      {isJersey && (
        <text x="110" y="192" textAnchor="middle" fill={outfit.c1 === '#ffffff' || outfit.c1 === '#facc15' ? '#111827' : '#ffffff'} fontSize="19" fontWeight="900" fontFamily="system-ui, sans-serif">
          {outfit.num || '10'}
        </text>
      )}

      {/* PESCOÇO */}
      <rect x="99" y="132" width="22" height="22" rx="8" fill={`url(#sk-${uid})`} stroke="#1e1b4b" strokeWidth="2" />

      {/* CABEÇA ESTILIZADA 2.5D */}
      <g>
        {/* Capuz do Tubarão */}
        {isShark && (
          <path
            d="M52 108 C52 46 82 22 110 18 C138 22 168 46 168 108 C168 144 144 154 110 154 C76 154 52 144 52 108 Z"
            fill="#64748b"
            stroke="#1e293b"
            strokeWidth="2.6"
          />
        )}
        {/* Orelhas */}
        {!isShark && (
          <>
            <ellipse cx="64" cy="98" rx="9" ry="12" fill={skin.shade} stroke="#1e1b4b" strokeWidth="2" />
            <ellipse cx="156" cy="98" rx="9" ry="12" fill={skin.shade} stroke="#1e1b4b" strokeWidth="2" />
          </>
        )}
        {/* Rosto */}
        <path
          d="M66 84 C66 48 154 48 154 84 C154 122 134 144 110 144 C86 144 66 122 66 84 Z"
          fill={`url(#sk-${uid})`}
          stroke="#1e1b4b"
          strokeWidth="2.5"
        />
        {/* Dentes do capuz de tubarão */}
        {isShark && (
          <path d="M72 68 L80 78 L88 66 L96 76 L104 64 L110 74 L116 64 L124 76 L132 66 L140 78 L148 68" fill="#ffffff" stroke="#1e293b" strokeWidth="1.5" />
        )}

        {/* OLHOS GRANDES EXPRESSIVOS */}
        <g>
          {/* Olho Esquerdo */}
          <ellipse cx="90" cy="94" rx="11" ry="12" fill="#ffffff" stroke="#1e1b4b" strokeWidth="2" />
          <circle cx="91" cy="95" r="6.5" fill={eyes.color} />
          <circle cx="91" cy="95" r="3.4" fill="#0f172a" />
          <circle cx="88.5" cy="92" r="2.2" fill="#ffffff" />
          {/* Olho Direito (ou Tapa-Olho Pirata) */}
          {isPirate ? (
            <>
              <line x1="70" y1="74" x2="150" y2="104" stroke="#18181b" strokeWidth="4" />
              <ellipse cx="130" cy="94" rx="13" ry="11" fill="#18181b" stroke="#fbbf24" strokeWidth="1.6" />
            </>
          ) : (
            <>
              <ellipse cx="130" cy="94" rx="11" ry="12" fill="#ffffff" stroke="#1e1b4b" strokeWidth="2" />
              <circle cx="129" cy="95" r="6.5" fill={eyes.color} />
              <circle cx="129" cy="95" r="3.4" fill="#0f172a" />
              <circle cx="126.5" cy="92" r="2.2" fill="#ffffff" />
            </>
          )}
          {/* Sobrancelhas */}
          <path d="M77 79 Q90 73 102 79" fill="none" stroke={isSanta ? '#ffffff' : '#1e1b4b'} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M118 79 Q130 73 143 79" fill="none" stroke={isSanta ? '#ffffff' : '#1e1b4b'} strokeWidth="3.5" strokeLinecap="round" />
          {/* Óculos */}
          {(eyes.glasses === 'shades' || isScientist) && (
            <g>
              <rect x="74" y="84" width="32" height="20" rx="6" fill="#0f172a" stroke="#fbbf24" strokeWidth="2.2" />
              <rect x="114" y="84" width="32" height="20" rx="6" fill="#0f172a" stroke="#fbbf24" strokeWidth="2.2" />
              <line x1="106" y1="92" x2="114" y2="92" stroke="#fbbf24" strokeWidth="2.5" />
            </g>
          )}
          {eyes.glasses === 'round' && (
            <g>
              <circle cx="90" cy="94" r="14" fill="rgba(255,255,255,0.18)" stroke="#1e293b" strokeWidth="2.8" />
              <circle cx="130" cy="94" r="14" fill="rgba(255,255,255,0.18)" stroke="#1e293b" strokeWidth="2.8" />
              <line x1="104" y1="94" x2="116" y2="94" stroke="#1e293b" strokeWidth="2.8" />
            </g>
          )}
        </g>

        {/* NARIZ E SORRISO CONFIANTE */}
        <path d="M108 103 Q111 110 107 112" fill="none" stroke={skin.shade} strokeWidth="2.5" strokeLinecap="round" />
        <path d="M96 121 Q110 133 124 121 Z" fill="#ffffff" stroke="#1e1b4b" strokeWidth="2" />
        {isFemale && <path d="M95 121 Q110 116 125 121" fill="none" stroke="#e11d48" strokeWidth="2.4" strokeLinecap="round" />}

        {/* BARBA (Papai Noel ou Cabelo com Barba) */}
        {isSanta && !isFemale && (
          <path d="M72 114 C72 146 92 162 110 162 C128 162 148 146 148 114 C136 122 124 120 110 120 C96 120 84 122 72 114 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
        )}
        {!isSanta && !isFemale && hair.beard && (
          <path d="M74 114 C76 140 94 148 110 148 C126 148 144 140 146 114 C134 126 124 134 110 134 C96 134 86 126 74 114 Z" fill={`url(#hr-${uid})`} opacity="0.88" />
        )}

        {/* CABELO FRONTAL */}
        {!isShark && (
          <g>
            {hair.style === 'spiky' && (
              <path d="M64 82 C62 46 86 30 110 32 L120 18 L130 34 L148 24 L144 48 C156 58 156 76 154 84 C144 64 126 56 110 58 C92 56 76 66 64 82 Z" fill={`url(#hr-${uid})`} stroke="#1e1b4b" strokeWidth="2.3" />
            )}
            {hair.style === 'short' && (
              <path d="M64 84 C64 46 88 34 110 34 C132 34 156 46 156 84 C144 66 128 60 110 60 C92 60 76 66 64 84 Z" fill={`url(#hr-${uid})`} stroke="#1e1b4b" strokeWidth="2.3" />
            )}
            {hair.style === 'afro' && (
              <path d="M54 84 C46 42 74 18 110 18 C146 18 174 42 166 84 C156 64 138 54 110 54 C82 54 64 64 54 84 Z" fill={`url(#hr-${uid})`} stroke="#1e1b4b" strokeWidth="2.3" />
            )}
            {(hair.style === 'long' || hair.style === 'ponytail' || hair.style === 'curly') && (
              <path d="M64 86 C64 44 88 34 110 34 C132 34 156 44 156 86 C140 62 124 58 110 64 C94 58 78 64 64 86 Z" fill={`url(#hr-${uid})`} stroke="#1e1b4b" strokeWidth="2.3" />
            )}
            {hair.style === 'mohawk' && (
              <path d="M96 58 L92 14 L110 26 L128 14 L124 58 Z" fill={`url(#hr-${uid})`} stroke="#1e1b4b" strokeWidth="2.3" />
            )}
            {(hair.style === 'mad' || isScientist) && (
              <path d="M62 84 L46 56 L70 54 L64 26 L92 42 L110 16 L128 42 L156 26 L150 54 L174 56 L158 84 C144 64 128 58 110 58 C92 58 76 64 62 84 Z" fill={`url(#hr-${uid})`} stroke="#1e1b4b" strokeWidth="2.3" />
            )}
          </g>
        )}

        {/* CHAPÉUS DE FANTASIA OU ACESSÓRIOS */}
        {isSanta && (
          <g>
            <path d="M62 66 C74 20 132 16 164 52 L148 66 Z" fill="#dc2626" stroke="#1e1b4b" strokeWidth="2.2" />
            <rect x="60" y="56" width="100" height="14" rx="7" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
            <circle cx="166" cy="54" r="9" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          </g>
        )}
        {isPirate && (
          <g>
            <path d="M52 64 C66 26 154 26 168 64 Q110 74 52 64 Z" fill="#18181b" stroke="#fbbf24" strokeWidth="2.4" />
            <circle cx="110" cy="46" r="7" fill="#f8fafc" />
          </g>
        )}
        {isCaptain && (
          <g>
            <path d="M62 62 C68 32 152 32 158 62 Z" fill="#f8fafc" stroke="#1e293b" strokeWidth="2.2" />
            <rect x="64" y="56" width="92" height="10" rx="4" fill="#1e293b" />
            <circle cx="110" cy="48" r="6" fill="#eab308" />
          </g>
        )}
        {isCangaceiro && (
          <g>
            <path d="M52 66 L76 34 L144 34 L168 66 Q110 74 52 66 Z" fill="#92400e" stroke="#451a03" strokeWidth="2.4" />
            <circle cx="94" cy="52" r="4" fill="#fbbf24" />
            <circle cx="110" cy="50" r="5" fill="#fbbf24" />
            <circle cx="126" cy="52" r="4" fill="#fbbf24" />
          </g>
        )}
        {isSki && (
          <g>
            <path d="M64 64 C68 34 152 34 156 64 Z" fill="#1d4ed8" stroke="#1e1b4b" strokeWidth="2.2" />
            <rect x="74" y="48" width="72" height="18" rx="8" fill="#38bdf8" stroke="#ffffff" strokeWidth="3" />
          </g>
        )}
        {(isKing || (!cId && hat.style === 'crown')) && (
          <path d="M74 58 L78 26 L96 44 L110 20 L124 44 L142 26 L146 58 Z" fill="#fbbf24" stroke="#92400e" strokeWidth="2.4" />
        )}
        {(isAngel || (!cId && hat.style === 'halo')) && (
          <ellipse cx="110" cy="20" rx="34" ry="8" fill="none" stroke="#fef08a" strokeWidth="5" />
        )}
        {!cId && hat.style === 'cap' && (
          <g>
            <path d="M64 64 C68 32 152 32 156 64 Z" fill={hat.c1} stroke="#1e1b4b" strokeWidth="2.2" />
            <path d="M62 60 L166 64 L152 72 L64 68 Z" fill={hat.c2} stroke="#1e1b4b" strokeWidth="2" />
          </g>
        )}
        {!cId && hat.style === 'beanie' && (
          <g>
            <path d="M64 66 C66 28 154 28 156 66 Z" fill={hat.c1} stroke="#1e1b4b" strokeWidth="2.2" />
            <rect x="62" y="56" width="96" height="12" rx="6" fill={hat.c2} stroke="#1e1b4b" strokeWidth="2" />
          </g>
        )}
        {!cId && hat.style === 'headset' && (
          <g>
            <path d="M62 92 C60 32 160 32 158 92" fill="none" stroke={hat.c1} strokeWidth="6" />
            <rect x="52" y="80" width="14" height="32" rx="7" fill={hat.c1} stroke={hat.c2} strokeWidth="2.5" />
            <rect x="154" y="80" width="14" height="32" rx="7" fill={hat.c1} stroke={hat.c2} strokeWidth="2.5" />
          </g>
        )}
      </g>

      {/* PET COMPANHEIRO NO CHÃO (se equipado) */}
      {mode === 'full' && pet?.emoji && (
        <text x="166" y="330" fontSize="38" textAnchor="middle">
          {pet.emoji}
        </text>
      )}
    </svg>
  )
}
