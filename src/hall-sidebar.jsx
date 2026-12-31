import { useEffect, useRef, useState } from 'react'
import { Send, Settings, UsersRound } from 'lucide-react'
import { api } from './ui'

const EMOJIS = ['👏', '🔥', '😄', '🃏', '🏆', '😎', '❤️', '👍']

// O salão e as partidas rápidas usam a mesma lista e o mesmo chat público.
// Só uma instância fica ativa por vez, mesmo quando a partida está sobre a lista de mesas.
export function useHall(hall, gameFilter, userId, paused) {
  const [data, setData] = useState({ halls: [], tables: [], playersList: [], chat: [] })
  const [problem, error] = useState('')
  const generation = useRef(0)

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
    if (paused) return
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
  }, [hall, gameFilter, paused, userId])

  useEffect(() => {
    if (paused) return
    setData((d) => ({ ...d, currentHall: null, tables: [], chat: [], playersList: [] }))
    load(hall, gameFilter)
    const poll = setInterval(() => load(hall, gameFilter), 6000)
    return () => {
      generation.current++
      clearInterval(poll)
    }
  }, [hall, gameFilter, paused, userId])

  function updateMessages(messages) {
    setData((d) => (d.currentHall === hall ? { ...d, chat: messages } : d))
  }
  return { data, problem, updateMessages }
}

export function HallChat({ hall, hallName, gameName, chat, updateMessages }) {
  const [chatText, setChatText] = useState('')
  const [sending, setSending] = useState(false)
  const chatEnd = useRef(null)

  const [problem, setProblem] = useState('')
  useEffect(() => {
    const el = chatEnd.current?.parentElement
    if (el) el.scrollTop = el.scrollHeight
  }, [chat.at(-1)?.id])

  async function sendChat(e) {
    e.preventDefault()
    if (!chatText.trim() || sending) return
    setSending(true)
    try {
      const res = await api('lobby/chat', { hall, text: chatText.trim() })
      updateMessages(res.chat)
      setProblem('')
      setChatText('')
    } catch (e) {
      setProblem(e.message)
    }
    setSending(false)
  }

  return (
    <div className="ludi-chat-box">
      <div className="ludi-chat-feed">
        <div className="ludi-chat-sys">
          Sala <b>{hallName}</b> • {gameName}. Bem-vindo ao Jogaê!
        </div>
        {chat.map((m) =>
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
          <button
            key={em}
            type="button"
            onClick={() => setChatText((t) => (t.length + em.length <= 200 ? t + em : t))}
          >
            {em}
          </button>
        ))}
      </div>
      {problem && (
        <div role="alert" className="error">
          {problem}
        </div>
      )}
      <form className="ludi-chat-form" onSubmit={sendChat}>
        <input
          aria-label="Mensagem pública da sala"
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
  )
}

function PlayerList({ players, onPlayer, individual }) {
  const meList = players.filter((p) => p.me)
  const othersList = players.filter((p) => !p.me)
  return (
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
            <span className="ludi-lv">{p.level ?? '–'}</span>
            <span>{p.xp?.toLocaleString('pt-BR') ?? '–'}</span>
            <span>{p.tableNo || '--'}</span>
          </div>
        ))}
        <div className="ludi-players-group">Outros jogadores ({othersList.length})</div>
        {!othersList.length ? (
          <div className="ludi-player-empty">
            {individual ? 'Você está a sós na sala.' : 'Convide amigos para jogar nesta sala!'}
          </div>
        ) : (
          othersList.map((p) => (
            <div key={p.id || p.name} className="ludi-player-row">
              {onPlayer ? (
                <button type="button" className="ludi-p-name" onClick={() => onPlayer(p.id)}>
                  {p.name}
                </button>
              ) : (
                <span className="ludi-p-name">{p.name}</span>
              )}
              <span className="ludi-lv">{p.level ?? '–'}</span>
              <span>{p.xp?.toLocaleString('pt-BR') ?? '–'}</span>
              <span>{p.tableNo || '--'}</span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export function HallSidebar({
  players,
  sideTab,
  setSideTab,
  settings,
  children,
  onPlayer,
  individual,
  footer,
}) {
  return (
    <aside className="ludi-sidebar">
      <div className="ludi-side-tabs">
        <button
          type="button"
          aria-pressed={sideTab === 'sala'}
          className={sideTab === 'sala' ? 'on' : ''}
          onClick={() => setSideTab('sala')}
        >
          <UsersRound size={15} /> Sala ({players.length})
        </button>
        <button
          type="button"
          aria-pressed={sideTab === 'ajustes'}
          className={sideTab === 'ajustes' ? 'on' : ''}
          onClick={() => setSideTab('ajustes')}
        >
          <Settings size={15} /> Ajustes
        </button>
      </div>

      {sideTab === 'sala' ? (
        <>
          <PlayerList players={players} onPlayer={onPlayer} individual={individual} />
          {children}
        </>
      ) : (
        settings
      )}
      {footer}
    </aside>
  )
}
