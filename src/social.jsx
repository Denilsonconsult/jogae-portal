import { useEffect, useState } from 'react'
import {
  Target,
  Gift,
  Percent,
  Crown,
  UsersRound,
  DoorOpen,
  Check,
  Search,
  UserPlus,
  Bot,
  ChevronRight,
  RefreshCw,
} from 'lucide-react'
import { api, Avatar } from './ui'
import { byId } from './data.mjs'
import { colors, pawnStyle } from './race.mjs'
import { variants } from './meld-rules.mjs'
const empty = { people: [], invites: [], count: null, counts: {} }
export function usePresence(id, code, watch, hall = null, game = null) {
  const [state, update] = useState(empty),
    [version, reload] = useState(0)
  const [tab] = useState(() => Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'))
  useEffect(() => {
    if (!id) return
    let active = true,
      running = false
    async function ping() {
      if (!active || running) return
      running = true
      try {
        const data = await api('online', { tab, code, hall, game })
        if (active) update(data)
      } catch {
        if (active) update(empty)
      } finally {
        running = false
      }
    }
    const timer = setInterval(ping, watch ? 4500 : 9000)
    ping()
    window.addEventListener('focus', ping)
    window.addEventListener('pageshow', ping)
    return () => {
      active = false
      clearInterval(timer)
      window.removeEventListener('focus', ping)
      window.removeEventListener('pageshow', ping)
    }
  }, [id, code, watch, hall, game, tab, version])
  useEffect(() => {
    const bye = () =>
      fetch('/api/online', {
        method: 'POST',
        headers: { 'X-Jogae': '1', 'Content-Type': 'application/json' },
        body: JSON.stringify({ tab, away: true }),
        keepalive: true,
      }).catch(() => {})
    window.addEventListener('pagehide', bye)
    return () => window.removeEventListener('pagehide', bye)
  }, [tab])
  return { ...state, refresh: () => reload((v) => v + 1) }
}
export function OnlineButton({ ctx }) {
  const { count, invites } = ctx.presence
  return (
    <button
      className="people-now"
      onClick={() => ctx.open('online')}
      title={count == null ? 'Conectando…' : count + ' online'}
      aria-label="Jogadores online"
    >
      <i className={count == null ? 'offline-dot' : ''} />
      <UsersRound size={15} strokeWidth={2.5} />
      <strong>{count ?? '—'}</strong>
      <span>online</span>
      {!!invites.length && <b>{invites.length}</b>}
    </button>
  )
}
export function Invitations({ ctx }) {
  const list = ctx.presence.invites
  if (!list.length) return null
  return (
    <div className="invites">
      {list.slice(0, 3).map((r) => (
        <div className="invite-now" key={r.code}>
          <UserPlus size={18} />
          <span>
            <b>{r.host}</b> convidou você para {byId[r.game].name}
            {r.variant ? ' ' + variants[r.variant] : ''}
            {r.pairs ? ' em duplas' : ''}.
          </span>
          <button disabled={ctx.busy} onClick={() => ctx.join(r.code)}>
            Pedir entrada <ChevronRight size={16} />
          </button>
        </div>
      ))}
    </div>
  )
}
export function OnlineList({ ctx }) {
  const [text, filter] = useState('')
  const { count, people, refresh } = ctx.presence
  const clean = (value) =>
    value
      .toLocaleLowerCase('pt-BR')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
  const list = people.filter((p) =>
    clean(p.name + ' #' + p.id + ' ' + (byId[p.game]?.name ?? '')).includes(clean(text.trim())),
  )
  return (
    <div className="modalpad online-list">
      <div className="kicker">
        <UsersRound size={17} />
        Comunidade
      </div>
      <h2>Jogadores online</h2>
      <div className="online-summary">
        <i />
        {count == null
          ? 'Reconectando…'
          : count === 1
            ? 'Você está online'
            : count + ' online, incluindo você'}
        <button aria-label="Atualizar lista" title="Atualizar" onClick={refresh}>
          <RefreshCw size={15} />
        </button>
      </div>
      <Invitations ctx={ctx} />
      <div className="people-search">
        <Search size={17} />
        <input
          aria-label="Buscar jogadores"
          value={text}
          placeholder="Buscar apelido, perfil ou jogo"
          maxLength={55}
          onChange={(e) => filter(e.target.value)}
        />
      </div>
      {list.map((p) => (
        <div key={p.id} className="friend-line">
          <button
            className="profile-link"
            aria-label={'Ver perfil de ' + p.name}
            onClick={() => (p.id === ctx.user.id ? ctx.open('perfil') : ctx.open('player', p.id))}
          >
            <Avatar id={p.avatar} frame={p.frame} config={p.avatarConfig} />
          </button>
          <span>
            <strong>
              {p.id === ctx.user.id ? 'Você' : p.name} <small>#{p.id}</small>
            </strong>
            <small>{p.game ? byId[p.game].name : 'No salão'}</small>
          </span>
          {p.id !== ctx.user.id && (
            <button
              className="more"
              onClick={() => ctx.room(byId[p.game]?.room ? p.game : null, false, false, p.id)}
            >
              <DoorOpen size={16} />
              Criar sala
            </button>
          )}
        </div>
      ))}
      {!list.length && (
        <p>{count == null ? 'A lista ficará disponível ao reconectar.' : 'Ninguém encontrado.'}</p>
      )}
      <p className="privacy-note">
        A lista mostra perfis ativos nos últimos 45 segundos. Cada perfil aparece uma vez. Robôs e jogadores
        bloqueados ficam de fora.
      </p>
    </div>
  )
}
export function VariantPicker({ variant, set, disabled }) {
  return (
    <div className="variant-picker" role="group" aria-label="Modalidade de Buraco">
      {Object.entries(variants).map(([key, label]) => (
        <button
          type="button"
          key={key}
          disabled={disabled}
          aria-pressed={variant === key}
          onClick={() => set(key)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
export function ModePicker({ pairs, set, disabled }) {
  return (
    <div className="modepicker" role="group" aria-label="Formato de jogo">
      <button type="button" onClick={() => !disabled && set(false)} disabled={disabled} aria-pressed={!pairs}>
        Individual <small>1 × 1</small>
      </button>
      <button type="button" onClick={() => !disabled && set(true)} disabled={disabled} aria-pressed={pairs}>
        Duplas <small>2 × 2</small>
      </button>
    </div>
  )
}
export function Teams({ match, block, busy }) {
  const { players, state: s, seat } = match
  const mine = seat % 2
  const race = s && ['ludo', 'parcheesi'].includes(s.id)
  const done = s?.winner !== undefined
  return (
    <div className="partnerships">
      {[mine, 1 - mine].map((t) => (
        <div className={'partnership side' + (t === mine ? 0 : 1)} key={t}>
          <div className="teamhead">
            <b>{t === mine ? 'Sua dupla' : 'Outra dupla'}</b>
            <strong>
              {s?.score ? s.score[t] + ' pts' : !s ? [t, t + 2].filter((i) => players[i]).length + '/2' : ''}
            </strong>
          </div>
          {[t, t + 2].map((i) => {
            const player = players[i],
              turn = s && !done && s.turn === i
            return (
              <div key={i} className={'teammate' + (turn ? ' moving' : '')}>
                {player ? (
                  <>
                    <Avatar id={player.avatar} config={player.avatarConfig} frame={player.frame} />
                    <span title={player.name}>{seat === i ? 'Você' : player.name}</span>
                    {race && <i className={pawnStyle[i]} title={colors[i]} aria-label={colors[i]} />}
                    {s?.hands && (
                      <small title={s.id === 'domino' ? 'Peças' : 'Cartas'}>{s.hands[i].length}</small>
                    )}
                    {!s && player.id && <small>#{player.id}</small>}
                    {!s && match.host && i !== seat && (
                      <button
                        onClick={() => block(player.id)}
                        disabled={busy}
                        aria-label={'Bloquear ' + player.name}
                        title="Bloquear"
                      >
                        ×
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    <span className="vacant">+ Lugar livre</span>
                  </>
                )}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
export function InviteOnline({ ctx, match, busy, manage }) {
  const [target, set] = useState('')
  const allowed = [match.only].flat().filter(Boolean)
  const people = ctx.presence.people.filter(
    (p) =>
      p.canInvite !== false &&
      !match.players.some((v) => v?.id === p.id) &&
      (!allowed.length || allowed.includes(p.id)) &&
      !match.requests.some((v) => v.id === p.id) &&
      !match.invited.includes(p.id) &&
      !match.refused?.includes(p.id),
  )
  const current = people.find((p) => p.id === Number(target)) || people[0]
  return (
    <>
      {!!people.length && (
        <div className="invite-select">
          <select
            aria-label="Convidar jogador online"
            value={current?.id}
            onChange={(e) => set(e.target.value)}
          >
            {people.map((p) => (
              <option value={p.id} key={p.id}>
                {p.name} • #{p.id}
              </option>
            ))}
          </select>
          <button onClick={() => manage('invite', current.id)} disabled={busy}>
            <UserPlus size={15} />
            Convidar
          </button>
        </div>
      )}
      {match.invited.length > 0 && (
        <small className="sent-invite">
          <Check size={14} />
          Convite enviado no Jogaê. Válido por 3 minutos.
        </small>
      )}
    </>
  )
}
export function FillBots({ disabled, manage }) {
  return (
    <button className="secondary fill-bots" onClick={() => manage('bots')} disabled={disabled}>
      <Bot size={18} />
      Completar com robôs
    </button>
  )
}

export function ConnectedFriends({ ctx }) {
  const people = ctx.presence.people || []
  const others = people.filter((p) => p.id !== ctx.user?.id)
  const list = others.length ? others : people

  function goPlayWith(friend) {
    if (friend.canJoin && friend.ref) {
      ctx.publicJoin(friend.ref)
      return
    }
    const gId = friend.game && byId[friend.game]?.room ? friend.game : 'buraco'
    const hId = friend.hall || 'aracaju'
    ctx.openLobby(gId, hId)
  }

  return (
    <aside className="friends-panel" aria-label="Amigos conectados">
      <div className="friends-head">
        <h3>
          <span className="friends-dot" />
          {people.length} online agora
        </h3>
        <button type="button" className="friends-all-btn" onClick={() => ctx.open('online')}>
          Ver todos
        </button>
      </div>
      <div className="friends-list">
        {list.slice(0, 6).map((p) => {
          const isMe = p.id === ctx.user?.id
          const gameName = p.game && byId[p.game] ? byId[p.game].name : ''
          const where = p.hallName
            ? `Sala ${p.hallName}${p.tableNo ? ' • Mesa ' + p.tableNo : ''}`
            : p.game
              ? 'Em partida agora'
              : 'Disponível no saguão'
          return (
            <div key={p.id} className="friend-row">
              <button
                className="profile-link"
                aria-label={'Perfil de ' + p.name}
                onClick={() => (isMe ? ctx.open('perfil') : ctx.open('player', p.id))}
              >
                <Avatar id={p.avatar} config={p.avatarConfig} />
              </button>
              <div className="friend-meta">
                <b>
                  <i className="f-online" />
                  {p.name}
                  {isMe ? ' (você)' : ''}
                </b>
                {gameName && <span className="f-game">{gameName}</span>}
                <small className="f-room">{where}</small>
              </div>
              {!isMe ? (
                <button
                  type="button"
                  className="friend-play-btn"
                  disabled={ctx.busy}
                  onClick={() => goPlayWith(p)}
                >
                  Jogar
                </button>
              ) : (
                <button
                  type="button"
                  className="friend-play-btn ghost"
                  onClick={() => ctx.openLobby('buraco', 'aracaju')}
                >
                  Salas
                </button>
              )}
            </div>
          )
        })}
      </div>
      {ctx.user.demo && (
        <div className="club-tools">
          {[
            ['bonus', Gift, 'Bônus diário'],
            ['missoes', Target, 'Missões'],
            ['ofertas', Percent, 'Ofertas'],
            ['vip', Crown, 'Clube VIP'],
          ].map(([id, Icon, title]) => (
            <button className={'tool-' + id} key={id} onClick={() => ctx.open(id)}>
              <Icon size={17} />
              {title}
            </button>
          ))}
        </div>
      )}
    </aside>
  )
}
