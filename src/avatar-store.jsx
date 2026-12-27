import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ChevronDown,
  Coins,
  Crown,
  DoorClosed,
  Eye,
  Feather,
  Flag,
  Gem,
  Glasses,
  Globe,
  Hand,
  Mic,
  Palette,
  RotateCcw,
  Scissors,
  Shirt,
  ShoppingCart,
  SlidersHorizontal,
  Smile,
  Sparkles,
  Star,
  UserRound,
  X,
} from 'lucide-react'
import { api } from './ui'
import {
  AVATAR_BY_ID,
  AVATAR_CATALOG,
  BG_BY_ID,
  BG_OPTIONS,
  CUSTOM_SUBS,
  DEFAULT_AVATAR_CONFIG,
  defaultAvatarForGender,
  HAIR_COLORS,
  HAIR_COLOR_BY_ID,
  KIT_AVATARS,
  MAIN_TABS,
  MODULAR_ITEMS,
  equippedItemIds,
  normalizeAvatarConfig,
  sortCatalogItems,
} from './avatar-catalog.mjs'
import { AvatarFigure } from './avatar-customizer.jsx'
import './avatar-store.css'

const fmt = (n) => Number(n || 0).toLocaleString('pt-BR')

// Componente global de avatar usado em todo o site (cabeçalho, mesas, salas, ranking, perfil)
export function CustomAvatarSvg({ config, className = '', mode = 'head' }) {
  const cfg = normalizeAvatarConfig(config)
  const bg = BG_BY_ID.get(cfg.bg) || BG_OPTIONS[0]
  return (
    <span
      className={'custom-avatar-fullwrap ' + (mode === 'full' ? 'is-full ' : 'is-head ') + className}
      style={{ background: `linear-gradient(155deg, ${bg.c1}, ${bg.c2})` }}
      aria-hidden="true"
    >
      <AvatarFigure config={cfg} mode={mode} />
    </span>
  )
}

function MainTabIcon({ icon }) {
  switch (icon) {
    case 'star':
      return <Star size={22} fill="#fde047" color="#b45309" />
    case 'sliders':
      return <SlidersHorizontal size={22} color="#6d28d9" />
    case 'brasil':
      return <Flag size={22} color="#15803d" />
    case 'globe':
      return <Globe size={22} color="#0369a1" />
    case 'shirt':
      return <Shirt size={22} color="#1d4ed8" />
    case 'crown':
      return <Crown size={22} color="#b45309" />
    default:
      return <Star size={20} />
  }
}

function SubTabIcon({ id }) {
  switch (id) {
    case 'body':
      return <UserRound size={18} />
    case 'skin':
      return <Smile size={18} />
    case 'eyes':
      return <Eye size={18} />
    case 'hair':
      return <Scissors size={18} />
    case 'jersey':
      return <Shirt size={18} />
    case 'hat':
      return <Crown size={18} />
    case 'glasses':
      return <Glasses size={18} />
    case 'neck':
      return <Gem size={18} />
    case 'hand':
      return <Hand size={18} />
    default:
      return <Sparkles size={18} />
  }
}

const FLAG_HAIR_GRADIENTS = {
  hair_afro_br: 'linear-gradient(90deg, #16a34a 33%, #facc15 33% 66%, #1d4ed8 66%)',
  hair_afro_ar: 'linear-gradient(90deg, #38bdf8 33%, #ffffff 33% 66%, #38bdf8 66%)',
  hair_afro_es: 'linear-gradient(90deg, #dc2626 30%, #facc15 30% 70%, #dc2626 70%)',
  hair_afro_it: 'linear-gradient(90deg, #16a34a 33%, #ffffff 33% 66%, #dc2626 66%)',
  hair_afro_fr: 'linear-gradient(90deg, #1d4ed8 33%, #ffffff 33% 66%, #dc2626 66%)',
}

function JerseyMiniSvg({ item }) {
  const c1 = item.c1 || '#1e293b'
  const c2 = item.c2 || '#475569'
  const stripe = item.stripe || 'solid'
  const clipId = 'jc_' + item.id
  return (
    <svg viewBox="0 0 120 112" className="ludi-jersey-mini" aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          <path d="M34 14 L46 22 Q60 28 74 22 L86 14 L110 34 L98 54 L88 48 L88 102 L32 102 L32 48 L22 54 L10 34 Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect x="0" y="0" width="120" height="112" fill={c1} />
        {stripe === 'h' && (
          <>
            <rect x="0" y="34" width="120" height="14" fill={c2} />
            <rect x="0" y="62" width="120" height="14" fill={c2} />
            <rect x="0" y="90" width="120" height="14" fill={c2} />
          </>
        )}
        {stripe === 'v' && (
          <>
            <rect x="34" y="0" width="11" height="112" fill={c2} />
            <rect x="55" y="0" width="11" height="112" fill={c2} />
            <rect x="76" y="0" width="11" height="112" fill={c2} />
          </>
        )}
        {stripe === 'tri' && (
          <>
            <rect x="0" y="42" width="120" height="12" fill={c2} />
            <rect x="0" y="54" width="120" height="10" fill="#dc2626" />
          </>
        )}
        {stripe === 'diag' && <polygon points="22,108 94,10 108,18 36,112" fill={c2} />}
        {stripe === 'half' && <rect x="60" y="0" width="60" height="112" fill={c2} />}
        {stripe === 'chest' && <rect x="0" y="44" width="120" height="18" fill={c2} />}
      </g>
      <path
        d="M34 14 L46 22 Q60 28 74 22 L86 14 L110 34 L98 54 L88 48 L88 102 L32 102 L32 48 L22 54 L10 34 Z"
        fill="none"
        stroke="#1e1b4b"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M46 22 Q60 32 74 22" fill="none" stroke={c2} strokeWidth="4" strokeLinecap="round" />
      {item.badge && (
        <text
          x="60"
          y="67"
          textAnchor="middle"
          fontSize="16"
          fontWeight="900"
          fill={c1 === '#ffffff' || c1 === '#facc15' || c1 === '#f8fafc' ? '#0f172a' : '#ffffff'}
          stroke={c1 === '#ffffff' || c1 === '#facc15' || c1 === '#f8fafc' ? '#ffffff' : '#0f172a'}
          strokeWidth="0.6"
        >
          {item.badge}
        </text>
      )}
    </svg>
  )
}

function ModularCardArt({ item, hairColorHex }) {
  if (item.slot === 'body') {
    return <img src={item.img} alt={item.name} className="ludi-card-costume-img" loading="lazy" decoding="async" />
  }
  if (item.slot === 'skin') {
    return (
      <div
        className="ludi-mod-orb"
        style={{
          background: `radial-gradient(circle at 34% 28%, #ffffff88 0%, ${item.hex} 42%, #00000044 100%)`,
        }}
      />
    )
  }
  if (item.slot === 'faceShape') {
    return (
      <div className="ludi-mod-badge is-face">
        <div
          className="ludi-face-pill"
          style={{
            transform: `scale(${item.scaleX || 1}, ${item.scaleY || 1})`,
          }}
        />
      </div>
    )
  }
  if (item.slot === 'eyes') {
    return (
      <div className="ludi-mod-badge is-eye">
        <span
          className="ludi-eye-iris"
          style={{
            background: `radial-gradient(circle at 36% 32%, #ffffffaa 0%, ${item.hex || '#5c3317'} 48%, #0f172a 100%)`,
          }}
        />
      </div>
    )
  }
  if (item.slot === 'hair') {
    const bg = FLAG_HAIR_GRADIENTS[item.id] || `radial-gradient(circle at 32% 28%, #ffffff55 0%, ${hairColorHex} 50%, #0f172a 100%)`
    return (
      <div className="ludi-mod-badge is-hair" style={{ background: bg }}>
        <Scissors size={26} color="#ffffff" />
      </div>
    )
  }
  if (item.slot === 'jersey') {
    return <JerseyMiniSvg item={item} />
  }
  const iconMap = {
    hat: Crown,
    glasses: Glasses,
    neck: Gem,
    hand: item.id === 'hand_mic' ? Mic : Hand,
    extra: item.id.includes('wings') ? Feather : Sparkles,
  }
  const Icon = iconMap[item.slot] || Sparkles
  return (
    <div className={'ludi-mod-badge is-' + item.slot}>
      <Icon size={34} color="#ffffff" />
    </div>
  )
}

function BuyConfirmModal({ items, config, balance, busy, error, onCancel, onConfirm, onGoShop }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    el?.showModal()
    return () => el?.close()
  }, [])
  const total = items.reduce((sum, it) => sum + (it.price || 0), 0)
  const enough = balance >= total

  return (
    <dialog
      ref={ref}
      className="ludi-modal"
      onCancel={(e) => {
        e.preventDefault()
        if (!busy) onCancel()
      }}
    >
      <div className="ludi-modal-head">
        <h3>Guardar no seu armário</h3>
        <button type="button" className="ludi-modal-x" onClick={onCancel} disabled={busy} aria-label="Fechar">
          <X size={18} />
        </button>
      </div>
      <div className="ludi-modal-preview">
        <div className="ludi-modal-fig">
          <AvatarFigure config={config} mode="full" />
        </div>
        <div>
          <strong>{items.length === 1 ? items[0].name : `Pacote com ${items.length} itens`}</strong>
          <small>
            {items.length === 1 ? items[0].country || 'Coleção Jogaê 2.5D' : 'Todos serão salvos no seu Armário'}
          </small>
        </div>
      </div>
      {items.length > 1 && (
        <ul className="ludi-modal-list">
          {items.map((it) => (
            <li key={it.id}>
              <span>{it.name}</span>
              <strong>
                <Coins size={13} /> {fmt(it.price)}
              </strong>
            </li>
          ))}
        </ul>
      )}
      <div className="ludi-modal-totals">
        <div>
          <span>Valor total</span>
          <strong>
            <Coins size={15} /> {fmt(total)} fichas
          </strong>
        </div>
        <div>
          <span>Seu saldo</span>
          <strong className={enough ? 'ok' : 'low'}>{fmt(balance)} fichas</strong>
        </div>
      </div>
      {error && <p className="ludi-modal-err">{error}</p>}
      <div className="ludi-modal-actions">
        <button type="button" className="ludi-btn-ghost" onClick={onCancel} disabled={busy}>
          Voltar
        </button>
        {enough ? (
          <button type="button" className="ludi-btn-buy" onClick={onConfirm} disabled={busy}>
            {busy ? 'Salvando…' : 'Confirmar e vestir'}
          </button>
        ) : (
          <button type="button" className="ludi-btn-buy" onClick={onGoShop}>
            Ir para loja de fichas
          </button>
        )}
      </div>
    </dialog>
  )
}

const SORT_OPTIONS = [
  ['newest', 'Mais novos primeiro'],
  ['az', 'Ordenar A - Z'],
  ['za', 'Ordenar Z - A'],
  ['oldest', 'Mais antigo primeiro'],
  ['price_asc', 'Menor preço'],
  ['price_desc', 'Maior preço'],
]

export function AvatarStore({ ctx, go }) {
  const userGender = ctx.user?.gender === 'f' ? 'f' : 'm'
  const [genderFilter, setGenderFilter] = useState(userGender)
  const [mode, setMode] = useState('store') // 'store' (Loja) | 'wardrobe' (Armário)
  const [tab, setTab] = useState('especial')
  const [customSub, setCustomSub] = useState('body')
  const [sortMode, setSortMode] = useState('newest')
  const [sortOpen, setSortOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)

  const [owned, setOwned] = useState([])
  const [balance, setBalance] = useState(0)
  const [savedConfig, setSavedConfig] = useState(() => normalizeAvatarConfig(ctx.user?.avatarConfig))
  const [draft, setDraft] = useState(() => normalizeAvatarConfig(ctx.user?.avatarConfig))

  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState('')
  const [buyModal, setBuyModal] = useState(false)
  const [buyError, setBuyError] = useState('')

  useEffect(() => {
    let alive = true
    api('avatars')
      .then((res) => {
        if (!alive) return
        setOwned(res.owned || [])
        setBalance(res.balance ?? 0)
        if (res.gender === 'f' || res.gender === 'm') setGenderFilter(res.gender)
        const norm = normalizeAvatarConfig(res.config)
        setSavedConfig(norm)
        setDraft(norm)
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])

  const ownedSet = useMemo(() => new Set(owned), [owned])

  function flash(msg) {
    setToast(msg)
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 2800)
  }

  function switchMode(nextMode) {
    setMode(nextMode)
    setSortOpen(false)
    setPaletteOpen(false)
    if (nextMode === 'wardrobe' && tab === 'especial') {
      setTab('brasil')
    }
  }

  function selectMainTab(nextTab) {
    setTab(nextTab)
    setSortOpen(false)
    setPaletteOpen(false)
    if (nextTab === 'personalizar' && draft.mode !== 'custom') {
      setDraft((p) => ({ ...p, mode: 'custom', body: genderFilter === 'f' ? 'body_feminino' : p.body === 'body_feminino' ? 'body_atletico' : p.body }))
    }
  }

  const visibleTabs = useMemo(
    () => (mode === 'wardrobe' ? MAIN_TABS.filter((t) => !t.storeOnly) : MAIN_TABS),
    [mode],
  )

  const activeSubObj = useMemo(
    () => CUSTOM_SUBS.find((s) => s.id === customSub) || CUSTOM_SUBS[0],
    [customSub],
  )

  const isCustomTab = tab === 'personalizar'
  const stageZoom = isCustomTab && draft.mode === 'custom' && activeSubObj.zoom === 'head' ? 'head' : 'full'

  const items = useMemo(() => {
    const matchGender = (it) => !it.gender || it.gender === 'u' || it.gender === genderFilter
    let list
    if (isCustomTab) {
      list = MODULAR_ITEMS.filter((it) => it.sub === customSub && matchGender(it))
    } else if (tab === 'especial') {
      list = KIT_AVATARS.filter((it) => it.special && matchGender(it))
    } else {
      list = KIT_AVATARS.filter((it) => it.category === tab && matchGender(it))
    }
    if (mode === 'wardrobe') {
      list = list.filter((it) => !it.price || ownedSet.has(it.id))
    }
    return isCustomTab ? list : sortCatalogItems(list, sortMode)
  }, [isCustomTab, customSub, tab, mode, ownedSet, sortMode, genderFilter])

  const unownedItems = useMemo(() => {
    return equippedItemIds(draft)
      .map((id) => AVATAR_BY_ID.get(id))
      .filter((it) => it && it.price > 0 && !ownedSet.has(it.id))
  }, [draft, ownedSet])

  const totalCost = useMemo(() => unownedItems.reduce((sum, it) => sum + it.price, 0), [unownedItems])
  const needsBuy = unownedItems.length > 0
  const hasChanges = JSON.stringify(draft) !== JSON.stringify(savedConfig)
  const bgObj = BG_BY_ID.get(draft.bg) || BG_OPTIONS[0]
  const hairColorHex = (HAIR_COLOR_BY_ID.get(draft.hairColor) || HAIR_COLORS[0]).hex

  const selectedLabel = useMemo(() => {
    if (draft.mode === 'custom') {
      const b = AVATAR_BY_ID.get(draft.body)?.name || 'Personalizado'
      const j = AVATAR_BY_ID.get(draft.jersey)?.name
      return j && draft.jersey !== 'jrs_none' ? `${b} · ${j}` : `Estúdio 2.5D · ${b}`
    }
    return (AVATAR_BY_ID.get(draft.avatarId) || KIT_AVATARS[0]).name
  }, [draft])

  async function saveOrBuy() {
    if (needsBuy) {
      setBuyError('')
      setBuyModal(true)
      return
    }
    setBusy(true)
    try {
      const res = await api('avatars/equip', { config: draft })
      const norm = normalizeAvatarConfig(res.config)
      setSavedConfig(norm)
      setDraft(norm)
      if (ctx.refresh) await ctx.refresh()
      flash('Avatar salvo e equipado!')
    } catch (err) {
      flash(err.message || 'Não foi possível salvar o avatar.')
    } finally {
      setBusy(false)
    }
  }

  async function confirmBuy() {
    setBusy(true)
    setBuyError('')
    try {
      const res = await api('avatars/buy', {
        items: unownedItems.map((it) => it.id),
        confirm: totalCost,
        config: draft,
      })
      setOwned(res.owned || [])
      setBalance(res.balance ?? 0)
      const norm = normalizeAvatarConfig(res.config)
      setSavedConfig(norm)
      setDraft(norm)
      setBuyModal(false)
      if (ctx.refresh) await ctx.refresh()
      flash(
        unownedItems.length === 1
          ? `${unownedItems[0].name} guardado no seu armário!`
          : `${unownedItems.length} itens guardados no seu armário!`,
      )
    } catch (err) {
      setBuyError(err.message || 'Erro ao concluir compra.')
    } finally {
      setBusy(false)
    }
  }

  function resetDefault() {
    if (isCustomTab) {
      setDraft({ ...DEFAULT_AVATAR_CONFIG,
  defaultAvatarForGender, mode: 'custom' })
      flash('Peças do estúdio restauradas.')
    } else {
      setDraft(defaultAvatarForGender(genderFilter))
      flash('Avatar padrão restaurado.')
    }
  }

  function selectCard(item) {
    if (item.slot === 'kit') {
      setDraft((p) => ({ ...p, mode: 'kit', avatarId: item.id }))
    } else {
      setDraft((p) => ({ ...p, mode: 'custom', [item.slot]: item.id }))
    }
  }

  function isCardEquipped(item) {
    if (item.slot === 'kit') return draft.mode === 'kit' && draft.avatarId === item.id
    return draft.mode === 'custom' && draft[item.slot] === item.id
  }

  const ownedKitsCount = useMemo(
    () => KIT_AVATARS.filter((it) => !it.price || ownedSet.has(it.id)).length,
    [ownedSet],
  )
  const ownedModCount = useMemo(
    () => MODULAR_ITEMS.filter((it) => !it.price || ownedSet.has(it.id)).length,
    [ownedSet],
  )

  return (
    <section className={'ludi-stage ' + (mode === 'wardrobe' ? 'is-wardrobe' : 'is-store')}>
      <div className="ludi-header-strip">
        <div className="ludi-title-pill">
          {mode === 'store' ? <ShoppingCart size={16} /> : <DoorClosed size={16} />}
          <span>
            {mode === 'store'
              ? `Loja de Avatares · ${KIT_AVATARS.length} Avatares 2.5D + Estúdio Modular`
              : `Meu Armário · ${ownedKitsCount} avatares + ${ownedModCount} peças`}
          </span>
        </div>
        <div className="ludi-gender-pill" role="group" aria-label="Gênero dos avatares">
          <button type="button" className={genderFilter === 'm' ? 'active' : ''} onClick={() => setGenderFilter('m')}>
            ♂ Masculino
          </button>
          <button type="button" className={genderFilter === 'f' ? 'active' : ''} onClick={() => setGenderFilter('f')}>
            ♀ Feminino
          </button>
        </div>
        <div className="ludi-balance-pill">
          <Coins size={16} color="#facc15" />
          <strong>{fmt(balance)}</strong>
          <span>fichas</span>
        </div>
      </div>

      {toast && <div className="ludi-toast">{toast}</div>}

      <div className="ludi-main-grid">
        {/* COLUNA ESQUERDA: Crachá (Loja) ou Pedestal Dourado (Armário) */}
        <div className="ludi-left">
          <button type="button" className="ludi-strip-btn" onClick={resetDefault} title="Restaurar padrão">
            <span className="ludi-strip-circle">
              <RotateCcw size={18} />
            </span>
            <small>{isCustomTab ? 'Tirar tudo' : 'Padrão'}</small>
          </button>

          {mode === 'store' ? (
            <div className="ludi-badge-wrap">
              <div className="ludi-lanyard" aria-hidden="true" />
              <div className="ludi-badge-card">
                <span className="ludi-level-tag">{ctx.user?.level || 1}</span>
                <div
                  className={'ludi-avatar-viewport ' + (stageZoom === 'head' ? 'zoom-head' : 'zoom-full')}
                  style={{ background: `linear-gradient(160deg, ${bgObj.c1}, ${bgObj.c2})` }}
                >
                  <AvatarFigure config={draft} mode={stageZoom} />
                </div>
                <div className="ludi-selected-title" title={selectedLabel}>
                  {selectedLabel}
                </div>
                <button
                  type="button"
                  className={'ludi-roupa-btn ' + (needsBuy ? 'is-buy' : '')}
                  onClick={saveOrBuy}
                  disabled={busy}
                >
                  {busy
                    ? 'SALVANDO...'
                    : needsBuy
                      ? `COMPRAR · ${fmt(totalCost)}`
                      : hasChanges
                        ? 'USAR AVATAR'
                        : 'ROUPA'}
                </button>
              </div>
            </div>
          ) : (
            <div className="ludi-pedestal-wrap">
              <div className={'ludi-pedestal-stage ' + (stageZoom === 'head' ? 'zoom-head' : 'zoom-full')}>
                <AvatarFigure config={draft} mode={stageZoom} />
              </div>
              <div className="ludi-gold-disc" aria-hidden="true" />
              <div className="ludi-selected-title is-pedestal" title={selectedLabel}>
                {selectedLabel}
              </div>
              <button
                type="button"
                className={'ludi-roupa-btn is-pedestal ' + (needsBuy ? 'is-buy' : '')}
                onClick={saveOrBuy}
                disabled={busy}
              >
                {busy
                  ? 'SALVANDO...'
                  : needsBuy
                    ? `COMPRAR · ${fmt(totalCost)}`
                    : hasChanges
                      ? 'USAR AVATAR'
                      : 'ROUPA'}
              </button>
            </div>
          )}

          {/* Switcher Loja / Armário */}
          <div className="ludi-mode-pill" role="tablist" aria-label="Alternar Loja e Armário">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'store'}
              className={'ludi-mode-btn ' + (mode === 'store' ? 'active' : '')}
              onClick={() => switchMode('store')}
              title="Abrir Loja"
            >
              <ShoppingCart size={22} />
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'wardrobe'}
              className={'ludi-mode-btn ' + (mode === 'wardrobe' ? 'active' : '')}
              onClick={() => switchMode('wardrobe')}
              title="Abrir Meu Armário"
            >
              <DoorClosed size={22} />
            </button>
          </div>
        </div>

        {/* COLUNA DIREITA: ORDENAR + 6 Abas + Sub-abas (PERSONALIZAR) + Prateleira */}
        <div className="ludi-right">
          <div className="ludi-topbar">
            <div className="ludi-sort-wrap">
              <button
                type="button"
                className="ludi-sort-btn"
                onClick={() => setSortOpen((o) => !o)}
                aria-expanded={sortOpen}
              >
                ORDENAR <ChevronDown size={15} />
              </button>
              {sortOpen && (
                <div className="ludi-sort-menu" role="menu">
                  <div className="ludi-sort-title">Ordenar</div>
                  {SORT_OPTIONS.map(([id, label]) => (
                    <button
                      type="button"
                      key={id}
                      className={sortMode === id ? 'active' : ''}
                      onClick={() => {
                        setSortMode(id)
                        setSortOpen(false)
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="ludi-main-tabs" role="tablist">
              {visibleTabs.map((t) => (
                <button
                  type="button"
                  key={t.id}
                  role="tab"
                  aria-selected={tab === t.id}
                  className={'ludi-main-tab ' + (tab === t.id ? 'active' : '')}
                  onClick={() => selectMainTab(t.id)}
                  title={t.label}
                >
                  <span className="ludi-tab-icon">
                    <MainTabIcon icon={t.icon} />
                  </span>
                  <span className="ludi-tab-label">{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="ludi-shelf-area">
            <div className="ludi-subrail">
              <button
                type="button"
                className={'ludi-sub-btn is-color ' + (paletteOpen ? 'active' : '')}
                onClick={() => setPaletteOpen((v) => !v)}
                title="Cor do fundo do crachá"
              >
                <Palette size={18} />
              </button>
              {isCustomTab &&
                CUSTOM_SUBS.map((s) => (
                  <button
                    type="button"
                    key={s.id}
                    className={'ludi-sub-btn ' + (!paletteOpen && customSub === s.id ? 'active' : '')}
                    onClick={() => {
                      setPaletteOpen(false)
                      setCustomSub(s.id)
                      if (draft.mode !== 'custom') setDraft((p) => ({ ...p, mode: 'custom', body: genderFilter === 'f' ? 'body_feminino' : p.body === 'body_feminino' ? 'body_atletico' : p.body }))
                    }}
                    title={s.label}
                  >
                    <SubTabIcon id={s.id} />
                  </button>
                ))}
            </div>

            <div className="ludi-shelf">
              {isCustomTab && !paletteOpen && (
                <div className="ludi-subbar-head">
                  <strong>{activeSubObj.label}</strong>
                  {customSub === 'hair' && (
                    <div className="ludi-haircolor-strip" aria-label="Cor do cabelo">
                      {HAIR_COLORS.map((hc) => (
                        <button
                          type="button"
                          key={hc.id}
                          className={'ludi-hc-dot ' + (draft.hairColor === hc.id ? 'active' : '')}
                          style={{ background: hc.hex }}
                          onClick={() => setDraft((p) => ({ ...p, mode: 'custom', hairColor: hc.id }))}
                          title={hc.name}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {paletteOpen ? (
                <div className="ludi-palette-panel">
                  <h4>Cor do fundo do seu crachá (Grátis)</h4>
                  <div className="ludi-swatches">
                    {BG_OPTIONS.map((b) => (
                      <button
                        type="button"
                        key={b.id}
                        className={'ludi-swatch ' + (draft.bg === b.id ? 'active' : '')}
                        style={{ background: `linear-gradient(135deg, ${b.c1}, ${b.c2})` }}
                        onClick={() => setDraft((p) => ({ ...p, bg: b.id }))}
                        title={b.name}
                      />
                    ))}
                  </div>
                </div>
              ) : loading ? (
                <div className="ludi-empty">Carregando coleção 2.5D...</div>
              ) : items.length === 0 ? (
                <div className="ludi-empty">
                  Você ainda não tem itens desta aba no seu armário. Clique no carrinho verde para visitar a Loja!
                </div>
              ) : (
                <div className={'ludi-grid ' + (isCustomTab && customSub !== 'body' ? 'is-modular' : 'is-costumes')}>
                  {items.map((item) => {
                    const isOwned = !item.price || ownedSet.has(item.id)
                    const active = isCardEquipped(item)
                    return (
                      <div
                        key={item.id}
                        role="button"
                        tabIndex={0}
                        className={
                          'ludi-card ' +
                          (isCustomTab && customSub !== 'body' ? 'is-mod-card ' : 'is-tall ') +
                          (active ? 'is-equipped ' : '') +
                          (isOwned ? 'is-owned ' : '')
                        }
                        onClick={() => selectCard(item)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            selectCard(item)
                          }
                        }}
                        title={item.name}
                      >
                        {item.country && <span className="ludi-country-tag">{item.country}</span>}
                        <div className="ludi-card-art">
                          {item.slot === 'kit' ? (
                            <img
                              src={item.img}
                              alt={item.name}
                              className="ludi-card-costume-img"
                              loading="lazy"
                              decoding="async"
                            />
                          ) : (
                            <ModularCardArt item={item} hairColorHex={hairColorHex} />
                          )}
                        </div>
                        <div className="ludi-card-name-bar">{item.name}</div>
                        <div className="ludi-card-foot">
                          {mode === 'wardrobe' ? (
                            <span className="ludi-owned-lbl">{active ? 'Equipado' : 'No seu armário'}</span>
                          ) : isOwned && item.price > 0 ? (
                            <span className="ludi-owned-lbl">No seu armário</span>
                          ) : !item.price ? (
                            <span className="ludi-free-lbl">
                              <Coins size={13} color="#fde047" /> GRÁTIS
                            </span>
                          ) : (
                            <span className="ludi-price-lbl">
                              <Coins size={13} color="#fde047" /> {fmt(item.price)}
                            </span>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {buyModal && unownedItems.length > 0 && (
        <BuyConfirmModal
          items={unownedItems}
          config={draft}
          balance={balance}
          busy={busy}
          error={buyError}
          onCancel={() => setBuyModal(false)}
          onConfirm={confirmBuy}
          onGoShop={() => {
            setBuyModal(false)
            if (go) go('loja')
            else ctx.open?.('loja')
          }}
        />
      )}
    </section>
  )
}

export const AvatarStoreView = AvatarStore
