import { useState, useEffect } from 'react'
import { RotateCw, ArrowRight } from 'lucide-react'
import { suits } from './data.mjs'

export function Card({ card }) {
  if (!card)
    return (
      <span className="playingcard cardback">
        <img src="/logo.svg" alt="Carta virada" />
      </span>
    )
  const rank = card[0] === 'T' ? '10' : card[0]
  const s = card[1]
  return (
    <span className={'playingcard ' + (s === '♥' || s === '♦' ? 'redcard' : '')}>
      <b>
        {rank}
        {s}
      </b>
      <span>{s}</span>
      <b>
        {rank}
        {s}
      </b>
    </span>
  )
}
function Hand({ cards = [] }) {
  return (
    <div className="hand">
      {cards.map((v, i) => (
        <Card key={i} card={v} />
      ))}
    </div>
  )
}
export function Truco({ s, move, players, done }) {
  const p = s.me,
    q = 1 - p,
    whose = (i) =>
      i === -1
        ? 'Empate'
        : s.pairs
          ? i === p % 2
            ? 'Sua dupla'
            : 'Rivais'
          : i === p
            ? 'Você'
            : players[q].name
  const opts = s.actions
  const show = s.last.length ? s.last : s.table
  const action = done
    ? s.note
    : s.endHand
      ? s.handWinner === -1
        ? 'Mão empatada'
        : whose(s.handWinner) + ' • +' + s.stake + ' ponto' + (s.stake !== 1 ? 's' : '')
      : s.offer
        ? 'Pedido para valer ' + s.offer + ' pontos!'
        : !opts.length
          ? 'Aguarde a próxima jogada.'
          : 'Escolha uma carta para jogar.'
  return (
    <>
      <div className={'felt trucotable' + (s.pairs ? ' truco-four' : '')}>
        <div className="tablescore">
          <span>Vale {s.stake} • Meta 12</span>
          <span>
            Manilha <b>{s.manilha}</b>
          </span>
        </div>
        {!s.pairs && (
          <div className="enemy">
            <Hand cards={s.hands[q]} />
          </div>
        )}
        <div className="trick">
          <div>
            <small>Vira</small>
            <Card card={s.vira} />
          </div>
          <div>
            <small>{s.last.length ? 'Última vaza' : 'Na mesa'}</small>
            <div className="hand">
              {(s.pairs ? [p, (p + 1) % 4, (p + 2) % 4, (p + 3) % 4] : [p, q]).map((i) => (
                <div key={i} className="placecard">
                  {show[i] && <Card card={show[i]} />}
                  <small>{i === p ? 'Você' : s.pairs ? players[i].name : 'Rival'}</small>
                </div>
              ))}
            </div>
          </div>
        </div>
        {s.played.length > 0 && (
          <div className="pasttricks">
            {s.played.map((cards, k) => (
              <div key={k}>
                <small>{k + 1}ª</small>
                {cards.map((c, i) => (
                  <span title={players[i].name} key={i} className={/[♦♥]/.test(c) ? 'redcard' : ''}>
                    {c}
                  </span>
                ))}
              </div>
            ))}
          </div>
        )}
        <div className="tricks">
          {[0, 1, 2].map((n) => (
            <span key={n} className={s.tricks[n] === p % 2 ? 'took' : ''}>
              {n + 1}ª • {s.tricks[n] != null ? whose(s.tricks[n]) : '—'}
            </span>
          ))}
        </div>
        <div className="hand">
          {s.hands[p].map((c) => (
            <button key={c} disabled={!opts.includes(c)} onClick={() => move(c)}>
              <Card card={c} />
            </button>
          ))}
        </div>
      </div>
      <div className="hint">{action}</div>
      <div className="controls">
        {opts.includes('raise') && (
          <button className="primary" onClick={() => move('raise')}>
            {s.stake === 1 ? 'Truco!' : 'Aumentar para ' + (s.stake + 3)}
          </button>
        )}
        {opts.includes('yes') && (
          <>
            <button className="secondary" onClick={() => move('no')}>
              Correr
            </button>
            <button className="primary" onClick={() => move('yes')}>
              Aceitar
            </button>
          </>
        )}
        {opts.includes('next') && (
          <button className="primary" onClick={() => move('next')}>
            Próxima mão <ArrowRight size={17} />
          </button>
        )}
      </div>
    </>
  )
}
export function Poker({ s, move, players, done }) {
  const p = s.me,
    q = 1 - p
  const labels = { bet: 'Apostar 1', call: 'Pagar 1', check: 'Mesa', fold: 'Desistir' }
  return (
    <>
      <div className="felt">
        <small>
          {players[q].name}
          {s.showdown && ' • ' + s.showdown[q]}
        </small>
        <Hand cards={s.hands[q]} />
        <div className="pot">Pote • {s.pot} fichas</div>
        <div className="hand pokerboard">
          {[0, 1, 2, 3, 4].map((i) => (
            <div className="placecard" key={i}>
              {s.table[i] && <Card card={s.table[i]} />}
            </div>
          ))}
        </div>
        <Hand cards={s.hands[p]} />
        <small>Você{s.showdown && ' • ' + s.showdown[p]}</small>
      </div>
      <div className="hint">
        {done
          ? s.note
          : s.turn === s.me
            ? s.bet
              ? 'O adversário apostou uma ficha.'
              : 'Passe a vez ou aposte uma ficha virtual.'
            : 'Aguarde a jogada do adversário.'}
      </div>
      <div className="controls">
        {s.actions.map((a) => (
          <button
            key={a}
            className={a === 'bet' || a === 'call' ? 'primary' : 'secondary'}
            onClick={() => move(a)}
          >
            {labels[a]}
          </button>
        ))}
      </div>
    </>
  )
}
export function Blackjack({ s, move, done }) {
  return (
    <>
      <div className="felt">
        <small>
          Banca • {s.totals[1]}
          {!done ? ' + ?' : ''}
        </small>
        <Hand cards={s.hands[1]} />
        <div className="pot">21</div>
        <Hand cards={s.hands[0]} />
        <small>Você • {s.totals[0]} pontos</small>
      </div>
      <div className="hint">{done ? s.note : 'Chegue perto de 21 sem ultrapassar.'}</div>
      <div className="controls">
        <button className="primary" disabled={done} onClick={() => move('hit')}>
          Pedir carta
        </button>
        <button className="secondary" disabled={done} onClick={() => move('stand')}>
          Parar
        </button>
      </div>
    </>
  )
}
export function Paciencia({ s, move }) {
  const [sel, choose] = useState('')
  const [msg, setMsg] = useState('')
  useEffect(() => {
    choose('')
    setMsg('')
  }, [s.revision])
  const possible = (k) => sel && s.actions.includes(sel + '>' + k)
  function click(key, i, card) {
    const selection = key + ':' + i
    setMsg('')
    if (possible(key)) {
      move(sel + '>' + key)
      return
    }
    if (selection === sel) {
      choose('')
      return
    }
    if (card && s.actions.some((a) => a.startsWith(selection + '>'))) {
      choose(selection)
      return
    }
    setMsg(card ? 'Não há movimento válido para essa carta.' : 'Esse destino não é válido.')
    choose('')
  }
  return (
    <>
      <div className="solitaire felt">
        <div className="piletop">
          <button
            aria-label="Virar carta do monte"
            onClick={() => move('draw')}
            disabled={!s.actions.includes('draw')}
          >
            {s.stock ? <Card /> : <RotateCw size={18} />}
          </button>
          <button
            aria-label="Carta do descarte"
            className={sel.startsWith('w') ? 'selected' : ''}
            onClick={() => click('w', s.waste.length - 1, s.waste.at(-1))}
          >
            {s.waste.length > 0 && <Card card={s.waste.at(-1)} />}
          </button>
          <span />
          {s.foundation.map((f, i) => (
            <button
              key={i}
              aria-label={'Fundação ' + suits[i]}
              className={possible('f' + i) ? 'valid' : sel.startsWith('f' + i) ? 'selected' : ''}
              onClick={() => click('f' + i, f.length - 1, f.at(-1))}
            >
              {f.length ? <Card card={f.at(-1)} /> : suits[i]}
            </button>
          ))}
        </div>
        <div className="piles">
          {s.columns.map((col, i) => (
            <div className={possible('c' + i) ? 'valid' : ''} key={i}>
              {col.length ? (
                col.map((c, j) => (
                  <button
                    key={j}
                    disabled={!c}
                    className={sel === 'c' + i + ':' + j ? 'selected' : ''}
                    onClick={() => click('c' + i, j, c)}
                  >
                    <Card card={c} />
                  </button>
                ))
              ) : (
                <button aria-label="Espaço vazio" onClick={() => click('c' + i, -1, null)}>
                  K
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="hint">
        {msg ||
          (sel
            ? 'Escolha uma coluna ou fundação marcada.'
            : 'Toque em uma carta para movê-la ou vire o monte.')}
      </div>
      <div className="scoreline">
        <span>{s.stock} no monte</span>
        <span>{s.moves} jogadas</span>
      </div>
    </>
  )
}
