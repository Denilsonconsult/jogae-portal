import { Teams, InviteOnline, FillBots } from './social'
import { useEffect, useState } from 'react'
import { Ban, Check, Copy, Lock, LockOpen, ShieldCheck, UserX, X } from 'lucide-react'
import { Avatar, api } from './ui'

function Person({ person }) {
  return (
    <div className="roomperson">
      <Avatar id={person.avatar} frame={person.frame} />
      <span>
        <b>{person.name}</b>
        <small>Perfil #{person.id}</small>
      </span>
    </div>
  )
}
export function Blocks({ ctx }) {
  const [items, setItems] = useState([]),
    [target, setTarget] = useState(''),
    [busy, send] = useState(false),
    [error, setError] = useState('')
  useEffect(() => {
    api('blocked')
      .then(setItems)
      .catch((e) => setError(e.message))
  }, [])
  async function update(mode, id) {
    setError('')
    send(true)
    try {
      setItems(await api('blocked', { mode, target: id }))
      ctx.presence.refresh()
      setTarget('')
    } catch (e) {
      setError(e.message)
    } finally {
      send(false)
    }
  }
  return (
    <div className="modalpad blocks">
      <div className="kicker">
        <ShieldCheck size={17} /> Privacidade
      </div>
      <h2>Jogadores bloqueados</h2>
      <p>
        Um perfil bloqueado não pode jogar com você, mesmo se mudar de apelido ou tiver o código. O bloqueio
        encerra as partidas em andamento entre vocês sem pontuar. Para permitir apenas um perfil específico,
        restrinja o convite ao criar a sala.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          update('block', Number(target))
        }}
      >
        <label>
          Número do perfil
          <input
            type="text"
            value={target}
            inputMode="numeric"
            placeholder="Ex. 1234"
            onChange={(e) => setTarget(e.target.value.replace(/\D/g, '').slice(0, 12))}
            required
          />
        </label>
        <button className="secondary" disabled={busy || !target}>
          <Ban size={17} />
          Bloquear
        </button>
      </form>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {items.length ? (
        items.map((p) => (
          <div className="blockrow" key={p.id}>
            <Person person={p} />
            <button className="more" disabled={busy} onClick={() => update('unblock', p.id)}>
              Desbloquear
            </button>
          </div>
        ))
      ) : (
        <p>Você não bloqueou ninguém.</p>
      )}
    </div>
  )
}
export function Lobby({ match, manage, leave, copy, copied, busy, ctx, block }) {
  if (match.pending)
    return (
      <div className="waiting">
        <div className="bigicon">
          <ShieldCheck />
        </div>
        <h2>Pedido enviado</h2>
        <Person person={match.players[0]} />
        <p>Aguarde a aprovação de quem criou a sala. O pedido vale por três minutos.</p>
        <button className="secondary" onClick={leave} disabled={busy}>
          Cancelar pedido
        </button>
      </div>
    )
  if (!match.host)
    return (
      <div className="waiting">
        <h2>Você entrou na sala</h2>
        <Teams match={match} />
        <p>Aguarde os demais jogadores. A partida começa quando os quatro lugares estiverem ocupados.</p>
        <button className="secondary" disabled={busy} onClick={leave}>
          Sair da sala
        </button>
      </div>
    )
  const allowed = [match.only].flat().filter(Boolean)
  return (
    <div className={'waiting lobby' + (match.pairs ? ' pair-lobby' : '')}>
      <h2>{match.locked ? 'Sala trancada' : match.pairs ? 'Monte as duplas' : 'Convide um jogador'}</h2>
      <p>
        {match.only
          ? 'Acesso restrito a ' + allowed.map((n) => '#' + n).join(', ') + '.'
          : 'Compartilhe este código. Você decide quem entra.'}
      </p>
      {match.pairs && <Teams match={match} block={block} busy={busy} />}
      <div className="roomcode">{match.code}</div>
      <div className="row">
        <button type="button" className="primary" onClick={copy} disabled={match.locked}>
          <span>{copied ? <Check size={16} /> : <Copy size={16} />}</span>
          <span>{copied ? 'Copiado!' : 'Copiar código'}</span>
        </button>
        <button
          type="button"
          className="secondary"
          disabled={busy}
          onClick={() => manage(match.locked ? 'unlock' : 'lock')}
        >
          <span>{match.locked ? <LockOpen size={16} /> : <Lock size={16} />}</span>
          <span>{match.locked ? 'Destrancar' : 'Trancar'}</span>
        </button>
      </div>
      {(match.pairs || (match.settings && ['tranca', 'buraco', 'rummy'].includes(match.game))) &&
        !match.settings?.stake && <FillBots disabled={busy} manage={manage} />}
      {match.locked ? (
        <p>Ninguém pode pedir para entrar até você destrancar a sala.</p>
      ) : (
        <>
          <InviteOnline ctx={ctx} match={match} manage={manage} busy={busy} />
          <h3>Pedidos de entrada</h3>
          {!match.requests?.length && (
            <p>
              A outra pessoa deve abrir o Jogaê em uma sessão diferente e escolher <b>Entrar em sala</b>.
            </p>
          )}
          {match.requests?.map((person) => (
            <div className="petition" key={person.id}>
              <Person person={person} />
              {match.pairs && (
                <div className="pick-seat">
                  {!match.players[2] && (
                    <button
                      className="primary"
                      disabled={busy}
                      onClick={() => manage('approve', person.id, 2)}
                    >
                      Na minha dupla
                    </button>
                  )}
                  {(!match.players[1] || !match.players[3]) && (
                    <button
                      className="secondary"
                      disabled={busy}
                      onClick={() => manage('approve', person.id, match.players[1] ? 3 : 1)}
                    >
                      Na outra dupla
                    </button>
                  )}
                </div>
              )}
              <div>
                {!match.pairs && (
                  <button className="primary" disabled={busy} onClick={() => manage('approve', person.id)}>
                    <Check size={15} />
                    Aceitar
                  </button>
                )}
                <button disabled={busy} onClick={() => manage('deny', person.id)}>
                  <X size={14} />
                  Recusar
                </button>
                <button className="danger" disabled={busy} onClick={() => manage('block', person.id)}>
                  <Ban size={14} />
                  Bloquear
                </button>
              </div>
            </div>
          ))}
          {match.requests?.length > 0 && (
            <small>Confira o número do perfil antes de aceitar. Trancar a sala cancela os pedidos.</small>
          )}
        </>
      )}
    </div>
  )
}
export function BlockPlayer({ player, confirm, back, busy }) {
  return (
    <div className="modalpad confirm">
      <div className="bigicon">
        <UserX />
      </div>
      <h2>Bloquear jogador?</h2>
      <Person person={player} />
      <p>
        Esta partida será encerrada sem pontuar. O bloqueio vale para todas as suas salas e pode ser desfeito
        pelo menu do perfil.
      </p>
      <div className="row">
        <button className="secondary" onClick={back}>
          Voltar
        </button>
        <button className="primary" onClick={confirm} disabled={busy}>
          Bloquear perfil
        </button>
      </div>
    </div>
  )
}
