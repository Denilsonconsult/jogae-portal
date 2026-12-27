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
  Eye,
  Scissors,
  PawPrint,
  Trophy,
  User,
} from 'lucide-react'
import { api } from './ui'
import {
  AVATAR_CATALOG,
  AVATAR_BY_ID,
  DEFAULT_AVATAR_CONFIG,
  BG_OPTIONS,
  BG_BY_ID,
  SKIN_TONES,
  normalizeAvatarConfig,
} from './avatar-catalog.mjs'
import { FullBodyAvatarSvg } from './avatar-renderer'
import './avatar-store.css'

const fmt = (num) => Number(num || 0).toLocaleString('pt-BR')
const simplify = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

const TABS = [
  { id: 'destaques', label: 'Destaques', icon: Star, color: '#f59e0b' },
  { id: 'fantasias', label: 'Fantasias', icon: Sparkles, color: '#a855f7' },
  { id: 'times', label: 'Futebol', icon: Trophy, color: '#16a34a' },
  { id: 'roupas', label: 'Roupas', icon: Shirt, color: '#2563eb' },
  { id: 'cabelos', label: 'Cabelos', icon: Scissors, color: '#0ea5e9' },
  { id: 'olhos', label: 'Olhos', icon: Eye, color: '#ec4899' },
  { id: 'chapeus', label: 'Chapéus', icon: Crown, color: '#eab308' },
  { id: 'pets', label: 'Pets', icon: PawPrint, color: '#f97316' },
]

export function CustomAvatarSvg({ config, className = '', mode = 'head' }) {
  const cfg = normalizeAvatarConfig(config)
  const bg = BG_BY_ID.get(cfg.bg) || BG_OPTIONS[0]
  return (
    <span
      className={'custom-avatar-fullwrap ' + (mode === 'full' ? 'is-full ' : 'is-head ') + className}
      style={{ background: `linear-gradient(155deg, ${bg.c1}, ${bg.c2})` }}
      aria-hidden="true"
    >
      <FullBodyAvatarSvg config={cfg} mode={mode} />
    </span>
  )
}

function ConfirmBuyDialog({ item, previewCfg, balance, busy, error, onCancel, onBuy, onShop }) {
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
        <CustomAvatarSvg config={previewCfg} mode="full" />
      </div>
      <h3>{item.name}</h3>
      <p className="avstore-confirm-price">
        <Coins size={17} /> {fmt(item.price)} fichas
      </p>
      {remaining < 0 ? (
        <p>
          Faltam <b>{fmt(-remaining)} fichas</b> para desbloquear este item.
        </p>
      ) : (
        <p>
          O item será adicionado ao seu armário e equipado no seu avatar. Saldo restante: <b>{fmt(remaining)} fichas</b>.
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

function applyItemToConfig(cfg, item) {
  const next = { ...cfg }
  if (item.slot === 'costume') {
    next.costume = next.costume === item.id ? null : item.id
  } else {
    next[item.slot] = item.id
    if (item.slot === 'outfit') next.costume = null
  }
  return next
}

function isItemActive(cfg, item) {
  if (item.slot === 'costume') return cfg.costume === item.id
  if (item.slot === 'outfit') return !cfg.costume && cfg.outfit === item.id
  return cfg[item.slot] === item.id
}

export function AvatarStore({ ctx }) {
  const [config, setConfig] = useState(() => normalizeAvatarConfig(ctx.user?.avatarConfig))
  const [owned, setOwned] = useState(() => new Set(AVATAR_CATALOG.filter((i) => i.price === 0).map((i) => i.id)))
  const [balance, setBalance] = useState(() => Number(ctx.user?.chips || 0))
  const [tab, setTab] = useState('destaques')
  const [filter, setFilter] = useState('all') // 'all' | 'owned' | 'free'
  const [sort, setSort] = useState('default') // 'default' | 'asc' | 'desc'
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

  function resetLook() {
    setConfig((prev) => ({
      ...DEFAULT_AVATAR_CONFIG,
      body: prev.body,
      skin: prev.skin,
      bg: prev.bg,
      costume: null,
      hat: 'hat_none',
      pet: 'pet_none',
    }))
  }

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
      const next = applyItemToConfig(config, item)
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
        config,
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

  return (
    <div className="avstore-v42">
      <div className="avstore-v42-head">
        <div>
          <span className="avstore-v42-kicker">LOJA DE AVATARES DE CORPO INTEIRO • {AVATAR_CATALOG.length} ITENS</span>
          <h2>Monte seu Avatar Jogaê</h2>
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
        {/* PAINEL ESQUERDO: CRACHÁ DE CORPO INTEIRO (ESTILO MODELO EM ANEXO) */}
        <div className="avstore-v42-stage">
          <div className="avstore-v42-stage-top">
            <button type="button" className="avstore-v42-reset" onClick={resetLook} title="Tirar tudo">
              <RotateCcw size={14} /> Tirar tudo
            </button>
            <div className="avstore-v42-gender">
              <button
                type="button"
                className={config.body === 'male' ? 'on' : ''}
                onClick={() => setConfig((c) => ({ ...c, body: 'male' }))}
              >
                <User size={13} /> Masc
              </button>
              <button
                type="button"
                className={config.body === 'female' ? 'on' : ''}
                onClick={() => setConfig((c) => ({ ...c, body: 'female' }))}
              >
                <User size={13} /> Fem
              </button>
            </div>
          </div>

          <div className="avstore-v42-card-hero">
            <CustomAvatarSvg config={config} mode="full" className="avstore-v42-hero-svg" />
            <button
              type="button"
              className="avstore-v42-save-btn"
              disabled={saving}
              onClick={() => saveLook(config)}
            >
              <Check size={17} /> {saving ? 'Salvando…' : 'SALVAR ROUPA'}
            </button>
          </div>

          {/* Troca rápida de pele */}
          <div className="avstore-v42-swatches">
            <small>Tom de pele</small>
            <div className="avstore-v42-dots">
              {SKIN_TONES.map((s) => (
                <button
                  type="button"
                  key={s.id}
                  className={config.skin === s.id ? 'on' : ''}
                  style={{ background: s.color }}
                  title={s.name}
                  onClick={() => setConfig((c) => ({ ...c, skin: s.id }))}
                />
              ))}
            </div>
          </div>

          {/* Troca rápida de fundo */}
          <div className="avstore-v42-swatches">
            <small>Cor do fundo</small>
            <div className="avstore-v42-dots">
              {BG_OPTIONS.map((b) => (
                <button
                  type="button"
                  key={b.id}
                  className={config.bg === b.id ? 'on' : ''}
                  style={{ background: `linear-gradient(135deg, ${b.c1}, ${b.c2})` }}
                  title={b.label}
                  onClick={() => setConfig((c) => ({ ...c, bg: b.id }))}
                />
              ))}
            </div>
          </div>
        </div>

        {/* PAINEL DIREITO: ABAS COLORIDAS + GRADE VERTICAL DE CORPO INTEIRO */}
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
                placeholder="Buscar fantasia, time, cabelo, pet..."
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
              const active = isItemActive(config, item)
              const previewCfg = applyItemToConfig(config, item)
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
                    <CustomAvatarSvg config={previewCfg} mode="full" />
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
              <div className="avstore-v42-empty">Nenhum item encontrado com esse filtro.</div>
            )}
          </div>
        </div>
      </div>

      {buyItem && (
        <ConfirmBuyDialog
          item={buyItem}
          previewCfg={applyItemToConfig(config, buyItem)}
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
