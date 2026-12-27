import { useEffect, useRef, useState } from 'react'
import {
  Check,
  Coins,
  RotateCcw,
  Search,
  Sparkles,
  Shirt,
  Star,
  Crown,
  Briefcase,
  Trophy,
} from 'lucide-react'
import { api } from './ui'
import {
  AVATAR_CATALOG,
  AVATAR_BY_ID,
  DEFAULT_AVATAR_CONFIG,
  BG_OPTIONS,
  BG_BY_ID,
  normalizeAvatarConfig,
} from './avatar-catalog.mjs'
import './avatar-store.css'

const fmt = (num) => Number(num || 0).toLocaleString('pt-BR')
const simplify = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

const TABS = [
  { id: 'destaques', label: 'Destaques', icon: Star, color: '#f59e0b' },
  { id: 'fantasias', label: 'Fantasias', icon: Sparkles, color: '#a855f7' },
  { id: 'times', label: 'Futebol', icon: Trophy, color: '#16a34a' },
  { id: 'gala', label: 'Gala VIP', icon: Crown, color: '#eab308' },
  { id: 'profissoes', label: 'Profissões', icon: Briefcase, color: '#0ea5e9' },
  { id: 'urbano', label: 'Urbano & Brasil', icon: Shirt, color: '#ec4899' },
]

export function CustomAvatarSvg({ config, className = '', mode = 'head', previewOnly }) {
  const cfg = normalizeAvatarConfig(config)
  const item = AVATAR_BY_ID.get(previewOnly || cfg.avatarId) || AVATAR_CATALOG[0]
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
        className={'jg-full-avatar-img ' + (mode === 'full' ? 'is-full' : 'is-head')}
        loading={mode === 'full' ? 'lazy' : 'eager'}
        decoding="async"
      />
    </span>
  )
}

function ConfirmBuyDialog({ item, bg, balance, busy, error, onCancel, onBuy, onShop }) {
  const dialog = useRef(null)
  useEffect(() => {
    const el = dialog.current
    el?.showModal()
    return () => el?.close()
  }, [])
  const remaining = balance - item.price
  return (
    <dialog
      ref={dialog}
      className="avstore-confirm-card"
      onCancel={(e) => {
        e.preventDefault()
        e.stopPropagation()
        if (!busy) onCancel()
      }}
    >
      <div className="avstore-confirm-preview">
        <CustomAvatarSvg config={{ avatarId: item.id, bg }} mode="full" />
      </div>
      <h3>{item.name}</h3>
      <p className="avstore-confirm-price">
        <Coins size={17} /> {fmt(item.price)} fichas
      </p>
      {remaining < 0 ? (
        <p>
          Faltam <b>{fmt(-remaining)} fichas</b> para desbloquear este avatar.
        </p>
      ) : (
        <p>
          O avatar será adicionado ao seu armário e equipado no seu perfil. Saldo restante: <b>{fmt(remaining)} fichas</b>.
        </p>
      )}
      {error && <p className="avstore-err">{error}</p>}
      <div className="avstore-confirm-actions">
        <button type="button" className="secondary" onClick={onCancel} disabled={busy}>
          Voltar
        </button>
        {remaining < 0 ? (
          <button type="button" className="primary" onClick={onShop}>
            Comprar fichas
          </button>
        ) : (
          <button type="button" className="primary" onClick={onBuy} disabled={busy}>
            {busy ? 'Comprando…' : 'Confirmar compra'}
          </button>
        )}
      </div>
    </dialog>
  )
}

export function AvatarStore({ ctx }) {
  const [config, setConfig] = useState(() => normalizeAvatarConfig(ctx.user?.avatarConfig))
  const [owned, setOwned] = useState(() => new Set(AVATAR_CATALOG.filter((i) => i.price === 0).map((i) => i.id)))
  const [balance, setBalance] = useState(() => Number(ctx.user?.chips || 0))
  const [tab, setTab] = useState('destaques')
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('default')
  const [search, setSearch] = useState('')
  const [saving, setSaving] = useState(false)
  const [buyItem, setBuyItem] = useState(null)
  const [buyErr, setBuyErr] = useState('')

  useEffect(() => {
    let alive = true
    api('avatars')
      .then((res) => {
        if (!alive) return
        if (res.config) setConfig(normalizeAvatarConfig(res.config))
        if (Array.isArray(res.owned)) setOwned(new Set(res.owned))
        if (typeof res.balance === 'number') setBalance(res.balance)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  async function saveLook(targetCfg = config) {
    setSaving(true)
    try {
      const res = await api('avatars/equip', { config: targetCfg })
      if (res.config) setConfig(normalizeAvatarConfig(res.config))
      await ctx.refresh()
      ctx.notify('Avatar salvo no seu perfil!')
    } catch (e) {
      ctx.notify(e.message)
    } finally {
      setSaving(false)
    }
  }

  function handleSelectItem(item) {
    if (owned.has(item.id) || item.price === 0) {
      const next = { ...config, avatarId: item.id }
      setConfig(next)
      saveLook(next)
    } else {
      setBuyErr('')
      setBuyItem(item)
    }
  }

  async function confirmBuy() {
    if (!buyItem || saving) return
    setSaving(true)
    setBuyErr('')
    try {
      const res = await api('avatars/buy', {
        itemId: buyItem.id,
        bg: config.bg,
        confirm: buyItem.price,
      })
      if (res.config) setConfig(normalizeAvatarConfig(res.config))
      if (Array.isArray(res.owned)) setOwned(new Set(res.owned))
      if (typeof res.balance === 'number') setBalance(res.balance)
      setBuyItem(null)
      await ctx.refresh()
      ctx.notify(`${buyItem.name} adicionado ao seu armário!`)
    } catch (e) {
      setBuyErr(e.message)
    } finally {
      setSaving(false)
    }
  }

  const q = simplify(search.trim())
  const filtered = AVATAR_CATALOG.filter((item) => {
    if (q) {
      if (!simplify(item.name).includes(q)) return false
    } else if (tab === 'destaques') {
      if (!item.featured) return false
    } else if (item.category !== tab) {
      return false
    }
    if (filter === 'owned') return owned.has(item.id) || item.price === 0
    if (filter === 'free') return item.price === 0
    return true
  }).sort((a, b) => {
    if (sort === 'asc') return a.price - b.price
    if (sort === 'desc') return b.price - a.price
    return 0
  })

  const currentItem = AVATAR_BY_ID.get(config.avatarId) || AVATAR_CATALOG[0]

  return (
    <div className="avstore-v42">
      <div className="avstore-v42-head">
        <div>
          <span className="avstore-v42-kicker">COLEÇÃO PREMIUM DE CORPO INTEIRO • {AVATAR_CATALOG.length} AVATARES EXCLUSIVOS</span>
          <h2>Loja de Avatares Jogaê</h2>
        </div>
        <div className="avstore-v42-balance">
          <Coins size={16} />
          <b>{fmt(balance)}</b>
          <span>fichas</span>
          <button type="button" onClick={() => ctx.open('loja')}>
            + Fichas
          </button>
        </div>
      </div>

      <div className="avstore-v42-body">
        <div className="avstore-v42-stage">
          <div className="avstore-v42-stage-top">
            <span className="avstore-v42-current-name">{currentItem.name}</span>
            <button
              type="button"
              className="avstore-v42-reset"
              onClick={() => setConfig({ ...DEFAULT_AVATAR_CONFIG })}
              title="Voltar ao padrão"
            >
              <RotateCcw size={13} /> Padrão
            </button>
          </div>

          <div className="avstore-v42-card-hero">
            <CustomAvatarSvg config={config} mode="full" className="avstore-v42-hero-svg" />
            <button
              type="button"
              className="avstore-v42-save-btn"
              disabled={saving}
              onClick={() => saveLook(config)}
            >
              <Check size={17} /> {saving ? 'Salvando…' : 'SALVAR AVATAR'}
            </button>
          </div>

          <div className="avstore-v42-swatches">
            <small>Cor do fundo do crachá</small>
            <div className="avstore-v42-dots">
              {BG_OPTIONS.map((b) => (
                <button
                  type="button"
                  key={b.id}
                  className={config.bg === b.id ? 'on' : ''}
                  style={{ background: `linear-gradient(135deg, ${b.c1}, ${b.c2})` }}
                  title={b.label}
                  onClick={() => {
                    const next = { ...config, bg: b.id }
                    setConfig(next)
                    saveLook(next)
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="avstore-v42-catalog">
          <div className="avstore-v42-tabs">
            {TABS.map((t) => {
              const Icon = t.icon
              return (
                <button
                  type="button"
                  key={t.id}
                  className={tab === t.id && !search ? 'on' : ''}
                  onClick={() => {
                    setTab(t.id)
                    setSearch('')
                  }}
                >
                  <i style={{ background: t.color }}>
                    <Icon size={16} color="#fff" />
                  </i>
                  <span>{t.label}</span>
                </button>
              )
            })}
          </div>

          <div className="avstore-v42-toolbar">
            <div className="avstore-v42-search">
              <Search size={15} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar fantasia, time, profissão..."
              />
            </div>
            <div className="avstore-v42-filters">
              {[
                ['all', 'Todos'],
                ['owned', 'No armário'],
                ['free', 'Grátis'],
              ].map(([id, lbl]) => (
                <button
                  type="button"
                  key={id}
                  className={filter === id ? 'on' : ''}
                  onClick={() => setFilter(id)}
                >
                  {lbl}
                </button>
              ))}
              <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Ordenar">
                <option value="default">Ordenar</option>
                <option value="asc">Menor preço</option>
                <option value="desc">Maior preço</option>
              </select>
            </div>
          </div>

          <div className="avstore-v42-grid">
            {filtered.map((item) => {
              const isOwned = owned.has(item.id) || item.price === 0
              const active = config.avatarId === item.id
              return (
                <button
                  type="button"
                  key={item.id}
                  className={'avstore-v42-item ' + (active ? 'active' : '')}
                  onClick={() => handleSelectItem(item)}
                >
                  {active && (
                    <span className="avstore-v42-check">
                      <Check size={13} />
                    </span>
                  )}
                  <div className="avstore-v42-thumb">
                    <CustomAvatarSvg config={{ avatarId: item.id, bg: config.bg }} mode="full" />
                  </div>
                  <div className="avstore-v42-name">{item.name}</div>
                  <div className={'avstore-v42-tag ' + (isOwned ? 'owned' : 'price')}>
                    {isOwned ? (
                      'No seu armário'
                    ) : (
                      <>
                        <Coins size={13} /> {fmt(item.price)}
                      </>
                    )}
                  </div>
                </button>
              )
            })}
            {filtered.length === 0 && (
              <div className="avstore-v42-empty">Nenhum avatar encontrado com esse filtro.</div>
            )}
          </div>
        </div>
      </div>

      {buyItem && (
        <ConfirmBuyDialog
          item={buyItem}
          bg={config.bg}
          balance={balance}
          busy={saving}
          error={buyErr}
          onCancel={() => setBuyItem(null)}
          onBuy={confirmBuy}
          onShop={() => {
            setBuyItem(null)
            ctx.open('loja')
          }}
        />
      )}
    </div>
  )
}
