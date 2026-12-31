import { OnlineList, Invitations, usePresence } from './social'
import { Component, lazy, Suspense, useState, useRef, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { CircleHelp, X, ArrowUp } from 'lucide-react'
import { api, Logo, Rules, Modal } from './ui'
import { Header, Catalog, Ranking, Tournaments } from './home'
import { Profile, Player } from './profile'
import { Offer, Audience } from './spectator'
import { byId, hasLobby, isCardGame } from './data.mjs'
import { Room, Account, HistoryList, Help } from './forms'
import { Shop } from './shop'
import { Blocks } from './moderation'
import { Match } from './match'
import { Lobbies, DailyBonus } from './lobbies'
import { OfferPopup, OffersAdmin } from './offers'
import { VipClubModal, MissionsModal } from './club-suite'
import { AuthGate } from './auth-gate'
import '@fontsource-variable/nunito'
import '@fontsource-variable/plus-jakarta-sans'
import './style.css'
import './match.css'
import './additions.css'
import './tables.css'
import './social.css'
import './club.css'
import './lobbies.css'
import './refine.css'
import './game-panel.css'
import './card-halls.css'

const AvatarStore = lazy(() => import('./avatar-store'))
const VideoSlotsRoom = lazy(() => import('./videoslots-room'))

function route() {
  const hash = location.hash.slice(1)
  if (hash.startsWith('salas/')) return 'salas'
  if (hash.startsWith('videoslots/')) return 'videoslots'
  return ['jogos', 'salas', 'ranking', 'torneios', 'ofertas-admin', 'videoslots'].includes(hash) ? hash : 'inicio'
}
function lobbyRoute() {
  const [, id, hall] = location.hash.split('/')
  return [
    Object.hasOwn(byId, id) && hasLobby(byId[id]) ? id : 'tranca',
    hall && /^[a-z-]{1,32}$/.test(hall) ? hall : 'aracaju',
  ]
}
const initialUser = { favorites: [], points: 0, wins: 0, name: 'Visitante', avatar: 0 }
function App() {
  const [page, setPage] = useState(route)
  const [rankId, setRankId] = useState('')
  const [lobbyGame, setLobbyGame] = useState(() => lobbyRoute()[0])
  const [lobbyHall, setLobbyHall] = useState(() => lobbyRoute()[1])
  const [needGate, setNeedGate] = useState(false)
  const [activeOffers, setActiveOffers] = useState([])
  const [showOfferPopup, setShowOfferPopup] = useState(false)
  const [filter, setFilter] = useState('Todos')
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState(null)
  const [user, setUser] = useState(initialUser)
  const [match, setMatch] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [offline, setOffline] = useState(false)
  const [notice, setNotice] = useState('')
  const [rejoin, setRejoin] = useState('')
  const timer = useRef()
  const working = useRef(false)
  const notify = (m) => {
    clearTimeout(timer.current)
    setNotice(m)
    timer.current = setTimeout(() => setNotice(''), 3200)
  }
  async function refresh() {
    try {
      const u = await api('me')
      setUser(u)
      setOffline(false)
      if (u?.login) {
        localStorage.setItem('jogae_mode', 'official')
        setNeedGate(false)
      }
      return u
    } catch (e) {
      setOffline(true)
    }
  }
  function requireAccess() {
    return Boolean(user.id)
  }
  async function reloadOffers(autoOpen = false) {
    try {
      const res = await api('offers/active')
      const list = res?.offers || []
      setActiveOffers(list)
      if (
        autoOpen &&
        list.some((o) => o.showPopup) &&
        !sessionStorage.getItem('jogae_offer_seen') &&
        location.hash !== '#ofertas-admin'
      ) {
        sessionStorage.setItem('jogae_offer_seen', '1')
        setShowOfferPopup(true)
      }
    } catch {}
  }
  useEffect(() => {
    refresh().then((u) => {
      if (u?.demo) reloadOffers(false)
      const invite = new URLSearchParams(location.search).get('sala')?.toUpperCase().trim()
      if (u && invite && /^[A-Z2-9]{6}$/.test(invite)) {
        history.replaceState({}, '', location.pathname + location.hash)
        open('convite', invite)
        return
      }
      const previous = sessionStorage.getItem('room')
      if (previous && u)
        api('match/' + previous)
          .then((r) => {
            if (r.state?.winner === undefined) setRejoin(r.code)
          })
          .catch(() => sessionStorage.removeItem('room'))
    })
    function navigate() {
      if (route() === 'salas') {
        const [id, h] = lobbyRoute()
        setLobbyGame(id)
        setLobbyHall(h)
      }
      go(route(), 'Todos', true)
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  function close() {
    setError('')
    setModal(null)
  }
  function open(type, id) {
    if (type === 'closet') {
      type = 'avatares'
      id = 'wardrobe'
    }
    if (!user.demo && ['ofertas', 'bonus', 'loja', 'vip'].includes(type)) {
      notify('As fichas de teste estão desativadas.')
      return
    }
    if (type === 'ofertas') {
      reloadOffers(false)
      setShowOfferPopup(true)
      return
    }
    setError('')
    setModal({ type, id })
  }
  function go(p, category = 'Todos', pop = false) {
    if (!pop && location.hash !== '#' + p && !(p === 'salas' && route() === 'salas'))
      history.pushState({}, '', '#' + p)
    close()
    setQuery('')
    setFilter(category)
    setPage(p)
    setRankId('')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  function search(q) {
    setQuery(q)
    setFilter('Todos')
    if (q) window.scrollTo({ top: 0, behavior: 'instant' })
  }
  async function run(task) {
    if (working.current) return
    setError('')
    working.current = true
    setBusy(true)
    try {
      await task()
    } catch (e) {
      if (modal) setError(e.message)
      else notify(e.message)
    } finally {
      setBusy(false)
      working.current = false
    }
  }
  const enter = async (req, quickTable) => {
    const m = await req
    if (m.offer) {
      open('stake', m)
      return
    }
    close()
    setRejoin('')
    setMatch(quickTable ? { ...m, quickTable } : m)
    sessionStorage.setItem('room', m.code)
  }
  const presence = usePresence(
    user.id,
    match?.code,
    modal?.type === 'online' || Boolean(match?.invite),
    page === 'salas' ? lobbyHall : null,
    page === 'salas' ? lobbyGame : null,
  )
  useEffect(() => {
    if (page === 'salas') history.replaceState({}, '', '#salas/' + lobbyGame + '/' + lobbyHall)
  }, [page, lobbyGame, lobbyHall])
  const ctx = {
    inMatch: !!match,
    accessMenu: () => setNeedGate(true),
    publicJoin: (ref) => run(() => enter(api('tables/' + ref + '/join', {}))),
    presence,
    page,
    query,
    user,
    filter,
    rankId,
    lobbyGame,
    setLobbyGame,
    lobbyHall,
    setLobbyHall,
    openLobby: (gameId, hallId) => {
      if (!requireAccess()) return
      if (gameId) setLobbyGame(gameId)
      if (hallId) setLobbyHall(hallId)
      go('salas')
    },
    setRoom: (m) => {
      if (m.offer) {
        open('stake', m)
        return
      }
      close()
      setRejoin('')
      setMatch(m)
      sessionStorage.setItem('room', m.code)
    },
    setError: (msg) => notify(msg),
    busy,
    notify,
    go,
    search,
    setFilter,
    open,
    close,
    refresh,
    reloadOffers: () => reloadOffers(false),
    room: (id, join = false, pairs = false, only = null, variant) => {
      if (!requireAccess()) return
      setError('')
      setModal({ type: 'sala', id, join, pairs, only, variant })
    },
    ranking: (id) => {
      go('ranking')
      setRankId(id)
    },
    favorite: (id) =>
      run(async () => {
        const p = await api('favorite', { id })
        setUser(p)
        notify(p.favorites.includes(id) ? 'Jogo adicionado aos favoritos.' : 'Jogo removido dos favoritos.')
      }),
    save: (path, data) =>
      run(async () => {
        setUser(await api(path, data))
        close()
        notify(
          path === 'password'
            ? 'Senha alterada. Os outros aparelhos foram desconectados.'
            : path === 'profile'
              ? 'Perfil atualizado.'
              : data.mode === 'register'
                ? 'Conta criada. Progresso salvo!'
                : 'Você entrou na conta.',
        )
      }),
    logout: (everywhere = false) =>
      run(async () => {
        await api(everywhere === true ? 'logout-all' : 'logout', {})
        localStorage.removeItem('jogae_mode')
        sessionStorage.removeItem('room')
        setMatch(null)
        setRejoin('')
        close()
        await refresh()
        notify('Você saiu da conta.')
      }),
    playNow: (id, quickTable) => {
      if (!requireAccess()) return
      if (id === 'videoslots') return go('videoslots')
      return run(() => enter(api('match', { id }), quickTable))
    },
    start: (id, invite = false, only = null, pairs = false, variant, hall = null, stake = 0) => {
      if (!requireAccess()) return
      if (!invite && id === 'videoslots') return go('videoslots')
      if (!invite && isCardGame(byId[id])) return ctx.openLobby(id)
      return run(() => enter(api('match', { id, invite, only, pairs, variant, hall, stake })))
    },
    join: (code, confirmStake) => {
      if (!requireAccess()) return
      return run(() => enter(api('match/' + code + '/join', { confirmStake })))
    },
    leave: () => {
      setMatch(null)
      sessionStorage.removeItem('room')
      refresh()
    },
  }
  let content
  switch (modal?.type) {
    case 'convite':
      content = (
        <div className="modalpad">
          <h2>Convite para jogar</h2>
          <p>
            Você recebeu um convite para a sala <b>{modal.id}</b>. O anfitrião precisa aprovar sua entrada.
          </p>
          <button className="primary" disabled={busy} onClick={() => ctx.join(modal.id)}>
            Pedir entrada
          </button>
        </div>
      )
      break
    case 'stake':
      content = <Offer ctx={ctx} offer={modal.id} />
      break
    case 'assistir':
      content = <Audience reference={modal.id} />
      break
    case 'player':
      content = <Player ctx={ctx} id={modal.id} />
      break
    case 'online':
      content = <OnlineList ctx={ctx} />
      break
    case 'loja':
      content = <Shop ctx={ctx} initial={modal.id === 2 ? 2 : 0} offer={modal.id?.offer} />
      break
    case 'avatares':
      content = (
        <Suspense fallback={<p role="status">Carregando avatares…</p>}>
          <AvatarStore ctx={ctx} initialMode={modal.id} />
        </Suspense>
      )
      break
    case 'videoslots':
      content = (
        <Suspense fallback={<p role="status">Carregando Sala de 240 VideoSlots…</p>}>
          <VideoSlotsRoom ctx={ctx} onClose={close} />
        </Suspense>
      )
      break
    case 'vip':
      content = <VipClubModal ctx={ctx} />
      break
    case 'missoes':
      content = <MissionsModal ctx={ctx} />
      break
    case 'bloqueados':
      content = <Blocks ctx={ctx} />
      break
    case 'sala':
      content = <Room ctx={ctx} modal={modal} />
      break
    case 'conta':
      content = <Account ctx={ctx} initial={modal.id} />
      break
    case 'perfil':
      content = <Profile ctx={ctx} initial={modal.id} />
      break
    case 'historico':
      content = <HistoryList ctx={ctx} />
      break
    case 'regras':
      content = <Rules id={modal.id} ctx={ctx} />
      break
    case 'bonus':
      content = <DailyBonus ctx={ctx} />
      break
    case 'ajuda':
      content = <Help />
      break
  }
  return (
    <>
      <Header ctx={ctx} />
      {page === 'videoslots' ? (
        <Suspense fallback={<div className="vs-viewport-shell"><p role="status" style={{ color: '#fff' }}>Carregando Sala de 240 VideoSlots…</p></div>}>
          <VideoSlotsRoom ctx={ctx} initialSlotId={location.hash.split('/')[1] || ''} onClose={() => go('inicio')} />
        </Suspense>
      ) : (
      <>
      <main className="wrap">
        {!match && !modal && <Invitations ctx={ctx} />}
        {offline && (
          <div className="warning">
            Sem conexão com o servidor. <button onClick={refresh}>Reconectar</button>
          </div>
        )}
        {rejoin && (
          <div className="resume">
            <button onClick={() => run(() => enter(api('match/' + rejoin)))}>
              Retomar partida em andamento →
            </button>
            <button
              onClick={() => {
                sessionStorage.removeItem('room')
                setRejoin('')
              }}
              aria-label="Dispensar"
            >
              <X size={17} />
            </button>
          </div>
        )}
        {query || page === 'inicio' || page === 'jogos' ? (
          <Catalog ctx={ctx} />
        ) : page === 'salas' ? (
          user.id ? (
            <Lobbies ctx={ctx} />
          ) : null
        ) : page === 'torneios' ? (
          <Tournaments ctx={ctx} />
        ) : page === 'ofertas-admin' ? (
          <OffersAdmin ctx={ctx} />
        ) : (
          <Ranking ctx={ctx} />
        )}
      </main>
      <footer className="site-footer">
        <div className="wrap footer-grid">
          <div className="footer-brand">
            <Logo go={go} />
            <p>
              Seu clube gratuito de cartas, tabuleiro e bingo online em português. Reúna amigos nas salas ao
              vivo — fichas 100% virtuais, sem apostas em dinheiro real.
            </p>
          </div>
          <div className="footer-col">
            <h4>Seu perfil</h4>
            <ul className="footer-list">
              <li>
                <button type="button" onClick={() => open('online')}>
                  Ver jogadores online
                </button>
              </li>
              <li>
                <button type="button" onClick={() => open('avatares')}>
                  Loja de avatares
                </button>
              </li>
              <li>
                <button type="button" onClick={() => open('vip')}>
                  Clube VIP
                </button>
              </li>
              <li>
                <button type="button" onClick={() => open('missoes')}>
                  Missões e conquistas
                </button>
              </li>
              <li>
                <button type="button" onClick={() => open('historico')}>
                  Histórico
                </button>
              </li>
              <li>
                <button type="button" onClick={() => open('bonus')}>
                  Bônus diário
                </button>
              </li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Jogos</h4>
            <ul className="footer-list">
              <li>
                <button type="button" onClick={() => go('jogos', 'Cartas')}>
                  Jogos de cartas
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('jogos', 'Tabuleiro')}>
                  Jogos de tabuleiro
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('jogos', 'Bingo')}>
                  Jogos de bingo
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('jogos', 'Cassino')}>
                  Jogos de cassino
                </button>
              </li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Ajuda &amp; Comunidade</h4>
            <ul className="footer-list">
              <li>
                <button type="button" onClick={() => go('salas')}>
                  Salas multiplayer
                </button>
              </li>
              <li>
                <button type="button" onClick={() => open('loja')}>
                  Loja de fichas
                </button>
              </li>
              <li>
                <button type="button" onClick={() => open('ajuda')}>
                  Normas e privacidade
                </button>
              </li>
              <li>
                <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                  Voltar ao topo ↑
                </button>
              </li>
            </ul>
          </div>
        </div>
      </footer>
      </>
      )}
      {modal && (
        <Modal
          extra={
            modal.type === 'loja'
              ? 'store'
              : ['perfil', 'player'].includes(modal.type)
                ? 'personal'
                : modal.type === 'assistir'
                  ? 'spectator-modal'
                  : modal.type === 'videoslots'
                    ? 'videoslots-room-modal'
                    : ['avatares', 'vip', 'missoes'].includes(modal.type)
                      ? 'avatar-store-modal'
                      : ''
          }
          key={modal.type}
          label={modal.type}
          onClose={close}
        >
          {content}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
        </Modal>
      )}
      {match && (
        <Match
          key={match.code}
          initial={match}
          ctx={ctx}
          onRestart={async (pairs = match.pairs, variant = match.variant) =>
            match.hall || match.settings?.hall
              ? (() => {
                  ctx.leave()
                  ctx.openLobby(match.game, match.hall || match.settings.hall)
                })()
              : enter(
                  api('match', { id: match.game, invite: match.invite, only: match.only, pairs, variant }),
                  match.quickTable,
                )
          }
        />
      )}
      {showOfferPopup && !needGate && !match && !modal && (
        <OfferPopup offers={activeOffers} onClose={() => setShowOfferPopup(false)} ctx={ctx} />
      )}
      {needGate && page !== 'ofertas-admin' && <AuthGate ctx={ctx} onDone={() => setNeedGate(false)} />}
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </>
  )
}
class SafeBoundary extends Component {
  state = { hasError: false }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 32, textAlign: 'center', fontFamily: 'sans-serif' }}>
          <h2>Ops! Algo saiu do esperado na tela.</h2>
          <p style={{ color: '#475569', margin: '10px 0 18px' }}>
            Desative a tradução automática do navegador se estiver ligada e clique abaixo para voltar.
          </p>
          <button
            onClick={() => location.reload()}
            style={{
              padding: '10px 20px',
              borderRadius: 10,
              background: '#1d4ed8',
              color: '#fff',
              fontWeight: 800,
            }}
          >
            Recarregar Jogaê
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

createRoot(document.getElementById('root')).render(
  <SafeBoundary>
    <App />
  </SafeBoundary>,
)
