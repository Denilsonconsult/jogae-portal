import { useEffect, useState, useRef } from 'react'
import {
  ArrowLeft,
  Coins,
  Gift,
  Lock,
  MessageSquare,
  Plus,
  RefreshCw,
  Send,
  UsersRound,
  Crown,
  Sparkles,
} from 'lucide-react'
import { api, Avatar } from './ui'
import { games, byId } from './data.mjs'
import { variants } from './meld-rules.mjs'

const ROOM_GAMES = games.filter((g) => g.room)
const STAKES = [500, 2500, 5000, 10000, 50000, 100000]
const EMOJIS = ['👍', '😄', '👏', '🔥', '🃏', '🎉']

export function Lobbies({ ctx }) {
  const [hall, setHall] = useState(null)
  const [data, setData] = useState({ halls: [], tables: [], chat: [] })
  const [gameFilter, setGameFilter] = useState('')
  const [creating, setCreating] = useState(false)
  const [newGame, setNewGame] = useState('buraco')
  const [newVariant, setNewVariant] = useState('aberto')
  const [newPairs, setNewPairs] = useState(false)
  const [newStake, setNewStake] = useState(5000)
  const [msg, setMsg] = useState('')
  const [countdown, setCountdown] = useState(6)
  const chatEnd = useRef(null)

  async function load(selectedHall = hall, filterGame = gameFilter) {
    try {
      const qs = new URLSearchParams()
      if (selectedHall) qs.set('hall', selectedHall)
      if (filterGame) qs.set('game', filterGame)
      const q = qs.toString()
      const res = await api('lobbies' + (q ? '?' + q : ''))
      setData(res)
      setCountdown(6)
    } catch {}
  }

  useEffect(() => {
    let ws, timer, closed = false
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
    const tick = setInterval(() => setCountdown((c) => (c > 1 ? c - 1 : 6)), 1000)
    return () => {
      clearInterval(poll)
      clearInterval(tick)
    }
  }, [hall, gameFilter])

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: 'smooth' })
  }, [data.chat.length])

  async function createPublicTable(e) {
    e.preventDefault()
    const g = byId[newGame]
    const pairs = Boolean(newPairs && g?.pairs)
    const variant = newGame === 'buraco' ? newVariant : undefined
    setCreating(false)
    ctx.start(newGame, true, null, pairs, variant, hall || 'casuais', newStake)
  }

  async function sendChat(e) {
    e.preventDefault()
    if (!msg.trim() || !hall) return
    try {
      const res = await api('lobby/chat', { hall, text: msg.trim() })
      setMsg('')
      setData((d) => ({ ...d, chat: res.chat }))
    } catch (err) {
      ctx.notify(err.message)
    }
  }

  const activeHall = data.halls.find((h) => h.id === hall)
  const onlinePeople = ctx.presence?.people || []

  if (!hall) {
    return (
      <section className="lobbies-shell">
        <div className="lobbies-main">
          <div className="lobbies-head">
            <div>
              <div className="kicker">
                <UsersRound size={16} /> Salas Multiplayer
              </div>
              <h2>Escolha uma Sala para Jogar</h2>
            </div>
            <button className="btn-private-hall" onClick={() => ctx.room()}>
              <Lock size={16} /> Sala Privada (Código)
            </button>
          </div>

          <div className="halls-stack">
            {data.halls.map((h) => (
              <div key={h.id} className={'hall-row ' + h.theme}>
                <div className="hall-info">
                  <div className="hall-name">
                    {h.theme === 'vip' && <Crown size={20} />}
                    <strong>{h.name}</strong>
                  </div>
                  <span>{h.desc}</span>
                </div>
                <div className="hall-meta">
                  <span className="hall-cap">
                    <UsersRound size={17} /> {h.online} / {h.capacity}
                  </span>
                  <button className="hall-enter" onClick={() => setHall(h.id)}>
                    ENTRAR
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside className="lobbies-side">
          <div className="side-box">
            <div className="side-title">
              <UsersRound size={16} /> Conectados ({onlinePeople.length})
            </div>
            <div className="side-list">
              {onlinePeople.length === 0 ? (
                <p className="side-empty">Convide amigos com o link da sala para jogar junto.</p>
              ) : (
                onlinePeople.slice(0, 12).map((p) => (
                  <div className="side-person" key={p.id}>
                    <Avatar id={p.avatar} frame={p.frame} />
                    <div className="side-person-meta">
                      <b>{p.name}</b>
                      <small>{byId[p.game]?.name || 'No lobby'}</small>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>
      </section>
    )
  }

  return (
    <section className="lobbies-shell">
      <div className="lobbies-main">
        <div className="lobbies-head">
          <div className="hall-title-wrap">
            <button className="btn-back-hall" onClick={() => setHall(null)}>
              <ArrowLeft size={16} /> Voltar às Salas
            </button>
            <div>
              <h2>{activeHall?.name || 'SALA'}</h2>
              <small>Atualizando mesas em {countdown}s</small>
            </div>
          </div>
          <div className="hall-controls">
            <select value={gameFilter} onChange={(e) => setGameFilter(e.target.value)} aria-label="Filtrar jogo">
              <option value="">Todos os jogos</option>
              {ROOM_GAMES.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
            <button className="icon" title="Atualizar agora" onClick={() => load(hall, gameFilter)}>
              <RefreshCw size={16} />
            </button>
          </div>
        </div>

        {creating && (
          <form className="create-table-bar" onSubmit={createPublicTable}>
            <div className="ct-title">
              <Sparkles size={16} /> Configurar Nova Mesa Pública em {activeHall?.name}
            </div>
            <div className="ct-fields">
              <label>
                Jogo
                <select value={newGame} onChange={(e) => setNewGame(e.target.value)}>
                  {ROOM_GAMES.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </label>
              {newGame === 'buraco' && (
                <label>
                  Modalidade
                  <select value={newVariant} onChange={(e) => setNewVariant(e.target.value)}>
                    {Object.entries(variants).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {byId[newGame]?.pairs && (
                <label>
                  Formato
                  <select value={newPairs ? '2' : '1'} onChange={(e) => setNewPairs(e.target.value === '2')}>
                    <option value="1">1 × 1 (Individual)</option>
                    <option value="2">2 × 2 (Duplas)</option>
                  </select>
                </label>
              )}
              <label>
                Fichas da Mesa
                <select value={newStake} onChange={(e) => setNewStake(Number(e.target.value))}>
                  {STAKES.map((st) => (
                    <option key={st} value={st}>
                      {st.toLocaleString('pt-BR')} fichas
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="ct-actions">
              <button type="button" onClick={() => setCreating(false)}>
                Cancelar
              </button>
              <button type="submit" className="primary">
                Abrir Mesa Agora
              </button>
            </div>
          </form>
        )}

        <div className="tables-grid">
          <button className="table-card create-card" onClick={() => setCreating(true)}>
            <div className="create-plus">
              <Plus size={30} />
            </div>
            <strong>CRIAR MESA</strong>
            <span>Escolha o jogo, formato e fichas</span>
          </button>

          {data.tables.map((t) => {
            const full = t.filled >= t.seats || t.inProgress
            const isVip = t.stake >= 50000
            return (
              <div key={t.code} className={'table-card ' + (isVip ? 'vip-card' : full ? 'full-card' : 'open-card')}>
                <div className="tc-head">
                  <b>
                    {byId[t.game]?.name || t.game}
                    {t.variant ? ' ' + variants[t.variant] : ''}
                  </b>
                  <span>{t.pairs ? '2 × 2' : '1 × 1'}</span>
                </div>
                <div className="tc-seats">
                  {t.players.map((p, idx) =>
                    p ? (
                      <div className="tc-seat" key={idx}>
                        <Avatar id={p.avatar} frame={p.frame} />
                        <small>{p.name}</small>
                      </div>
                    ) : (
                      <div className="tc-seat empty" key={idx}>
                        <span className="seat-plus">+</span>
                        <small>Livre</small>
                      </div>
                    ),
                  )}
                </div>
                <div className="tc-foot">
                  <span className="tc-stake">
                    <Coins size={14} /> {t.stake.toLocaleString('pt-BR')}
                  </span>
                  {t.mine ? (
                    <button className="tc-join" onClick={() => ctx.join(t.code)}>
                      VOLTAR
                    </button>
                  ) : !full ? (
                    <button className="tc-join" disabled={ctx.busy} onClick={() => ctx.join(t.code)}>
                      JOGAR
                    </button>
                  ) : (
                    <span className="tc-busy">EM JOGO</span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Live Hall Chat Sidebar */}
      <aside className="lobbies-side">
        <div className="side-box chat-box">
          <div className="side-title">
            <MessageSquare size={16} /> Chat da Sala ({activeHall?.name})
          </div>
          <div className="chat-messages">
            {data.chat.length === 0 ? (
              <p className="side-empty">Nenhuma mensagem ainda. Diga oi para a sala!</p>
            ) : (
              data.chat.map((m) => (
                <div className="chat-line" key={m.id}>
                  <Avatar id={m.avatar} />
                  <div>
                    <b>{m.name}</b>
                    <p>{m.text}</p>
                  </div>
                </div>
              ))
            )}
            <div ref={chatEnd} />
          </div>
          <div className="chat-emojis">
            {EMOJIS.map((em) => (
              <button key={em} type="button" onClick={() => setMsg((prev) => prev + em)}>
                {em}
              </button>
            ))}
          </div>
          <form className="chat-form" onSubmit={sendChat}>
            <input
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              placeholder="Escreva aqui a mensagem..."
              maxLength={200}
            />
            <button type="submit" aria-label="Enviar mensagem">
              <Send size={15} />
            </button>
          </form>
        </div>
      </aside>
    </section>
  )
}

export function DailyBonus({ ctx }) {
  const [info, setInfo] = useState(null)
  const [claiming, setClaiming] = useState(false)

  useEffect(() => {
    api('bonus')
      .then(setInfo)
      .catch(() => {})
  }, [])

  async function claim() {
    if (claiming || !info || info.claimedToday) return
    setClaiming(true)
    try {
      const res = await api('bonus/claim', {})
      setInfo(res)
      await ctx.refresh()
      ctx.notify(`Bônus do Dia ${res.day} resgatado: +${res.reward} fichas!`)
    } catch (e) {
      ctx.notify(e.message)
    } finally {
      setClaiming(false)
    }
  }

  return (
    <div className="modalpad bonus-modal">
      <div className="kicker">
        <Gift size={17} /> Recompensa Diária
      </div>
      <h2>Bônus Diário Progressivo</h2>
      <p className="bonus-sub">Entre todo dia para ganhar fichas grátis e subir no ranking.</p>
      {info && (
        <>
          <div className="bonus-grid">
            {info.rewards.map((amt, i) => {
              const day = i + 1
              const active = day === info.day && !info.claimedToday
              const past = day < info.day || (day === info.day && info.claimedToday)
              return (
                <div key={day} className={'bonus-day ' + (active ? 'active' : past ? 'done' : '')}>
                  <small>Dia {day}</small>
                  <strong>+{amt}</strong>
                  <span>{past ? '✓' : active ? '🎁' : '🔒'}</span>
                </div>
              )
            })}
          </div>
          <button className="primary bonus-claim-btn" disabled={info.claimedToday || claiming} onClick={claim}>
            {info.claimedToday
              ? 'Bônus de hoje já resgatado ✓'
              : `Resgatar +${info.nextReward} fichas (Dia ${info.day})`}
          </button>
        </>
      )}
    </div>
  )
}
