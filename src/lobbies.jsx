import { useEffect, useState, useRef } from 'react'
import {
  Check,
  Coins,
  Crown,
  DoorOpen,
  Eye,
  Flame,
  Gift,
  Lock,
  Play,
  Plus,
  Send,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Target,
  Timer,
  UsersRound,
  X,
  Zap,
} from 'lucide-react'
import { Avatar, api } from './ui'
import { games, byId } from './data.mjs'
import './lobbies.css'

const MULTI_GAMES = games.filter((g) => g.room)
const EMOJIS = ['👏', '🔥', '😄', '🃏', '🏆', '😎', '❤️', '👍']
const BURACO_VARIANTS = [
  ['aberto', 'Aberto'],
  ['fechado', 'Fechado'],
  ['stbl', 'Fechado STBL'],
]

export function Lobbies({ ctx }) {
  const [hall, setHall] = useState('abismo')
  const [gameFilter, setGameFilter] = useState('buraco')
  const [data, setData] = useState({ halls: [], tables: [], playersList: [], chat: [] })
  const [roomModal, setRoomModal] = useState(false)
  const [optModal, setOptModal] = useState(null) // null or { tableNo }
  const [sideTab, setSideTab] = useState('sala') // 'sala' | 'ajustes'
  const [onlyOpen, setOnlyOpen] = useState(false)
  const [soundOn, setSoundOn] = useState(true)
  const [chatText, setChatText] = useState('')
  const [sending, setSending] = useState(false)
  const [busy, setBusy] = useState(false)
  const chatEnd = useRef(null)

  // Opções de mesa (estilo LudiJogos)
  const [turnSec, setTurnSec] = useState(25)
  const [ranked, setRanked] = useState(true)
  const [stake, setStake] = useState(1000)
  const [privateTable, setPrivateTable] = useState(false)
  const [allowSpectators, setAllowSpectators] = useState(true)
  const [variant, setVariant] = useState('aberto')
  const [express, setExpress] = useState(true)
  const [targetPoints, setTargetPoints] = useState(2000)
  const [pairs, setPairs] = useState(true)

  const currentHallObj = data.halls.find((h) => h.id === hall) || {
    id: hall,
    name: 'Abismo',
    minStake: 500,
    maxStake: 5000,
  }
  const currentGameObj = byId[gameFilter] || MULTI_GAMES[0]

  async function load(h = hall, g = gameFilter) {
    try {
      const q = new URLSearchParams()
      if (h) q.set('hall', h)
      if (g) q.set('game', g)
      const res = await api('lobbies?' + q.toString())
      setData(res)
    } catch {}
  }

  useEffect(() => {
    let ws,
      timer,
      closed = false
    const connect = () => {
      if (closed) return
      const proto = location.protocol === 'https:' ? 'wss:' : 'ws:'
      ws = new WebSocket(`${proto}//${location.host}/ws`)
      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data)
          if (msg.type === 'chat:message' || msg.type === 'tables:update') load(hall, gameFilter)
        } catch {}
      }
      ws.onclose = () => {
        if (!closed) timer = setTimeout(connect, 3000)
      }
    }
    connect()
    return () => {
      closed = true
      clearTimeout(timer)
      ws?.close()
    }
  }, [hall, gameFilter])

  useEffect(() => {
    load(hall, gameFilter)
    const poll = setInterval(() => load(hall, gameFilter), 6000)
    return () => clearInterval(poll)
  }, [hall, gameFilter])

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: 'smooth' })
  }, [data.chat.length])

  function openTableOptions(tableNo) {
    const min = currentHallObj.minStake || 500
    const max = currentHallObj.maxStake || 5000
    setStake((prev) => Math.max(min, Math.min(max, prev)))
    setPairs(Boolean(currentGameObj?.pairs))
    setOptModal({ tableNo })
  }

  async function createConfiguredTable(e) {
    e?.preventDefault()
    if (busy || !optModal) return
    setBusy(true)
    try {
      const r = await api('match', {
        id: gameFilter,
        invite: true,
        pairs: currentGameObj?.pairs ? pairs : false,
        variant: gameFilter === 'buraco' ? variant : undefined,
        hall,
        tableNo: optModal.tableNo,
        stake,
        turnSec,
        ranked,
        privateTable,
        allowSpectators,
        express,
        targetPoints,
      })
      setOptModal(null)
      ctx.setRoom(r)
    } catch (err) {
      ctx.setError?.(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function joinTable(code) {
    if (busy) return
    setBusy(true)
    try {
      const r = await api(`match/${code}/join`, {})
      ctx.setRoom(r)
    } catch (err) {
      ctx.setError?.(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function sendChat(e) {
    e.preventDefault()
    if (!chatText.trim() || sending) return
    setSending(true)
    try {
      const res = await api('lobby/chat', { hall, text: chatText.trim() })
      setData((d) => ({ ...d, chat: res.chat }))
      setChatText('')
    } catch {}
    setSending(false)
  }

  // Monta grade estilo LudiJogos: sempre pelo menos 8 mesas numeradas (Mesa 1 .. Mesa 8+)
  const tableByNo = new Map(data.tables.map((t) => [t.tableNo, t]))
  const maxNo = Math.max(8, ...data.tables.map((t) => t.tableNo || 0))
  const slots = []
  for (let n = 1; n <= maxNo; n++) {
    const t = tableByNo.get(n) || null
    if (onlyOpen && t && t.filled >= t.seats) continue
    slots.push({ tableNo: n, table: t })
  }

  const meList = data.playersList.filter((p) => p.me)
  const othersList = data.playersList.filter((p) => !p.me)

  return (
    <section className="wrap ludi-lobby">
      {/* Barra superior azul royal estilo LudiJogos */}
      <div className="ludi-topbar">
        <div className="ludi-top-left">
          <button className="ludi-salas-btn" onClick={() => setRoomModal(true)}>
            <DoorOpen size={17} /> Salas
          </button>
          <div className="ludi-game-badge">
            <select
              aria-label="Escolher jogo da sala"
              value={gameFilter}
              onChange={(e) => setGameFilter(e.target.value)}
            >
              {MULTI_GAMES.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
            <small>
              Sala <b>{currentHallObj.name}</b> • {currentHallObj.minStake.toLocaleString('pt-BR')}–
              {currentHallObj.maxStake.toLocaleString('pt-BR')} fichas
            </small>
          </div>
        </div>
        <div className="ludi-top-right">
          <button className="ludi-chips-pill" onClick={() => ctx.open('loja')}>
            <Coins size={16} /> {(ctx.user?.chips ?? 0).toLocaleString('pt-BR')} fichas <b>Comprar</b>
          </button>
          <button className="ludi-create-btn" onClick={() => openTableOptions(maxNo + 1)}>
            <Plus size={16} /> Criar mesa
          </button>
        </div>
      </div>

      {/* Corpo principal: Grade 2 colunas de Mesas (esquerda) + Sidebar Jogadores/Chat (direita) */}
      <div className="ludi-body">
        <div className="ludi-tables-grid">
          {slots.map(({ tableNo, table }) => {
            const isPairs = table ? table.pairs : Boolean(currentGameObj?.pairs)
            const leftSeats = table ? (isPairs ? [table.players[0], table.players[2]] : [table.players[0]]) : isPairs ? [null, null] : [null]
            const rightSeats = table ? (isPairs ? [table.players[1], table.players[3]] : [table.players[1]]) : isPairs ? [null, null] : [null]
            const isFull = table && table.filled >= table.seats

            return (
              <div key={tableNo} className={`ludi-table-card ${table ? 'active' : 'empty'}`}>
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
                        <span title="Limite de pontos">
                          <Target size={13} /> {table.targetPoints}
                        </span>
                        <span title="Aposta em fichas">
                          <Coins size={13} /> {table.stake}
                        </span>
                        <span title="Tempo por turno">
                          <Timer size={13} /> {table.turnSec}s
                        </span>
                        {table.ranked && (
                          <span title="Competir por pontos e fichas">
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
                      <span className="ludi-free-tag">Livre • Clique para configurar</span>
                    )}
                  </div>
                  {table ? (
                    isFull && !table.mine ? (
                      <button
                        className="ludi-action-btn watch"
                        disabled={busy || !table.allowSpectators}
                        onClick={() => joinTable(table.code)}
                      >
                        <Eye size={13} /> Ver
                      </button>
                    ) : (
                      <button
                        className="ludi-action-btn play"
                        disabled={busy}
                        onClick={() => joinTable(table.code)}
                      >
                        {table.mine ? 'Voltar' : 'Jogar'}
                      </button>
                    )
                  ) : (
                    <button
                      className="ludi-action-btn play"
                      disabled={busy}
                      onClick={() => openTableOptions(tableNo)}
                    >
                      Jogar
                    </button>
                  )}
                </div>

                <div className="ludi-table-seats">
                  <div className="ludi-side">
                    {leftSeats.map((p, idx) =>
                      p ? (
                        <div key={idx} className="ludi-seat taken">
                          <Avatar id={p.avatar} />
                          <span>{p.name}</span>
                        </div>
                      ) : (
                        <button
                          key={idx}
                          className="ludi-seat open"
                          title={table ? 'Sentar nesta mesa' : `Configurar Mesa ${tableNo}`}
                          onClick={() => (table ? joinTable(table.code) : openTableOptions(tableNo))}
                        >
                          <span className="ludi-q">?</span>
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
                          <Avatar id={p.avatar} />
                          <span>{p.name}</span>
                        </div>
                      ) : (
                        <button
                          key={idx}
                          className="ludi-seat open"
                          title={table ? 'Sentar nesta mesa' : `Configurar Mesa ${tableNo}`}
                          onClick={() => (table ? joinTable(table.code) : openTableOptions(tableNo))}
                        >
                          <span className="ludi-q">?</span>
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
            <button className={sideTab === 'sala' ? 'on' : ''} onClick={() => setSideTab('sala')}>
              <UsersRound size={15} /> Sala ({data.playersList.length})
            </button>
            <button className={sideTab === 'ajustes' ? 'on' : ''} onClick={() => setSideTab('ajustes')}>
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
                        <span className="ludi-p-name">{p.name}</span>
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
              <label className="ludi-check-row">
                <input type="checkbox" checked={soundOn} onChange={(e) => setSoundOn(e.target.checked)} />
                <span>Avisos sonoros nas jogadas</span>
              </label>
              <button className="ludi-salas-btn full" onClick={() => setRoomModal(true)}>
                Trocar de sala ({currentHallObj.name})
              </button>
              <button className="ludi-salas-btn full" onClick={() => ctx.open('bonus')}>
                <Gift size={15} /> Abrir Bônus Diário
              </button>
            </div>
          )}
        </aside>
      </div>

      {/* Modal 1: Escolha uma sala (estilo LudiJogos) */}
      {roomModal && (
        <div className="ludi-modal-backdrop" onClick={() => setRoomModal(false)}>
          <div className="ludi-modal rooms-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ludi-modal-head">
              <h3>Escolha uma sala</h3>
              <button onClick={() => setRoomModal(false)} aria-label="Fechar">
                <X size={18} />
              </button>
            </div>
            <div className="ludi-rooms-table-head">
              <span>Nome</span>
              <span>Aposta</span>
              <span>Jogadores</span>
            </div>
            <div className="ludi-rooms-list">
              {data.halls.map((h) => {
                const full = h.online >= h.capacity
                return (
                  <button
                    key={h.id}
                    className={`ludi-room-row ${h.id === hall ? 'current' : ''} ${h.theme === 'vip' ? 'vip' : ''}`}
                    onClick={() => {
                      setHall(h.id)
                      setRoomModal(false)
                    }}
                  >
                    <span className="ludi-room-name">
                      <i className={`ludi-dot ${full ? 'full' : 'ok'}`} />
                      {h.theme === 'vip' && <Crown size={14} />}
                      <b>{h.name}</b>
                    </span>
                    <span className="ludi-room-stake">
                      {h.minStake.toLocaleString('pt-BR')}–{h.maxStake.toLocaleString('pt-BR')}
                    </span>
                    <span className="ludi-room-count">
                      <UsersRound size={13} /> {full ? 'cheia' : h.online}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Opções de mesa X (estilo LudiJogos Buraco / Tranca) */}
      {optModal && (
        <div className="ludi-modal-backdrop" onClick={() => setOptModal(null)}>
          <form className="ludi-modal options-modal" onClick={(e) => e.stopPropagation()} onSubmit={createConfiguredTable}>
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
                <label>
                  <Timer size={15} /> Tempo por turno: <b>{turnSec} s</b>
                </label>
                <input
                  type="range"
                  min={15}
                  max={60}
                  step={5}
                  value={turnSec}
                  onChange={(e) => setTurnSec(Number(e.target.value))}
                />
              </div>

              <label className="ludi-check-row">
                <input type="checkbox" checked={ranked} onChange={(e) => setRanked(e.target.checked)} />
                <Swords size={15} /> <span>Competir por pontos e fichas</span>
              </label>

              <div className="ludi-opt-slider">
                <label>
                  <Coins size={15} /> Aposta por partida: <b>{stake.toLocaleString('pt-BR')} fichas</b>
                </label>
                <input
                  type="range"
                  min={currentHallObj.minStake}
                  max={currentHallObj.maxStake}
                  step={currentHallObj.minStake >= 5000 ? 5000 : 500}
                  value={stake}
                  onChange={(e) => setStake(Number(e.target.value))}
                />
              </div>

              <label className="ludi-check-row">
                <input type="checkbox" checked={privateTable} onChange={(e) => setPrivateTable(e.target.checked)} />
                <Lock size={15} /> <span>Mesa privada (somente amigos ou por convite)</span>
              </label>

              <label className="ludi-check-row">
                <input
                  type="checkbox"
                  checked={allowSpectators}
                  onChange={(e) => setAllowSpectators(e.target.checked)}
                />
                <Eye size={15} /> <span>Permitir público</span>
              </label>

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

              <label className="ludi-check-row">
                <input type="checkbox" checked={express} onChange={(e) => setExpress(e.target.checked)} />
                <Zap size={15} /> <span>Express (Partidas rápidas)</span>
              </label>

              <div className="ludi-opt-slider">
                <label>
                  <Target size={15} /> Limite de pontos: <b>{targetPoints.toLocaleString('pt-BR')} pontos</b>
                </label>
                <input
                  type="range"
                  min={1000}
                  max={3000}
                  step={1000}
                  value={targetPoints}
                  onChange={(e) => setTargetPoints(Number(e.target.value))}
                />
              </div>

              {currentGameObj?.pairs && (
                <div className="ludi-opt-group">
                  <span className="ludi-opt-label">Número de jogadores:</span>
                  <div className="ludi-radio-grid">
                    <label className="ludi-radio-item">
                      <input type="radio" name="num_players" checked={!pairs} onChange={() => setPairs(false)} />
                      <span>2 jogadores</span>
                    </label>
                    <label className="ludi-radio-item">
                      <input type="radio" name="num_players" checked={pairs} onChange={() => setPairs(true)} />
                      <span>2 duplas</span>
                    </label>
                  </div>
                </div>
              )}
            </div>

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
