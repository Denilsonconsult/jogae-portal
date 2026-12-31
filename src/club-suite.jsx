import { useEffect, useRef, useState } from 'react'
import {
  Award,
  Check,
  Coins,
  Crown,
  Flame,
  Gift,
  MessageCircle,
  Send,
  Sparkles,
  Target,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { api, Avatar } from './ui'
import './club-suite.css'

const VIP_LABELS = {
  prata: { text: 'VIP PRATA', cls: 'vip-prata' },
  ouro: { text: 'VIP OURO', cls: 'vip-ouro' },
  diamante: { text: 'VIP DIAMANTE', cls: 'vip-diamante' },
  magnata: { text: 'MAGNATA', cls: 'vip-magnata' },
}

export function VipBadge({ tier }) {
  if (!tier || !VIP_LABELS[tier]) return null
  const { text, cls } = VIP_LABELS[tier]
  return (
    <span className={'vip-badge ' + cls}>
      <Crown size={11} />
      {text}
    </span>
  )
}

// ============================================================================
// 1. CLUBE VIP JOGAÊ
// ============================================================================
export function VipClubModal({ ctx }) {
  const [data, setData] = useState(null)
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')

  useEffect(() => {
    let alive = true
    api('vip')
      .then((res) => alive && setData(res))
      .catch((e) => alive && setErr(e.message))
    return () => {
      alive = false
    }
  }, [])

  async function joinTier(tier) {
    setErr('')
    setBusy(tier.id)
    try {
      const res = await api('vip/join', { tierId: tier.id })
      setData((prev) => ({ ...prev, active: res.active, balance: res.balance }))
      await ctx.refresh()
      ctx.notify(`Bem-vindo ao Clube ${tier.name}!`)
    } catch (e) {
      setErr(e.message)
    } finally {
      setBusy('')
    }
  }

  async function claimDaily() {
    setErr('')
    setBusy('daily')
    try {
      const res = await api('vip/daily-bonus', {})
      setData((prev) => ({ ...prev, active: res.active, balance: res.balance }))
      await ctx.refresh()
      ctx.notify(`+${res.credited.toLocaleString('pt-BR')} fichas VIP creditadas!`)
    } catch (e) {
      setErr(e.message)
    } finally {
      setBusy('')
    }
  }

  const active = data?.active
  const balance = data?.balance ?? ctx.user.chips ?? 0

  return (
    <div className="csuite">
      <div className="csuite-head vip">
        <div>
          <span className="csuite-kicker">
            <Crown size={14} /> Clube VIP Jogaê • Benefícios Exclusivos
          </span>
          <h2>Clube VIP</h2>
          <p>Use fichas de teste para ativar um plano por 30 dias. Sem renovação automática.</p>
        </div>
        <div className="csuite-wallet">
          <Coins size={16} />
          <strong>{Number(balance).toLocaleString('pt-BR')}</strong>
          <span>fichas</span>
          <button type="button" className="csuite-buy-btn" onClick={() => ctx.open('loja')}>
            + Fichas
          </button>
        </div>
      </div>

      {active && (
        <div className="vip-active-banner">
          <div className="vip-active-left">
            <Crown size={24} />
            <div>
              <strong>Seu plano ativo: {active.name}</strong>
              <small>
                Multiplicador {active.bonusMult} no Ranking • Válido até{' '}
                {new Date(active.expiresAt).toLocaleDateString('pt-BR')}
              </small>
            </div>
          </div>
          <button
            type="button"
            className="vip-daily-btn"
            disabled={!active.canClaimDaily || busy === 'daily'}
            onClick={claimDaily}
          >
            <Gift size={16} />
            {active.canClaimDaily
              ? `Resgatar +${active.dailyBonus.toLocaleString('pt-BR')} fichas hoje`
              : 'Bônus VIP de hoje resgatado ✓'}
          </button>
        </div>
      )}

      {err && <div className="csuite-err">{err}</div>}

      {!data ? (
        <div className="csuite-loading">Carregando planos do Clube VIP...</div>
      ) : (
        <div className="vip-grid">
          {data.tiers.map((tier) => {
            const isCurrent = active?.id === tier.id
            const canAfford = balance >= tier.priceChips
            return (
              <div
                key={tier.id}
                className={'vip-card' + (tier.popular ? ' popular' : '') + (isCurrent ? ' active' : '')}
                style={{ '--vip-color': tier.color }}
              >
                {tier.popular && <span className="vip-ribbon">Destaque</span>}
                <div className="vip-card-head">
                  <Crown size={22} style={{ color: tier.color }} />
                  <h3>{tier.name}</h3>
                  <span className="vip-mult">{tier.bonusMult} Ranking</span>
                </div>
                <div className="vip-price">
                  <Coins size={16} />
                  <strong>{tier.priceChips.toLocaleString('pt-BR')}</strong>
                  <small>fichas / 30 dias</small>
                </div>
                <ul className="vip-perks">
                  {tier.perks.map((p) => (
                    <li key={p}>
                      <Check size={14} />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
                {isCurrent ? (
                  <button type="button" className="vip-cta current" disabled>
                    <Check size={15} /> Plano Ativo
                  </button>
                ) : active ? (
                  <button type="button" className="vip-cta current" disabled>
                    Plano indisponível até o fim do atual
                  </button>
                ) : canAfford ? (
                  <button type="button" className="vip-cta" disabled={!!busy} onClick={() => joinTier(tier)}>
                    {busy === tier.id ? 'Ativando...' : `Ativar ${tier.name}`}
                  </button>
                ) : (
                  <button type="button" className="vip-cta need" onClick={() => ctx.open('loja')}>
                    Comprar fichas para ativar
                  </button>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ============================================================================
// 2. MISSÕES DIÁRIAS & CONQUISTAS (MEDALHAS)
// ============================================================================
export function MissionsModal({ ctx }) {
  const [tab, setTab] = useState('daily')
  const [data, setData] = useState(null)
  const [claiming, setClaiming] = useState('')
  const [err, setErr] = useState('')

  useEffect(() => {
    let alive = true
    api('missions')
      .then((res) => alive && setData(res))
      .catch((e) => alive && setErr(e.message))
    return () => {
      alive = false
    }
  }, [])

  async function claim(mission) {
    setErr('')
    setClaiming(mission.id)
    try {
      const res = await api('missions/claim', { missionId: mission.id })
      setData(res)
      await ctx.refresh()
      ctx.notify(`+${res.credited.toLocaleString('pt-BR')} fichas resgatadas!`)
    } catch (e) {
      setErr(e.message)
    } finally {
      setClaiming('')
    }
  }

  const dailyReady = (data?.daily || []).filter((m) => m.ready).length
  const achReady = (data?.achievements || []).filter((m) => m.ready).length
  const list = tab === 'daily' ? data?.daily || [] : data?.achievements || []

  return (
    <div className="csuite">
      <div className="csuite-head missions">
        <div>
          <span className="csuite-kicker">
            <Target size={14} /> Missões & Conquistas • Ganhe Fichas Jogando
          </span>
          <h2>Missões Diárias e Medalhas</h2>
          <p>Cumpra desafios nas mesas do Jogaê e resgate recompensas em fichas todos os dias.</p>
        </div>
        <div className="csuite-wallet">
          <Coins size={16} />
          <strong>{Number(data?.balance ?? ctx.user.chips ?? 0).toLocaleString('pt-BR')}</strong>
          <span>fichas</span>
        </div>
      </div>

      <div className="csuite-tabs">
        <button
          type="button"
          className={'csuite-tab' + (tab === 'daily' ? ' on' : '')}
          onClick={() => setTab('daily')}
        >
          <Flame size={15} />
          Missões Diárias
          {dailyReady > 0 && <span className="csuite-dot">{dailyReady}</span>}
        </button>
        <button
          type="button"
          className={'csuite-tab' + (tab === 'achievements' ? ' on' : '')}
          onClick={() => setTab('achievements')}
        >
          <Award size={15} />
          Conquistas & Medalhas
          {achReady > 0 && <span className="csuite-dot">{achReady}</span>}
        </button>
      </div>

      {err && <div className="csuite-err">{err}</div>}

      {!data ? (
        <div className="csuite-loading">Carregando missões e medalhas...</div>
      ) : (
        <div className="missions-list">
          {list.map((m) => {
            const pct = Math.min(100, Math.round((m.progress / m.target) * 100))
            return (
              <div
                key={m.id}
                className={'mission-card' + (m.ready ? ' ready' : '') + (m.claimed ? ' done' : '')}
              >
                <div className="mission-icon">
                  {m.medal ? <span>{m.medal}</span> : <Sparkles size={20} />}
                </div>
                <div className="mission-info">
                  <strong>{m.title}</strong>
                  <small>{m.desc}</small>
                  <div className="mission-bar">
                    <div className="mission-bar-fill" style={{ width: pct + '%' }} />
                  </div>
                  <span className="mission-progress">
                    {m.progress} / {m.target}
                  </span>
                </div>
                <div className="mission-action">
                  <div className="mission-reward">
                    <Coins size={14} /> +{m.reward.toLocaleString('pt-BR')}
                  </div>
                  {m.claimed ? (
                    <span className="mission-status done">
                      <Check size={14} /> Resgatado
                    </span>
                  ) : m.ready ? (
                    <button
                      type="button"
                      className="mission-claim-btn"
                      disabled={claiming === m.id}
                      onClick={() => claim(m)}
                    >
                      {claiming === m.id ? 'Resgatando...' : 'Resgatar'}
                    </button>
                  ) : (
                    <span className="mission-status">Em andamento</span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ============================================================================
// 3. CHAT COM EMOJIS NA MESA (Em tempo real dentro da partida)
// ============================================================================
const QUICK_EMOJIS = ['😂', '👏', '🔥', '🃏', '👑', '😎', '💪', '❤️', '😱', '🎉', '🤝', '🍀']
const QUICK_PHRASES = [
  'Boa jogada!',
  'Truco!',
  'Que sorte!',
  'Vamos outra?',
  'Valeu, parceiro!',
  'Tô chegando!',
]

export function TableEmojiChat({ matchId, ctx, embedded = false }) {
  const [open, setOpen] = useState(embedded)
  const [muted, setMuted] = useState(false)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [floating, setFloating] = useState([])
  const [unread, setUnread] = useState(0)
  const lastIdRef = useRef('')
  const scrollRef = useRef(null)

  function spawnFloat(emoji, name) {
    if (muted || !emoji) return
    const fid = Math.random().toString(36).slice(2)
    const left = 18 + Math.round(Math.random() * 64)
    setFloating((prev) => [...prev.slice(-6), { id: fid, emoji, name, left }])
    setTimeout(() => {
      setFloating((prev) => prev.filter((x) => x.id !== fid))
    }, 2400)
  }

  useEffect(() => {
    if (!matchId) return
    let alive = true
    async function poll() {
      try {
        const res = await api(`match-chat/${encodeURIComponent(matchId)}`)
        if (!alive) return
        const list = res.messages || []
        const newest = list[list.length - 1]
        if (newest && newest.id !== lastIdRef.current) {
          const hadPrev = Boolean(lastIdRef.current)
          lastIdRef.current = newest.id
          if (hadPrev) {
            if (newest.emoji) spawnFloat(newest.emoji, newest.name)
            if (!open && newest.uid !== ctx.user.id) setUnread((u) => u + 1)
          }
        }
        setMessages(list)
      } catch {}
    }
    poll()
    const iv = setInterval(poll, 3200)
    return () => {
      alive = false
      clearInterval(iv)
    }
  }, [matchId, open, muted])

  useEffect(() => {
    if (open) {
      setUnread(0)
      requestAnimationFrame(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
      })
    }
  }, [open, messages.length])

  async function sendPayload(payload) {
    if (!matchId || sending) return
    setSending(true)
    try {
      const res = await api(`match-chat/${encodeURIComponent(matchId)}`, payload)
      if (res.messages) setMessages(res.messages)
      if (res.message) {
        lastIdRef.current = res.message.id
        if (res.message.emoji) spawnFloat(res.message.emoji, res.message.name)
      }
      setText('')
    } catch {
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      {/* Emojis flutuantes animados sobre a mesa */}
      {floating.length > 0 && (
        <div className="table-emoji-stage" aria-hidden="true">
          {floating.map((f) => (
            <div key={f.id} className="table-emoji-pop" style={{ left: f.left + '%' }}>
              <span className="pop-ico">{f.emoji}</span>
              <span className="pop-name">{f.name}</span>
            </div>
          ))}
        </div>
      )}

      {/* Barra flutuante compacta na mesa */}
      <div className={embedded ? 'card-table-chat' : 'table-chat-dock'}>
        {!embedded && (
          <div className="table-quick-emojis">
            {QUICK_EMOJIS.slice(0, 6).map((em) => (
              <button
                key={em}
                type="button"
                className="tchat-emoji-btn"
                onClick={() => sendPayload({ emoji: em })}
                title={`Reagir com ${em}`}
              >
                {em}
              </button>
            ))}
            <button
              type="button"
              className={'tchat-open-btn' + (open ? ' on' : '')}
              onClick={() => setOpen((v) => !v)}
            >
              <MessageCircle size={16} />
              <span>Chat da Mesa</span>
              {unread > 0 && <span className="tchat-unread">{unread}</span>}
            </button>
          </div>
        )}

        {open && (
          <div className="table-chat-drawer">
            <div className="tchat-head">
              <strong>Chat & Emojis da Mesa</strong>
              <div className="tchat-head-btns">
                <button
                  type="button"
                  title={muted ? 'Ativar animações' : 'Silenciar emojis'}
                  onClick={() => setMuted((m) => !m)}
                >
                  {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                </button>
                {!embedded && (
                  <button type="button" onClick={() => setOpen(false)} aria-label="Fechar chat">
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>

            <div className="tchat-messages" ref={scrollRef}>
              {messages.length === 0 ? (
                <div className="tchat-empty">Mande um emoji ou uma frase rápida para animar a mesa!</div>
              ) : (
                messages.map((m) => (
                  <div key={m.id} className={'tchat-msg' + (m.uid === ctx.user.id ? ' mine' : '')}>
                    <Avatar id={m.avatar} config={m.avatarConfig} />
                    <div className="tchat-bubble">
                      <div className="tchat-meta">
                        <b>{m.name}</b>
                        <VipBadge tier={m.vipTier} />
                      </div>
                      {m.emoji && <div className="tchat-big-emoji">{m.emoji}</div>}
                      {m.text && <div className="tchat-text">{m.text}</div>}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="tchat-all-emojis">
              {QUICK_EMOJIS.map((em) => (
                <button key={em} type="button" onClick={() => sendPayload({ emoji: em })}>
                  {em}
                </button>
              ))}
            </div>

            <div className="tchat-phrases">
              {QUICK_PHRASES.map((p) => (
                <button key={p} type="button" onClick={() => sendPayload({ text: p })}>
                  {p}
                </button>
              ))}
            </div>

            <form
              className="tchat-form"
              onSubmit={(e) => {
                e.preventDefault()
                if (text.trim()) sendPayload({ text: text.trim() })
              }}
            >
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Escreva no chat da mesa..."
                maxLength={140}
              />
              <button type="submit" disabled={sending || !text.trim()} aria-label="Enviar">
                <Send size={15} />
              </button>
            </form>
          </div>
        )}
      </div>
    </>
  )
}
