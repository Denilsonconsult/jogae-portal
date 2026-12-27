import { useState, useRef, useEffect } from 'react'
import { ArrowDown, Check, Layers, Lightbulb, Lock, Plus, Star, ArrowDownWideNarrow, X } from 'lucide-react'
import { combination, rank, lockedPile, closedPile, clean } from './meld-rules.mjs'
import { Card } from './cards'
const label = (c) => (c === 'J★' ? 'Joker' : c.replace('T', '10'))
function Paper({ card }) {
  if (card === 'J★')
    return (
      <span className="paper joker-paper" aria-hidden>
        <span>★</span>
        <b>JOKER</b>
        <span>★</span>
      </span>
    )
  const suit = card[1],
    v = label(card).slice(0, -1)
  return (
    <span aria-hidden className={'paper' + ('♥♦'.includes(suit) ? ' ruby' : '')}>
      <span>
        {v}
        <i>{suit}</i>
      </span>
      <strong>{suit}</strong>
      <span>
        {v}
        <i>{suit}</i>
      </span>
    </span>
  )
}
export function TableSide({ s, team, me, chosen, move, taking }) {
  const sets = s.melds[team]
  const our = team === me
  const recent = s.recent
  const selected = (our || s.id === 'rummy') && (chosen.length > 0 || taking)
  const mode = taking ? 'take' : our ? 'hand' : 'other'
  const newGame = our && selected && combination(s, chosen, null, mode)
  const lay = () => move((taking ? 'take:' : 'set:') + chosen.join(':'))
  const title =
    me === -1
      ? 'Equipe ' + (team + 1)
      : our
        ? s.pairs
          ? 'Nossa dupla'
          : 'Seus jogos'
        : s.pairs
          ? 'Dupla rival'
          : 'Adversário'
  return (
    <section
      className={'table-half ' + (our ? 'ours' : 'theirs') + (newGame ? ' can-lay' : '')}
      aria-label={title}
      onClick={(e) => {
        if (newGame && !e.target.closest('button')) lay()
      }}
    >
      <div className="half-head">
        <b>{title}</b>
        {s.id !== 'rummy' && (
          <span>
            {s.reserve[team]
              ? 'Morto • ' + s.reserve[team]
              : s.deadLost[team]
                ? 'Morto no monte'
                : 'Morto retirado'}
          </span>
        )}
        {s.id === 'tranca' && s.bonus[team] > 0 && <span>{s.bonus[team]} × 3 vermelho</span>}
        <strong>
          {s.score
            ? s.score[team] + ' pts'
            : s.hands.reduce((n, h, i) => (i % 2 === team ? n + h.length : n), 0) + ' na mão'}
        </strong>
      </div>
      <div className="laid-groups">
        {sets.map((group, k) => {
          const valid = selected && combination(s, chosen, k, mode)
          const last = recent && recent.team === team && recent.destination === k
          const star = group.length >= 7 && s.id !== 'rummy'
          const plain = star && clean(s.id, group)
          return (
            <button
              key={k}
              disabled={!valid}
              className={'laid' + (valid ? ' extend' : '') + (last ? ' just-laid' : '')}
              onClick={() => move([taking ? 'fit' : our ? 'add' : 'other', k, ...chosen].join(':'))}
              title={star ? (plain ? 'Canastra limpa' : 'Canastra suja') : undefined}
              aria-label={
                (valid ? 'Completar jogo ' : 'Jogo ') + (k + 1) + ' • ' + group.map(label).join(' ')
              }
            >
              {group.map((c, i) => (
                <Paper key={i} card={c} />
              ))}
              {valid ? (
                <b>
                  <Plus size={16} />
                </b>
              ) : star ? (
                <b className={plain ? 'clean-star' : 'dirty-star'}>
                  <Star size={13} fill="currentColor" />
                </b>
              ) : null}
            </button>
          )
        })}
        {our ? (
          <button
            className={'lay-area' + (sets.length ? ' small-lay' : '')}
            disabled={!newGame}
            onClick={lay}
            aria-label="Baixar na mesa"
          >
            {newGame ? (
              <>
                <ArrowDown size={18} />
                {taking ? 'Pegar e baixar' : 'Baixar ' + chosen.length + ' cartas'}
              </>
            ) : (
              <>
                <Plus size={16} />
                {sets.length ? 'Novo jogo' : 'Baixe seus jogos aqui'}
              </>
            )}
          </button>
        ) : (
          !sets.length && (
            <div className="waiting-play">
              <Layers size={17} />
              Nenhum jogo baixado
            </div>
          )
        )}
      </div>
    </section>
  )
}
export function MeldTable({ s, move, players, done, busy }) {
  const [sel, set] = useState([]),
    [byRank, sort] = useState(false)
  const [chooseDiscard, aim] = useState(false)
  const [preview, setPreview] = useState(false)
  const lastTap = useRef(null)
  const p = s.me,
    t = p % 2,
    h = s.hands[p],
    opts = s.actions
  const takeAction = opts.find((a) => a.startsWith('fit:') || a.startsWith('take:'))
  const taking = preview && !!takeAction
  const playing = !done && s.turn === p && (!s.draw || taking)
  const pass = opts.includes('pass')
  const discard = sel.length === 1 && opts.includes('discard:' + sel[0])
  const canAim = playing && !pass && !sel.length && opts.some((a) => a.startsWith('discard:'))
  const pile = opts.includes('pile') || !!takeAction
  const locked = lockedPile(s)
  const suggest = taking
    ? takeAction
    : opts.find((a) => a.startsWith('set:')) ||
      opts.find((a) => a.startsWith('add:') || a.startsWith('other:'))
  const mode = taking ? 'take' : 'hand'
  const lower = playing && combination(s, sel, null, mode)
  const extend =
    playing &&
    (s.melds[t].some((_, k) => combination(s, sel, k, mode)) ||
      (s.id === 'rummy' && s.melds[1 - t].some((_, k) => combination(s, sel, k, 'other'))))
  function showChoice(action) {
    set(
      action
        ? action
            .split(':')
            .slice(/^(add|other|fit):/.test(action) ? 2 : 1)
            .map(Number)
        : [],
    )
    lastTap.current = null
  }
  function tapPile() {
    if (takeAction) {
      setPreview(!taking)
      showChoice(taking ? null : takeAction)
    } else if (canAim) aim(!chooseDiscard)
    else move(pass ? 'pass' : discard ? 'discard:' + sel[0] : 'pile')
  }
  useEffect(() => {
    set([])
    aim(false)
    setPreview(false)
    lastTap.current = null
  }, [s.revision])
  function toggle(i) {
    if (chooseDiscard && canAim) {
      aim(false)
      move('discard:' + i)
      return
    }
    const now = performance.now()
    if (
      sel.length === 1 &&
      sel[0] === i &&
      lastTap.current?.i === i &&
      now - lastTap.current.time < 360 &&
      discard
    ) {
      lastTap.current = null
      move('discard:' + i)
      return
    }
    lastTap.current = { i, time: now }
    set(sel.includes(i) ? sel.filter((n) => n !== i) : [...sel, i].sort((a, b) => a - b))
  }
  const order = h.map((_, i) => i)
  if (byRank) order.sort((a, b) => rank(h[a]) - rank(h[b]))
  const name = (i) => (i === p ? 'Você' : players[i].name)
  const r = s.recent
  const event = !r
    ? 'A mesa está aberta'
    : name(r.p) +
      ' ' +
      (r.mode === 'fit' || r.mode === 'take'
        ? 'pegou o lixo e baixou o topo'
        : r.mode === 'pile'
          ? 'pegou o lixo'
          : r.mode === 'stock'
            ? 'comprou do monte'
            : r.mode === 'pass'
              ? 'passou a vez'
              : r.mode === 'discard'
                ? 'descartou ' + label(r.card)
                : 'baixou ' + r.n + (r.n > 1 ? ' cartas' : ' carta')) +
      (r.reserve ? ' e pegou o morto' : '')
  const hint = taking
    ? lower || extend
      ? 'Toque no destino destacado para pegar o lixo. Toque no topo para cancelar.'
      : 'Combine o topo com as cartas da mão ou toque no lixo para cancelar.'
    : done
      ? s.note
      : s.turn !== p
        ? 'Aguarde a jogada de ' + name(s.turn) + '.'
        : s.draw
          ? locked
            ? 'O 3 preto trancou o lixo. Toque no monte.'
            : takeAction
              ? 'Toque no lixo para ver como usar o topo ou compre do monte.'
              : closedPile(s) && s.pileCount
                ? 'O topo não encaixa em um jogo. Compre do monte.'
                : pile
                  ? 'Toque no monte ou no lixo para comprar.'
                  : 'Toque no monte para comprar.'
          : pass
            ? 'Complete uma canastra limpa ou toque no lixo para passar.'
            : chooseDiscard
              ? 'Toque na carta que quer descartar ou no lixo para cancelar.'
              : !sel.length
                ? 'Selecione as cartas e toque na mesa. Para descartar, dê dois toques na carta.'
                : lower && extend
                  ? 'Toque em um jogo destacado ou em um espaço livre da mesa.'
                  : lower
                    ? 'Toque na área iluminada para baixar as cartas.'
                    : extend
                      ? 'Toque no jogo destacado para completar a combinação.'
                      : discard
                        ? 'Toque no lixo para descartar ou selecione mais cartas.'
                        : sel.length === 2
                          ? 'Escolha mais uma carta para formar um jogo.'
                          : 'Essas cartas não combinam. Toque nelas para retirar da seleção.'
  const visible = s.pile.slice(s.id === 'rummy' ? -1 : -6)
  const options = { s, me: t, chosen: playing ? sel : [], move, taking }
  return (
    <div className="club">
      <div className="clubfelt">
        <TableSide {...options} team={1 - t} />
        <div className="stock-row">
          <div className="round-counter">
            <small>Turno</small>
            <b>
              {s.round} <span>/ 80</span>
            </b>
          </div>
          <button
            className="club-stock"
            aria-label="Comprar do monte"
            disabled={!opts.includes('stock')}
            onClick={() => move('stock')}
          >
            <Card />
            <strong>Monte • {s.stock}</strong>
          </button>
          <button
            className={'club-pile' + (chooseDiscard ? ' tossing' : taking ? ' taking' : '')}
            aria-label={
              taking
                ? 'Cancelar compra do lixo'
                : discard
                  ? 'Descartar'
                  : pass
                    ? 'Passar a vez'
                    : canAim
                      ? chooseDiscard
                        ? 'Cancelar descarte'
                        : 'Escolher carta para descartar'
                      : 'Pegar descarte'
            }
            disabled={busy || (!pile && !discard && !pass && !canAim)}
            onClick={tapPile}
          >
            <div className="waste">
              {visible.length ? (
                visible.map((c, i) => <Paper card={c} key={i} />)
              ) : (
                <span className="paper blankpaper">
                  <Plus />
                </span>
              )}
              {locked && s.draw && (
                <i>
                  <Lock size={17} />
                </i>
              )}
            </div>
            <strong>
              {taking
                ? 'Cancelar'
                : chooseDiscard
                  ? 'Cancelar'
                  : discard
                    ? 'Descartar'
                    : pass
                      ? 'Passar a vez'
                      : locked && s.draw
                        ? 'Trancado'
                        : 'Lixo • ' + s.pileCount}
            </strong>
          </button>
          <div className="lastmove" key={s.revision}>
            <small>{taking ? 'Topo do lixo' : 'Última jogada'}</small>
            <span>{taking ? 'Use ' + label(s.pile.at(-1)) + ' na mesa para levar o lixo.' : event}</span>
          </div>
        </div>
        <TableSide {...options} team={t} />
        <div className="handtools">
          <b>
            Sua mão <span>• {h.length}</span>
          </b>
          <button
            aria-label="Ordenar mão"
            onClick={() => {
              sort(!byRank)
              lastTap.current = null
            }}
          >
            <ArrowDownWideNarrow size={15} />
            {byRank ? 'Por valor' : 'Por naipe'}
          </button>
          {playing &&
            !chooseDiscard &&
            (!sel.length && suggest && !(taking && extend) ? (
              <button onClick={() => showChoice(suggest)}>
                <Lightbulb size={15} />
                Sugerir jogo
              </button>
            ) : (
              !!sel.length && (
                <button
                  onClick={() => {
                    set([])
                    lastTap.current = null
                  }}
                >
                  <X size={15} />
                  Limpar ({sel.length})
                </button>
              )
            ))}
        </div>
        <div className={'meldhand ' + (h.length > 13 ? 'many' : '') + (chooseDiscard ? ' aiming' : '')}>
          {order.map((i) => (
            <button
              key={i}
              aria-pressed={sel.includes(i)}
              aria-label={'Carta ' + label(h[i])}
              disabled={!playing || busy}
              onClick={() => toggle(i)}
            >
              <Paper card={h[i]} />
              {sel.includes(i) && (
                <i>
                  <Check size={13} strokeWidth={3} />
                </i>
              )}
            </button>
          ))}
        </div>
      </div>
      <div role="status" className="hint clubhint">
        {hint}
      </div>
    </div>
  )
}
