import { spot, runner, colors, pawnStyle } from './race.mjs'
import { useEffect, useState } from 'react'
import { ArrowRight, Check, Dices, Flag, Lightbulb, RefreshCw, Star, Sparkles } from 'lucide-react'
import { Card } from './cards'
import { Face } from './boards'
import { animals, animalIcons, group, slotIcons, tracks } from './arcade-data.mjs'

const range = (n) => Array.from({ length: n }, (_, i) => i)
const number = (n) => String(n).padStart(2, '0')
const label = (c) => c.replace('T', '10')

export { MeldTable } from './club'
export function Joker({ s, move, done }) {
  const [mask, hold] = useState(0)
  const count = s.cards.filter((_, i) => mask & (1 << i)).length
  return (
    <>
      <div className="felt poker-draw">
        <small>JOKER POKER</small>
        <strong>{s.combo}</strong>
        <div>
          {s.cards.map((card, i) => (
            <button
              key={i}
              disabled={done}
              aria-label={'Manter ' + label(card)}
              aria-pressed={Boolean(mask & (1 << i))}
              onClick={() => hold(mask ^ (1 << i))}
            >
              {card === '★' ? <span className="playingcard wild">★</span> : <Card card={card} />}
              <span>
                {mask & (1 << i) ? (
                  <>
                    <Check size={12} />
                    Fica
                  </>
                ) : done ? (
                  'Nova'
                ) : (
                  'Trocar'
                )}
              </span>
            </button>
          ))}
        </div>
        <small>★ O curinga assume o melhor valor</small>
      </div>
      <div className="hint">
        {done ? s.note : 'Toque nas cartas que quer manter. Faça dois pares ou mais.'}
      </div>
      <div className="controls">
        <button className="primary" onClick={() => move('keep:' + mask)} disabled={done}>
          <RefreshCw size={17} />
          {count === 5 ? 'Manter a mão' : 'Trocar ' + (5 - count) + (count === 4 ? ' carta' : ' cartas')}
        </button>
      </div>
    </>
  )
}

export function Bicho({ s, move, done }) {
  const [animal, choose] = useState(null)
  const choice = done ? s.animal : animal
  return (
    <>
      <div className="animal-title">
        Escolha um animal <span>•</span> 5 dezenas serão sorteadas
      </div>
      <div className="animals">
        {animals.map((name, i) => (
          <button
            key={name}
            aria-pressed={choice === i}
            aria-label={name}
            disabled={done}
            onClick={() => choose(i)}
            className={s.draws.some((n) => group(n) === i) ? 'found' : ''}
          >
            <span>{animalIcons[i]}</span>
            {name}
          </button>
        ))}
      </div>
      {done ? (
        <div className="balls-drawn">
          {s.draws.map((n) => (
            <b title={animals[group(n)]} key={n}>
              {number(n)}
            </b>
          ))}
        </div>
      ) : (
        <div className="controls">
          <button className="primary" disabled={choice === null} onClick={() => move(String(choice))}>
            Sortear dezenas{' '}
            {choice !== null && ' • ' + number(choice * 4 + 1) + ' a ' + number((choice * 4 + 4) % 100)}
          </button>
        </div>
      )}
      <p className="hint">{done ? s.note : 'Só por diversão, sem apostas ou prêmios em dinheiro.'}</p>
    </>
  )
}
export function DrawGame({ s, move, done }) {
  const duel = s.id === 'tombola',
    cards = duel ? [s.card] : s.cards
  const count = s.draws.length
  return (
    <>
      <div className="numbers-board">
        <div className="drawtitle">
          <b>{duel ? 'Tômbola • 90 bolas' : 'Video Bingo'}</b>
          <span>
            {count} / {duel ? 90 : 35}
          </span>
        </div>
        <div key={count} className="balls-drawn">
          {range(5).map((i) => (
            <b key={i}>{count ? number(s.draws.slice(-5)[i]) : '?'}</b>
          ))}
        </div>
        <div className="tickets">
          {cards.map((card, i) => (
            <div className="ticket" key={i}>
              <div>{duel ? 'Sua cartela' : 'Cartela ' + (i + 1)}</div>
              <div className="ticketgrid" style={{ '--cols': duel ? 9 : 5 }}>
                {card.map((n, j) => (
                  <span
                    key={j}
                    className={
                      n === null
                        ? 'blank'
                        : s.hit?.i === i && s.hit.line.includes(j)
                          ? 'complete'
                          : s.draws.includes(n)
                            ? 'stamped'
                            : ''
                    }
                  >
                    {n}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="hint">
        {done
          ? s.note
          : duel
            ? 'Complete os 15 números antes do adversário.'
            : 'Complete uma linha ou os quatro cantos de uma cartela.'}
      </div>
      <div className="controls">
        <button className="primary" disabled={!s.actions.length} onClick={() => move('draw')}>
          {!done && !s.actions.length ? 'Aguarde…' : 'Sortear 5 bolas'}
        </button>
      </div>
      {count > 0 && (
        <details className="drawhistory">
          <summary>Ver números sorteados</summary>
          {s.draws.join(' • ')}
        </details>
      )}
    </>
  )
}
export function VideoSlots({ s, move, done }) {
  return (
    <>
      <div className="machine">
        <div>
          <Sparkles size={20} /> <strong>Sete linhas</strong> <Sparkles size={20} />
        </div>
        <div className={'reels' + (s.spins ? ' spinning' : '')} key={s.spins}>
          {s.grid.map((icon, i) => (
            <span className={s.hits.some((h) => h.includes(i)) ? 'linehit' : ''} key={i}>
              <b style={{ animationDelay: (i % 5) * 75 + 'ms' }}>{slotIcons[icon]}</b>
            </span>
          ))}
        </div>
        <div className="paylines">
          {tracks.map((row, i) => (
            <svg viewBox="0 0 50 30" key={i} aria-label={'Linha ' + (i + 1)}>
              <polyline
                points={row.map((n, j) => 5 + j * 10 + ',' + (5 + Math.floor(n / 5) * 10)).join(' ')}
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="3"
              />
            </svg>
          ))}
        </div>
      </div>
      <div className="hint">{done ? s.note : 'Alinhe três símbolos iguais a partir da esquerda.'}</div>
      <div className="controls">
        <button className="primary" onClick={() => move('spin')} disabled={done}>
          <RefreshCw size={17} /> Girar • {6 - s.spins} {s.spins === 5 ? 'restante' : 'restantes'}
        </button>
      </div>
    </>
  )
}

export function Parcheesi({ s, move, done }) {
  const [die, select] = useState(0)
  useEffect(() => select(0), [s.revision])
  const pawns = s.pawns.flatMap((team, p) =>
    team.map((step, i) => ({ step, p, i, loc: spot(s, p, step, 32) })),
  )
  function pawn({ p, i, step }) {
    const moves = s.actions.filter((a) => a.startsWith(i + ':'))
    const action = moves.find((a) => a === i + ':' + die) || moves[0]
    const active = p === runner(s, 32) && Boolean(action)
    const value = action?.endsWith('both') ? 5 : s.left[action?.split(':')[1]]
    return (
      <button
        disabled={!active}
        className={'pawn ' + pawnStyle[p] + (active ? ' canMove' : '')}
        key={p + '-' + i}
        onClick={() => move(action)}
        aria-label={'Peão ' + (colors[p] + ' ') + (i + 1) + (active ? ', usar ' + value : '')}
      >
        {step === 32 ? <Flag size={13} /> : i + 1}
      </button>
    )
  }
  const pass = s.actions.includes('pass')
  const current = s.left.length ? s.left : s.dice
  return (
    <>
      <div className={'ludoboard race' + (s.pairs ? ' four-seats' : '')}>
        {range(32).map((n) => {
          const part = Math.floor(n / 8),
            k = n % 8
          const items = pawns.filter((x) => x.loc === n)
          return (
            <div
              className={
                'square ' +
                (n % (32 / s.pawns.length) === 0 ? 'start-' + pawnStyle[n / (32 / s.pawns.length)] : '')
              }
              key={n}
              style={{ gridRow: [1, k + 1, 9, 9 - k][part], gridColumn: [k + 1, 9, 9 - k, 1][part] }}
            >
              {items.length ? (
                items.map(pawn)
              ) : k === 0 ? (
                <Star size={16} />
              ) : (
                <ArrowRight size={12} style={{ transform: 'rotate(' + 90 * part + 'deg)' }} />
              )}
            </div>
          )
        })}
        <div className="centerboard">
          {s.pairs && (
            <small>
              {s.turn === s.me && runner(s, 32) !== s.me
                ? 'Mova os peões do parceiro'
                : 'Você joga de ' + colors[s.me]}
            </small>
          )}
          {[0, 1].map((p) => (
            <div key={p} className="base">
              {pawns.filter((x) => x.p % 2 === p && x.loc === -1).map(pawn)}
            </div>
          ))}
          <div className="dicepair" key={s.revision}>
            {current.length ? (
              current.map((n, i) => (
                <button
                  className="dice"
                  aria-label={'Dado ' + (i + 1) + ' com valor ' + n}
                  aria-pressed={s.left.length > 0 && s.turn === s.me && die === i}
                  disabled={!s.actions.some((a) => a.endsWith(':' + i))}
                  key={i}
                  onClick={() => select(i)}
                >
                  <Face n={n} />
                </button>
              ))
            ) : (
              <Dices size={52} color="white" />
            )}
          </div>
        </div>
      </div>
      <div className="hint">
        {done
          ? s.note
          : s.turn !== s.me
            ? 'Aguarde sua vez.'
            : pass
              ? 'Nenhum peão pode se mover.'
              : s.left.length
                ? 'Escolha o dado e toque em um peão destacado.'
                : s.note || 'Use um 5 ou a soma 5 para sair da base.'}
      </div>
      {(pass || !s.left.length) && (
        <div className="controls">
          <button
            className="primary"
            onClick={() => move(pass ? 'pass' : 'roll')}
            disabled={!s.actions.length}
          >
            <Dices size={18} />
            {pass ? 'Passar a vez' : 'Jogar dados'}
          </button>
        </div>
      )}
    </>
  )
}
export function Words({ s, move, done }) {
  const [idx, select] = useState(0),
    [value, edit] = useState(''),
    [confirm, ask] = useState(false)
  const solved = (w) => w.cells.every((c) => s.letters[c])
  const active = solved(s.words[idx])
    ? Math.max(
        0,
        s.words.findIndex((w) => !solved(w)),
      )
    : idx
  const word = s.words[active]
  function change(n) {
    select(n)
    edit('')
    ask(false)
  }
  const cells = (r, c) =>
    s.words
      .map((w, i) => ({ i, j: w.cells.findIndex(([y, x]) => y === r && x === c) }))
      .filter((e) => e.j >= 0)
  const clean = (str) =>
    str
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .replace(/[^A-Z]/g, '')
      .slice(0, word.cells.length)
  return (
    <>
      <div className="wordfolio">
        <div className="wordgrid" style={{ '--cols': s.width }}>
          {range(s.width * s.height).map((k) => {
            const r = Math.floor(k / s.width),
              c = k % s.width,
              group = cells(r, c)
            if (!group.length) return <span key={k} />
            const start = group.find((g) => g.j === 0)
            const current = group.find((g) => g.i === active)
            const next = group.find((g) => g.i !== active && !solved(s.words[g.i])) || group[0]
            return (
              <button
                key={k}
                disabled={done}
                aria-label={'Linha ' + (r + 1) + ', coluna ' + (c + 1)}
                className={(!done && current ? 'current ' : '') + (s.letters[[r, c]] ? 'known' : '')}
                onClick={() => change(next.i)}
              >
                {start && <i>{start.i + 1}</i>}
                {s.letters[[r, c]] || (current && value[current.j])}
              </button>
            )
          })}
        </div>
        <div className="clues">
          {s.words.map((w, i) => (
            <button
              key={i}
              className={solved(w) ? 'solved' : i === active ? 'focusword' : ''}
              disabled={solved(w)}
              onClick={() => change(i)}
            >
              <b>{solved(w) ? <Check size={14} /> : i + 1}</b>
              {w.clue} ({w.cells.length})
            </button>
          ))}
        </div>
      </div>
      {!done && (
        <form
          className="guess"
          onSubmit={(e) => {
            e.preventDefault()
            if (value.length === word.cells.length) {
              move(active + ':' + value)
              change(active)
            }
          }}
        >
          <label htmlFor="word">
            {active + 1}. {word.clue} • {active ? 'Horizontal' : 'Vertical'}
          </label>
          <div>
            <input
              id="word"
              autoComplete="off"
              value={value}
              placeholder={word.cells.length + ' letras'}
              onChange={(e) => edit(clean(e.target.value))}
            />
            <button className="primary" disabled={value.length !== word.cells.length}>
              Conferir
            </button>
          </div>
        </form>
      )}
      <div className="hint" role="status">
        {s.note || 'Selecione uma pista e digite a palavra.'} • {s.misses}/4 erros
      </div>
      {!done && (
        <div className="controls wordbuttons">
          <button
            className="secondary"
            onClick={() => {
              move('hint:' + active)
              change(active)
            }}
            disabled={!s.hints}
          >
            <Lightbulb size={17} /> Letra ({s.hints})
          </button>
          <button onClick={() => (confirm ? move('reveal') : ask(true))}>
            {confirm ? 'Sim, encerrar' : 'Ver respostas'}
          </button>
          {confirm && <button onClick={() => ask(false)}>Cancelar</button>}
        </div>
      )}
    </>
  )
}
