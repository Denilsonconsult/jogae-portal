import { spot, runner, colors, pawnStyle } from './race.mjs'
import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, ArrowRight, Plus, Dices, Flag, Star, Crown } from 'lucide-react'
const range = (n) => Array.from({ length: n }, (_, i) => i)
const dots = [[], [5], [1, 9], [1, 5, 9], [1, 3, 7, 9], [1, 3, 5, 7, 9], [1, 3, 4, 6, 7, 9]]
export function Face({ n }) {
  return (
    <span className="domface">
      {range(9).map((i) => (
        <b key={i} className={dots[n].includes(i + 1) ? 'pip' : ''} />
      ))}
    </span>
  )
}
function Tile({ v }) {
  return (
    <span className="tile">
      <Face n={v[0]} />
      <Face n={v[1]} />
    </span>
  )
}
export function Domino({ s, move, done }) {
  const [side, set] = useState(null)
  const hand = s.hands[s.me],
    opts = s.actions
  useEffect(() => set(null), [s.revision])
  return (
    <div className="domgame">
      <div className="domtable">
        <small>Monte • {s.stock} peças</small>
        <div className="line">
          {s.line.length ? (
            s.line.map((v, i) => (
              <div key={i} className={i === s.played ? 'new' : ''}>
                <Tile v={v} />
              </div>
            ))
          ) : (
            <span>Jogue a primeira peça</span>
          )}
        </div>
        <b>{s.line.length ? 'Pontas: ' + s.line[0][0] + ' e ' + s.line.at(-1)[1] : 'Dominó'}</b>
      </div>
      <div className="hint">
        {done
          ? s.note
          : s.turn !== s.me
            ? 'Aguarde a jogada do adversário.'
            : side !== null
              ? 'Escolha a ponta da mesa.'
              : opts.includes('buy') || opts.includes('pass')
                ? 'Nenhuma peça encaixa.'
                : 'Toque em uma peça disponível.'}
      </div>
      <div className="rack">
        {hand.map((v, i) => {
          const l = opts.includes(i + 'L'),
            r = opts.includes(i + 'R')
          return (
            <button
              aria-label={'Peça ' + v.join(' e ')}
              disabled={!l && !r}
              className={side === i ? 'chosen' : ''}
              onClick={() => (l && r ? set(i) : move(i + (l ? 'L' : 'R')))}
              key={v.join()}
            >
              <Tile v={v} />
            </button>
          )
        })}
      </div>
      <div className="controls">
        {side !== null && (
          <>
            <button className="secondary" onClick={() => move(side + 'L')}>
              <ChevronLeft size={17} />
              Esquerda
            </button>
            <button className="secondary" onClick={() => move(side + 'R')}>
              Direita
              <ChevronRight size={17} />
            </button>
          </>
        )}
        {opts.includes('buy') && (
          <button className="primary" onClick={() => move('buy')}>
            <Plus size={17} />
            Comprar peça
          </button>
        )}
        {opts.includes('pass') && (
          <button className="primary" onClick={() => move('pass')}>
            Passar a vez
          </button>
        )}
        {s.remaining && (
          <b>
            Pontos na mão • {s.remaining[s.me]} × {s.remaining[1 - s.me]}
          </b>
        )}
      </div>
    </div>
  )
}

const chess = {
  wk: '♔',
  wq: '♕',
  wr: '♖',
  wb: '♗',
  wn: '♘',
  wp: '♙',
  bk: '♚',
  bq: '♛',
  br: '♜',
  bb: '♝',
  bn: '♞',
  bp: '♟',
}
const pieceNames = { k: 'rei', q: 'dama', r: 'torre', b: 'bispo', n: 'cavalo', p: 'peão' }
const coords = (i) => 'abcdefgh'[i % 8] + (8 - Math.floor(i / 8))
export function DamasXadrez({ s, move, done }) {
  const [selection, choose] = useState(null)
  const [promotion, promote] = useState(null)
  useEffect(() => {
    choose(null)
    promote(null)
  }, [s.revision])
  const isChess = s.id === 'xadrez'
  const from = s.forced ?? selection
  const moves = s.actions.map((a) =>
    isChess ? [a.slice(0, 2), a.slice(2, 4), a] : [...a.split('-').map(Number), a],
  )
  const allowed = moves.filter((a) => a[0] === from)
  const forced = moves.length && !isChess && Math.abs(moves[0][0] - moves[0][1]) > 9
  const turn = s.me === s.turn
  function click(k) {
    const possible = allowed.filter((a) => a[1] === k)
    if (possible.length > 1) return promote(possible.map((v) => v[2]))
    if (possible.length) return move(possible[0][2])
    choose(from !== k && moves.some((a) => a[0] === k) ? k : null)
  }
  return (
    <div>
      <div className="gameboard">
        {range(64).map((index) => {
          const i = s.me ? 63 - index : index
          const key = isChess ? coords(i) : i
          const piece = s.board[i]
          const name = !piece
            ? ''
            : isChess
              ? pieceNames[piece[1]] + (piece[0] === 'w' ? ' das brancas' : ' das pretas')
              : (piece.toLowerCase() === 'q' ? 'dama' : 'pedra') +
                (piece === piece.toUpperCase() ? ' branca' : ' preta')
          const target = allowed.some((a) => a[1] === key)
          return (
            <button
              key={i}
              aria-label={coords(i) + ' ' + name}
              className={[
                ((i % 8) + (i >> 3)) % 2 ? 'dark' : '',
                s.last?.includes(key) ? 'last' : '',
                key === from ? 'selected' : '',
                target ? 'target' : '',
                forced && moves.some((a) => a[0] === key) ? 'must' : '',
              ].join(' ')}
              onClick={() => click(key)}
            >
              {piece &&
                (isChess ? (
                  <span className={'chessman ' + piece[0]}>{chess['b' + piece[1]]}</span>
                ) : (
                  <span className={'checker ' + (piece === piece.toUpperCase() ? 'white' : 'black')}>
                    {piece.toLowerCase() === 'q' && <Crown size={19} />}
                  </span>
                ))}
              {index % 8 === 0 && <small className="rank">{coords(i)[1]}</small>}
              {index >= 56 && <small className="file">{coords(i)[0]}</small>}
            </button>
          )
        })}
      </div>
      {promotion ? (
        <div className="controls">
          {promotion.map((a) => (
            <button key={a} className="secondary" onClick={() => move(a)}>
              {pieceNames[a[4]]}
            </button>
          ))}
        </div>
      ) : (
        <div className="hint">
          {done
            ? s.note
            : (s.note ? s.note + ' ' : '') +
              (!turn
                ? 'Aguarde a jogada do adversário.'
                : from !== null
                  ? 'Escolha uma casa marcada.'
                  : forced
                    ? 'Captura obrigatória. Escolha a peça destacada.'
                    : 'Selecione a peça que deseja mover.')}
        </div>
      )}
    </div>
  )
}

function position(n) {
  const x = n < 6 ? n : n < 12 ? 6 : n < 18 ? 18 - n : 0,
    y = n < 6 ? 0 : n < 12 ? n - 6 : n < 18 ? 6 : 24 - n
  return { gridColumn: x + 1, gridRow: y + 1 }
}
export function Ludo({ s, move, done }) {
  const pawns = s.pawns.flatMap((arr, p) => arr.map((step, i) => ({ p, i, step, loc: spot(s, p, step, 24) })))
  function pawn({ p, i, step }) {
    const active = p === runner(s, 24) && s.actions.includes(String(i))
    return (
      <button
        key={p + '-' + i}
        disabled={!active}
        aria-label={'Peão ' + (colors[p] + ' ') + (i + 1)}
        className={'pawn ' + pawnStyle[p] + (active ? ' canMove' : '')}
        onClick={() => move(String(i))}
      >
        {step === 24 ? <Flag size={15} /> : i + 1}
      </button>
    )
  }
  const pass = s.actions.includes('pass')
  return (
    <div>
      <div className={'ludoboard' + (s.pairs ? ' four-seats' : '')}>
        {range(24).map((n) => {
          const items = pawns.filter((p) => p.loc === n)
          return (
            <div
              className={
                'square ' +
                (n % (24 / s.pawns.length) === 0 ? 'start-' + pawnStyle[n / (24 / s.pawns.length)] : '')
              }
              key={n}
              style={position(n)}
            >
              {items.length ? (
                items.map(pawn)
              ) : n % (24 / s.pawns.length) === 0 ? (
                <Star size={17} />
              ) : (
                <ArrowRight size={14} style={{ transform: 'rotate(' + Math.floor(n / 6) * 90 + 'deg)' }} />
              )}
            </div>
          )
        })}
        <div className="centerboard">
          {s.pairs && (
            <small>
              {s.turn === s.me && runner(s, 24) !== s.me
                ? 'Mova os peões do parceiro'
                : 'Você joga de ' + colors[s.me]}
            </small>
          )}
          <div className="base">{pawns.filter((p) => p.p % 2 === 0 && p.loc === -1).map(pawn)}</div>
          <div className="dice" key={s.revision}>
            {s.die || s.lastRoll ? <Face n={s.die || s.lastRoll} /> : <Dices />}
          </div>
          <div className="base">{pawns.filter((p) => p.p % 2 === 1 && p.loc === -1).map(pawn)}</div>
        </div>
      </div>
      <div className="hint">
        {done
          ? s.note
          : s.turn !== s.me
            ? 'Aguarde sua vez.'
            : s.die
              ? pass
                ? 'Nenhum movimento possível.'
                : 'Toque em um peão destacado.'
              : s.note || 'Tire 1 ou 6 para liberar outro peão.'}
      </div>
      <div className="controls">
        <button
          className="primary"
          disabled={!s.actions.includes('roll') && !pass}
          onClick={() => move(pass ? 'pass' : 'roll')}
        >
          <Dices size={19} />
          {pass ? 'Passar a vez' : 'Jogar dado'}
        </button>
      </div>
    </div>
  )
}
