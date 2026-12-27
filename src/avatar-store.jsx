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

// ============================================================================
// MOTOR DE AVATARES 3D HUMANIZADOS (ESTILO PIXAR / DISNEY 3D)
// Mapeia todas as 533 peças e kits para retratos 3D humanizados de alta definição
// ============================================================================
const FEM_HAIR_STYLES = new Set(['longo', 'cacheado', 'coque', 'franja', 'trancas'])
const SILVER_COLORS = new Set(['#e2e8f0', '#cbd5e1', '#f8fafc', '#94a3b8', '#d1d5db', '#ffffff'])

function getSkinTier(skinId) {
  switch (skinId) {
    case 'skin_porcelana':
      return { tier: 'light', filter: 'brightness(1.06) saturate(0.92)' }
    case 'skin_clara':
      return { tier: 'light', filter: 'none' }
    case 'skin_pessego':
      return { tier: 'light', filter: 'saturate(1.08) brightness(0.99)' }
    case 'skin_bege':
      return { tier: 'tan', filter: 'brightness(1.04) saturate(0.95)' }
    case 'skin_mel':
      return { tier: 'tan', filter: 'none' }
    case 'skin_morena':
      return { tier: 'tan', filter: 'brightness(0.95) saturate(1.06)' }
    case 'skin_bronze':
      return { tier: 'brown', filter: 'brightness(1.05) saturate(1.08)' }
    case 'skin_marrom':
      return { tier: 'brown', filter: 'none' }
    case 'skin_canela':
      return { tier: 'brown', filter: 'brightness(0.96) saturate(1.04)' }
    case 'skin_escura':
      return { tier: 'deep', filter: 'brightness(1.04)' }
    case 'skin_ebano':
      return { tier: 'deep', filter: 'contrast(1.05) brightness(0.94)' }
    case 'skin_dourada':
      return { tier: 'tan', filter: 'sepia(0.52) saturate(1.85) hue-rotate(-8deg) brightness(1.04)' }
    case 'skin_prata':
      return { tier: 'light', filter: 'saturate(0.18) brightness(1.08) contrast(1.06)' }
    case 'skin_azul':
      return { tier: 'light', filter: 'hue-rotate(175deg) saturate(1.35) brightness(1.02)' }
    case 'skin_verde':
      return { tier: 'light', filter: 'hue-rotate(85deg) saturate(1.35) brightness(1.02)' }
    case 'skin_roxa':
      return { tier: 'tan', filter: 'hue-rotate(250deg) saturate(1.3) brightness(1.02)' }
    default:
      return { tier: 'tan', filter: 'none' }
  }
}

function resolveHumanPortrait(cfg) {
  const skinItem = AVATAR_BY_ID.get(cfg.skin)
  const hairItem = AVATAR_BY_ID.get(cfg.hair)
  const outfitItem = AVATAR_BY_ID.get(cfg.outfit)
  const accItem = AVATAR_BY_ID.get(cfg.accessory)
  const kitItem = cfg.costume && cfg.costume !== 'costume_none' ? AVATAR_BY_ID.get(cfg.costume) : null

  const isFem =
    cfg.gender === 'f' ||
    (cfg.gender !== 'm' && (FEM_HAIR_STYLES.has(hairItem?.style) || outfitItem?.style === 'vestido'))

  const { tier, filter } = getSkinTier(cfg.skin)
  const isSilverHair = hairItem?.color && SILVER_COLORS.has(hairItem.color.toLowerCase())

  let key = `${isFem ? 'w' : 'm'}_${tier}`
  let imgFilter = filter
  let accentColor = outfitItem?.color || null
  let accentColor2 = outfitItem?.color2 || null

  // 1. Kits & Datas Comemorativas (prioridade máxima)
  if (kitItem) {
    const st = kitItem.style
    accentColor = kitItem.color || null
    accentColor2 = kitItem.color2 || null
    imgFilter = cfg.skin && ['skin_dourada', 'skin_prata', 'skin_azul', 'skin_verde', 'skin_roxa'].includes(cfg.skin)
      ? filter
      : 'none'

    if (st === 'santa' || st === 'reindeer' || st === 'snowman') key = 'kit_santa'
    else if (st === 'santa_lady') key = 'kit_mrs_santa'
    else if (st === 'elf' || st === 'bunny') key = 'kit_elf'
    else if (st === 'carnival' || st === 'jester' || st === 'party') key = 'kit_carnival'
    else if (st === 'junina' || st === 'junina_queen' || st === 'cangaco_kit' || st === 'cowboy_kit') key = 'kit_junina'
    else if (st === 'pirate' || st === 'viking_kit') key = 'kit_pirate'
    else if (st === 'captain' || st === 'oktober') key = 'kit_captain'
    else if (['vampire', 'skeleton', 'ghost', 'zombie', 'devil', 'ninja_kit', 'mafia'].includes(st)) key = 'kit_vampire'
    else if (st === 'witch' || st === 'wizard' || st === 'pumpkin') key = 'kit_witch'
    else if (['king', 'pharaoh', 'knight', 'samurai', 'angel'].includes(st)) key = 'kit_king'
    else if (st === 'queen' || st === 'cupid') key = 'vip_queen'
    else if (st === 'gala') key = isFem ? 'style_gala_w' : 'prof_exec'
    else if (['astronaut', 'cyber', 'robot', 'superhero', 'racer_kit'].includes(st)) key = 'kit_astronaut'
    else if (st === 'patriot') key = 'sport_brasil'
    else if (st === 'summer') key = isFem ? 'style_summer_w' : 'style_cool_m'
    else if (st === 'winter') key = isFem ? 'w_light' : 'm_brown'
  } else if (outfitItem) {
    // 2. Profissões, Times e Vestuário
    const cat = outfitItem.category
    const st = outfitItem.style
    if (cat === 'profissoes') {
      if (st === 'labcoat' || st === 'scrubs') key = 'prof_doctor'
      else if (st === 'chef' || st === 'apron') key = 'prof_chef'
      else if (st === 'pilot' || st === 'uniform') key = 'prof_pilot'
      else if (st === 'firefighter') key = 'prof_fire'
      else if (['terno', 'toga', 'blazer', 'vest'].includes(st)) key = 'prof_exec'
      else if (st === 'plaid' || st === 'overalls') key = 'kit_junina'
      else if (st === 'racing') key = 'kit_astronaut'
    } else if (cat === 'times') {
      const n = (outfitItem.name || '').toLowerCase()
      if (n.includes('brasil') || n.includes('canarinho') || n.includes('seleção') || outfitItem.color === '#facc15' || outfitItem.color === '#16a34a') {
        key = 'sport_brasil'
      } else {
        key = 'sport_club'
      }
    } else if (st === 'vestido') {
      key = 'style_gala_w'
    } else if (st === 'terno' || st === 'blazer') {
      key = 'prof_exec'
    } else if (st === 'jaqueta') {
      key = isFem ? 'w_deep' : 'style_cool_m'
    } else if (st === 'regata') {
      key = isFem ? 'style_summer_w' : 'm_tan'
    } else if (isSilverHair) {
      key = isFem ? 'senior_w' : 'senior_m'
    }
  } else if (isSilverHair) {
    key = isFem ? 'senior_w' : 'senior_m'
  }

  // 3. Acessórios marcantes quando não está em fantasia fechada
  if (!kitItem && accItem && accItem.id !== 'acc_none') {
    const ast = (accItem.style || '').toLowerCase()
    const aname = (accItem.name || '').toLowerCase()
    if (ast.includes('sunglass') || aname.includes('sol') || aname.includes('juliet') || aname.includes('aviador')) {
      key = isFem ? 'style_summer_w' : 'style_cool_m'
    } else if (ast.includes('glasses') || aname.includes('óculos')) {
      key = isFem ? 'senior_w' : 'prof_exec'
    } else if (ast.includes('crown') || ast.includes('tiara') || aname.includes('coroa') || aname.includes('tiara')) {
      key = isFem ? 'vip_queen' : 'kit_king'
    } else if (aname.includes('chapéu') || aname.includes('palha') || aname.includes('praia')) {
      key = isFem ? 'style_summer_w' : 'kit_junina'
    } else if (aname.includes('pirata')) {
      key = 'kit_pirate'
    }
  }

  return {
    src: `/art/avatars-3d/${key}.webp`,
    filter: imgFilter,
    accentColor,
    accentColor2,
    skinColor: skinItem?.color || null,
  }
}

export function CustomAvatarSvg({ config, className = '', previewOnly = null }) {
  const cfg = { ...DEFAULT_AVATAR_CONFIG, ...(config || {}) }
  const [bg1, bg2] = BG_MAP.get(cfg.bg) || ['#2563eb', '#60a5fa']
  const { src, filter, accentColor, accentColor2 } = resolveHumanPortrait(cfg)

  const previewItem = previewOnly && previewOnly !== 'confirm' ? AVATAR_BY_ID.get(previewOnly) : null
  const swatchColor =
    previewItem?.category === 'times' || previewItem?.category === 'roupas' || previewItem?.category === 'acessorios' || previewItem?.category === 'olhos'
      ? previewItem.color || accentColor
      : null
  const swatchColor2 = previewItem?.category === 'times' ? previewItem.color2 || accentColor2 : null

  return (
    <span
      className={'custom-avatar-3d ' + className}
      style={{
        background: `linear-gradient(135deg, ${bg1}, ${bg2})`,
        '--av-ring1': bg1,
        '--av-ring2': bg2,
      }}
      aria-hidden="true"
    >
      <img
        src={src}
        alt=""
        className="custom-avatar-3d-img"
        style={filter && filter !== 'none' ? { filter } : undefined}
        loading="lazy"
        decoding="async"
      />
      {swatchColor && (
        <span
          className="custom-avatar-3d-chip"
          style={{
            background: swatchColor2
              ? `linear-gradient(135deg, ${swatchColor} 50%, ${swatchColor2} 50%)`
              : swatchColor,
          }}
        />
      )}
    </span>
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
        if (item.slot === 'outfit' || item.slot === 'skin' || item.slot === 'hair') {
          if (item.slot === 'outfit') next.costume = 'costume_none'
        }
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

  const currentGender = config.gender === 'f' ? 'f' : 'm'

  return (
    <div className="avstore">
      <div className="avstore-head">
        <div>
          <span className="avstore-kicker">
            <ShoppingBag size={14} /> Loja de Avatares 3D • {AVATAR_CATALOG.length} peças e kits
          </span>
          <h2>Monte seu Avatar Humanizado 3D</h2>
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
        {/* Coluna Esquerda: Preview 3D Humanizado ao vivo */}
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

          <div className="avstore-gender-row" role="group" aria-label="Estilo do personagem">
            <button
              type="button"
              className={'avstore-gender-btn' + (currentGender === 'm' ? ' on' : '')}
              onClick={() => setConfig((prev) => ({ ...prev, gender: 'm', costume: 'costume_none' }))}
            >
              Masculino
            </button>
            <button
              type="button"
              className={'avstore-gender-btn' + (currentGender === 'f' ? ' on' : '')}
              onClick={() => setConfig((prev) => ({ ...prev, gender: 'f', costume: 'costume_none' }))}
            >
              Feminino
            </button>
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
                  onClick={() => setConfig((prev) => ({ ...prev, skin: sk.id, costume: 'costume_none' }))}
                />
              ))}
            </div>
          </div>

          <div className="avstore-bgs">
            <span>Cor da moldura</span>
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
                  ...(item.slot !== 'costume' ? { costume: 'costume_none' } : {}),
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
                  ...(confirmItem.slot !== 'costume' ? { costume: 'costume_none' } : {}),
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
