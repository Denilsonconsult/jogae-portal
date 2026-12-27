import { useState, useEffect, useRef } from 'react'
import {
  Star,
  Coins,
  Users,
  X,
  Send,
  Maximize2,
  Minimize2,
  Sparkles,
  Trash2,
  Shuffle,
  Volume2,
  Settings,
  Dices,
} from 'lucide-react'
import { api } from './ui'

export const DEFAULT_GAME_SETTINGS = {
  roomInfoInChat: true,
  sound: true,
  voices: true,
  acceptInvites: true,
  textBubbles: true,
  achievements: true,
  quality: 'Alta',
  showTutorial: true,
  privateChat: 'all', // 'all' | 'friends' | 'ask' | 'none'
}

export function loadGameSettings() {
  try {
    const raw = localStorage.getItem('jogae_game_settings')
    return raw ? { ...DEFAULT_GAME_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_GAME_SETTINGS }
  } catch {
    return { ...DEFAULT_GAME_SETTINGS }
  }
}

export function saveGameSettings(next) {
  try {
    localStorage.setItem('jogae_game_settings', JSON.stringify(next))
  } catch {}
}

export const BICHO_LIST = [
  { id: 1, name: 'Avestruz', emoji: '🐦', tens: '01-04' },
  { id: 2, name: 'Águia', emoji: '🦅', tens: '05-08' },
  { id: 3, name: 'Burro', emoji: '🫏', tens: '09-12' },
  { id: 4, name: 'Borboleta', emoji: '🦋', tens: '13-16' },
  { id: 5, name: 'Cachorro', emoji: '🐶', tens: '17-20' },
  { id: 6, name: 'Cabra', emoji: '🐐', tens: '21-24' },
  { id: 7, name: 'Carneiro', emoji: '🐏', tens: '25-28' },
  { id: 8, name: 'Camelo', emoji: '🐪', tens: '29-32' },
  { id: 9, name: 'Cobra', emoji: '🐍', tens: '33-36' },
  { id: 10, name: 'Coelho', emoji: '🐰', tens: '37-40' },
  { id: 11, name: 'Cavalo', emoji: '🐴', tens: '41-44' },
  { id: 12, name: 'Elefante', emoji: '🐘', tens: '45-48' },
  { id: 13, name: 'Galo', emoji: '🐓', tens: '49-52' },
  { id: 14, name: 'Gato', emoji: '🐱', tens: '53-56' },
  { id: 15, name: 'Jacaré', emoji: '🐊', tens: '57-60' },
  { id: 16, name: 'Leão', emoji: '🦁', tens: '61-64' },
  { id: 17, name: 'Macaco', emoji: '🐒', tens: '65-68' },
  { id: 18, name: 'Porco', emoji: '🐷', tens: '69-72' },
  { id: 19, name: 'Pavão', emoji: '🦚', tens: '73-76' },
  { id: 20, name: 'Peru', emoji: '🦃', tens: '77-80' },
  { id: 21, name: 'Touro', emoji: '🐂', tens: '81-84' },
  { id: 22, name: 'Tigre', emoji: '🐯', tens: '85-88' },
  { id: 23, name: 'Urso', emoji: '🐻', tens: '89-92' },
  { id: 24, name: 'Veado', emoji: '🦌', tens: '93-96' },
  { id: 25, name: 'Vaca', emoji: '🐄', tens: '97-00' },
]

export const DEFAULT_ROOM = {
  id: 'orla-atalaia',
  name: 'Orla de Atalaia',
  minBet: 10,
  maxBet: 5000,
  tier: 'Iniciante',
}

export function LevelBadge({ level = 1, xp = 0, nextXp = 100, compact = false, showBar = false, gameLabel = '' }) {
  const pct = Math.min(100, Math.round(((xp || 0) / Math.max(1, nextXp || 100)) * 100))
  return (
    <div
      className={'jg-level-badge ' + (compact ? 'compact' : '')}
      title={`Nível ${level} • ${xp}/${nextXp} XP`}
    >
      <span className="jg-level-star">
        <Star size={compact ? 18 : 22} fill="#fbbf24" color="#b45309" strokeWidth={2} />
        <b>{level}</b>
      </span>
      {showBar && (
        <div className="jg-level-bar-wrap">
          <div className="jg-level-meta">
            <span>{gameLabel ? `${gameLabel} • Nv.${level}` : `Nível ${level}`}</span>
            <small>
              {xp}/{nextXp} XP
            </small>
          </div>
          <div className="jg-level-track">
            <div className="jg-level-fill" style={{ width: pct + '%' }} />
          </div>
        </div>
      )}
    </div>
  )
}

export function GameTopBar({ ctx, game, gameName, room, onOpenRooms, fullscreen, onToggleFullscreen }) {
  const user = ctx.user || {}
  const gameProg = user.gameLevels?.[game]
  return (
    <div className="jg-game-topbar">
      <div className="jg-gtb-left">
        <button type="button" className="jg-salas-btn" onClick={onOpenRooms} title="Trocar de sala (15 salas)">
          <Users size={15} />
          <span>Salas</span>
          <small className="jg-room-pill">{room?.name || DEFAULT_ROOM.name}</small>
        </button>
        <button
          type="button"
          className="jg-icon-btn"
          onClick={onToggleFullscreen}
          title={fullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
          aria-label="Alternar tela cheia"
        >
          {fullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
        </button>
      </div>
      <div className="jg-gtb-center">
        <LevelBadge
          level={gameProg?.level || user.level || 1}
          xp={gameProg?.xp ?? user.xp ?? 0}
          nextXp={gameProg?.nextXp || user.nextXp || 100}
          showBar
          gameLabel={gameName}
        />
      </div>
      <div className="jg-gtb-right">
        <span className="jg-chips-pill">
          <Coins size={15} />
          <b>{Number(user.chips || 0).toLocaleString('pt-BR')}</b>
          <small>fichas</small>
        </span>
        <button type="button" className="jg-buy-btn" onClick={() => ctx.open('loja')}>
          Comprar
        </button>
      </div>
    </div>
  )
}

export function GameRoomsModal({ currentRoomId, onSelect, onClose }) {
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    api('game-rooms')
      .then((res) => {
        if (alive) setRooms(res.rooms || [])
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])

  return (
    <div className="jg-rooms-backdrop" onClick={onClose}>
      <div className="jg-rooms-modal" onClick={(e) => e.stopPropagation()}>
        <div className="jg-rooms-head">
          <h3>Escolha uma sala ({rooms.length || 15} salas disponíveis)</h3>
          <button type="button" className="jg-rooms-close" onClick={onClose} aria-label="Fechar">
            <X size={18} />
          </button>
        </div>
        <div className="jg-rooms-cols">
          <span>Nome</span>
          <span>Aposta</span>
          <span>Jogadores</span>
        </div>
        <div className="jg-rooms-list">
          <div className="jg-rooms-group-title">Salas gerais do Jogaê</div>
          {loading && <div className="jg-rooms-loading">Carregando salas...</div>}
          {rooms.map((r) => {
            const active = r.id === currentRoomId
            return (
              <button
                type="button"
                key={r.id}
                className={'jg-room-row ' + (active ? 'active' : '')}
                onClick={() => onSelect(r)}
              >
                <span className="jg-room-name">
                  <i className={'jg-room-dot ' + (r.tier === 'VIP Ouro' ? 'gold' : r.tier === 'Clássica' ? 'blue' : 'green')} />
                  <b>{r.name}</b>
                  <small className="jg-room-tier">{r.tier}</small>
                </span>
                <span className="jg-room-bet">
                  {r.minBet.toLocaleString('pt-BR')} – {r.maxBet.toLocaleString('pt-BR')}
                </span>
                <span className="jg-room-count">
                  <Users size={14} /> {r.playersCount}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export function GameSidePanel({ game, ctx, room }) {
  const [miniTab, setMiniTab] = useState('bingo') // 'spin' | 'bingo' | 'poker'
  const [panelTab, setPanelTab] = useState('sala') // 'sala' | 'ajustes'
  const [settings, setSettings] = useState(loadGameSettings)

  // Mini Bingo state
  const [bingoJackpot, setBingoJackpot] = useState(7020)
  const [freeBingoLeft, setFreeBingoLeft] = useState(3)
  const [cardPrice, setCardPrice] = useState(25000)
  const [autoBuyBingo, setAutoBuyBingo] = useState(false)
  const [bingoRes, setBingoRes] = useState(null)
  const [miniBusy, setMiniBusy] = useState(false)
  const [miniErr, setMiniErr] = useState('')

  // Mini Spin state
  const [spinStake, setSpinStake] = useState(1000)
  const [spinReels, setSpinReels] = useState(['🍒', '⭐', '💎'])
  const [spinRes, setSpinRes] = useState(null)

  // Mini Poker state
  const [pokerStake, setPokerStake] = useState(1000)
  const [pokerRes, setPokerRes] = useState(null)

  // Room presence & chat state
  const [roomPlayers, setRoomPlayers] = useState([])
  const [roomMessages, setRoomMessages] = useState([])
  const [chatText, setChatText] = useState('')
  const chatEndRef = useRef(null)

  const roomId = room?.id || DEFAULT_ROOM.id

  useEffect(() => {
    let alive = true
    api('bicho/info')
      .then((d) => {
        if (!alive) return
        if (d.bingoJackpot) setBingoJackpot(d.bingoJackpot)
        if (typeof d.freeBingoRemaining === 'number') setFreeBingoLeft(d.freeBingoRemaining)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    let alive = true
    async function syncRoom() {
      try {
        const res = await api('game-rooms/join', { roomId, game })
        if (!alive) return
        setRoomPlayers(res.players || [])
        setRoomMessages(res.messages || [])
      } catch {}
    }
    syncRoom()
    const id = setInterval(async () => {
      try {
        const res = await api(`game-rooms/${roomId}/state?game=${encodeURIComponent(game)}`)
        if (!alive) return
        setRoomPlayers(res.players || [])
        setRoomMessages(res.messages || [])
        if (res.bingoJackpot) setBingoJackpot(res.bingoJackpot)
      } catch {}
    }, 6000)
    return () => {
      alive = false
      clearInterval(id)
    }
  }, [roomId, game])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [roomMessages.length])

  function updateSetting(key, value) {
    setSettings((prev) => {
      const next = { ...prev, [key]: value }
      saveGameSettings(next)
      return next
    })
  }

  async function playMiniBingo(cards) {
    if (miniBusy) return
    setMiniBusy(true)
    setMiniErr('')
    try {
      const res = await api('minigames/bingo', { cards, cardPrice, game })
      setBingoRes(res)
      setBingoJackpot(res.bingoJackpot)
      setFreeBingoLeft(res.freeBingoRemaining)
      ctx.refresh()
      if (res.progression?.leveledUp && settings.achievements) {
        ctx.notify(`Parabéns! Você subiu para o Nível ${res.progression.level} (+${res.progression.bonusChips.toLocaleString('pt-BR')} fichas)!`)
      }
    } catch (e) {
      setMiniErr(e.message)
    } finally {
      setMiniBusy(false)
    }
  }

  async function playMiniSpin() {
    if (miniBusy) return
    setMiniBusy(true)
    setMiniErr('')
    try {
      const res = await api('minigames/spin', { stake: spinStake, game })
      setSpinReels(res.reels)
      setSpinRes(res)
      ctx.refresh()
      if (res.progression?.leveledUp && settings.achievements) {
        ctx.notify(`Parabéns! Você subiu para o Nível ${res.progression.level} (+${res.progression.bonusChips.toLocaleString('pt-BR')} fichas)!`)
      }
    } catch (e) {
      setMiniErr(e.message)
    } finally {
      setMiniBusy(false)
    }
  }

  async function playMiniPoker() {
    if (miniBusy) return
    setMiniBusy(true)
    setMiniErr('')
    try {
      const res = await api('minigames/poker', { stake: pokerStake, game })
      setPokerRes(res)
      ctx.refresh()
      if (res.progression?.leveledUp && settings.achievements) {
        ctx.notify(`Parabéns! Você subiu para o Nível ${res.progression.level} (+${res.progression.bonusChips.toLocaleString('pt-BR')} fichas)!`)
      }
    } catch (e) {
      setMiniErr(e.message)
    } finally {
      setMiniBusy(false)
    }
  }

  async function sendRoomChat(e) {
    e.preventDefault()
    const text = chatText.trim()
    if (!text) return
    setChatText('')
    try {
      const res = await api(`game-rooms/${roomId}/chat`, { text })
      if (res.messages) setRoomMessages(res.messages)
    } catch {}
  }

  const meAndFriends = roomPlayers.filter((p) => p.isMe)
  const otherPlayers = roomPlayers.filter((p) => !p.isMe)

  return (
    <aside className="jg-side-panel">
      {/* BLOCO 1: MINI SPIN / MINI BINGO / MINI POKER */}
      <div className="jg-mini-box">
        <div className="jg-mini-tabs">
          <button
            type="button"
            className={miniTab === 'spin' ? 'on' : ''}
            onClick={() => {
              setMiniTab('spin')
              setMiniErr('')
            }}
          >
            Mini Spin
          </button>
          <button
            type="button"
            className={miniTab === 'bingo' ? 'on' : ''}
            onClick={() => {
              setMiniTab('bingo')
              setMiniErr('')
            }}
          >
            Mini Bingo
            {freeBingoLeft > 0 && <i className="jg-mini-badge">{freeBingoLeft}</i>}
          </button>
          <button
            type="button"
            className={miniTab === 'poker' ? 'on' : ''}
            onClick={() => {
              setMiniTab('poker')
              setMiniErr('')
            }}
          >
            Mini Poker
          </button>
        </div>

        <div className="jg-mini-body">
          {miniTab === 'bingo' && (
            <div className="jg-mbingo">
              <div className="jg-mbingo-top">
                <div className="jg-mbingo-jack">
                  <small>Jackpot</small>
                  <b>{bingoJackpot.toLocaleString('pt-BR')}</b>
                </div>
                <button
                  type="button"
                  className="jg-mbingo-price"
                  onClick={() => setCardPrice((p) => (p === 25000 ? 500 : 25000))}
                  title="Clique para alternar valor da cartela (500 ou 25.000)"
                >
                  <small>Preço cartela</small>
                  <b>{cardPrice.toLocaleString('pt-BR')}</b>
                </button>
              </div>
              <div className="jg-mbingo-cards">
                <div className="jg-mbingo-card free">
                  <strong>3</strong>
                  <span>Cartelas</span>
                  <em>GRÁTIS ({freeBingoLeft})</em>
                  <button
                    type="button"
                    disabled={miniBusy || freeBingoLeft <= 0}
                    onClick={() => playMiniBingo(3)}
                  >
                    Usar
                  </button>
                </div>
                {[4, 8, 16].map((cnt) => (
                  <div key={cnt} className="jg-mbingo-card">
                    <strong>{cnt}</strong>
                    <span>Cartelas</span>
                    <small>{(cnt * cardPrice).toLocaleString('pt-BR')}</small>
                    <button type="button" disabled={miniBusy} onClick={() => playMiniBingo(cnt)}>
                      Comprar
                    </button>
                  </div>
                ))}
              </div>
              <label className="jg-mbingo-auto">
                <input
                  type="checkbox"
                  checked={autoBuyBingo}
                  onChange={(e) => setAutoBuyBingo(e.target.checked)}
                />
                <span>Compra automática</span>
              </label>
              {bingoRes && (
                <div className={'jg-mini-result ' + (bingoRes.win > 0 ? 'win' : '')}>
                  <div>
                    {bingoRes.bingosHit > 0
                      ? `BINGO! (${bingoRes.bingosHit})`
                      : bingoRes.linesHit > 0
                        ? `${bingoRes.linesHit} linha(s) premiada(s)!`
                        : 'Rodada concluída'}
                    {' • '}
                    <b>{bingoRes.win > 0 ? `+${bingoRes.win.toLocaleString('pt-BR')} fichas` : '0 fichas'}</b>
                  </div>
                  <small>+{bingoRes.progression?.gainedXp || 15} XP • Bolas: {bingoRes.drawn.slice(0, 8).join(', ')}...</small>
                </div>
              )}
            </div>
          )}

          {miniTab === 'spin' && (
            <div className="jg-mspin">
              <div className="jg-mspin-reels">
                {spinReels.map((icon, i) => (
                  <div key={i} className={'jg-mspin-reel ' + (miniBusy ? 'spinning' : '')}>
                    {icon}
                  </div>
                ))}
              </div>
              <div className="jg-mspin-controls">
                <select value={spinStake} onChange={(e) => setSpinStake(Number(e.target.value))}>
                  {[100, 500, 1000, 5000, 25000, 100000].map((v) => (
                    <option key={v} value={v}>
                      {v.toLocaleString('pt-BR')} fichas
                    </option>
                  ))}
                </select>
                <button type="button" className="jg-mini-go" disabled={miniBusy} onClick={playMiniSpin}>
                  <Dices size={15} /> Girar
                </button>
              </div>
              {spinRes && (
                <div className={'jg-mini-result ' + (spinRes.win > 0 ? 'win' : '')}>
                  <b>{spinRes.label}</b>{' '}
                  {spinRes.win > 0 ? `+${spinRes.win.toLocaleString('pt-BR')} fichas` : ''}
                  <small>+{spinRes.progression?.gainedXp || 12} XP</small>
                </div>
              )}
            </div>
          )}

          {miniTab === 'poker' && (
            <div className="jg-mpoker">
              <div className="jg-mpoker-hand">
                {(pokerRes?.hand || [
                  { rank: 'A', suit: '♠' },
                  { rank: 'K', suit: '♥' },
                  { rank: 'Q', suit: '♦' },
                  { rank: 'J', suit: '♣' },
                  { rank: '10', suit: '♠' },
                ]).map((c, idx) => {
                  const red = c.suit === '♥' || c.suit === '♦'
                  return (
                    <div key={idx} className={'jg-mpoker-card ' + (red ? 'red' : '')}>
                      <span>{c.rank}</span>
                      <b>{c.suit}</b>
                    </div>
                  )
                })}
              </div>
              <div className="jg-mspin-controls">
                <select value={pokerStake} onChange={(e) => setPokerStake(Number(e.target.value))}>
                  {[100, 500, 1000, 5000, 25000, 100000].map((v) => (
                    <option key={v} value={v}>
                      {v.toLocaleString('pt-BR')} fichas
                    </option>
                  ))}
                </select>
                <button type="button" className="jg-mini-go" disabled={miniBusy} onClick={playMiniPoker}>
                  <Sparkles size={15} /> Jogar
                </button>
              </div>
              {pokerRes && (
                <div className={'jg-mini-result ' + (pokerRes.win > 0 ? 'win' : '')}>
                  <b>{pokerRes.resultName}</b>{' '}
                  {pokerRes.win > 0 ? `+${pokerRes.win.toLocaleString('pt-BR')} fichas` : ''}
                  <small>+{pokerRes.progression?.gainedXp || 12} XP</small>
                </div>
              )}
            </div>
          )}

          {miniErr && <div className="jg-mini-err">{miniErr}</div>}
        </div>
      </div>

      {/* BLOCO 2: ABAS SALA & AJUSTES */}
      <div className="jg-panel-box">
        <div className="jg-panel-tabs">
          <button type="button" className={panelTab === 'sala' ? 'on' : ''} onClick={() => setPanelTab('sala')}>
            Sala
          </button>
          <button
            type="button"
            className={panelTab === 'ajustes' ? 'on' : ''}
            onClick={() => setPanelTab('ajustes')}
          >
            <Settings size={13} /> Ajustes
          </button>
        </div>

        {panelTab === 'sala' ? (
          <div className="jg-sala-content">
            <div className="jg-players-head">
              <span>Jogadores</span>
              <span>Nv.</span>
              <span>Fichas</span>
            </div>
            <div className="jg-players-list">
              <div className="jg-players-sub">Você e seus amigos</div>
              {meAndFriends.map((p) => (
                <div key={p.id} className="jg-player-row me">
                  <span className="jg-pr-name">{p.name}</span>
                  <span className="jg-pr-lv">
                    <Star size={12} fill="#fbbf24" color="#b45309" /> {p.level}
                  </span>
                  <span className="jg-pr-chips">{Number(p.chips || 0).toLocaleString('pt-BR')}</span>
                </div>
              ))}
              <div className="jg-players-sub">Outros jogadores ({otherPlayers.length})</div>
              {otherPlayers.length === 0 ? (
                <div className="jg-players-empty">Convide amigos para esta sala!</div>
              ) : (
                otherPlayers.map((p) => (
                  <div key={p.id} className="jg-player-row">
                    <span className="jg-pr-name">{p.name}</span>
                    <span className="jg-pr-lv">
                      <Star size={12} fill="#fbbf24" color="#b45309" /> {p.level}
                    </span>
                    <span className="jg-pr-chips">{Number(p.chips || 0).toLocaleString('pt-BR')}</span>
                  </div>
                ))
              )}
            </div>

            <div className="jg-room-chat">
              <div className="jg-room-chat-log">
                {settings.roomInfoInChat && (
                  <div className="jg-chat-sys warn">
                    Importante: Nunca compartilhe sua senha com ninguém.
                  </div>
                )}
                {roomMessages.map((m) => (
                  <div key={m.id} className={'jg-chat-msg ' + (m.system ? 'sys' : '')}>
                    {!m.system && <b>{m.name}: </b>}
                    <span>{m.text}</span>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
              <form className="jg-room-chat-form" onSubmit={sendRoomChat}>
                <input
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  placeholder="Mensagem na sala..."
                  maxLength={160}
                />
                <button type="submit" aria-label="Enviar">
                  <Send size={14} />
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="jg-ajustes-content">
            <label className="jg-check">
              <input
                type="checkbox"
                checked={settings.roomInfoInChat}
                onChange={(e) => updateSetting('roomInfoInChat', e.target.checked)}
              />
              <span>Ver informações da sala no chat.</span>
            </label>
            <label className="jg-check">
              <input
                type="checkbox"
                checked={settings.sound}
                onChange={(e) => updateSetting('sound', e.target.checked)}
              />
              <span>Som.</span>
            </label>
            <label className="jg-check">
              <input
                type="checkbox"
                checked={settings.voices}
                onChange={(e) => updateSetting('voices', e.target.checked)}
              />
              <span>Vozes no jogo.</span>
            </label>
            <label className="jg-check">
              <input
                type="checkbox"
                checked={settings.acceptInvites}
                onChange={(e) => updateSetting('acceptInvites', e.target.checked)}
              />
              <span>Aceitar convites para jogar.</span>
            </label>
            <label className="jg-check">
              <input
                type="checkbox"
                checked={settings.textBubbles}
                onChange={(e) => updateSetting('textBubbles', e.target.checked)}
              />
              <span>Mostrar balões de texto.</span>
            </label>
            <label className="jg-check">
              <input
                type="checkbox"
                checked={settings.achievements}
                onChange={(e) => updateSetting('achievements', e.target.checked)}
              />
              <span>Mostrar conquistas e notificações.</span>
            </label>
            <div className="jg-select-row">
              <span>Qualidade:</span>
              <select
                value={settings.quality}
                onChange={(e) => updateSetting('quality', e.target.value)}
              >
                <option value="Alta">Alta</option>
                <option value="Média">Média</option>
                <option value="Baixa">Baixa</option>
              </select>
            </div>
            <label className="jg-check">
              <input
                type="checkbox"
                checked={settings.showTutorial}
                onChange={(e) => updateSetting('showTutorial', e.target.checked)}
              />
              <span>Mostrar tutorial ao início.</span>
            </label>
            <div className="jg-radio-group">
              <div className="jg-radio-title">Bate-papo privado:</div>
              {[
                ['all', 'Aceitar todos.'],
                ['friends', 'Aceitar somente amigos.'],
                ['ask', 'Perguntar.'],
                ['none', 'Não aceitar privados.'],
              ].map(([val, lbl]) => (
                <label key={val} className="jg-radio">
                  <input
                    type="radio"
                    name="jg_private_chat"
                    checked={settings.privateChat === val}
                    onChange={() => updateSetting('privateChat', val)}
                  />
                  <span>{lbl}</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}

const BICHO_MODES = [
  { id: 'grupo', label: 'Grupo', needed: 1, hint: 'Escolha 1 animal (18x na cabeça)' },
  { id: 'duque', label: 'Duque', needed: 2, hint: 'Escolha 2 animais (180x)' },
  { id: 'terno', label: 'Terno', needed: 3, hint: 'Escolha 3 animais (1.200x)' },
  { id: 'quadra', label: 'Quadra', needed: 4, hint: 'Escolha 4 animais (4.500x)' },
  { id: 'quina', label: 'Quina', needed: 5, hint: 'Escolha 5 animais (15.000x)' },
  { id: 'avancadas', label: 'Avançadas', needed: 0, hint: 'Dezena, Centena ou Milhar' },
]

export function BichoFullBoard({ ctx, room }) {
  const [mode, setMode] = useState('grupo')
  const [advType, setAdvType] = useState('dezena') // dezena | centena | milhar
  const [advNumber, setAdvNumber] = useState('')
  const [selected, setSelected] = useState([])
  const [stake, setStake] = useState(() => Math.max(100, room?.minBet || 100))
  const [bets, setBets] = useState([])
  const [lastBets, setLastBets] = useState([])
  const [autoBet, setAutoBet] = useState(false)
  const [jackpot, setJackpot] = useState(14900)
  const [countdown, setCountdown] = useState(20)
  const [drawing, setDrawing] = useState(false)
  const [outcome, setOutcome] = useState(null)
  const [err, setErr] = useState('')

  useEffect(() => {
    if (room?.minBet) {
      setStake((prev) => Math.max(room.minBet, Math.min(room.maxBet, prev)))
    }
  }, [room?.id])

  useEffect(() => {
    api('bicho/info')
      .then((d) => {
        if (d.bichoJackpot) setJackpot(d.bichoJackpot)
      })
      .catch(() => {})
  }, [])

  // Contagem regressiva automática de 20s
  useEffect(() => {
    const id = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          return 20
        }
        return c - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (countdown === 20 && !drawing) {
      const toRun = bets.length > 0 ? bets : autoBet && lastBets.length > 0 ? lastBets : null
      if (toRun) runDraw(toRun)
    }
  }, [countdown])

  const modeMeta = BICHO_MODES.find((m) => m.id === mode) || BICHO_MODES[0]
  const step = stake < 1000 ? 100 : stake < 10000 ? 1000 : stake < 100000 ? 10000 : 50000

  function adjustStake(dir) {
    const min = room?.minBet || 10
    const max = room?.maxBet || 1000000
    setStake((s) => Math.max(min, Math.min(max, s + dir * step)))
  }

  function toggleAnimal(animalId) {
    if (mode === 'avancadas') return
    setErr('')
    if (modeMeta.needed === 1) {
      // Adiciona diretamente como aposta de Grupo
      setBets((prev) => [...prev.slice(-11), { mode: 'grupo', picks: [animalId], stake }])
      return
    }
    setSelected((prev) => {
      const next = prev.includes(animalId) ? prev.filter((x) => x !== animalId) : [...prev, animalId]
      if (next.length === modeMeta.needed) {
        setBets((b) => [...b.slice(-11), { mode, picks: next, stake }])
        return []
      }
      return next
    })
  }

  function addAdvancedBet() {
    const len = { dezena: 2, centena: 3, milhar: 4 }[advType]
    const clean = advNumber.replace(/\D/g, '').slice(0, len)
    if (clean.length !== len) {
      setErr(`Digite exatamente ${len} números para ${advType}.`)
      return
    }
    setErr('')
    setBets((prev) => [...prev.slice(-11), { mode: advType, number: clean, stake }])
    setAdvNumber('')
  }

  function randomAdvanced() {
    const len = { dezena: 2, centena: 3, milhar: 4 }[advType]
    const max = Math.pow(10, len)
    setAdvNumber(String(Math.floor(Math.random() * max)).padStart(len, '0'))
  }

  async function runDraw(activeBets = bets) {
    if (drawing) return
    const list = activeBets.length > 0 ? activeBets : lastBets
    if (!list.length) {
      setErr('Escolha pelo menos um animal na estante para apostar!')
      return
    }
    setDrawing(true)
    setErr('')
    try {
      const res = await api('bicho/play', { bets: list, roomId: room?.id })
      setOutcome(res)
      setJackpot(res.bichoJackpot)
      setLastBets(list)
      setBets([])
      setCountdown(20)
      ctx.refresh()
      if (res.progression?.leveledUp) {
        ctx.notify(
          `Subiu para o Nível ${res.progression.level}! Bônus de +${res.progression.bonusChips.toLocaleString('pt-BR')} fichas.`,
        )
      }
    } catch (e) {
      setErr(e.message)
    } finally {
      setDrawing(false)
    }
  }

  const drawnIds = new Set((outcome?.prizes || []).map((p) => p.animalId))
  const headId = outcome?.prizes?.[0]?.animalId

  return (
    <div className="jg-bicho-board">
      {/* Cabeçalho madeira com abas de modalidade e seletor de aposta */}
      <div className="jg-bicho-header">
        <div className="jg-bicho-tabs">
          {BICHO_MODES.map((m) => (
            <button
              type="button"
              key={m.id}
              className={mode === m.id ? 'on' : ''}
              onClick={() => {
                setMode(m.id)
                setSelected([])
                setErr('')
              }}
            >
              {m.label}
            </button>
          ))}
        </div>
        <div className="jg-bicho-stake-box">
          <small>Aposta</small>
          <div className="jg-bicho-stake-ctrl">
            <button type="button" onClick={() => adjustStake(-1)} aria-label="Diminuir aposta">
              −
            </button>
            <span>
              <Coins size={13} /> {stake.toLocaleString('pt-BR')}
            </span>
            <button type="button" onClick={() => adjustStake(1)} aria-label="Aumentar aposta">
              +
            </button>
          </div>
        </div>
      </div>

      <div className="jg-bicho-subbar">
        <span>{modeMeta.hint}</span>
        {selected.length > 0 && (
          <b>
            Selecionados ({selected.length}/{modeMeta.needed}):{' '}
            {selected.map((id) => BICHO_LIST[id - 1].name).join(', ')}
          </b>
        )}
      </div>

      {/* Estante 5x5 dos 25 bichos OU formulário de Avançadas */}
      {mode === 'avancadas' ? (
        <div className="jg-bicho-adv">
          <div className="jg-bicho-adv-types">
            {[
              ['dezena', 'Dezena (60x)'],
              ['centena', 'Centena (600x)'],
              ['milhar', 'Milhar (4.000x)'],
            ].map(([id, lbl]) => (
              <button
                type="button"
                key={id}
                className={advType === id ? 'on' : ''}
                onClick={() => {
                  setAdvType(id)
                  setAdvNumber('')
                }}
              >
                {lbl}
              </button>
            ))}
          </div>
          <div className="jg-bicho-adv-input">
            <input
              inputMode="numeric"
              maxLength={advType === 'dezena' ? 2 : advType === 'centena' ? 3 : 4}
              placeholder={advType === 'dezena' ? 'Ex: 42' : advType === 'centena' ? 'Ex: 742' : 'Ex: 1942'}
              value={advNumber}
              onChange={(e) => setAdvNumber(e.target.value.replace(/\D/g, ''))}
            />
            <button type="button" className="jg-bicho-rand" onClick={randomAdvanced} title="Surpresinha">
              <Shuffle size={15} /> Aleatório
            </button>
            <button type="button" className="jg-bicho-add" onClick={addAdvancedBet}>
              Adicionar aposta
            </button>
          </div>
        </div>
      ) : (
        <div className="jg-bicho-shelf">
          {BICHO_LIST.map((a) => {
            const isPicked = selected.includes(a.id)
            const betCount = bets.filter((b) => b.picks?.includes(a.id)).length
            const isHead = headId === a.id
            const isDrawn = drawnIds.has(a.id)
            return (
              <button
                type="button"
                key={a.id}
                className={
                  'jg-bicho-cell ' +
                  (isPicked ? 'picked ' : '') +
                  (betCount > 0 ? 'has-bet ' : '') +
                  (isHead ? 'hit-head ' : isDrawn ? 'hit-draw ' : '')
                }
                onClick={() => toggleAnimal(a.id)}
                title={`${String(a.id).padStart(2, '0')} ${a.name} (${a.tens})`}
              >
                <span className="jg-bicho-num">{String(a.id).padStart(2, '0')}</span>
                {betCount > 0 && <i className="jg-bicho-chip">{betCount}</i>}
                <span className="jg-bicho-emoji">{a.emoji}</span>
                <b className="jg-bicho-name">{a.name}</b>
                <small className="jg-bicho-tens">{a.tens}</small>
              </button>
            )
          })}
        </div>
      )}

      {err && <div className="jg-bicho-err">{err}</div>}

      {/* Rodapé do Jogo do Bicho: Minhas apostas + Próxima partida + Jackpot */}
      <div className="jg-bicho-footer">
        <div className="jg-bicho-mybets">
          <div className="jg-bicho-mybets-head">
            <b>Minhas apostas ({bets.length})</b>
            <label className="jg-bicho-auto">
              <input type="checkbox" checked={autoBet} onChange={(e) => setAutoBet(e.target.checked)} />
              <span>Autoaposta</span>
            </label>
          </div>
          <div className="jg-bicho-bets-list">
            {bets.length === 0 ? (
              <span className="jg-bicho-empty">Clique nos animais acima para montar sua pule.</span>
            ) : (
              bets.map((b, i) => (
                <div key={i} className="jg-bicho-bet-pill">
                  <span>
                    <b>{b.mode.toUpperCase()}</b>{' '}
                    {b.picks ? b.picks.map((id) => BICHO_LIST[id - 1].name).join('+') : b.number} •{' '}
                    {b.stake.toLocaleString('pt-BR')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setBets((prev) => prev.filter((_, idx) => idx !== i))}
                    aria-label="Remover aposta"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="jg-bicho-timer-box">
          <div className="jg-bicho-jackpot">
            <small>JACKPOT!</small>
            <strong>{jackpot.toLocaleString('pt-BR')}</strong>
          </div>
          <div className="jg-bicho-clock">
            <small>Próxima partida</small>
            <b>00:{String(countdown).padStart(2, '0')}</b>
            <span>Façam suas apostas</span>
          </div>
          <button
            type="button"
            className="jg-bicho-draw-btn"
            disabled={drawing || (bets.length === 0 && lastBets.length === 0)}
            onClick={() => runDraw(bets.length > 0 ? bets : lastBets)}
          >
            {drawing ? 'Sorteando...' : bets.length > 0 ? 'Sortear agora' : 'Repetir e sortear'}
          </button>
        </div>
      </div>

      {/* Resultado dos 5 Prêmios */}
      {outcome && (
        <div className={'jg-bicho-outcome ' + (outcome.totalWin > 0 ? 'win' : '')}>
          <div className="jg-bicho-outcome-head">
            <b>
              {outcome.totalWin > 0
                ? `🎉 Você ganhou ${outcome.totalWin.toLocaleString('pt-BR')} fichas!`
                : 'Resultado do sorteio (1º ao 5º Prêmio)'}
            </b>
            <span>
              +{outcome.progression?.gainedXp || 20} XP • Nível {outcome.progression?.level || 1}
            </span>
          </div>
          <div className="jg-bicho-prizes">
            {outcome.prizes.map((p) => (
              <div key={p.place} className={'jg-bicho-prize ' + (p.place === 1 ? 'head' : '')}>
                <small>{p.place}º Prêmio</small>
                <strong>{p.number}</strong>
                <span>
                  {p.emoji} {p.animalName}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
