import { useEffect, useRef, useState } from 'react'
import { ArrowDownUp, Check, Coins, Plus, RotateCcw, Search, ShoppingBag, X } from 'lucide-react'
import { api } from './ui'
import {
  AVATAR_CATALOG,
  AVATAR_BY_ID,
  DEFAULT_AVATAR_CONFIG,
  BG_OPTIONS,
  normalizeAvatarConfig,
} from './avatar-catalog.mjs'
import './avatar-store.css'

const backgrounds = new Map(BG_OPTIONS.map((bg) => [bg.id, bg]))
const defaultImage = AVATAR_BY_ID.get(DEFAULT_AVATAR_CONFIG.avatarId).img
const gradient = (bg) => `linear-gradient(135deg, ${bg.c1}, ${bg.c2})`
const fmt = (num) => num.toLocaleString('pt-BR')
const chips = (num) => fmt(num) + (num === 1 ? ' ficha' : ' fichas')
const simplify = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
const categories = [
  ['all', 'Todos'],
  ['times', 'Futebol'],
  ['pele', 'Perfis'],
  ['cabelos', 'Cabelos e rosto'],
  ['kits', 'Fantasias'],
  ['profissoes', 'Profissões'],
  ['estilos', 'Estilos'],
]
const filters = [
  ['all', 'Catálogo'],
  ['owned', 'Meu armário'],
  ['free', 'Grátis'],
]
const highlights = [
  'av_m_tan',
  'av_kit_carnival',
  'av_sel_amarela',
  'av_prof_doctor',
  'av_style_gamer',
  'av_w_deep',
  'av_team_fla',
  'av_kit_pirate',
]
const catalog = [
  ...highlights.map((id) => AVATAR_BY_ID.get(id)).filter(Boolean),
  ...AVATAR_CATALOG.filter((item) => !highlights.includes(item.id)),
]

function Portrait({ item, lazy, onMissing }) {
  const [source, setSource] = useState(item.img)
  if (!source) return <span className="custom-avatar-3d-img use-classic" />
  return (
    <img
      src={source}
      alt=""
      className="custom-avatar-3d-img"
      loading={lazy ? 'lazy' : 'eager'}
      decoding="async"
      onError={() => {
        onMissing?.(item.id)
        setSource(source === defaultImage ? null : defaultImage)
      }}
    />
  )
}

export function CustomAvatarSvg({ config, className = '', previewOnly, onMissing }) {
  const cfg = normalizeAvatarConfig(config)
  const item = AVATAR_BY_ID.get(previewOnly) || AVATAR_BY_ID.get(cfg.avatarId)
  return (
    <span
      className={'custom-avatar-3d ' + className}
      style={{ background: gradient(backgrounds.get(cfg.bg)) }}
      aria-hidden="true"
    >
      <Portrait key={item.id} item={item} lazy={!!previewOnly} onMissing={onMissing} />
    </span>
  )
}

function ConfirmAvatar({ item, config, balance, busy, error, onCancel, onBuy, onShop }) {
  const dialog = useRef(null)
  useEffect(() => {
    const el = dialog.current
    el.showModal()
    return () => el.close()
  }, [])
  const remaining = balance - item.price
  return (
    <dialog
      ref={dialog}
      className="avstore-confirm-card"
      aria-labelledby="avatar-confirm-title"
      onCancel={(event) => {
        event.preventDefault()
        event.stopPropagation()
        if (!busy) onCancel()
      }}
    >
      <CustomAvatarSvg config={config} className="avstore-confirm-thumb" />
      <h3 id="avatar-confirm-title">{item.name}</h3>
      <p className="avstore-confirm-price">
        <Coins size={17} />
        {fmt(item.price)} fichas de teste
      </p>
      {remaining < 0 ? (
        <p>
          {remaining === -1 ? 'Falta' : 'Faltam'} <b>{chips(-remaining)}</b> para fazer a troca.
        </p>
      ) : (
        <p>
          Vamos equipar o avatar e a cor escolhida. Seu saldo ficará em <b>{chips(remaining)}</b>.
        </p>
      )}
      {error && (
        <p className="avstore-err" role="alert">
          {error}
        </p>
      )}
      <div className="avstore-confirm-actions">
        <button className="secondary" onClick={onCancel} disabled={busy}>
          Voltar
        </button>
        {remaining < 0 ? (
          <button className="primary" onClick={onShop}>
            Ver fichas
          </button>
        ) : (
          <button className="primary" disabled={busy || !!error} onClick={onBuy}>
            {busy ? 'Trocando…' : 'Confirmar troca'}
          </button>
        )}
      </div>
    </dialog>
  )
}

export function AvatarStore({ ctx }) {
  const [wallet, setWallet] = useState(null)
  const [config, setConfig] = useState(() => normalizeAvatarConfig(ctx.user.avatarConfig))
  const [tab, setTab] = useState('all')
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('default')
  const [search, setSearch] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)
  const [missing, setMissing] = useState(new Set())
  const grid = useRef(null)
  const tabs = useRef(null)
  const mounted = useRef(false)

  useEffect(() => {
    mounted.current = true
    const controller = new AbortController()
    api('avatars', undefined, controller.signal)
      .then((res) => {
        setWallet(res)
        setConfig(normalizeAvatarConfig(res.config))
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message)
      })
    return () => {
      mounted.current = false
      controller.abort()
    }
  }, [reload])

  useEffect(() => {
    grid.current?.scrollTo(0, 0)
    if (tab === 'all') tabs.current?.scrollTo(0, 0)
  }, [tab, filter, sort, search])

  const owned = new Set(wallet?.owned || [])
  const demo = wallet?.demo === true
  const owns = (item) => !item.price || owned.has(item.id)
  const activeItem = AVATAR_BY_ID.get(config.avatarId)
  const redeem = !owns(activeItem)
  const query = simplify(search.trim())
  const availableItems = catalog.filter((item) => {
    if ((!demo || filter === 'owned') && !owns(item)) return false
    return filter !== 'free' || !item.price
  })
  const availableTabs = categories.filter(
    ([id]) => id === 'all' || availableItems.some((item) => item.category === id),
  )
  const items = availableItems.filter((item) => {
    if (tab !== 'all' && item.category !== tab) return false
    return !query || simplify(item.name).includes(query)
  })
  if (sort === 'asc' || sort === 'desc') items.sort((a, b) => (sort === 'asc' ? 1 : -1) * (a.price - b.price))
  if (sort === 'name') items.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
  const failing = missing.has(activeItem.id)
  const markMissing = (id) => setMissing((prev) => (prev.has(id) ? prev : new Set(prev).add(id)))
  const openShop = () => ctx.open('loja')

  function resetFilters(nextFilter = 'all') {
    setFilter(nextFilter)
    setTab('all')
    setSearch('')
  }
  function tryOn(next) {
    setError('')
    setConfig(next)
  }
  async function save() {
    if (!wallet || busy || failing || (redeem && (!demo || !confirm))) return
    setBusy(true)
    setError('')
    try {
      if (redeem) {
        await api('avatars/buy', { itemId: activeItem.id, bg: config.bg, confirm: activeItem.price })
      } else {
        await api('avatars/equip', { config })
      }
      await ctx.refresh()
      if (mounted.current) ctx.close()
      ctx.notify(redeem ? 'Avatar adicionado ao armário e equipado.' : 'Avatar salvo.')
    } catch (e) {
      setError(e.message)
      if ([402, 403, 409].includes(e.status)) {
        setConfirm(false)
        setReload((n) => n + 1)
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="avstore">
      <div className="avstore-head">
        <h2>
          <ShoppingBag size={24} /> Loja de avatares
        </h2>
        {demo && (
          <button
            className="avstore-wallet"
            disabled={busy}
            onClick={openShop}
            aria-label={`Loja de fichas. Saldo de ${chips(wallet.balance)} de teste`}
          >
            <Coins size={18} />
            <strong>{fmt(wallet.balance)}</strong>
            <span>{wallet.balance === 1 ? 'ficha' : 'fichas'} de teste</span>
            <Plus size={17} />
          </button>
        )}
      </div>
      {!wallet ? (
        <div className="avstore-loading" role="status">
          {error ? (
            <>
              {error}
              <button
                className="secondary"
                onClick={() => {
                  setError('')
                  setReload((n) => n + 1)
                }}
              >
                Tentar de novo
              </button>
            </>
          ) : (
            'Carregando avatares…'
          )}
        </div>
      ) : (
        <div className="avstore-body">
          <div className="avstore-preview-col">
            <div className="avstore-preview-title">
              <b>Prévia</b>
              <button
                disabled={busy}
                className="avstore-reset"
                title="Voltar ao avatar padrão"
                aria-label="Voltar ao avatar padrão"
                onClick={() => tryOn(DEFAULT_AVATAR_CONFIG)}
              >
                <RotateCcw size={15} />
                <span>Padrão</span>
              </button>
            </div>
            <CustomAvatarSvg config={config} className="avstore-stage-svg" onMissing={markMissing} />
            <div className="avstore-caption" aria-live="polite">
              <strong>{ctx.user.name}</strong>
              <span>{activeItem.name}</span>
            </div>
            <div className="avstore-bgs" role="group" aria-label="Cor da borda">
              <span>Cor da borda</span>
              <div className="avstore-bg-dots">
                {BG_OPTIONS.map((bg) => (
                  <button
                    key={bg.id}
                    title={bg.label}
                    aria-label={bg.label}
                    aria-pressed={config.bg === bg.id}
                    disabled={busy}
                    style={{ background: gradient(bg) }}
                    onClick={() => tryOn({ ...config, bg: bg.id })}
                  >
                    {config.bg === bg.id && <Check size={14} strokeWidth={3.5} />}
                  </button>
                ))}
              </div>
            </div>
            <button
              className="avstore-save-btn"
              disabled={busy || failing || (redeem && !demo)}
              onClick={() => {
                if (redeem) {
                  setError('')
                  setConfirm(true)
                } else save()
              }}
            >
              {failing ? (
                'Imagem indisponível'
              ) : busy ? (
                'Salvando…'
              ) : redeem ? (
                <>
                  <Coins size={17} />
                  Trocar {fmt(activeItem.price)} fichas
                </>
              ) : (
                <>
                  <Check size={17} />
                  Salvar avatar
                </>
              )}
            </button>
            {!confirm && error && (
              <p role="alert" className="avstore-err">
                {error}
              </p>
            )}
          </div>
          <div className="avstore-catalog-col">
            <div className="avstore-controls">
              <div className="avstore-search">
                <Search size={17} />
                <input
                  value={search}
                  aria-label="Buscar avatares"
                  placeholder="Buscar avatares"
                  onChange={(event) => {
                    setSearch(event.target.value)
                    setTab('all')
                  }}
                />
                {search && (
                  <button aria-label="Limpar busca" onClick={() => setSearch('')}>
                    <X size={15} />
                  </button>
                )}
              </div>
              <div className="avstore-sort">
                <ArrowDownUp size={15} />
                <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Ordenar avatares">
                  <option value="default">Destaques</option>
                  <option value="asc">Menor preço</option>
                  <option value="desc">Maior preço</option>
                  <option value="name">Nome A–Z</option>
                </select>
              </div>
            </div>
            <div className="avstore-tabs" ref={tabs} role="group" aria-label="Categorias">
              {availableTabs.map(([id, label]) => (
                <button
                  key={id}
                  aria-pressed={tab === id}
                  onClick={(event) => {
                    setTab(id)
                    setSearch('')
                    event.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' })
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="avstore-filter-bar" role="group" aria-label="Filtrar avatares">
              {filters.map(([id, label]) => (
                <button key={id} aria-pressed={filter === id} onClick={() => resetFilters(id)}>
                  {label}
                </button>
              ))}
              <span role="status">
                {items.length} {items.length === 1 ? 'avatar' : 'avatares'}
              </span>
            </div>
            {items.length === 0 ? (
              <div className="avstore-loading">
                Nenhum avatar encontrado.
                <button className="secondary" onClick={() => resetFilters()}>
                  Limpar filtros
                </button>
              </div>
            ) : (
              <div className="avstore-grid" ref={grid}>
                {items.map((item) => {
                  const selected = config.avatarId === item.id
                  const available = owns(item)
                  const price = !item.price
                    ? 'Grátis'
                    : available
                      ? 'No armário'
                      : fmt(item.price) + ' fichas'
                  return (
                    <button
                      className="avstore-item"
                      key={item.id}
                      disabled={busy || missing.has(item.id)}
                      aria-pressed={selected}
                      aria-label={item.name + ' · ' + price}
                      title={item.name}
                      onClick={() => tryOn({ ...config, avatarId: item.id })}
                    >
                      <CustomAvatarSvg config={config} previewOnly={item.id} onMissing={markMissing} />
                      {selected && (
                        <span className="avstore-eq-badge">
                          <Check size={13} strokeWidth={3.5} />
                        </span>
                      )}
                      <span className="avstore-item-name">{item.name}</span>
                      <span className={'avstore-item-price' + (available ? ' free' : '')}>
                        {missing.has(item.id) ? (
                          'Indisponível'
                        ) : available ? (
                          price
                        ) : (
                          <>
                            <Coins size={13} />
                            {fmt(item.price)}
                          </>
                        )}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}
      {confirm && (
        <ConfirmAvatar
          item={activeItem}
          config={config}
          balance={wallet.balance}
          busy={busy}
          error={failing ? 'Imagem indisponível. Escolha outro avatar.' : error}
          onCancel={() => {
            setConfirm(false)
            setError('')
          }}
          onBuy={save}
          onShop={openShop}
        />
      )}
    </div>
  )
}
