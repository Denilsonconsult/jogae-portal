import { useState, useEffect } from 'react'
import { Play, Pause, Star, RotateCw, RefreshCw, Check } from 'lucide-react'
import { fruits, red, symbols, wheel } from './data.mjs'

export function Bingo({ s, move, busy, paused, done }) {
  const [auto, setAuto] = useState(false)
  const [hint, setHint] = useState('')
  const possible = s.actions.filter((a) => a !== 'draw')
  const draws = s.draws,
    canDraw = s.actions.includes('draw')
  useEffect(() => {
    if (!auto || !canDraw || paused || busy) return
    const timer = setTimeout(() => move('draw'), 1900)
    return () => clearTimeout(timer)
  }, [auto, s.revision, paused, busy])
  useEffect(() => {
    setHint('')
  }, [s.revision])
  return (
    <div className="bingoplay">
      <div className="balls">
        <div className="recent" aria-label="Bolas anteriores">
          {draws.slice(-6, -1).map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>
        <div className="ball" key={draws.length} aria-live="polite">
          <b>{draws.at(-1) || '?'}</b>
        </div>
        <div className="drawcount">
          <strong>
            {draws.length} / {s.limit}
          </strong>
          <small>Bolas sorteadas</small>
        </div>
      </div>
      <div className="bingogrid" style={{ '--n': s.n }}>
        {s.n === 5 && [...'BINGO'].map((k) => <b key={k}>{k}</b>)}
        {s.card.map((n, i) => {
          const marked = s.marked.includes(n)
          const eligible = possible.includes(String(n))
          return (
            <button
              className={s.line?.includes(i) ? 'line' : marked ? 'marked' : eligible ? 'ready' : ''}
              key={i}
              aria-pressed={marked}
              aria-label={n === 0 ? 'Livre' : String(n)}
              onClick={() => {
                if (!marked && !s.duel) {
                  if (eligible) move(String(n))
                  else setHint('O número ' + n + ' ainda não saiu.')
                }
              }}
            >
              {n || <Star size={22} fill="currentColor" />}
            </button>
          )
        })}
      </div>
      <div className="hint" role="status">
        {done
          ? s.note
          : s.duel
            ? canDraw
              ? 'Sua vez de sortear. As cartelas se marcam sozinhas.'
              : 'Aguarde o sorteio do outro jogador.'
            : hint ||
              (possible.length
                ? 'Marque os números destacados na cartela.'
                : !draws.length
                  ? 'Complete uma linha, coluna ou diagonal.'
                  : 'Continue o sorteio para completar uma linha.')}
      </div>
      <div className="controls">
        <button
          className="primary"
          disabled={!canDraw || busy}
          onClick={() => {
            setAuto(false)
            move('draw')
          }}
        >
          <Play size={17} fill="currentColor" />
          {canDraw ? 'Sortear bola' : s.duel && !done ? 'Aguardando…' : 'Fim do sorteio'}
        </button>
        {!s.duel && (
          <button
            className="secondary"
            aria-pressed={auto && canDraw}
            disabled={!canDraw}
            onClick={() => setAuto(!auto)}
          >
            {auto && canDraw ? <Pause size={16} /> : <RotateCw size={16} />}
            {auto && canDraw ? 'Pausar' : 'Automático'}
          </button>
        )}
      </div>
      {draws.length > 0 && (
        <details>
          <summary>Ver bolas sorteadas</summary>
          <p>{draws.join(' · ')}</p>
        </details>
      )}
    </div>
  )
}
export function Memoria({ s, move }) {
  return (
    <div>
      <div className="scoreline">
        <b>{s.matches.length / 2} / 8 pares</b>
        <span>{s.tries} / 16 tentativas</span>
      </div>
      <div className="memorygrid">
        {s.tiles.map((v, i) => (
          <button
            aria-label={'Peça ' + (i + 1) + (v !== null ? ' ' + symbols[v] : '')}
            className={s.matches.includes(i) ? 'found' : v !== null ? 'faceup' : ''}
            onClick={() => move(String(i))}
            key={i}
          >
            {v === null ? '?' : symbols[v]}
          </button>
        ))}
      </div>
      <div className="hint">Vire duas peças para encontrar um par.</div>
    </div>
  )
}
export function Frutas({ s, move, done }) {
  const [anim, setAnim] = useState(false)
  useEffect(() => {
    if (s.tries) {
      setAnim(true)
      const t = setTimeout(() => setAnim(false), 690)
      return () => clearTimeout(t)
    }
  }, [s.tries])
  return (
    <div className="fruitgame">
      <div className="slotmachine">
        {s.slots.map((v, i) => (
          <div key={i}>
            <span className={anim ? 'spin' : ''}>{fruits[v]}</span>
          </div>
        ))}
      </div>
      <h3>{s.tries} / 5 giros</h3>
      <div className="hint">Combine três frutas iguais para vencer.</div>
      <button className="primary" disabled={anim || done} onClick={() => move('spin')}>
        <RefreshCw size={18} />
        Girar
      </button>
    </div>
  )
}
export function Roleta({ s, move, done }) {
  const [color, setColor] = useState('Vermelho')
  const angle = 360 / wheel.length
  const colors = ['Vermelho', 'Preto', 'Verde']
  const stop = done && s.number !== null
  return (
    <div className="roulette">
      <div className="wheel">
        <div style={{ transform: 'rotate(' + (stop ? 1800 - wheel.indexOf(s.number) * angle : 0) + 'deg)' }}>
          {wheel.map((n, i) => (
            <div
              className={red.includes(n) ? 'Vermelho' : n === 0 ? 'Verde' : 'Preto'}
              key={n}
              style={{ transform: 'rotate(' + i * angle + 'deg)' }}
            >
              <b>{n}</b>
            </div>
          ))}
          <span>★</span>
        </div>
      </div>
      <div className="hint">Escolha uma cor para a rodada.</div>
      <div className="controls">
        {colors.map((c) => (
          <button
            className={'colorchoice ' + c}
            key={c}
            aria-pressed={color === c}
            onClick={() => setColor(c)}
            disabled={done}
          >
            {color === c && <Check size={16} />}
            {c}
          </button>
        ))}
      </div>
      <button className="primary" onClick={() => move(color)} disabled={done}>
        Girar roleta
      </button>
    </div>
  )
}
