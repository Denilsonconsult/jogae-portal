import { memo, useEffect, useRef, useState } from 'react'
import {
  ChevronRight,
  ChevronLeft,
  Coins,
  Crown,
  House,
  Info,
  Minus,
  Plus,
  Settings,
  Trophy,
  Zap,
  X,
  Maximize2,
  Minimize2,
} from 'lucide-react'
import { Avatar, Logo } from './ui'
import { slotAction, slotBets, slotDefaultBet, slotMachines, slotSpinLimit } from './arcade-data.mjs'
import { SlotSymbol } from './slot-symbols'

const format = (n) => n.toLocaleString('pt-BR')
const labels = [
  'melancia',
  'cerejas',
  'estrela',
  'diamante',
  'sino',
  'limão',
  'uvas',
  'sete',
  'coringa',
  'coroa',
  'ás',
  'rei',
  'dama',
]

function SymbolArt({ icon }) {
  return icon < 10 ? (
    <SlotSymbol index={icon} />
  ) : (
    <span className={'vs-letter vs-letter-' + icon} aria-hidden="true">
      {'AKQ'[icon - 10]}
    </span>
  )
}

// Cada rolo termina nas três posições sorteadas pelo servidor. A faixa extra só aparece durante o giro.
const Reels = memo(function Reels({ index, board, before, rolling, speed }) {
  const machine = slotMachines[index]
  const hits = new Set(rolling ? [] : board.hits.flat())
  const announce = index === 0 ? board.grid.slice(3, 6) : board.grid
  return (
    <div
      className={'vs-window' + (rolling ? ' is-spinning' : '')}
      role="img"
      aria-label={rolling ? 'Rolos girando' : announce.map((n) => labels[n]).join(', ')}
    >
      {Array.from({ length: machine.columns }, (_, col) => {
        const cells = [col, col + machine.columns, col + 2 * machine.columns]
        const duration = speed * (0.64 + (0.36 * col) / (machine.columns - 1))
        return (
          <div className="vs-reel" key={col}>
            <div className="vs-strip" key={board.spins} style={{ animationDuration: duration + 'ms' }}>
              {cells.map((n) => (
                <div key={n} className={'vs-cell' + (hits.has(n) ? ' vs-hit' : '')}>
                  <SymbolArt icon={board.grid[n]} />
                </div>
              ))}
              {rolling &&
                cells.map((n) => (
                  <div key={'f' + n}>
                    <SymbolArt icon={machine.symbols[(n + board.spins) % machine.symbols.length]} />
                  </div>
                ))}
              {rolling &&
                cells.map((n) => (
                  <div key={'o' + n}>
                    <SymbolArt icon={before.grid[n]} />
                  </div>
                ))}
            </div>
          </div>
        )
      })}
    </div>
  )
})

function Bet({ index, bet, setBet, disabled }) {
  const pos = slotBets.indexOf(bet)
  const suffix = index ? ' de ' + slotMachines[index].name : ''
  return (
    <div className="vs-bet">
      <button
        type="button"
        aria-label={'Diminuir aposta' + suffix}
        disabled={disabled || pos === 0}
        onClick={() => setBet(slotBets[pos - 1])}
      >
        <Minus />
      </button>
      <div>
        <small>{index ? 'Aposta' : 'Aposta total'}</small>
        <strong className="vs-bet-value">{format(bet)}</strong>
      </div>
      <button
        type="button"
        aria-label={'Aumentar aposta' + suffix}
        disabled={disabled || pos === slotBets.length - 1}
        onClick={() => setBet(slotBets[pos + 1])}
      >
        <Plus />
      </button>
    </div>
  )
}

function SpinButton({ index, spinning, blocked, automatic, remaining, onSpin, onAuto }) {
  const hold = useRef(null)
  const held = useRef(false)
  const clearHold = () => clearTimeout(hold.current)
  useEffect(() => clearHold, [])
  useEffect(() => {
    if (blocked) clearHold()
  }, [blocked])
  const label = index
    ? 'Girar ' + slotMachines[index].name
    : 'Girar • ' + remaining + (remaining === 1 ? ' restante' : ' restantes')
  return (
    <button
      type="button"
      className="vs-spin"
      aria-label={automatic ? 'Parar giro automático' : label}
      disabled={blocked && !automatic}
      onContextMenu={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        held.current = false
        if (index || automatic || blocked || e.button !== 0) return
        clearHold()
        hold.current = setTimeout(() => {
          held.current = true
          onAuto()
        }, 550)
      }}
      onPointerUp={clearHold}
      onPointerCancel={clearHold}
      onPointerLeave={clearHold}
      onClick={(e) => {
        if (held.current && e.detail) {
          held.current = false
          return
        }
        if (automatic) onAuto()
        else onSpin()
      }}
    >
      <strong>{automatic ? 'Parar' : spinning ? '•••' : 'Spin'}</strong>
      {!index && <small>{automatic ? 'Automático' : 'Segure para auto'}</small>}
    </button>
  )
}

function Machine({ index, state, shown, speed, blocked, auto, bet, setBet, spin, toggleAuto, onRules }) {
  const main = index === 0
  const machine = slotMachines[index]
  const board = state.boards[index]
  const remaining = slotSpinLimit - shown.spins
  const spinning = board.spins !== shown.boards[index].spins
  const automatic = auto === index
  const message =
    state.spins !== shown.spins
      ? 'Girando…'
      : shown.payout
        ? '+' + format(shown.payout)
        : !remaining
          ? 'Fim de jogo'
          : !shown.spins
            ? 'Boa sorte!'
            : 'Tente de novo!'
  const controlsDisabled = blocked || auto !== null
  const spinButton = (
    <SpinButton
      index={index}
      blocked={controlsDisabled}
      spinning={spinning}
      automatic={automatic}
      remaining={remaining}
      onSpin={() => spin(index)}
      onAuto={() => toggleAuto(index)}
    />
  )
  const reels = (
    <Reels index={index} board={board} before={shown.boards[index]} rolling={spinning} speed={speed} />
  )
  const stake = <Bet index={index} bet={bet} disabled={controlsDisabled} setBet={setBet} />
  return (
    <section
      className={'vs-machine ' + (main ? 'vs-large' : 'vs-mini')}
      data-index={index}
      aria-label={machine.name}
    >
      {main ? (
        <div className="vs-stage">
          <div className="vs-cabinet">
            <div className="vs-marquee" aria-label={machine.name}>
              <b>Sete</b>
              <b>de Ouro</b>
            </div>
            <div className="vs-frame">
              <i className="vs-bulbs" aria-hidden="true" />
              {reels}
              <i className="vs-bulbs" aria-hidden="true" />
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="vs-mini-title">
            <b>{machine.name}</b>
            <button type="button" aria-label={'Como jogar ' + machine.name} onClick={onRules}>
              <Info size={16} />
            </button>
          </div>
          {reels}
        </>
      )}
      <div className="vs-controls">
        {stake}
        {main ? (
          <>
            <div className="vs-message" aria-live="polite">
              <small>{shown.payout ? 'Prêmio em créditos' : 'Linha central'}</small>
              <strong>{message}</strong>
            </div>
            <button
              type="button"
              className="vs-max"
              aria-label="Aposta máxima"
              disabled={controlsDisabled}
              onClick={() => setBet(slotBets.at(-1))}
            >
              Max
              <br />
              Bet
            </button>
          </>
        ) : (
          <button
            type="button"
            className="vs-auto"
            disabled={controlsDisabled && !automatic}
            aria-pressed={automatic}
            onClick={() => toggleAuto(index)}
          >
            {automatic ? 'Parar' : 'Auto'}
          </button>
        )}
        {spinButton}
      </div>
    </section>
  )
}

function SlotBar({ user, open, navigate }) {
  return (
    <div className="vs-nav">
      <div>
        <Logo go={navigate} />
        <div className="vs-links">
          <button onClick={() => navigate('jogos')}>Jogos</button>
          <button onClick={() => navigate('salas')}>Salas</button>
          <button onClick={() => navigate('ranking')}>Ranking</button>
        </div>
        <button className="vs-user" onClick={() => open('perfil')} aria-label="Meu perfil">
          <Avatar id={user.avatar} config={user.avatarConfig} frame={user.frame} />
          <b>{user.name}</b>
        </button>
        {user.demo && (
          <>
            <button className="vs-buy" onClick={() => open('loja')} title="Loja de fichas do portal">
              <Coins size={17} /> Loja
            </button>
            <button className="vs-club" onClick={() => open('vip')}>
              <Crown size={17} /> Clube VIP
            </button>
          </>
        )}
      </div>
    </div>
  )
}

function SettingsPanel({ fast, setFast, close, startAuto, blocked }) {
  const [full, setFull] = useState(!!document.fullscreenElement)
  const [error, setError] = useState('')
  useEffect(() => {
    const change = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', change)
    return () => document.removeEventListener('fullscreenchange', change)
  }, [])
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      setError('O navegador não permitiu a tela cheia.')
    }
  }
  return (
    <div className="vs-settings">
      <div>
        <strong>Ajustes</strong>
        <button aria-label="Fechar ajustes" onClick={close}>
          <X size={17} />
        </button>
      </div>
      <label>
        <Zap size={17} /> Giro rápido
        <input type="checkbox" checked={fast} onChange={(e) => setFast(e.target.checked)} />
      </label>
      <button disabled={blocked} onClick={startAuto}>
        Giro automático
      </button>
      {document.fullscreenEnabled && (
        <button onClick={fullscreen}>
          {full ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
          {full ? 'Sair da tela cheia' : 'Tela cheia'}
        </button>
      )}
      {error && <small role="alert">{error}</small>}
    </div>
  )
}

export function VideoSlots({ s, move, busy, done, paused, spinError, ctx, onNavigate, onRules }) {
  const [bets, setBets] = useState(() =>
    slotMachines.map((_, i) => (s.lastMachine === i ? s.lastBet : slotDefaultBet)),
  )
  const [auto, setAuto] = useState(null)
  const [fast, setFast] = useState(false)
  const [shown, show] = useState(s)
  const [side, setSide] = useState(true)
  const [settings, setSettings] = useState(false)
  const prefs = useRef(null)
  const rolling = shown.spins !== s.spins
  const speed = fast ? 330 : 950
  const blocked = busy || done || rolling || paused
  const user = ctx.user
  function stop() {
    setAuto(null)
    setSettings(false)
  }
  function spin(i) {
    if (!blocked && !document.hidden) move(slotAction(i, bets[i]))
  }
  function toggleAuto(i) {
    if (auto === i) {
      setAuto(null)
      return
    }
    if (blocked) return
    setAuto(i)
    spin(i)
  }
  function rules() {
    stop()
    onRules()
  }
  function navigate(page) {
    stop()
    onNavigate(page)
  }
  useEffect(() => {
    if (!rolling) return
    const timeout = setTimeout(
      () => show(s),
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 60 : speed,
    )
    return () => clearTimeout(timeout)
  }, [s, rolling, speed])
  useEffect(() => {
    if (paused || done || spinError) {
      stop()
      return
    }
    if (auto === null || busy || rolling) return
    const timeout = setTimeout(() => spin(auto), fast ? 400 : 800)
    return () => clearTimeout(timeout)
  }, [paused, done, spinError, auto, busy, rolling, fast, bets, s.revision])
  useEffect(() => {
    const hide = () => {
      if (document.hidden) stop()
    }
    const dismiss = (e) => {
      if (!prefs.current?.contains(e.target)) setSettings(false)
    }
    document.addEventListener('visibilitychange', hide)
    document.addEventListener('pointerdown', dismiss)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      document.removeEventListener('pointerdown', dismiss)
    }
  }, [])
  useEffect(() => {
    if (!settings) return
    const escape = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        setSettings(false)
      }
    }
    document.addEventListener('keydown', escape)
    return () => document.removeEventListener('keydown', escape)
  }, [settings])
  const machine = (index) => (
    <Machine
      index={index}
      key={index}
      state={s}
      shown={shown}
      speed={speed}
      blocked={blocked || settings}
      auto={auto}
      bet={bets[index]}
      setBet={(value) => setBets((old) => old.map((b, i) => (i === index ? value : b)))}
      spin={spin}
      toggleAuto={toggleAuto}
      onRules={rules}
    />
  )
  return (
    <>
      <SlotBar
        user={user}
        navigate={navigate}
        open={(name) => {
          stop()
          ctx.open(name)
        }}
      />
      <div className={'vs-shell' + (side ? '' : ' vs-alone')}>
        <div className="vs-main">
          <div className="vs-hud">
            <button
              className="vs-round"
              onClick={() => navigate('inicio')}
              aria-label="Voltar ao início"
              title="Início"
            >
              <House />
            </button>
            <div className="vs-balance">
              <Avatar id={user.avatar} config={user.avatarConfig} frame={user.frame} />
              <div>
                <b title="Créditos de demonstração">
                  <Coins /> {format(shown.credits)}
                </b>
                <small style={{ '--left': ((slotSpinLimit - shown.spins) / slotSpinLimit) * 100 + '%' }}>
                  Demo · {slotSpinLimit - shown.spins} {shown.spins === slotSpinLimit - 1 ? 'giro' : 'giros'}
                </small>
              </div>
            </div>
            <button className="vs-events" onClick={() => navigate('torneios')}>
              <Trophy />
              <span>Torneios</span>
            </button>
            <button
              type="button"
              className="vs-jackpot"
              onClick={rules}
              title="Três setes vermelhos na linha central"
            >
              <span>
                Super<b>Jackpot</b>
              </span>
              <strong>{format(bets[0] * 50)}</strong>
            </button>
            <button className="vs-round vs-info" onClick={rules} title="Como jogar" aria-label="Como jogar">
              <Info />
            </button>
            <div ref={prefs} className="vs-prefs">
              <button
                className="vs-round"
                onClick={() => {
                  setAuto(null)
                  setSettings(!settings)
                }}
                aria-label="Ajustes do Video Slots"
                aria-expanded={settings}
                title="Ajustes"
              >
                <Settings />
              </button>
              {settings && (
                <SettingsPanel
                  close={() => setSettings(false)}
                  fast={fast}
                  setFast={setFast}
                  blocked={blocked}
                  startAuto={() => {
                    setSettings(false)
                    toggleAuto(0)
                  }}
                />
              )}
            </div>
          </div>
          {machine(0)}
          <button
            className="vs-collapse"
            aria-label={side ? 'Ocultar máquinas laterais' : 'Mostrar máquinas laterais'}
            aria-expanded={side}
            onClick={() => {
              stop()
              setSide(!side)
            }}
          >
            {side ? <ChevronRight /> : <ChevronLeft />}
          </button>
        </div>
        {side && (
          <div className="vs-side">
            {machine(1)}
            {machine(2)}
          </div>
        )}
      </div>
    </>
  )
}
