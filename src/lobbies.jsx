import { cardTables, seriesGames } from './halls.mjs'
import { useEffect, useState, useRef } from 'react'
import {
  Bot,
  Check,
  ChevronDown,
  Coins,
  Crown,
  DoorOpen,
  Eye,
  Gift,
  Lock,
  Minus,
  Plus,
  Send,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Target,
  Timer,
  UserRoundPlus,
  UsersRound,
  X,
  Zap,
} from 'lucide-react'
import { Avatar, api } from './ui'
import { games, byId } from './data.mjs'
import './lobbies.css'

const MULTI_GAMES = games.filter((g) => g.room)
const CARD_GAMES = MULTI_GAMES.filter((g) => g.category === 'Cartas')
const OTHER_GAMES = MULTI_GAMES.filter((g) => g.category !== 'Cartas')
const EMOJIS = ['👏', '🔥', '😄', '🃏', '🏆', '😎', '❤️', '👍']
const BURACO_VARIANTS = [
  ['aberto', 'Aberto'],
  ['fechado', 'Fechado'],
  ['stbl', 'Fechado STBL'],
]
const TURN_PRESETS = [15, 20, 25, 30, 45, 60]
const POINTS_PRESETS = [1000, 1500, 2000, 3000]

const TIER_GROUPS = [
  { key: '500 – 5.000', label: 'Clássicas (500 – 5 mil)', short: '500 – 5 mil', defaultHall: 'aracaju' },
  {
    key: '5.000 – 100.000',
    label: 'Intermediárias (5 mil – 100 mil)',
    short: '5 mil – 100 mil',
    defaultHall: 'mare-alta',
  },
  {
    key: '10.000 – 1.000.000',
    label: 'Altas (10 mil – 1 Milhão)',
    short: '10 mil – 1 M',
    defaultHall: 'ouro-preto',
  },
  {
    key: '1.000.000 – 10.000.000',
    label: 'Milionárias VIP (1 M – 10 Milhões)',
    short: '1 M – 10 M',
    defaultHall: 'milionarios',
  },
]

function fmtChips(n) {
  const v = Number(n) || 0
  if (v >= 1000000) {
    const m = v / 1000000
    return (Number.isInteger(m) ? m : m.toFixed(1).replace('.', ',')) + ' M'
  }
  if (v >= 10000) {
    const k = v / 1000
    return (Number.isInteger(k) ? k : k.toFixed(1).replace('.', ',')) + ' mil'
  }
  return v.toLocaleString('pt-BR')
}

function stakeStep(min) {
  if (min >= 1000000) return 250000
  if (min >= 10000) return 10000
  if (min >= 5000) return 5000
  return 500
}

function stakePresets(min, max) {
  if (min >= 1000000) return [1000000, 2000000, 3000000, 5000000, 7500000, 10000000]
  if (min >= 10000 && max >= 1000000) return [10000, 50000, 100000, 250000, 500000, 1000000]
  if (min >= 5000) return [5000, 10000, 25000, 50000, 100000]
  return [500, 1000, 2000, 3000, 5000]
}

export function Lobbies({ ctx }) {
  const [hall, setHall] = useState(() => ctx.lobbyHall || 'aracaju')
  const [gameFilter, setGameFilter] = useState(() => ctx.lobbyGame || 'buraco')
  const [data, setData] = useState({ halls: [], tables: [], playersList: [], chat: [] })
  const [roomModal, setRoomModal] = useState(false)
  const [optModal, setOptModal] = useState(null) // null or { tableNo }
  const [sideTab, setSideTab] = useState('sala') // 'sala' | 'ajustes'
  const [onlyOpen, setOnlyOpen] = useState(false)
  const [roomSearch, searchRooms] = useState('')
  const [useChips, toggleChips] = useState(false)
  const [optError, showError] = useState('')
  const [problem, error] = useState('')
  const generation = useRef(0)
  const cards = cardTables.includes(gameFilter)
  const series = seriesGames.includes(gameFilter)
  const allowStake = ctx.user.demo && cards
  const [chatText, setChatText] = useState('')
  const [sending, setSending] = useState(false)
  const [busy, setBusy] = useState(false)
  const chatEnd = useRef(null)

  // Opções de mesa (padrão LudiJogos para todos os jogos de cartas)
  const [turnSec, setTurnSec] = useState(25)
  const [ranked, setRanked] = useState(true)
  const [stake, setStake] = useState(1000)
  const [privateTable, setPrivateTable] = useState(false)
  const [allowSpectators, setAllowSpectators] = useState(false)
  const [variant, setVariant] = useState('aberto')
  const [express, setExpress] = useState(true)
  const [targetPoints, setTargetPoints] = useState(2000)
  const [pairs, setPairs] = useState(true)

  useEffect(() => {
    if (ctx.lobbyGame && ctx.lobbyGame !== gameFilter) {
      setGameFilter(ctx.lobbyGame)
    }
  }, [ctx.lobbyGame])
  useEffect(() => {
    if (ctx.lobbyHall && ctx.lobbyHall !== hall) {
      setHall(ctx.lobbyHall)
    }
  }, [ctx.lobbyHall])

  useEffect(() => {
    if (!optModal && !roomModal) return
    function escape(e) {
      if (e.key === 'Escape') {
        setOptModal(null)
        setRoomModal(false)
      }
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [optModal, roomModal])
  const currentHallObj = data.halls.find((h) => h.id === hall) || {
    id: hall,
    name: 'Aracaju',
    minStake: 500,
    maxStake: 5000,
    tier: '500 – 5.000',
  }
  const currentGameObj = byId[gameFilter] || MULTI_GAMES[0]

  async function load(h = hall, g = gameFilter) {
    const nonce = ++generation.current
    try {
      const q = new URLSearchParams()
      if (h) q.set('hall', h)
      if (g) q.set('game', g)
      const res = await api('lobbies?' + q.toString())
      if (nonce === generation.current) {
        setData(res)
        error('')
      }
    } catch (e) {
      if (nonce === generation.current) error(e.message)
    }
  }

  useEffect(() => {
    if (ctx.inMatch) return
    let pending,
      ws,
      timer,
      closed = false
    const connect = () => {
      if (closed) return
      const proto = location.protocol === 'https:' ? 'wss:' : 'ws:'
      ws = new WebSocket(`${proto}//${location.host}/api/ws`)
      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data)
          if (msg.payload?.hall === hall && !closed) {
            clearTimeout(pending)
            pending = setTimeout(() => load(hall, gameFilter), 190)
          }
        } catch {}
      }
      ws.onclose = () => {
        if (!closed) timer = setTimeout(connect, 3000)
      }
    }
    connect()
    return () => {
      closed = true
      clearTimeout(pending)
      clearTimeout(timer)
      ws?.close()
    }
  }, [hall, gameFilter, ctx.inMatch, ctx.user.id])

  useEffect(() => {
    if (ctx.inMatch) return
    setData((d) => ({ ...d, tables: [], chat: [], playersList: [] }))
    load(hall, gameFilter)
    const poll = setInterval(() => load(hall, gameFilter), 6000)
    return () => {
      generation.current++
      clearInterval(poll)
    }
  }, [hall, gameFilter, ctx.inMatch, ctx.user.id])

  useEffect(() => {
    const el = chatEnd.current?.parentElement
    if (el) el.scrollTop = el.scrollHeight
  }, [data.chat.length])

  function selectHall(hObjOrId) {
    const target =
      typeof hObjOrId === 'string'
        ? data.halls.find((x) => x.id === hObjOrId) || { id: hObjOrId, minStake: 500, maxStake: 5000 }
        : hObjOrId
    setHall(target.id)
    ctx.setLobbyHall?.(target.id)
    if (target.minStake) setStake(target.minStake)
    setRoomModal(false)
    searchRooms('')
  }

  function changeGame(nextId) {
    setGameFilter(nextId)
    ctx.setLobbyGame?.(nextId)
  }

  function openTableOptions(tableNo) {
    const min = currentHallObj.minStake || 500
    const max = currentHallObj.maxStake || 5000
    setStake((prev) => (prev < min || prev > max ? min : prev))
    toggleChips(false)
    setAllowSpectators(false)
    setPrivateTable(false)
    setPairs(false)
    showError('')
    setOptModal({ tableNo })
  }

  async function createConfiguredTable(e) {
    e?.preventDefault()
    if (busy || !optModal) return
    setBusy(true)
    try {
      const clampedStake = Math.max(
        currentHallObj.minStake || 500,
        Math.min(currentHallObj.maxStake || 10000000, Number(stake) || currentHallObj.minStake || 500),
      )
      const r = await api('match', {
        id: gameFilter,
        invite: true,
        pairs: currentGameObj?.pairs ? pairs : false,
        variant: gameFilter === 'buraco' ? variant : undefined,
        hall,
        tableNo: optModal.tableNo,
        stake: ranked && allowStake && useChips ? clampedStake : 0,
        turnSec: Number(turnSec) || 25,
        ranked,
        privateTable,
        allowSpectators: cards && !privateTable && allowSpectators,
        express: !series || express,
        targetPoints: Number(targetPoints) || 2000,
      })
      setOptModal(null)
      ctx.setRoom(r)
    } catch (err) {
      showError(err.message)
    } finally {
      setBusy(false)
    }
  }

  function joinTable(t) {
    if (!busy && !ctx.busy) ctx.publicJoin(t.ref)
  }

  async function sendChat(e) {
    e.preventDefault()
    if (!chatText.trim() || sending) return
    setSending(true)
    try {
      const res = await api('lobby/chat', { hall, text: chatText.trim() })
      setData((d) => ({ ...d, chat: res.chat }))
      setChatText('')
    } catch (e) {
      ctx.notify(e.message)
    }
    setSending(false)
  }

  // Monta grade estilo LudiJogos: sempre pelo menos 8 mesas numeradas (Mesa 1 .. Mesa 8+)
  const tableByNo = new Map(data.tables.map((t) => [t.tableNo, t]))
  const maxNo = Math.max(12, ...data.tables.map((t) => t.tableNo || 0))
  const slots = []
  for (let n = 1; n <= maxNo; n++) {
    const t = tableByNo.get(n) || null
    if (onlyOpen && t && (t.locked || t.inProgress)) continue
    slots.push({ tableNo: n, table: t })
  }

  const meList = data.playersList.filter((p) => p.me)
  const othersList = data.playersList.filter((p) => !p.me)
  const currentPresets = stakePresets(currentHallObj.minStake, currentHallObj.maxStake)
  const currentStep = stakeStep(currentHallObj.minStake)

  return (
    <section className="ludi-lobby">
      <div className="lobby-intro">
        <div>
          <h1>Salas de jogo</h1>
          <p>Escolha uma mesa livre ou peça para entrar. Toda sala tem opção grátis.</p>
        </div>
        <div>
          <button className="secondary" onClick={() => ctx.room(gameFilter, true)}>
            <DoorOpen size={16} />
            Entrar com código
          </button>
          <button className="primary" onClick={() => ctx.room(gameFilter)}>
            <Plus size={17} />
            Criar sala privada
          </button>
        </div>
      </div>
      {problem && (
        <p className="error" role="alert">
          {problem}
        </p>
      )}
      <div className="ludi-topbar">
        <div className="ludi-top-left">
          <button type="button" className="ludi-salas-btn" onClick={() => setRoomModal(true)}>
            <DoorOpen size={17} /> Salas <ChevronDown size={15} />
          </button>
          <div className="ludi-game-badge">
            <select
              aria-label="Escolher jogo da sala"
              value={gameFilter}
              onChange={(e) => changeGame(e.target.value)}
            >
              <optgroup label="Jogos de Cartas (Padrão)">
                {CARD_GAMES.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Outros Jogos Online">
                {OTHER_GAMES.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </optgroup>
            </select>
            <small>
              Sala <b>{currentHallObj.name}</b> · {data.tables.length}{' '}
              {data.tables.length === 1 ? 'mesa aberta' : 'mesas abertas'}
            </small>
          </div>
        </div>
        <div className="ludi-top-right">
          <button
            type="button"
            className="ludi-salas-btn"
            title="Jogar partida rápida contra o robô"
            onClick={() => ctx.start(gameFilter)}
          >
            <Bot size={15} /> Jogar agora
          </button>
          {ctx.user.demo && (
            <button type="button" className="ludi-chips-pill" onClick={() => ctx.open('loja')}>
              <Coins size={16} /> {(ctx.user?.chips ?? 0).toLocaleString('pt-BR')} fichas <b>Comprar</b>
            </button>
          )}
          <button
            type="button"
            className="ludi-salas-btn club-chat"
            onClick={() => {
              setSideTab('sala')
              document.querySelector('.ludi-sidebar')?.scrollIntoView({ block: 'start' })
            }}
          >
            Chat
          </button>
          <button
            type="button"
            className="ludi-create-btn"
            onClick={() => {
              const free = Array.from({ length: 100 }, (_, i) => i + 1).find((n) => !tableByNo.has(n))
              if (free) openTableOptions(free)
              else ctx.notify('Todas as mesas estão ocupadas.')
            }}
          >
            <Plus size={16} /> Criar mesa
          </button>
        </div>
      </div>

      {/* Barra rápida de faixas de fichas (500–5 mil | 5 mil–100 mil | 10 mil–1 M | 1 M–10 M) */}
      <div className="ludi-tier-bar">
        <span className="ludi-tier-label">{allowStake ? 'Fichas de teste' : 'Grupos de salas'}</span>
        {TIER_GROUPS.map((tg) => {
          const active = currentHallObj.tier === tg.key
          const isVip = tg.key === '1.000.000 – 10.000.000'
          const isHigh = tg.key === '10.000 – 1.000.000'
          return (
            <button
              key={tg.key}
              type="button"
              className={`ludi-tier-pill ${active ? 'on' : ''} ${isVip ? 'vip' : isHigh ? 'high' : ''}`}
              onClick={() => selectHall(tg.defaultHall)}
            >
              {isVip && <Crown size={13} />}
              {allowStake ? tg.short : tg.label.split(' (')[0]}
            </button>
          )
        })}
        <button type="button" className="ludi-tier-all" onClick={() => setRoomModal(true)}>
          Ver todas as salas ({data.halls.length || 50})
        </button>
      </div>

      {/* Corpo principal: Grade 2 colunas de Mesas (esquerda) + Sidebar Jogadores/Chat (direita) */}
      <div className="ludi-body">
        <div className="ludi-tables-grid">
          {slots.map(({ tableNo, table }) => {
            const isPairs = table ? table.pairs : Boolean(currentGameObj?.pairs)
            const leftSeats = table
              ? isPairs
                ? [table.players[0], table.players[2]]
                : [table.players[0]]
              : isPairs
                ? [null, null]
                : [null]
            const rightSeats = table
              ? isPairs
                ? [table.players[1], table.players[3]]
                : [table.players[1]]
              : isPairs
                ? [null, null]
                : [null]
            const isFull = table && table.inProgress

            return (
              <div key={tableNo} className={`ludi-table-card ${table ? 'active' : 'vacant'}`}>
                <div className="ludi-table-head">
                  <span className="ludi-table-title">Mesa {tableNo}</span>
                  <div className="ludi-table-icons">
                    {table ? (
                      <>
                        {table.express && (
                          <span title="Partida Express">
                            <Zap size={13} />
                          </span>
                        )}
                        {!table.express && (
                          <span title={`Limite: ${table.targetPoints.toLocaleString('pt-BR')} pontos`}>
                            <Target size={13} /> {table.targetPoints.toLocaleString('pt-BR')}
                          </span>
                        )}
                        <span title={`Fichas de teste: ${table.stake.toLocaleString('pt-BR')} fichas`}>
                          <Coins size={13} /> {table.stake ? fmtChips(table.stake) : 'Grátis'}
                        </span>
                        <span title={`Tempo por turno: ${table.turnSec} segundos`}>
                          <Timer size={13} /> {table.turnSec}s
                        </span>
                        {table.ranked && (
                          <span title="Valer pontos no ranking">
                            <Swords size={13} />
                          </span>
                        )}
                        {table.privateTable && (
                          <span title="Mesa privada">
                            <Lock size={13} />
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="ludi-free-tag">Livre</span>
                    )}
                  </div>
                  {table ? (
                    isFull && !table.mine ? (
                      <button
                        type="button"
                        className="ludi-action-btn watch"
                        disabled={busy || !table.allowSpectators}
                        onClick={() => ctx.open('assistir', table.ref)}
                      >
                        <Eye size={13} /> {table.allowSpectators ? 'Assistir' : 'Em jogo'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="ludi-action-btn play"
                        disabled={busy || (!table.mine && table.locked)}
                        onClick={() => joinTable(table)}
                      >
                        {table.mine
                          ? 'Voltar'
                          : table.locked
                            ? 'Trancada'
                            : table.requested
                              ? 'Ver pedido'
                              : 'Pedir entrada'}
                      </button>
                    )
                  ) : (
                    <button
                      type="button"
                      className="ludi-action-btn play"
                      disabled={busy}
                      aria-label={'Abrir mesa ' + tableNo}
                      onClick={() => openTableOptions(tableNo)}
                    >
                      Abrir
                    </button>
                  )}
                </div>

                <div className="ludi-table-seats">
                  <div className="ludi-side">
                    {leftSeats.map((p, idx) =>
                      p ? (
                        <div key={idx} className="ludi-seat taken">
                          <Avatar id={p.avatar} config={p.avatarConfig} />
                          <span>{p.name}</span>
                        </div>
                      ) : (
                        <button
                          key={idx}
                          type="button"
                          className="ludi-seat open"
                          disabled={table?.locked}
                          title={table ? 'Sentar nesta mesa' : `Configurar Mesa ${tableNo}`}
                          onClick={() => (table ? joinTable(table) : openTableOptions(tableNo))}
                        >
                          <span className="ludi-q">
                            <UserRoundPlus size={20} />
                          </span>
                          <small>Livre</small>
                        </button>
                      ),
                    )}
                  </div>

                  <div className="ludi-vs">VS</div>

                  <div className="ludi-side">
                    {rightSeats.map((p, idx) =>
                      p ? (
                        <div key={idx} className="ludi-seat taken">
                          <Avatar id={p.avatar} config={p.avatarConfig} />
                          <span>{p.name}</span>
                        </div>
                      ) : (
                        <button
                          key={idx}
                          type="button"
                          className="ludi-seat open"
                          disabled={table?.locked}
                          title={table ? 'Sentar nesta mesa' : `Configurar Mesa ${tableNo}`}
                          onClick={() => (table ? joinTable(table) : openTableOptions(tableNo))}
                        >
                          <span className="ludi-q">
                            <UserRoundPlus size={20} />
                          </span>
                          <small>Livre</small>
                        </button>
                      ),
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Barra lateral direita: Abas Sala | Ajustes + Lista de Jogadores + Chat da Sala */}
        <aside className="ludi-sidebar">
          <div className="ludi-side-tabs">
            <button
              type="button"
              className={sideTab === 'sala' ? 'on' : ''}
              onClick={() => setSideTab('sala')}
            >
              <UsersRound size={15} /> Sala ({data.playersList.length})
            </button>
            <button
              type="button"
              className={sideTab === 'ajustes' ? 'on' : ''}
              onClick={() => setSideTab('ajustes')}
            >
              <Settings size={15} /> Ajustes
            </button>
          </div>

          {sideTab === 'sala' ? (
            <>
              <div className="ludi-players-box">
                <div className="ludi-players-head">
                  <span>Jogadores</span>
                  <span>Nv.</span>
                  <span>XP</span>
                  <span>Mesa</span>
                </div>
                <div className="ludi-players-scroll">
                  <div className="ludi-players-group">Você</div>
                  {meList.map((p) => (
                    <div key={p.id} className="ludi-player-row me">
                      <span className="ludi-p-name">{p.name}</span>
                      <span className="ludi-lv">{p.level}</span>
                      <span>{p.xp.toLocaleString('pt-BR')}</span>
                      <span>{p.tableNo || '--'}</span>
                    </div>
                  ))}
                  <div className="ludi-players-group">Outros jogadores ({othersList.length})</div>
                  {!othersList.length ? (
                    <div className="ludi-player-empty">Convide amigos para jogar nesta sala!</div>
                  ) : (
                    othersList.map((p) => (
                      <div key={p.id} className="ludi-player-row">
                        <button
                          type="button"
                          className="ludi-p-name"
                          onClick={() => ctx.open('player', p.id)}
                        >
                          {p.name}
                        </button>
                        <span className="ludi-lv">{p.level}</span>
                        <span>{p.xp.toLocaleString('pt-BR')}</span>
                        <span>{p.tableNo || '--'}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="ludi-chat-box">
                <div className="ludi-chat-feed">
                  <div className="ludi-chat-sys">
                    Sala <b>{currentHallObj.name}</b> • {currentGameObj?.name}. Bem-vindo ao Jogaê!
                  </div>
                  {data.chat.map((m) =>
                    m.system ? (
                      <div key={m.id} className="ludi-chat-sys">
                        {m.text}
                      </div>
                    ) : (
                      <div key={m.id} className="ludi-chat-msg">
                        <b>{m.name}:</b> {m.text}
                      </div>
                    ),
                  )}
                  <div ref={chatEnd} />
                </div>
                <div className="ludi-emoji-row">
                  {EMOJIS.map((em) => (
                    <button key={em} type="button" onClick={() => setChatText((t) => t + em)}>
                      {em}
                    </button>
                  ))}
                </div>
                <form className="ludi-chat-form" onSubmit={sendChat}>
                  <input
                    placeholder="Falar na sala..."
                    maxLength={200}
                    value={chatText}
                    onChange={(e) => setChatText(e.target.value)}
                  />
                  <button type="submit" disabled={sending || !chatText.trim()} aria-label="Enviar">
                    <Send size={15} />
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="ludi-ajustes-box">
              <h4>Preferências da sala</h4>
              <label className="ludi-check-row">
                <input type="checkbox" checked={onlyOpen} onChange={(e) => setOnlyOpen(e.target.checked)} />
                <span>Mostrar apenas mesas com vaga</span>
              </label>
              <button type="button" className="ludi-salas-btn full" onClick={() => setRoomModal(true)}>
                Trocar de sala ({currentHallObj.name})
              </button>
              <button type="button" className="ludi-salas-btn full" onClick={() => ctx.open('bonus')}>
                <Gift size={15} /> Abrir Bônus Diário
              </button>
            </div>
          )}
        </aside>
      </div>

      {/* Modal 1: Escolha uma sala (28 salas agrupadas pelas 4 faixas) */}
      {roomModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="ludi-modal-backdrop"
          onClick={() => setRoomModal(false)}
        >
          <div className="ludi-modal rooms-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ludi-modal-head">
              <h3>Escolha uma sala ({data.halls.length || 50} salas)</h3>
              <button type="button" onClick={() => setRoomModal(false)} aria-label="Fechar">
                <X size={18} />
              </button>
            </div>
            <input
              className="room-search"
              placeholder="Buscar pelo nome da sala"
              aria-label="Buscar sala"
              value={roomSearch}
              onChange={(e) => searchRooms(e.target.value)}
            />
            <div className="ludi-rooms-table-head">
              <span>Nome</span>
              <span>{allowStake ? 'Fichas opcionais' : 'Mesas abertas'}</span>
              <span>Jogadores</span>
            </div>
            <div className="ludi-rooms-list">
              {TIER_GROUPS.map((tg) => {
                const groupHalls = data.halls
                  .filter(
                    (h) =>
                      h.tier === tg.key &&
                      h.name
                        .normalize('NFD')
                        .replace(/[\u0300-\u036f]/g, '')
                        .toLowerCase()
                        .includes(
                          roomSearch
                            .trim()
                            .normalize('NFD')
                            .replace(/[\u0300-\u036f]/g, '')
                            .toLowerCase(),
                        ),
                  )
                  .sort((a, b) => b.online - a.online)
                if (!groupHalls.length) return null
                return (
                  <div key={tg.key}>
                    <div className="ludi-room-group">{tg.label}</div>
                    {groupHalls.map((h) => {
                      const full = h.online >= h.capacity
                      return (
                        <button
                          key={h.id}
                          type="button"
                          className={`ludi-room-row ${h.id === hall ? 'current' : ''} ${h.theme === 'vip' ? 'vip' : h.theme === 'high' ? 'high' : ''}`}
                          onClick={() => selectHall(h)}
                        >
                          <span className="ludi-room-name">
                            <i className={`ludi-dot ${full ? 'full' : 'ok'}`} />
                            {h.theme === 'vip' && <Crown size={14} />}
                            <b>{h.name}</b>
                          </span>
                          <span className="ludi-room-stake">
                            {allowStake ? fmtChips(h.minStake) + ' – ' + fmtChips(h.maxStake) : h.tables}
                          </span>
                          <span className="ludi-room-count">
                            <UsersRound size={13} /> {full ? 'cheia' : h.online}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Opções de mesa X (botões −/+ + presets + barra deslizante) */}
      {optModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="ludi-modal-backdrop"
          onClick={() => setOptModal(null)}
        >
          <form
            className="ludi-modal options-modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={createConfiguredTable}
          >
            <div className="ludi-modal-head">
              <h3>
                <SlidersHorizontal size={17} /> Opções de mesa {optModal.tableNo} ({currentGameObj?.name})
              </h3>
              <button type="button" onClick={() => setOptModal(null)} aria-label="Fechar">
                <X size={18} />
              </button>
            </div>

            <div className="ludi-opt-body">
              <div className="ludi-opt-slider">
                <div className="ludi-opt-rowhead">
                  <label>
                    <Timer size={15} /> Tempo por turno: <b translate="no">{turnSec} seg</b>
                  </label>
                  <div className="ludi-stepper">
                    <button
                      type="button"
                      aria-label="Diminuir tempo"
                      onClick={() => setTurnSec((v) => Math.max(15, v - 5))}
                    >
                      <Minus size={14} />
                    </button>
                    <button
                      type="button"
                      aria-label="Aumentar tempo"
                      onClick={() => setTurnSec((v) => Math.min(60, v + 5))}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
                <input
                  type="range"
                  min={15}
                  max={60}
                  step={5}
                  value={turnSec}
                  onInput={(e) => setTurnSec(Number(e.target.value))}
                  onChange={(e) => setTurnSec(Number(e.target.value))}
                />
                <div className="ludi-presets" translate="no">
                  {TURN_PRESETS.map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      className={turnSec === sec ? 'on' : ''}
                      onClick={() => setTurnSec(sec)}
                    >
                      <span>{sec} seg</span>
                    </button>
                  ))}
                </div>
              </div>

              <label className="ludi-check-row">
                <input type="checkbox" checked={ranked} onChange={(e) => setRanked(e.target.checked)} />
                <Swords size={15} /> <span>Valer pontos no ranking</span>
              </label>

              {allowStake && ranked && (
                <label className="ludi-check-row">
                  <input type="checkbox" checked={useChips} onChange={(e) => toggleChips(e.target.checked)} />
                  <Coins size={15} />
                  <span>Usar fichas de teste {useChips ? '' : '· Grátis se desmarcado'}</span>
                </label>
              )}
              {allowStake && ranked && useChips && (
                <div className="ludi-opt-slider">
                  <div className="ludi-opt-rowhead">
                    <label>
                      <Coins size={15} /> Reserva por pessoa <b>{stake.toLocaleString('pt-BR')} fichas</b>
                    </label>
                    <div className="ludi-stepper">
                      <button
                        type="button"
                        aria-label="Diminuir aposta"
                        onClick={() => setStake((v) => Math.max(currentHallObj.minStake, v - currentStep))}
                      >
                        <Minus size={14} />
                      </button>
                      <button
                        type="button"
                        aria-label="Aumentar aposta"
                        onClick={() => setStake((v) => Math.min(currentHallObj.maxStake, v + currentStep))}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={currentHallObj.minStake}
                    max={currentHallObj.maxStake}
                    step={currentStep}
                    value={stake}
                    onInput={(e) => setStake(Number(e.target.value))}
                    onChange={(e) => setStake(Number(e.target.value))}
                  />
                  <div className="ludi-presets">
                    {currentPresets.map((val) => (
                      <button
                        key={val}
                        type="button"
                        className={stake === val ? 'on' : ''}
                        onClick={() => setStake(val)}
                      >
                        {fmtChips(val)}
                      </button>
                    ))}
                  </div>
                  <p className="chips-note">
                    Ao iniciar, cada pessoa reserva {stake.toLocaleString('pt-BR')} fichas de teste. Quem
                    perder ou sair perde a reserva. Sem robôs, dinheiro real ou saque.
                  </p>
                </div>
              )}

              <label className="ludi-check-row">
                <input
                  type="checkbox"
                  checked={privateTable}
                  onChange={(e) => setPrivateTable(e.target.checked)}
                />
                <Lock size={15} /> <span>Mesa privada · por código e aprovação</span>
              </label>

              {cards && !privateTable && (
                <label className="ludi-check-row">
                  <input
                    type="checkbox"
                    checked={allowSpectators}
                    onChange={(e) => setAllowSpectators(e.target.checked)}
                  />
                  <Eye size={15} /> <span>Permitir espectadores</span>
                </label>
              )}

              {gameFilter === 'buraco' && (
                <div className="ludi-opt-group">
                  <span className="ludi-opt-label">Modalidade de Buraco:</span>
                  <div className="ludi-radio-grid">
                    {BURACO_VARIANTS.map(([k, label]) => (
                      <label key={k} className="ludi-radio-item">
                        <input
                          type="radio"
                          name="buraco_variant"
                          checked={variant === k}
                          onChange={() => setVariant(k)}
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {series && (
                <label className="ludi-check-row">
                  <input type="checkbox" checked={express} onChange={(e) => setExpress(e.target.checked)} />
                  <Zap size={15} /> <span>Express · uma rodada</span>
                </label>
              )}

              {series && !express && (
                <div className="ludi-opt-slider">
                  <div className="ludi-opt-rowhead">
                    <label>
                      <Target size={15} /> Limite de pontos:{' '}
                      <b>{targetPoints.toLocaleString('pt-BR')} pontos</b>
                    </label>
                    <div className="ludi-stepper">
                      <button
                        type="button"
                        aria-label="Diminuir pontos"
                        onClick={() => setTargetPoints((v) => Math.max(1000, v - 500))}
                      >
                        <Minus size={14} />
                      </button>
                      <button
                        type="button"
                        aria-label="Aumentar pontos"
                        onClick={() => setTargetPoints((v) => Math.min(3000, v + 500))}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={1000}
                    max={3000}
                    step={500}
                    value={targetPoints}
                    onInput={(e) => setTargetPoints(Number(e.target.value))}
                    onChange={(e) => setTargetPoints(Number(e.target.value))}
                  />
                  <div className="ludi-presets">
                    {POINTS_PRESETS.map((pts) => (
                      <button
                        key={pts}
                        type="button"
                        className={targetPoints === pts ? 'on' : ''}
                        onClick={() => setTargetPoints(pts)}
                      >
                        {pts.toLocaleString('pt-BR')} pts
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {currentGameObj?.pairs && (
                <div className="ludi-opt-group">
                  <span className="ludi-opt-label">Número de jogadores:</span>
                  <div className="ludi-radio-grid">
                    <label className="ludi-radio-item">
                      <input
                        type="radio"
                        name="num_players"
                        checked={!pairs}
                        onChange={() => setPairs(false)}
                      />
                      <span>2 jogadores</span>
                    </label>
                    <label className="ludi-radio-item">
                      <input
                        type="radio"
                        name="num_players"
                        checked={pairs}
                        onChange={() => setPairs(true)}
                      />
                      <span>2 duplas</span>
                    </label>
                  </div>
                </div>
              )}
            </div>

            {optError && (
              <div className="error" role="alert">
                {optError}
              </div>
            )}
            <div className="ludi-modal-foot">
              <button type="submit" className="ludi-btn-accept" disabled={busy}>
                {busy ? 'Abrindo mesa…' : 'Aceitar'}
              </button>
              <button type="button" className="ludi-btn-cancel" onClick={() => setOptModal(null)}>
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  )
}

export function DailyBonus({ ctx }) {
  const [info, setInfo] = useState(null)
  const [claiming, setClaiming] = useState(false)
  const [doneMsg, setDoneMsg] = useState('')

  useEffect(() => {
    api('bonus')
      .then(setInfo)
      .catch(() => {})
  }, [])

  async function claim() {
    if (claiming || info?.claimedToday) return
    setClaiming(true)
    try {
      const res = await api('bonus/claim', {})
      setInfo({ ...info, day: res.day, claimedToday: true })
      setDoneMsg(`+${res.reward} fichas creditadas na sua conta!`)
      await ctx.refresh?.()
    } catch (e) {
      setDoneMsg(e.message)
    } finally {
      setClaiming(false)
    }
  }

  const rewards = info?.rewards || [300, 500, 800, 1200, 2500]
  const activeDay = info?.day || 1

  return (
    <div className="bonus-modal">
      <div className="bonus-hero">
        <Sparkles size={26} />
        <h2>Bônus Diário Progressivo</h2>
        <p>Entre todos os dias para multiplicar suas fichas grátis</p>
      </div>
      <div className="bonus-days">
        {rewards.map((val, idx) => {
          const day = idx + 1
          const claimed = info?.claimedToday ? day <= activeDay : day < activeDay
          const current = day === activeDay && !info?.claimedToday
          return (
            <div key={day} className={`bonus-day ${claimed ? 'claimed' : ''} ${current ? 'current' : ''}`}>
              <span>Dia {day}</span>
              <Coins size={20} />
              <strong>+{val}</strong>
              {claimed && (
                <small>
                  <Check size={12} /> Resgatado
                </small>
              )}
            </div>
          )
        })}
      </div>
      {doneMsg && <p className="bonus-feedback">{doneMsg}</p>}
      <button className="bonus-claim-btn" disabled={claiming || info?.claimedToday} onClick={claim}>
        <Gift size={18} />
        {info?.claimedToday
          ? 'Bônus de hoje já resgatado — volte amanhã!'
          : claiming
            ? 'Creditando...'
            : `Resgatar +${rewards[activeDay - 1]} fichas grátis`}
      </button>
    </div>
  )
}
