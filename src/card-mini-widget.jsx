import { useState, useEffect } from 'react'
import { ChevronUp, ChevronDown, Info } from 'lucide-react'

const RANKS = ['A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3', '2']
const SUITS = [
  { s: '♥', red: true },
  { s: '♦', red: true },
  { s: '♠', red: false },
  { s: '♣', red: false },
]
const BETS = [500, 1000, 2500, 6000, 10000]
const SPIN_ICONS = ['🍒', '💎', '7️⃣', '🔔', '⭐', '🍀']

function drawPokerHand() {
  const deck = []
  for (const r of RANKS) for (const st of SUITS) deck.push({ r, s: st.s, red: st.red })
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck.slice(0, 5)
}

function evalMiniPoker(cards) {
  const counts = {}
  const suits = new Set()
  for (const c of cards) {
    counts[c.r] = (counts[c.r] || 0) + 1
    suits.add(c.s)
  }
  const vals = Object.values(counts).sort((a, b) => b - a)
  if (vals[0] === 4) return { label: 'Quadra! ×25', mult: 25 }
  if (vals[0] === 3 && vals[1] === 2) return { label: 'Full House! ×9', mult: 9 }
  if (suits.size === 1) return { label: 'Flush! ×6', mult: 6 }
  if (vals[0] === 3) return { label: 'Trinca! ×3', mult: 3 }
  if (vals[0] === 2 && vals[1] === 2) return { label: 'Dois Pares! ×2', mult: 2 }
  if (vals[0] === 2) return { label: 'Par! ×1', mult: 1 }
  return { label: '', mult: 0 }
}

export function CardMiniWidget() {
  const [tab, setTab] = useState('poker')
  const [collapsed, setCollapsed] = useState(false)
  const [betIdx, setBetIdx] = useState(3) // 6000
  const [jackpot, setJackpot] = useState(3405579)
  const [pokerCards, setPokerCards] = useState(() => drawPokerHand())
  const [held, setHeld] = useState([false, false, false, false, false])
  const [spinReels, setSpinReels] = useState(['7️⃣', '💎', '7️⃣'])
  const [bingoNums, setBingoNums] = useState(() =>
    Array.from({ length: 9 }, (_, i) => ({ n: i * 8 + 3, hit: i % 3 === 0 })),
  )
  const [status, setStatus] = useState('')
  const [showInfo, setShowInfo] = useState(false)

  useEffect(() => {
    const id = setInterval(() => setJackpot((v) => v + Math.floor(Math.random() * 19 + 4)), 2200)
    return () => clearInterval(id)
  }, [])

  const bet = BETS[betIdx]

  function playPoker() {
    const fresh = drawPokerHand()
    const next = pokerCards.map((c, i) => (held[i] ? c : fresh[i]))
    setPokerCards(next)
    setHeld([false, false, false, false, false])
    const res = evalMiniPoker(next)
    setStatus(res.mult > 0 ? `${res.label} (+${(bet * res.mult).toLocaleString('pt-BR')})` : 'Tente novamente!')
  }

  function playSpin() {
    const next = [0, 1, 2].map(() => SPIN_ICONS[Math.floor(Math.random() * SPIN_ICONS.length)])
    setSpinReels(next)
    if (next[0] === next[1] && next[1] === next[2]) {
      setStatus(`TRIO ${next[0]}! +${(bet * 15).toLocaleString('pt-BR')}`)
    } else if (next[0] === next[1] || next[1] === next[2] || next[0] === next[2]) {
      setStatus(`Par premiado! +${(bet * 2).toLocaleString('pt-BR')}`)
    } else {
      setStatus('Gire de novo!')
    }
  }

  function playBingo() {
    const drawn = new Set()
    while (drawn.size < 4) drawn.add(Math.floor(Math.random() * 9))
    const next = bingoNums.map((cell, i) => ({
      n: Math.floor(Math.random() * 75) + 1,
      hit: drawn.has(i),
    }))
    setBingoNums(next)
    const rowHit =
      (next[0].hit && next[1].hit && next[2].hit) ||
      (next[3].hit && next[4].hit && next[5].hit) ||
      (next[6].hit && next[7].hit && next[8].hit)
    setStatus(rowHit ? `LINHA! +${(bet * 8).toLocaleString('pt-BR')}` : '4 bolas sorteadas!')
  }

  return (
    <div className={`cmw-root${collapsed ? ' is-collapsed' : ''}`}>
      <div className="cmw-tabs">
        <button
          type="button"
          className={tab === 'spin' ? 'active' : ''}
          onClick={() => {
            setTab('spin')
            setCollapsed(false)
            setStatus('')
          }}
        >
          Mini Spin
        </button>
        <button
          type="button"
          className={tab === 'bingo' ? 'active' : ''}
          onClick={() => {
            setTab('bingo')
            setCollapsed(false)
            setStatus('')
          }}
        >
          Mini Bingo
          <span className="cmw-dot">1</span>
        </button>
        <button
          type="button"
          className={tab === 'poker' ? 'active' : ''}
          onClick={() => {
            setTab('poker')
            setCollapsed(false)
            setStatus('')
          }}
        >
          Mini Poker
        </button>
        <button
          type="button"
          className="cmw-collapse"
          aria-label={collapsed ? 'Expandir mini-jogos' : 'Recolher mini-jogos'}
          onClick={() => setCollapsed((v) => !v)}
        >
          {collapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        </button>
      </div>

      {!collapsed && (
        <div className="cmw-stage">
          <div className="cmw-jackpot">
            <span>JACKPOT</span>
            <strong>{jackpot.toLocaleString('pt-BR')}</strong>
          </div>

          {tab === 'poker' && (
            <div className="cmw-poker-row">
              {pokerCards.map((c, i) => (
                <button
                  key={i}
                  type="button"
                  className={`cmw-card${c.red ? ' is-red' : ''}${held[i] ? ' is-held' : ''}`}
                  title="Clique para segurar esta carta"
                  onClick={() => setHeld((h) => h.map((v, idx) => (idx === i ? !v : v)))}
                >
                  <b>{c.r}</b>
                  <span>{c.s}</span>
                </button>
              ))}
            </div>
          )}

          {tab === 'spin' && (
            <div className="cmw-spin-row">
              {spinReels.map((ico, i) => (
                <span key={i} className="cmw-reel">
                  {ico}
                </span>
              ))}
            </div>
          )}

          {tab === 'bingo' && (
            <div className="cmw-bingo-grid">
              {bingoNums.map((cell, i) => (
                <span key={i} className={`cmw-bingo-cell${cell.hit ? ' hit' : ''}`}>
                  {cell.n}
                </span>
              ))}
            </div>
          )}

          {status && <div className="cmw-status">{status}</div>}
          {showInfo && (
            <div className="cmw-info-tip">
              Mini-jogos recreativos com fichas virtuais Jogaê enquanto aguarda sua vez na mesa.
            </div>
          )}

          <div className="cmw-controls">
            <button
              type="button"
              className="cmw-btn-go"
              onClick={tab === 'poker' ? playPoker : tab === 'spin' ? playSpin : playBingo}
            >
              {tab === 'poker' ? 'DISTRIBUIR' : tab === 'spin' ? 'GIRAR' : 'SORTEAR'}
            </button>
            <button
              type="button"
              className="cmw-btn-bet"
              title="Alterar aposta"
              onClick={() => setBetIdx((i) => (i + 1) % BETS.length)}
            >
              <small>Aposta</small>
              <strong>🪙 {bet.toLocaleString('pt-BR')}</strong>
            </button>
            <button
              type="button"
              className="cmw-btn-info"
              aria-label="Informações do mini-jogo"
              onClick={() => setShowInfo((v) => !v)}
            >
              <Info size={13} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
