import { useEffect, useMemo, useState } from 'react'
import {
  Briefcase,
  Check,
  Coins,
  Crown,
  Palette,
  RotateCcw,
  Search,
  Shirt,
  ShoppingBag,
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
const BASE_SKINS = AVATAR_CATALOG.filter((i) => i.category === 'pele')

export function CustomAvatarSvg({ config, className = '', previewOnly = null }) {
  const cfg = { ...DEFAULT_AVATAR_CONFIG, ...(config || {}) }
  const targetId = previewOnly && previewOnly !== 'confirm' ? previewOnly : cfg.avatarId
  const item = AVATAR_BY_ID.get(targetId) || AVATAR_BY_ID.get(DEFAULT_AVATAR_CONFIG.avatarId)
  const [bg1, bg2] = BG_MAP.get(cfg.bg) || ['#1d4ed8', '#60a5fa']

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
        src={item.img}
        alt={item.name}
        className="custom-avatar-3d-img"
        loading="lazy"
        decoding="async"
      />
    </span>
  )
}

const TABS = [
  { id: 'times', label: 'Times Série A & Seleção', Icon: Trophy },
  { id: 'pele', label: 'Pele & Base', Icon: Palette },
  { id: 'cabelos', label: 'Cabelos & Rosto', Icon: UserRound },
  { id: 'kits', label: 'Datas & Fantasias', Icon: Crown },
  { id: 'profissoes', label: 'Profissões', Icon: Briefcase },
  { id: 'estilos', label: 'Vestuário & Estilo', Icon: Shirt },
]

export function AvatarStore({ ctx }) {
  const [owned, setOwned] = useState(() => new Set(AVATAR_CATALOG.filter((i) => i.price === 0).map((i) => i.id)))
  const [config, setConfig] = useState({ ...DEFAULT_AVATAR_CONFIG })
  const [balance, setBalance] = useState(ctx.user.chips || 0)
  const [tab, setTab] = useState('times')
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
        const cfg = { ...DEFAULT_AVATAR_CONFIG, ...(res.config || {}) }
        if (!AVATAR_BY_ID.has(cfg.avatarId)) cfg.avatarId = DEFAULT_AVATAR_CONFIG.avatarId
        setConfig(cfg)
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
      setConfig((prev) => ({ ...prev, avatarId: item.id }))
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

  const activeItem = AVATAR_BY_ID.get(config.avatarId) || AVATAR_BY_ID.get(DEFAULT_AVATAR_CONFIG.avatarId)

  return (
    <div className="avstore">
      <div className="avstore-head">
        <div>
          <span className="avstore-kicker">
            <ShoppingBag size={14} /> Loja de Avatares 3D • {AVATAR_CATALOG.length} personagens exclusivos (zero repetidos)
          </span>
          <h2>Escolha seu Avatar Humanizado 3D</h2>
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
        {/* Coluna Esquerda: Preview 3D Exclusivo ao vivo */}
        <div className="avstore-preview-col">
          <button
            type="button"
            className="avstore-reset"
            onClick={() => setConfig({ ...DEFAULT_AVATAR_CONFIG })}
            title="Voltar ao padrão"
          >
            <RotateCcw size={14} /> Padrão
          </button>

          <div className="avstore-stage">
            <CustomAvatarSvg config={config} className="avstore-stage-svg" />
            <div className="avstore-stage-name">{ctx.user.name}</div>
            <div style={{ fontSize: 12, opacity: 0.9, fontWeight: 700, textAlign: 'center' }}>{activeItem?.name}</div>
          </div>

          <div className="avstore-bgs">
            <span>Troca rápida de pele (Grátis)</span>
            <div className="avstore-bg-dots">
              {BASE_SKINS.slice(0, 8).map((sk) => (
                <button
                  key={sk.id}
                  type="button"
                  title={sk.name}
                  className={'avstore-skin-dot' + (config.avatarId === sk.id ? ' on' : '')}
                  style={{ background: sk.color || '#d89b6e' }}
                  onClick={() => setConfig((prev) => ({ ...prev, avatarId: sk.id }))}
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

        {/* Coluna Direita: 6 Abas + Busca + Grade 100% Única */}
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
                placeholder="Buscar nos 80 avatares (ex.: Flamengo, Seleção, Moicano, Papai Noel, Médica)..."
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
                aria-label="Ordenar avatares"
              >
                <option value="default">Ordenar: Padrão</option>
                <option value="asc">Menor preço</option>
                <option value="desc">Maior preço</option>
              </select>
            </div>
          </div>

          {err && <div className="avstore-err">{err}</div>}

          {loading ? (
            <div className="avstore-loading">Carregando 80 avatares 3D exclusivos...</div>
          ) : items.length === 0 ? (
            <div className="avstore-loading">Nenhum avatar encontrado com esse filtro.</div>
          ) : (
            <div className="avstore-grid">
              {items.map((item) => {
                const isOwned = owned.has(item.id) || item.price === 0
                const isEquipped = config.avatarId === item.id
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
                      <CustomAvatarSvg config={config} previewOnly={item.id} />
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
              <CustomAvatarSvg config={{ ...config, avatarId: confirmItem.id }} previewOnly={confirmItem.id} />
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
