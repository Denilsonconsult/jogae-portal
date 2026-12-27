import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ChevronDown,
  Coins,
  Crown,
  DoorClosed,
  Flag,
  Globe,
  Palette,
  RotateCcw,
  Shirt,
  ShoppingCart,
  Sparkles,
  Star,
  X,
} from 'lucide-react'
import { api } from './ui'
import {
  AVATAR_BY_ID,
  AVATAR_CATALOG,
  BG_BY_ID,
  BG_OPTIONS,
  DEFAULT_AVATAR_CONFIG,
  MAIN_TABS,
  normalizeAvatarConfig,
  sortCatalogItems,
} from './avatar-catalog.mjs'
import './avatar-store.css'

const fmt = (n) => Number(n || 0).toLocaleString('pt-BR')

// Componente global de avatar usado em todo o site (cabeçalho, mesas, salas, ranking, perfil)
export function CustomAvatarSvg({ config, className = '', mode = 'head' }) {
  const cfg = normalizeAvatarConfig(config)
  const item = AVATAR_BY_ID.get(cfg.avatarId) || AVATAR_CATALOG[0]
  const bg = BG_BY_ID.get(cfg.bg) || BG_OPTIONS[0]
  return (
    <span
      className={'custom-avatar-fullwrap ' + (mode === 'full' ? 'is-full ' : 'is-head ') + className}
      style={{ background: `linear-gradient(155deg, ${bg.c1}, ${bg.c2})` }}
      aria-hidden="true"
    >
      <img
        src={item.img}
        alt=""
        className={'jg-full-avatar-img ' + (mode === 'head' ? 'is-head' : 'is-full')}
        loading={mode === 'full' ? 'lazy' : 'eager'}
        decoding="async"
      />
    </span>
  )
}

function MainTabIcon({ icon }) {
  switch (icon) {
    case 'star':
      return <Star size={22} fill="#fde047" color="#b45309" />
    case 'globe':
      return <Globe size={22} color="#0369a1" />
    case 'brasil':
      return <Flag size={22} color="#15803d" />
    case 'shirt':
      return <Shirt size={22} color="#1d4ed8" />
    case 'crown':
      return <Crown size={22} color="#b45309" />
    case 'costume':
      return <Sparkles size={22} color="#7e22ce" />
    default:
      return <Star size={20} />
  }
}

function BuyConfirmModal({ item, balance, busy, error, onCancel, onConfirm, onGoShop }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    el?.showModal()
    return () => el?.close()
  }, [])
  const enough = balance >= item.price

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
        <img src={item.img} alt={item.name} />
        <div>
          <strong>{item.name}</strong>
          {item.country && <small>{item.country}</small>}
        </div>
      </div>
      <div className="ludi-modal-totals">
        <div>
          <span>Valor do avatar</span>
          <strong>
            <Coins size={15} /> {fmt(item.price)} fichas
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
      setTab('vip')
    }
  }

  function selectMainTab(nextTab) {
    setTab(nextTab)
    setSortOpen(false)
    setPaletteOpen(false)
  }

  const visibleTabs = useMemo(
    () => (mode === 'wardrobe' ? MAIN_TABS.filter((t) => !t.storeOnly) : MAIN_TABS),
    [mode],
  )

  const items = useMemo(() => {
    let list
    if (tab === 'especial') {
      list = AVATAR_CATALOG.filter((it) => it.special)
    } else if (tab === 'fantasias') {
      list = AVATAR_CATALOG.filter((it) => it.category === 'fantasias')
    } else {
      list = AVATAR_CATALOG.filter((it) => it.category === tab)
    }
    if (mode === 'wardrobe') {
      // No Armário, mostra todos os avatares já adquiridos naquela aba (ou todos se escolher 'fantasias' / 'vip')
      list = list.filter((it) => !it.price || ownedSet.has(it.id))
    }
    return sortCatalogItems(list, sortMode)
  }, [tab, mode, ownedSet, sortMode])

  const selectedItem = AVATAR_BY_ID.get(draft.avatarId) || AVATAR_CATALOG[0]
  const needsBuy = selectedItem.price > 0 && !ownedSet.has(selectedItem.id)
  const hasChanges = JSON.stringify(draft) !== JSON.stringify(savedConfig)
  const bgObj = BG_BY_ID.get(draft.bg) || BG_OPTIONS[0]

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
        itemId: selectedItem.id,
        confirm: selectedItem.price,
        config: draft,
      })
      setOwned(res.owned || [])
      setBalance(res.balance ?? 0)
      const norm = normalizeAvatarConfig(res.config)
      setSavedConfig(norm)
      setDraft(norm)
      setBuyModal(false)
      if (ctx.refresh) await ctx.refresh()
      flash(`${selectedItem.name} guardado no seu armário!`)
    } catch (err) {
      setBuyError(err.message || 'Erro ao concluir compra.')
    } finally {
      setBusy(false)
    }
  }

  function resetDefault() {
    setDraft({ ...DEFAULT_AVATAR_CONFIG })
    flash('Avatar padrão restaurado.')
  }

  const ownedTotal = useMemo(
    () => AVATAR_CATALOG.filter((it) => !it.price || ownedSet.has(it.id)).length,
    [ownedSet],
  )

  return (
    <section className={'ludi-stage ' + (mode === 'wardrobe' ? 'is-wardrobe' : 'is-store')}>
      <div className="ludi-header-strip">
        <div className="ludi-title-pill">
          {mode === 'store' ? <ShoppingCart size={16} /> : <DoorClosed size={16} />}
          <span>
            {mode === 'store'
              ? `Loja de Avatares · ${AVATAR_CATALOG.length} exclusivos 2.5D`
              : `Meu Armário · ${ownedTotal} avatares`}
          </span>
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
            <small>Padrão</small>
          </button>

          {mode === 'store' ? (
            <div className="ludi-badge-wrap">
              <div className="ludi-lanyard" aria-hidden="true" />
              <div className="ludi-badge-card">
                <span className="ludi-level-tag">{ctx.user?.level || 1}</span>
                <div
                  className="ludi-avatar-viewport zoom-full"
                  style={{ background: `linear-gradient(160deg, ${bgObj.c1}, ${bgObj.c2})` }}
                >
                  <img src={selectedItem.img} alt={selectedItem.name} className="jg-full-avatar-img is-full" />
                </div>
                <div className="ludi-selected-title">{selectedItem.name}</div>
                <button
                  type="button"
                  className={'ludi-roupa-btn ' + (needsBuy ? 'is-buy' : '')}
                  onClick={saveOrBuy}
                  disabled={busy}
                >
                  {busy
                    ? 'SALVANDO...'
                    : needsBuy
                      ? `COMPRAR · ${fmt(selectedItem.price)}`
                      : hasChanges
                        ? 'USAR AVATAR'
                        : 'ROUPA'}
                </button>
              </div>
            </div>
          ) : (
            <div className="ludi-pedestal-wrap">
              <div className="ludi-pedestal-stage zoom-full">
                <img src={selectedItem.img} alt={selectedItem.name} className="jg-full-avatar-img is-full" />
              </div>
              <div className="ludi-gold-disc" aria-hidden="true" />
              <div className="ludi-selected-title is-pedestal">{selectedItem.name}</div>
              <button
                type="button"
                className="ludi-roupa-btn is-pedestal"
                onClick={saveOrBuy}
                disabled={busy}
              >
                {busy ? 'SALVANDO...' : hasChanges ? 'USAR AVATAR' : 'ROUPA'}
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

        {/* COLUNA DIREITA: ORDENAR + 6 Abas + Roda de Cores + Prateleira 100% 2.5D */}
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
                title="Mudar cor do fundo do crachá"
              >
                <Palette size={18} />
              </button>
            </div>

            <div className="ludi-shelf">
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
                  Você ainda não tem avatares desta aba no seu armário. Clique no carrinho verde para visitar a Loja!
                </div>
              ) : (
                <div className="ludi-grid is-costumes">
                  {items.map((item) => {
                    const isOwned = !item.price || ownedSet.has(item.id)
                    const active = draft.avatarId === item.id
                    return (
                      <div
                        key={item.id}
                        role="button"
                        tabIndex={0}
                        className={
                          'ludi-card is-tall ' +
                          (active ? 'is-equipped ' : '') +
                          (isOwned ? 'is-owned ' : '')
                        }
                        onClick={() => setDraft((p) => ({ ...p, avatarId: item.id }))}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            setDraft((p) => ({ ...p, avatarId: item.id }))
                          }
                        }}
                        title={item.name}
                      >
                        {item.country && <span className="ludi-country-tag">{item.country}</span>}
                        <div className="ludi-card-art">
                          <img src={item.img} alt={item.name} className="ludi-card-costume-img" loading="lazy" decoding="async" />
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

      {buyModal && (
        <BuyConfirmModal
          item={selectedItem}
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
