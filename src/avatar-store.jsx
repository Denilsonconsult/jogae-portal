import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ChevronDown,
  Coins,
  Crown,
  DoorClosed,
  Eye,
  Footprints,
  Glasses,
  Globe,
  HardHat,
  Mic,
  MoreHorizontal,
  Palette,
  RotateCcw,
  Scissors,
  Shirt,
  ShoppingCart,
  Smile,
  Sparkles,
  Star,
  User,
  X,
} from 'lucide-react'
import { api } from './ui'
import {
  AVATAR_BY_ID,
  AVATAR_CATALOG,
  BG_BY_ID,
  BG_OPTIONS,
  DEFAULT_AVATAR_CONFIG,
  HAIR_COLORS,
  MAIN_TABS,
  SKIN_TONES,
  SUB_TABS,
  equippedItemIds,
  normalizeAvatarConfig,
  sortCatalogItems,
} from './avatar-catalog.mjs'
import { AvatarFigure, ItemThumb } from './avatar-paperdoll'
import './avatar-store.css'

const fmt = (n) => Number(n || 0).toLocaleString('pt-BR')

// Componente usado globalmente (header, mesas, lobbies, ranking, perfil)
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
    case 'face':
      return <Smile size={22} color="#1e40af" />
    case 'hair':
      return <Scissors size={22} color="#7e22ce" />
    case 'shirt':
      return <Shirt size={22} color="#0369a1" />
    case 'hat':
      return <HardHat size={22} color="#0f766e" />
    case 'costume':
      return <Crown size={22} color="#b45309" />
    default:
      return <Sparkles size={20} />
  }
}

function SubTabIcon({ icon }) {
  switch (icon) {
    case 'head':
      return <User size={18} />
    case 'brows':
      return <span className="ludi-mini-glyph">⌒⌒</span>
    case 'eyes':
      return <Eye size={18} />
    case 'nose':
      return <span className="ludi-mini-glyph">👃</span>
    case 'mouth':
      return <Smile size={18} />
    case 'beard':
      return <span className="ludi-mini-glyph">🧔</span>
    case 'haircut':
      return <Scissors size={18} />
    case 'globe':
      return <Globe size={18} />
    case 'tshirt':
      return <Shirt size={18} />
    case 'pants':
      return <span className="ludi-mini-glyph">👖</span>
    case 'dress':
      return <span className="ludi-mini-glyph">👘</span>
    case 'coat':
      return <span className="ludi-mini-glyph">🧥</span>
    case 'hat':
      return <HardHat size={18} />
    case 'glasses':
      return <Glasses size={18} />
    case 'neck':
      return <Sparkles size={18} />
    case 'shoes':
      return <Footprints size={18} />
    case 'mic':
      return <Mic size={18} />
    default:
      return <MoreHorizontal size={18} />
  }
}

function BuyConfirmModal({ items, balance, busy, error, onCancel, onConfirm, onGoShop }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    el?.showModal()
    return () => el?.close()
  }, [])
  const total = items.reduce((s, i) => s + i.price, 0)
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
      <ul className="ludi-modal-list">
        {items.map((it) => (
          <li key={it.id}>
            <span>{it.name}</span>
            <strong>
              <Coins size={14} /> {fmt(it.price)}
            </strong>
          </li>
        ))}
      </ul>
      <div className="ludi-modal-totals">
        <div>
          <span>Total da troca</span>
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
  const [mode, setMode] = useState('store') // 'store' (Loja) | 'wardrobe' (Armário)
  const [tab, setTab] = useState('especial')
  const [sub, setSub] = useState('skin')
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
      setTab('fantasias')
    }
  }

  function selectMainTab(nextTab) {
    setTab(nextTab)
    setSortOpen(false)
    setPaletteOpen(false)
    const subs = SUB_TABS[nextTab]
    if (subs?.length) setSub(subs[0].id)
  }

  // Zoom automático igual ao Ludijogos: rosto para Facial/Cabelos/Chapéus/Óculos/Colares, corpo inteiro para o resto!
  const stageZoom = useMemo(() => {
    if (tab === 'facial' || tab === 'cabelos') return 'head'
    if (tab === 'acessorios' && ['hat', 'glasses', 'neck'].includes(sub)) return 'head'
    return 'full'
  }, [tab, sub])

  const visibleTabs = useMemo(
    () => (mode === 'wardrobe' ? MAIN_TABS.filter((t) => !t.storeOnly) : MAIN_TABS),
    [mode],
  )

  const currentSubs = SUB_TABS[tab] || []

  const items = useMemo(() => {
    let list
    if (tab === 'especial') {
      list = AVATAR_CATALOG.filter((it) => it.special)
    } else if (tab === 'fantasias') {
      list = AVATAR_CATALOG.filter((it) => it.category === 'fantasias')
    } else {
      list = AVATAR_CATALOG.filter((it) => it.category === tab && it.sub === sub)
    }
    if (mode === 'wardrobe') {
      list = list.filter((it) => !it.price || ownedSet.has(it.id))
    }
    return sortCatalogItems(list, sortMode)
  }, [tab, sub, mode, ownedSet, sortMode])

  function isItemEquipped(item) {
    if (item.slot === 'costume') return draft.costume === item.id
    return !draft.costume && draft[item.slot] === item.id
  }

  function toggleItem(item) {
    setDraft((prev) => {
      if (item.slot === 'costume') {
        const already = prev.costume === item.id
        return { ...prev, costume: already ? null : item.id }
      }
      const already = !prev.costume && prev[item.slot] === item.id
      const fallback = DEFAULT_AVATAR_CONFIG[item.slot]
      const next = { ...prev, costume: null, [item.slot]: already ? fallback : item.id }
      if (item.slot === 'dress' && item.id !== 'dress_none') {
        next.coat = 'coat_none'
      }
      return next
    })
  }

  function removeItem(e, item) {
    e.stopPropagation()
    setDraft((prev) => {
      if (item.slot === 'costume') return { ...prev, costume: null }
      return { ...prev, [item.slot]: DEFAULT_AVATAR_CONFIG[item.slot] }
    })
  }

  function stripAll() {
    setDraft({
      ...DEFAULT_AVATAR_CONFIG,
      costume: null,
      skin: draft.skin,
      eyes: draft.eyes,
      brows: draft.brows,
      nose: draft.nose,
      mouth: draft.mouth,
      hair: draft.hair,
      hairColor: draft.hairColor,
      bg: draft.bg,
    })
    flash('Acessórios e fantasias removidos!')
  }

  // Itens atualmente experimentados no preview que o usuário ainda não comprou
  const unownedInDraft = useMemo(() => {
    const ids = equippedItemIds(draft)
    return ids
      .map((id) => AVATAR_BY_ID.get(id))
      .filter((it) => it && it.price > 0 && !ownedSet.has(it.id))
  }, [draft, ownedSet])

  const hasChanges = JSON.stringify(draft) !== JSON.stringify(savedConfig)

  async function saveOrBuy() {
    if (unownedInDraft.length > 0) {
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
      flash('Visual salvo no seu avatar!')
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
      const total = unownedInDraft.reduce((s, i) => s + i.price, 0)
      const res = await api('avatars/buy', {
        items: unownedInDraft.map((i) => i.id),
        confirm: total,
        config: draft,
      })
      setOwned(res.owned || [])
      setBalance(res.balance ?? 0)
      const norm = normalizeAvatarConfig(res.config)
      setSavedConfig(norm)
      setDraft(norm)
      setBuyModal(false)
      if (ctx.refresh) await ctx.refresh()
      flash('Itens comprados e guardados no seu armário!')
    } catch (err) {
      setBuyError(err.message || 'Erro ao concluir compra.')
    } finally {
      setBusy(false)
    }
  }

  const activeTabMeta = MAIN_TABS.find((t) => t.id === tab)
  const bgObj = BG_BY_ID.get(draft.bg) || BG_OPTIONS[0]

  return (
    <section className={'ludi-stage ' + (mode === 'wardrobe' ? 'is-wardrobe' : 'is-store')}>
      {/* Barra superior discreta de saldo e status */}
      <div className="ludi-header-strip">
        <div className="ludi-title-pill">
          {mode === 'store' ? <ShoppingCart size={16} /> : <DoorClosed size={16} />}
          <span>{mode === 'store' ? 'Loja de Avatares' : 'Meu Armário'}</span>
        </div>
        <div className="ludi-balance-pill">
          <Coins size={16} color="#facc15" />
          <strong>{fmt(balance)}</strong>
          <span>fichas</span>
        </div>
      </div>

      {toast && <div className="ludi-toast">{toast}</div>}

      <div className="ludi-main-grid">
        {/* COLUNA ESQUERDA: Tirar tudo + Crachá (Loja) ou Pedestal (Armário) + Toggle Loja/Armário */}
        <div className="ludi-left">
          <button type="button" className="ludi-strip-btn" onClick={stripAll} title="Tirar tudo">
            <span className="ludi-strip-circle">
              <RotateCcw size={20} />
            </span>
            <small>Tirar tudo</small>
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
                <button
                  type="button"
                  className={'ludi-roupa-btn ' + (unownedInDraft.length ? 'is-buy' : '')}
                  onClick={saveOrBuy}
                  disabled={busy}
                >
                  {busy
                    ? 'SALVANDO...'
                    : unownedInDraft.length
                      ? `COMPRAR (${fmt(unownedInDraft.reduce((s, i) => s + i.price, 0))})`
                      : hasChanges
                        ? 'USAR ROUPA'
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
              <button
                type="button"
                className="ludi-roupa-btn is-pedestal"
                onClick={saveOrBuy}
                disabled={busy}
              >
                {busy ? 'SALVANDO...' : hasChanges ? 'SALVAR ROUPA' : 'ROUPA'}
              </button>
            </div>
          )}

          {/* Switcher Loja (Carrinho) / Armário (Portas) — igual canto inferior esquerdo do Ludijogos */}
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

        {/* COLUNA DIREITA: ORDENAR + 6 Abas Principais + Sub-abas verticais + Prateleira horizontal */}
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
                  {tab === t.id && <span className="ludi-tab-label">{t.label}</span>}
                </button>
              ))}
            </div>
          </div>

          <div className="ludi-shelf-area">
            {/* Barra lateral de Sub-abas + Roda de Cores */}
            {(currentSubs.length > 0 || tab === 'fantasias') && (
              <div className="ludi-subrail">
                {(tab === 'facial' || tab === 'cabelos' || tab === 'fantasias') && (
                  <button
                    type="button"
                    className={'ludi-sub-btn is-color ' + (paletteOpen ? 'active' : '')}
                    onClick={() => setPaletteOpen((v) => !v)}
                    title={tab === 'cabelos' ? 'Cor do cabelo' : tab === 'facial' ? 'Tom de pele' : 'Fundo do crachá'}
                  >
                    <Palette size={18} />
                  </button>
                )}
                {currentSubs.map((st) => (
                  <button
                    type="button"
                    key={st.id}
                    className={'ludi-sub-btn ' + (sub === st.id && !paletteOpen ? 'active' : '')}
                    onClick={() => {
                      setSub(st.id)
                      setPaletteOpen(false)
                    }}
                    title={st.label}
                  >
                    <SubTabIcon icon={st.icon} />
                  </button>
                ))}
              </div>
            )}

            {/* Prateleira Branca com Rolagem Horizontal */}
            <div className="ludi-shelf">
              {paletteOpen ? (
                <div className="ludi-palette-panel">
                  <h4>
                    {tab === 'cabelos'
                      ? 'Escolha a cor do cabelo'
                      : tab === 'facial'
                        ? 'Escolha o tom de pele (Grátis)'
                        : 'Escolha o fundo do crachá (Grátis)'}
                  </h4>
                  <div className="ludi-swatches">
                    {tab === 'cabelos' &&
                      HAIR_COLORS.map((c) => (
                        <button
                          type="button"
                          key={c.id}
                          className={'ludi-swatch ' + (draft.hairColor === c.id ? 'active' : '')}
                          style={{ background: `linear-gradient(135deg, ${c.hi}, ${c.hex})` }}
                          onClick={() => setDraft((p) => ({ ...p, costume: null, hairColor: c.id }))}
                          title={c.name}
                        />
                      ))}
                    {tab === 'facial' &&
                      SKIN_TONES.map((s) => (
                        <button
                          type="button"
                          key={s.id}
                          className={'ludi-swatch ' + (draft.skin === s.id ? 'active' : '')}
                          style={{ background: s.hex }}
                          onClick={() => setDraft((p) => ({ ...p, costume: null, skin: s.id }))}
                          title={s.name}
                        />
                      ))}
                    {tab === 'fantasias' &&
                      BG_OPTIONS.map((b) => (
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
                <div className="ludi-empty">Carregando itens da {activeTabMeta?.label}...</div>
              ) : items.length === 0 ? (
                <div className="ludi-empty">
                  Você ainda não tem itens nesta categoria no seu armário. Clique no carrinho verde para visitar a Loja!
                </div>
              ) : (
                <div className={'ludi-grid ' + (tab === 'fantasias' ? 'is-costumes' : 'is-modular')}>
                  {items.map((item) => {
                    const isOwned = !item.price || ownedSet.has(item.id)
                    const active = isItemEquipped(item)
                    return (
                      <div
                        key={item.id}
                        role="button"
                        tabIndex={0}
                        className={
                          'ludi-card ' +
                          (tab === 'fantasias' ? 'is-tall ' : '') +
                          (active ? 'is-equipped ' : '') +
                          (isOwned ? 'is-owned ' : '')
                        }
                        onClick={() => toggleItem(item)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            toggleItem(item)
                          }
                        }}
                        title={item.name}
                      >
                        {item.country && <span className="ludi-country-tag">{item.country}</span>}
                        {active && (
                          <button
                            type="button"
                            className="ludi-card-x"
                            onClick={(e) => removeItem(e, item)}
                            title="Retirar item"
                            aria-label="Retirar item"
                          >
                            <X size={13} />
                          </button>
                        )}
                        <div className="ludi-card-art">
                          <ItemThumb item={item} config={draft} />
                        </div>
                        <div className="ludi-card-foot">
                          {mode === 'wardrobe' ? (
                            <span className="ludi-card-name">{item.name}</span>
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

      {buyModal && (
        <BuyConfirmModal
          items={unownedInDraft}
          balance={balance}
          busy={busy}
          error={buyError}
          onCancel={() => setBuyModal(false)}
          onConfirm={confirmBuy}
          onGoShop={() => {
            setBuyModal(false)
            (go ? go('loja') : ctx.open?.('loja'))
          }}
        />
      )}
    </section>
  )
}

export const AvatarStoreView = AvatarStore
