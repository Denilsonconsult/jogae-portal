import { useState, useEffect } from 'react'
import { Eye, Coins, Clock3, Trophy, DoorOpen, LockKeyhole, Flag } from 'lucide-react'
import { tableName } from './halls.mjs'
import { TableSide } from './club'
import { variants } from './meld-rules.mjs'
import { byId } from './data.mjs'
import { Avatar, api } from './ui'
const fmt = (n) => n.toLocaleString('pt-BR')
export function Terms({ match: m }) {
  const v = m.settings
  if (!v) return null
  return (
    <div className="table-terms">
      <span>
        {v.private ? <LockKeyhole /> : <DoorOpen />}
        {tableName(v)}
      </span>
      <span>
        <Clock3 />
        {v.seconds ? v.seconds + ' s' : 'Sem limite'}
      </span>
      <span>
        <Flag />
        {v.goal ? fmt(v.goal) + ' pts' : 'Express'}
      </span>
      <span>
        <Trophy />
        {v.ranked ? 'Ranking' : 'Treino'}
      </span>
      {!!v.watch && (
        <span>
          <Eye />
          Público
        </span>
      )}
      {!!v.stake && (
        <span>
          <Coins />
          {fmt(v.stake)} de teste
        </span>
      )}
    </div>
  )
}
export function Offer({ ctx, offer: m }) {
  const n = m.settings.stake
  return (
    <div className="modalpad table-offer">
      <div className="kicker">
        <Coins size={16} />
        Fichas de teste
      </div>
      <h2>
        {byId[m.game].name} {m.variant ? variants[m.variant] : ''}
      </h2>
      <p>
        {m.host.name} abriu uma mesa {m.pairs ? 'em duplas' : 'individual'}.
      </p>
      <Terms match={m} />
      <p>
        Ao iniciar, você reserva <b>{fmt(n)} fichas de teste</b>. Se vencer, ganha mais {fmt(n)}. Se perder ou
        abandonar a partida, perde a reserva. Em caso de empate, a reserva volta ao seu saldo.
      </p>
      <p>Sem dinheiro real, cobrança ou saque.</p>
      <button className="primary" disabled={ctx.busy} onClick={() => ctx.join(m.code, n)}>
        Confirmar e pedir entrada
      </button>
    </div>
  )
}
export function Audience({ reference }) {
  const [room, update] = useState(),
    [error, setError] = useState('')
  useEffect(() => {
    let active = true,
      timer
    async function get() {
      try {
        const m = await api('tables/' + reference + '/watch')
        if (active) {
          update(m)
          timer = setTimeout(get, 1500)
        }
      } catch (e) {
        if (active) setError(e.status === 404 ? 'Esta mesa foi encerrada ou está indisponível.' : e.message)
      }
    }
    get()
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [reference])
  if (error || !room)
    return (
      <div className="modalpad">
        <p>{error || 'Conectando à mesa…'}</p>
      </div>
    )
  const { state: s, players } = room
  return (
    <div className="watch-table">
      <div className="kicker">
        <Eye size={17} />
        Assistindo · {tableName(room.settings)}
      </div>
      <h2>
        {byId[s.id].name} {variants[s.variant]}
      </h2>
      <div className="clubfelt">
        {[0, 1].map((t) => (
          <div key={t}>
            <div className="watch-players">
              {players.map((p, i) =>
                i % 2 === t ? (
                  <span key={i}>
                    <Avatar id={p.avatar} config={p.avatarConfig} />
                    {p.name} · {s.hands[i].length} cartas
                  </span>
                ) : null,
              )}
            </div>
            <TableSide s={s} team={t} me={-1} chosen={[]} move={() => {}} taking={false} />
          </div>
        ))}
      </div>
      <p className="hint">
        Vez de {players[s.turn].name} · Turno {s.round} · Monte {s.stock} · Descarte{' '}
        {s.pile.at(-1)?.replace('T', '10') ?? 'vazio'}
      </p>
    </div>
  )
}
