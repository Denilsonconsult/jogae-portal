import { useEffect, useRef, useState } from 'react'
import {
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Coins,
  Crown,
  DoorClosed,
  Glasses,
  Plus,
  RotateCcw,
  Scissors,
  Shirt,
  ShoppingCart,
  Smile,
  Star,
  Trash2,
  Undo2,
  UserRound,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { api } from './ui'
import {
  AVATAR_BY_ID,
  DEFAULT_AVATAR_CONFIG,
  LOOK_COUNT,
  tryOn,
  BG_BY_ID,
  BG_OPTIONS,
  HAIR_COLORS,
  KIT_AVATARS,
  MAIN_TABS,
  MODULAR_ITEMS,
  MODULAR_SLOTS,
  NEW_FREE_ITEMS,
  avatarForProfile,
  itemForProfile,
  defaultAvatarForGender,
  equippedItemIds,
  matchesProfile,
  sortCatalogItems,
} from './avatar-catalog.mjs'
import { AvatarFigure, ModularPreview, AvatarPortrait, avatarBackground } from './avatar-customizer.jsx'
import { looksForProfile } from './avatar-looks.mjs'
import './avatar-store.css'

const fmt = (n) => Number(n || 0).toLocaleString('pt-BR')
const icons = {
  especial: Star,
  rosto: Smile,
  cabelo: Scissors,
  camisas: Shirt,
  chapeus: Crown,
  acessorios: Glasses,
}
const filters = {
  especial: [
    ['todos', 'Todos'],
    ['looks', 'Looks'],
    ['free', 'Novos grátis'],
    ['novos', 'Novidades'],
    ['retratos', 'Retratos'],
    ['destaques', 'Destaques'],
    ['brasil', 'Brasil'],
    ['mundo', 'Mundo'],
    ['times', 'Times'],
    ['vip', 'VIP'],
  ],
  rosto: [
    ['skin', 'Pele'],
    ['face', 'Rostos do mundo'],
    ['body', 'Corpo'],
    ['faceShape', 'Formato'],
    ['eyes', 'Olhos'],
    ['brows', 'Sobrancelhas'],
    ['ink', 'Tatuagem facial'],
    ['makeup', 'Maquiagem', 'f'],
    ['bg', 'Fundo'],
  ],
  camisas: [
    ['jersey', 'Times'],
    ['polo', 'Polos'],
    ['tank', 'Regatas'],
    ['casual', 'Casuais'],
    ['pants', 'Calças'],
    ['bermuda', 'Bermudas', 'm'],
    ['shorts', 'Shorts', 'f'],
    ['skirt', 'Saias', 'f'],
    ['dress', 'Vestidos', 'f'],
    ['jumpsuit', 'Macacões'],
    ['beach', 'Praia'],
    ['pool', 'Piscina'],
    ['surf', 'Surfe'],
    ['intimates', 'Íntimas'],
    ['sneakers', 'Tênis'],
    ['sandals', 'Sandálias'],
    ['formal', 'Sapatos'],
  ],
  acessorios: [
    ['glasses', 'Óculos'],
    ['neck', 'Colares'],
    ['watch', 'Relógios'],
    ['bracelet', 'Pulseiras'],
    ['earrings', 'Brincos'],
    ['tattoo', 'Tatuagens'],
    ['hand', 'Mão e Asas'],
  ],
}
const hairGroups = [
  ['all', 'Todos os cabelos'],
  [
    'afro',
    'Afros e Black Power',
    [
      'black',
      'afro',
      'risco',
      'esponja',
      'falcao',
      'flat',
      'puffs',
      'nuvem',
      'abacaxi',
      'bantu',
      'textura',
      'curtinho',
      'twists',
      'ondas360',
    ],
  ],
  [
    'curl',
    'Cachos e ondas',
    [
      'degrade',
      'cortina',
      'surfista',
      'esponja',
      'nuvem',
      'bico',
      'cachos',
      'long',
      'cacheado',
      'diva',
      'espiral',
      'ondas',
      'caracois',
      'vintage',
    ],
  ],
  [
    'short',
    'Curtos',
    [
      'short',
      'spiky',
      'degrade',
      'cesar',
      'militar',
      'risco',
      'ondas360',
      'social',
      'textura',
      'pixie',
      'curtinho',
      'caracois',
      'bob',
      'ondas',
    ],
  ],
  [
    'braid',
    'Tranças e locs',
    ['cleopatra', 'twists', 'nago', 'raiz', 'locs', 'trancas', 'boxeadora', 'coroa', 'bobTrancas'],
  ],
  ['wig', 'Perucas'],
]
function hairMatches(id, filter) {
  if (filter === 'all') return true
  if (filter === 'wig') return id.startsWith('wig_')
  const key =
    { hair_new_m_ondas: 'ondas360', hair_new_m_franja: 'cachos', hair_new_f_bob: 'bobTrancas' }[id] ||
    id.split('_').at(-1)
  return hairGroups.find(([group]) => group === filter)?.[2].includes(key)
}

const slotForTab = { cabelo: 'hair', chapeus: 'hat' }
const clearSlots = Object.fromEntries(
  MODULAR_SLOTS.filter((slot) => DEFAULT_AVATAR_CONFIG[slot].endsWith('_none')).map((slot) => [
    slot,
    DEFAULT_AVATAR_CONFIG[slot],
  ]),
)
clearSlots.hair = 'hair_none'
const backgrounds = BG_OPTIONS.map((item, order) => ({ ...item, slot: 'bg', price: 0, order }))
const label = (config) => AVATAR_BY_ID.get(config.mode === 'kit' ? config.avatarId : config.body)?.name
const sortOptions = [
  ['newest', 'Destaques primeiro'],
  ['az', 'Nome A a Z'],
  ['za', 'Nome Z a A'],
  ['oldest', 'Mais antigos'],
  ['price_asc', 'Menor preço'],
  ['price_desc', 'Maior preço'],
]

function Popup({ title, busy, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      className="av-popup"
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        e.stopPropagation()
        if (!busy) onClose()
      }}
    >
      <header>
        <h3>{title}</h3>
        <button type="button" onClick={onClose} disabled={busy} aria-label="Fechar">
          <X size={18} />
        </button>
      </header>
      {children}
    </dialog>
  )
}

function BuyConfirm({ items, draft, balance, total, busy, error, onClose, onConfirm, onShop }) {
  const enough = balance >= total
  return (
    <Popup title="Guardar no seu armário" busy={busy} onClose={onClose}>
      <div className="av-purchase">
        <AvatarPortrait config={draft} mode="full" />
        <ul>
          {items.map((item) => (
            <li key={item.id}>
              <span>{item.name}</span>
              <strong>{fmt(item.price)}</strong>
            </li>
          ))}
        </ul>
      </div>
      <p className="av-total">
        Valor total <strong>{fmt(total)} fichas</strong>
      </p>
      <p className="av-total">
        Seu saldo <strong className={enough ? '' : 'av-alert'}>{fmt(balance)} fichas</strong>
      </p>
      {!enough && <p className="av-alert">Faltam {fmt(total - balance)} fichas.</p>}
      {error && (
        <p className="av-alert" role="alert">
          {error}
        </p>
      )}
      <footer>
        <button type="button" onClick={onClose} disabled={busy}>
          Voltar
        </button>
        <button type="button" className="av-primary" onClick={enough ? onConfirm : onShop} disabled={busy}>
          {enough ? (busy ? 'Salvando…' : 'Confirmar e vestir') : 'Ir à loja de fichas'}
        </button>
      </footer>
    </Popup>
  )
}

function Looks({ looks, needsBuy, busy, error, onClose, onLoad, onSave, onBuy }) {
  const [removing, setRemoving] = useState(null)
  return (
    <Popup title="Meus visuais" busy={busy} onClose={onClose}>
      <p>Escolha um visual para experimentar ou uma vaga para salvar a combinação atual.</p>
      <div className="av-slots">
        {Array.from({ length: LOOK_COUNT }, (_, slot) => {
          const config = looks[slot]
          const name = 'Visual ' + (slot + 1)
          return (
            <div className="av-slot" key={slot}>
              {config ? (
                <>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onLoad(config)}
                    title={'Experimentar ' + name}
                  >
                    <AvatarPortrait mode="full" config={config} />
                    {name}
                  </button>
                  <button
                    type="button"
                    className="av-clear"
                    disabled={busy}
                    aria-label={'Excluir ' + name}
                    onClick={() => setRemoving(slot)}
                  >
                    <Trash2 size={14} />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={busy || needsBuy}
                  aria-label={'Salvar ' + name}
                  onClick={() => onSave(slot)}
                >
                  <Plus size={22} />
                  Salvar {slot + 1}
                </button>
              )}
            </div>
          )
        })}
      </div>
      {removing !== null ? (
        <footer>
          <strong>Excluir visual {removing + 1}?</strong>
          <button type="button" disabled={busy} onClick={() => setRemoving(null)}>
            Cancelar
          </button>
          <button
            type="button"
            disabled={busy}
            className="av-delete"
            onClick={() => {
              onSave(removing, true)
              setRemoving(null)
            }}
          >
            Excluir
          </button>
        </footer>
      ) : (
        needsBuy && (
          <footer>
            <strong>Compre as peças para salvar.</strong>
            <button type="button" onClick={onBuy} className="av-primary">
              Ver compra
            </button>
          </footer>
        )
      )}
      {error && (
        <p className="av-alert" role="alert">
          {error}
        </p>
      )}
    </Popup>
  )
}

// Monte as camadas dos looks só quando estiverem próximas da área visível.
function LookPreview({ config }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      root: ref.current.closest('.ludi-grid'),
      rootMargin: '0px 80%',
    })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return (
    <span className="av-look-preview" ref={ref}>
      {visible && <AvatarFigure config={config} />}
    </span>
  )
}

function Card({ item, draft, owned, onSelect, onRemove }) {
  const active =
    item.slot === 'look'
      ? JSON.stringify(draft) === JSON.stringify(item.config)
      : item.slot === 'kit'
        ? draft.mode === 'kit' && item.id === draft.avatarId
        : (item.slot === 'bg' || draft.mode === 'custom') && draft[item.slot] === item.id
  const canRemove = item.slot === 'kit' || (clearSlots[item.slot] && clearSlots[item.slot] !== item.id)
  return (
    <div className={'ludi-card' + (owned ? ' is-owned' : '') + (active ? ' is-equipped' : '')}>
      <button
        type="button"
        className="av-try"
        title={item.name}
        aria-label={item.name}
        aria-pressed={active}
        onClick={() => onSelect(item)}
      >
        <span className="ludi-card-art">
          {item.slot === 'look' ? (
            <LookPreview config={item.config} />
          ) : item.slot === 'kit' ? (
            <img loading="lazy" decoding="async" alt="" src={item.img} />
          ) : item.slot === 'bg' ? (
            <span className="av-background" style={{ background: avatarBackground(item) }} />
          ) : (
            <ModularPreview item={item} config={draft} />
          )}
        </span>
        <span className="av-name">{item.name}</span>
        <span className="av-price">
          {owned ? (
            'No seu armário'
          ) : (
            <>
              <Coins size={15} />
              {fmt(item.price)}
            </>
          )}
        </span>
      </button>
      {active &&
        (canRemove ? (
          <button
            type="button"
            className="av-clear"
            title={'Tirar ' + item.name}
            onClick={() => onRemove(item)}
          >
            <X size={16} />
          </button>
        ) : (
          <span className="av-check">
            <Check size={15} />
          </span>
        ))}
    </div>
  )
}

function Shelf({ items, draft, owns, onSelect, onRemove, onStore }) {
  const grid = useRef(null)
  const [edge, setEdge] = useState({ first: true, last: false })
  useEffect(() => {
    const el = grid.current
    if (!el) return
    function update() {
      const first = el.scrollLeft < 1
      const last = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1
      setEdge((old) => (old.first === first && old.last === last ? old : { first, last }))
    }
    const observer = new ResizeObserver(update)
    observer.observe(el)
    el.addEventListener('scroll', update)
    update()
    return () => {
      observer.disconnect()
      el.removeEventListener('scroll', update)
    }
  }, [items.length])

  function scroll(direction) {
    const el = grid.current
    const step = el.children[6]?.offsetLeft - el.children[0].offsetLeft
    el.scrollBy({ left: direction * (step || el.clientWidth), behavior: 'smooth' })
  }
  if (!items.length)
    return (
      <div className="av-empty">
        <p>Seu armário ainda não tem peças desta seleção.</p>
        <button type="button" onClick={onStore}>
          Ver na loja
        </button>
      </div>
    )
  return (
    <>
      <div className="ludi-grid" ref={grid}>
        {items.map((item) => (
          <Card
            key={item.id}
            item={item}
            draft={draft}
            owned={owns(item)}
            onSelect={onSelect}
            onRemove={onRemove}
          />
        ))}
      </div>
      <div className="av-pager">
        <button type="button" aria-label="Itens anteriores" disabled={edge.first} onClick={() => scroll(-1)}>
          <ChevronLeft size={20} />
        </button>
        <span>
          {items.length} {items.length === 1 ? 'item' : 'itens'}
          {items.length > 6 && ' · deslize para o lado'}
        </span>
        <button type="button" aria-label="Próximos itens" disabled={edge.last} onClick={() => scroll(1)}>
          <ChevronRight size={20} />
        </button>
      </div>
    </>
  )
}

export function AvatarStore({ ctx, go, initialMode }) {
  const [state, setState] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [retry, setRetry] = useState(0)
  const [mode, setMode] = useState(initialMode === 'wardrobe' ? 'wardrobe' : 'store')
  const [tab, setTab] = useState('especial')
  const [filter, setFilter] = useState('todos')
  const [hairGroup, setHairGroup] = useState('all')
  const [sort, setSort] = useState('newest')
  const [zoom, setZoom] = useState(false)
  const [draft, setDraft] = useState(null)
  const [history, setHistory] = useState([])
  const [dialog, setDialog] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const timer = useRef(null)
  const filterBar = useRef(null)
  useEffect(() => {
    const bar = filterBar.current
    const active = bar?.querySelector('[aria-pressed="true"]')
    if (!active) return
    bar.scrollLeft = active.offsetLeft + active.offsetWidth / 2 - bar.clientWidth / 2
  }, [tab, filter, mode])

  useEffect(() => {
    const controller = new AbortController()
    api('avatars', undefined, controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return
        setState(res)
        setDraft(avatarForProfile(res.config, res.gender))
      })
      .catch((err) => {
        if (!controller.signal.aborted) setLoadError(err.message)
      })
    return () => {
      controller.abort()
      clearTimeout(timer.current)
    }
  }, [retry])

  function flash(message) {
    clearTimeout(timer.current)
    setToast(message)
    timer.current = setTimeout(() => setToast(''), 2800)
  }

  if (!state || !draft)
    return (
      <div className="ludi-stage av-loading" role="status">
        {loadError || 'Carregando avatares…'}
        {loadError && (
          <button
            type="button"
            onClick={() => {
              setLoadError('')
              setRetry((n) => n + 1)
            }}
          >
            Tentar novamente
          </button>
        )}
      </div>
    )

  const { gender, balance, looks = [] } = state
  const wardrobe = mode === 'wardrobe'
  const owned = new Set(state.owned)
  const owns = (item) => !item.price || owned.has(item.id)
  const newItems = equippedItemIds(draft)
    .map((id) => AVATAR_BY_ID.get(id))
    .filter((item) => item && !owns(item))
    .map((item) => itemForProfile(item, gender))
  const total = newItems.reduce((sum, item) => sum + item.price, 0)
  const hasChanges =
    JSON.stringify(draft) !== JSON.stringify(avatarForProfile(state.config, gender)) ||
    !ctx.user?.avatarConfig
  const subFilters = filters[tab]?.filter(
    ([id, , profile]) => (!profile || profile === gender) && (id !== 'retratos' || wardrobe),
  )
  const slot = slotForTab[tab] || filter

  function inSection(item) {
    if (tab === 'especial') {
      if (filter === 'free') return true
      if (item.category === 'retratos' && !wardrobe) return false
      if (filter === 'destaques') return item.special
      return filter === 'todos' || item.category === filter
    }
    if (tab === 'cabelo') return item.slot === 'hair' && hairMatches(item.id, hairGroup)
    if (tab === 'camisas') return item.sub === filter
    return item.slot === slot || (slot === 'hand' && item.slot === 'extra')
  }

  function sectionItems() {
    if (filter === 'free') return NEW_FREE_ITEMS
    if (filter === 'looks') return looksForProfile(gender, owned)
    if (tab === 'especial') return KIT_AVATARS
    return slot === 'bg' ? backgrounds : MODULAR_ITEMS
  }
  const items = sortCatalogItems(
    sectionItems()
      .filter((item) => matchesProfile(item, gender) && inSection(item) && (!wardrobe || owns(item)))
      .map((item) => itemForProfile(item, gender)),
    sort,
  )

  function change(next) {
    if (busy || JSON.stringify(next) === JSON.stringify(draft)) return
    setHistory((prev) => [...prev.slice(-49), draft])
    setDraft(next)
  }

  function undo() {
    if (!history.length) return
    const previous = history.at(-1)
    if (wardrobe && equippedItemIds(previous).some((id) => !owns(AVATAR_BY_ID.get(id)))) {
      switchMode('store')
    }
    setDraft(previous)
    setHistory((prev) => prev.slice(0, -1))
  }

  function clear() {
    change({
      ...defaultAvatarForGender(gender),
      mode: 'custom',
      body: owns(AVATAR_BY_ID.get(draft.body)) ? draft.body : defaultAvatarForGender(gender).body,
      skin: draft.skin,
      face: owns(AVATAR_BY_ID.get(draft.face)) ? draft.face : 'face_none',
      faceShape: owns(AVATAR_BY_ID.get(draft.faceShape)) ? draft.faceShape : 'face_oval',
      eyes: owns(AVATAR_BY_ID.get(draft.eyes)) ? draft.eyes : 'eye_brown',
      hair: 'hair_none',
      bg: draft.bg,
    })
    setZoom(false)
  }

  function selectFilter(key) {
    setFilter(key)
    if (['body', 'watch', 'bracelet', 'tattoo', 'hand'].includes(key) || tab === 'camisas') setZoom(false)
  }

  function select(item) {
    if (item.slot === 'look') {
      change(item.config)
      setZoom(false)
    } else if (item.slot === 'kit') {
      change({ ...draft, mode: 'kit', avatarId: item.id })
      setZoom(false)
    } else {
      change(item.slot === 'bg' ? { ...draft, bg: item.id } : tryOn(draft, item))
    }
  }

  function remove(item) {
    if (item.slot === 'kit') change({ ...draft, mode: 'custom' })
    else change({ ...draft, [item.slot]: clearSlots[item.slot] })
  }

  function selectTab(id) {
    setTab(id)
    setHairGroup('all')
    setFilter(filters[id]?.[0][0] || '')
    if (id !== 'especial' && draft.mode === 'kit') change({ ...draft, mode: 'custom' })
    if (id !== 'cabelo' && id !== 'chapeus' && id !== 'rosto') setZoom(false)
  }

  function switchMode(next) {
    if (next === 'wardrobe') {
      // A prova de peças da loja não deve deixar compras invisíveis no armário.
      const config = { ...draft }
      const starter = defaultAvatarForGender(gender)
      for (const slot of ['avatarId', ...MODULAR_SLOTS]) {
        if (!owns(AVATAR_BY_ID.get(config[slot]))) config[slot] = clearSlots[slot] || starter[slot]
      }
      change(config)
    }
    setMode(next)
    if (filter === 'retratos' && next === 'store') setFilter('todos')
  }

  function modal(name) {
    setDialog(name)
    setError('')
  }

  async function saveLook(slot, remove = false) {
    setBusy(true)
    setError('')
    try {
      const res = await api('avatars/looks', { slot, config: remove ? null : draft })
      setState(res)
      if (!remove) {
        modal('')
        flash('Visual ' + (slot + 1) + ' salvo.')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function wear() {
    const buying = total > 0
    if (buying && dialog !== 'buy') return modal('buy')
    setBusy(true)
    setError('')
    try {
      const res = buying
        ? await api('avatars/buy', { items: newItems.map((item) => item.id), confirm: total, config: draft })
        : await api('avatars/equip', { config: draft })
      setState(res)
      setDraft(avatarForProfile(res.config, res.gender))
      modal('')
      await ctx.refresh?.()
      flash(buying ? 'Compra concluída e visual equipado.' : 'Visual equipado.')
    } catch (err) {
      if (buying) setError(err.message)
      else flash(err.message)
    } finally {
      setBusy(false)
    }
  }

  const currentName = label(draft)
  const savedCount = looks.filter(Boolean).length
  return (
    <section
      className={'ludi-stage ' + (wardrobe ? 'is-wardrobe' : 'is-store')}
      aria-label={wardrobe ? 'Meu armário' : 'Loja de avatares'}
    >
      <div className="av-header">
        <div className="av-gender">
          <UserRound size={15} />
          {gender === 'f' ? 'Feminino' : 'Masculino'}
        </div>
        <button type="button" className="av-looks" onClick={() => modal('looks')} disabled={busy}>
          <Bookmark size={16} />
          Meus visuais{' '}
          <span>
            {savedCount}/{LOOK_COUNT}
          </span>
        </button>
        <div className="av-balance">
          <Coins size={16} />
          {fmt(balance)}
          <span>fichas</span>
        </div>
      </div>
      <div className="ludi-main-grid">
        <aside className="ludi-left" aria-label="Prévia do avatar">
          <div className="av-workspace">
            <div className="av-tools">
              <button type="button" title="Tirar tudo" onClick={clear} disabled={busy}>
                <RotateCcw size={18} />
                <span>Tirar tudo</span>
              </button>
              <button type="button" title="Desfazer" onClick={undo} disabled={!history.length || busy}>
                <Undo2 size={18} />
                <span>Desfazer</span>
              </button>
              <button
                type="button"
                title={zoom ? 'Corpo inteiro' : 'Ampliar rosto'}
                onClick={() => setZoom(!zoom)}
              >
                {zoom ? <ZoomOut size={18} /> : <ZoomIn size={18} />}
                <span>{zoom ? 'Reduzir' : 'Ampliar'}</span>
              </button>
            </div>
            <div className="av-badge">
              <div
                className="av-portrait"
                style={{ background: avatarBackground(BG_BY_ID.get(draft.bg) || BG_OPTIONS[0]) }}
              >
                <span className="av-level" title={'Nível ' + (ctx.user?.level || 1)}>
                  {ctx.user?.level || 1}
                </span>
                <AvatarFigure config={draft} mode={zoom ? 'head' : 'full'} />
              </div>
              <span className="av-current" title={currentName}>
                {currentName}
              </span>
              <button
                type="button"
                className={'av-apply ' + (total ? 'is-buy' : '')}
                disabled={busy || (!total && !hasChanges)}
                onClick={wear}
              >
                {busy
                  ? 'Salvando…'
                  : total
                    ? 'COMPRAR · ' + fmt(total)
                    : hasChanges
                      ? 'USAR AVATAR'
                      : 'EQUIPADO'}
              </button>
            </div>
          </div>
          <div className="av-modes" role="group" aria-label="Loja e armário">
            <button
              type="button"
              aria-pressed={!wardrobe}
              title="Abrir Loja"
              onClick={() => switchMode('store')}
            >
              <ShoppingCart size={20} />
              Loja
            </button>
            <button
              type="button"
              aria-pressed={wardrobe}
              title="Abrir Meu Armário"
              onClick={() => switchMode('wardrobe')}
            >
              <DoorClosed size={20} />
              Armário
            </button>
          </div>
        </aside>
        <div className="ludi-right">
          <div className="av-top">
            <label className="av-sort" title={sortOptions.find(([key]) => key === sort)[1]}>
              ORDENAR <ChevronDown size={15} />
              <select aria-label="Ordenar" value={sort} onChange={(e) => setSort(e.target.value)}>
                {sortOptions.map(([id, title]) => (
                  <option key={id} value={id}>
                    {title}
                  </option>
                ))}
              </select>
            </label>
            <div className="av-tabs" role="tablist" aria-label="Categorias">
              {MAIN_TABS.map(({ id, label }, index) => {
                const Icon = icons[id]
                return (
                  <button
                    key={id}
                    role="tab"
                    type="button"
                    title={label}
                    aria-selected={tab === id}
                    tabIndex={tab === id ? 0 : -1}
                    aria-controls="av-panel"
                    id={'av-tab-' + id}
                    onKeyDown={(event) => {
                      const count = MAIN_TABS.length
                      const next = {
                        ArrowRight: (index + 1) % count,
                        ArrowLeft: (index + count - 1) % count,
                        Home: 0,
                        End: count - 1,
                      }[event.key]
                      if (next === undefined) return
                      event.preventDefault()
                      event.currentTarget.parentElement.children[next].focus()
                      selectTab(MAIN_TABS[next].id)
                    }}
                    onClick={() => selectTab(id)}
                  >
                    <Icon size={23} fill={id === 'especial' ? '#ffcb36' : 'none'} />
                    {label}
                  </button>
                )
              })}
            </div>
          </div>
          <div className="ludi-shelf" id="av-panel" role="tabpanel" aria-labelledby={'av-tab-' + tab}>
            {subFilters && (
              <div className="av-section-nav">
                <div ref={filterBar} className="av-filters" role="group" aria-label="Filtrar itens">
                  {subFilters.map(([key, title]) => (
                    <button
                      type="button"
                      key={key}
                      aria-pressed={filter === key}
                      onClick={() => selectFilter(key)}
                    >
                      {title}
                    </button>
                  ))}
                </div>
                <label className="av-all-filters">
                  {tab === 'camisas' ? 'Roupas e calçados' : 'Categorias'} <ChevronDown size={14} />
                  <select
                    aria-label="Escolher categoria"
                    value={filter}
                    onChange={(event) => selectFilter(event.target.value)}
                  >
                    {subFilters.map(([key, title]) => (
                      <option key={key} value={key}>
                        {title}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}
            {tab === 'cabelo' && (
              <div className="av-section-nav">
                <div className="av-colors" role="group" aria-label="Cor do cabelo">
                  {HAIR_COLORS.map((hc) => (
                    <button
                      type="button"
                      key={hc.id}
                      style={{ background: hc.hex }}
                      title={hc.name}
                      aria-pressed={draft.hairColor === hc.id}
                      onClick={() => change({ ...draft, mode: 'custom', hairColor: hc.id })}
                    />
                  ))}
                </div>
                <label className="av-all-filters">
                  {hairGroups.find(([key]) => key === hairGroup)[1]} <ChevronDown size={14} />
                  <select
                    aria-label="Estilo de cabelo"
                    value={hairGroup}
                    onChange={(e) => setHairGroup(e.target.value)}
                  >
                    {hairGroups.map(([key, title]) => (
                      <option key={key} value={key}>
                        {title}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}
            <Shelf
              key={[tab, filter, mode, sort, hairGroup].join('-')}
              items={items}
              draft={draft}
              owns={owns}
              onSelect={select}
              onRemove={remove}
              onStore={() => switchMode('store')}
            />
          </div>
        </div>
      </div>
      {toast && (
        <div className="av-toast" role="status">
          {toast}
        </div>
      )}
      {dialog === 'looks' && (
        <Looks
          looks={looks}
          needsBuy={total > 0}
          busy={busy}
          error={error}
          onClose={() => modal('')}
          onSave={saveLook}
          onBuy={() => modal('buy')}
          onLoad={(cfg) => {
            change(avatarForProfile(cfg, gender))
            setZoom(false)
            modal('')
          }}
        />
      )}
      {dialog === 'buy' && (
        <BuyConfirm
          draft={draft}
          balance={balance}
          total={total}
          items={newItems}
          busy={busy}
          error={error}
          onClose={() => modal('')}
          onConfirm={wear}
          onShop={() => {
            modal('')
            if (go) go('loja')
            else ctx.open?.('loja')
          }}
        />
      )}
    </section>
  )
}

export default AvatarStore
