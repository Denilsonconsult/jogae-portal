import { useEffect, useRef } from 'react'
import { X, Play, Heart, UsersRound, UserRound, CircleHelp, ArrowRight, Gamepad2, Trophy } from 'lucide-react'
import { byId, hasLobby } from './data.mjs'
import { tracks } from './arcade-data.mjs'
import { AvatarPortrait } from './avatar-customizer'

export async function api(path, body, signal) {
  const r = await fetch(
    '/api/' + path,
    body === undefined
      ? { signal }
      : {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Jogae': '1' },
          body: JSON.stringify(body),
        },
  )
  let value
  try {
    value = await r.json()
  } catch {
    throw new Error('Sem conexão com o servidor. Tente novamente.')
  }
  if (!r.ok) throw Object.assign(new Error(value.error || 'Não foi possível conectar.'), { status: r.status })
  return value
}
export function Modal({ children, onClose, wide = false, label = 'Jogaê', extra = '' }) {
  const ref = useRef()
  useEffect(() => {
    const element = ref.current
    element.showModal()
    return () => element.close()
  }, [])
  return (
    <dialog
      aria-label={label}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className={'modal ' + (wide ? 'wide ' : '') + extra}
    >
      <div className="modalinner">
        <button aria-label="Fechar" onClick={onClose} className="close icon">
          <X size={20} />
        </button>
        {children}
      </div>
    </dialog>
  )
}
export function Avatar({ id = 0, config = null, className = '', frame = 'basic' }) {
  const custom = config && typeof config === 'object' && !Array.isArray(config)
  const portrait = Number.isInteger(id) && id >= 0 && id < 6 ? id : 0
  return (
    <i
      aria-hidden
      className={'avatar frame-' + (frame || 'basic') + (custom ? ' custom-av ' : ' ') + className}
      style={{ backgroundPosition: (portrait % 3) * 50 + '% ' + Math.floor(portrait / 3) * 100 + '%' }}
    >
      {custom && <AvatarPortrait config={config} />}
    </i>
  )
}
export function Logo({ go }) {
  return (
    <a
      className="logo"
      href="#inicio"
      onClick={(e) => {
        e.preventDefault()
        go('inicio')
      }}
    >
      <img src="/logo.svg" alt="" />
      <span>Jogaê</span>
    </a>
  )
}
export function Fire() {
  return (
    <svg aria-hidden width="29" height="32" viewBox="0 0 29 32">
      <defs>
        <linearGradient id="heat" x1=".1" x2=".7" y1="0" y2="1">
          <stop stopColor="#ffaf13" />
          <stop offset=".56" stopColor="#ff5924" />
          <stop offset="1" stopColor="#ff324b" />
        </linearGradient>
      </defs>
      <path
        fill="url(#heat)"
        d="M13.2 1.3c-.5 6.3-7.9 8.5-6.9 14-1.7-.7-2.4-2.1-2.6-3.5C-3.5 23 5.4 31 14.1 31c9.8 0 16.2-8.2 12.4-17.3a17.3 17.3 0 0 0-6-7c1 3.7.2 5.3-.8 6C20.4 8.2 17 3 13.2 1.3Z"
      />
      <path fill="#ffcf39" d="M14.1 13.6c.1 5.4-6.5 6.6-5.8 11.4.8 6.8 10.6 7.8 12 .4 1-4.9-2-8-6.2-11.8Z" />
    </svg>
  )
}
export function BingoIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      <circle cx="12" cy="12" r="9.5" />
      <g transform="rotate(22 12 12)" strokeWidth="1.8">
        <ellipse cx="12" cy="9.4" rx="2.5" ry="2.3" />
        <ellipse cx="12" cy="14.6" rx="3" ry="2.6" />
      </g>
    </svg>
  )
}
export function Art({ game, className = '' }) {
  const i = (game.image - (game.image >= 13 ? 1 : 0)) % 6
  const x = i % 2,
    y = Math.floor(i / 2),
    second = game.image >= 6
  const positions = second ? [0, 49.85, 100] : [0, 49.9, 100]
  const art =
    game.id === 'tropical'
      ? 'tropical'
      : game.image >= 19
        ? 'colecao'
        : game.image >= 13
          ? 'novos'
          : second
            ? 'extras'
            : 'classicos'
  return (
    <div className={'art ' + className} aria-hidden>
      <div className={'artbg ' + art} style={{ '--x': x ? '99%' : '1%', '--y': positions[y] + '%' }} />
    </div>
  )
}
export function Favorite({ game, ctx }) {
  const liked = ctx.user.favorites.includes(game.id)
  return (
    <button
      className={'like icon ' + (liked ? 'liked' : '')}
      aria-pressed={liked}
      aria-label={(liked ? 'Tirar dos favoritos • ' : 'Favoritar • ') + game.name}
      onClick={() => ctx.favorite(game.id)}
    >
      <Heart strokeWidth={2.2} fill={liked ? 'currentColor' : 'transparent'} size={18} />
    </button>
  )
}
export function GameCard({ game, ctx }) {
  return (
    <article className="gamecard">
      <button className="gamebutton" onClick={() => ctx.start(game.id)} aria-label={'Jogar ' + game.name}>
        <Art game={game} />
        {ctx.presence.counts[game.id] > 0 && (
          <span className="gamepresence">
            <i />
            {ctx.presence.counts[game.id]} online
          </span>
        )}
        <div className="g-info">
          <div>
            <h3>{game.name}</h3>
            <span>
              {!game.room ? <UserRound /> : <UsersRound />}
              {game.pairs
                ? '2 ou 4 jogadores'
                : game.room && game.players === 1
                  ? '1–2 jogadores'
                  : !game.room
                    ? '1 jogador'
                    : '2 jogadores'}
            </span>
          </div>
          <span className="g-play" aria-hidden>
            <Play size={16} fill="currentColor" strokeWidth={1.7} />
          </span>
        </div>
      </button>
      {hasLobby(game) && (
        <button
          className="hall-shortcut"
          aria-label={'Salas de ' + game.name}
          onClick={() => ctx.openLobby(game.id)}
        >
          <UsersRound size={14} />
          Salas
        </button>
      )}
      <Favorite game={game} ctx={ctx} />
    </article>
  )
}
export function Section({ icon, title, children, action, more }) {
  return (
    <section className="section">
      <div className="sectiontitle">
        <h2>
          {icon}
          {title}
        </h2>
        {action && (
          <button className="more" onClick={action}>
            {more || 'Ver todos'}
            <ArrowRight size={18} />
          </button>
        )}
      </div>
      {children}
    </section>
  )
}
export function Grid({ items, ctx }) {
  return (
    <div className="games">
      {items.map((game) => (
        <GameCard key={game.id} game={game} ctx={ctx} />
      ))}
    </div>
  )
}
export function Rules({ id, ctx, inside = false }) {
  const g = byId[id]
  return (
    <>
      <div className="rulesart">
        <Art game={g} />
      </div>
      <div className="modalpad">
        <div className="kicker">
          <CircleHelp size={16} /> Como jogar
        </div>
        <h2>{g.name}</h2>
        <div className="rulelist">
          {g.rules.map((r, i) => (
            <p key={r}>
              <b>{i + 1}</b>
              {r}
            </p>
          ))}
        </div>
        {id === 'videoslots' && (
          <div className="vs-guide">
            <strong>Linhas do Templo Real e do Pomar Tropical</strong>
            <div>
              {tracks.map((line, i) => (
                <svg viewBox="0 0 50 30" key={i} role="img" aria-label={'Linha ' + (i + 1)}>
                  {Array.from({ length: 15 }, (_, n) => (
                    <circle
                      key={n}
                      cx={5 + (n % 5) * 10}
                      cy={5 + Math.floor(n / 5) * 10}
                      r="1.9"
                      fill="#827bb0"
                    />
                  ))}
                  <polyline
                    points={line.map((n, j) => 5 + j * 10 + ',' + (5 + Math.floor(n / 5) * 10)).join(' ')}
                    fill="none"
                    stroke="#ffdf59"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="3.5"
                  />
                </svg>
              ))}
            </div>
          </div>
        )}
        <div className="wininfo">
          <Trophy size={18} /> Cada vitória vale {g.points} pontos.
        </div>
        {!inside && (
          <div className="row">
            <button className="primary grow" onClick={() => ctx.start(id)}>
              <Play fill="currentColor" size={17} />
              Jogar agora
            </button>
            {g.room && (
              <button className="secondary" onClick={() => ctx.room(id)}>
                <UsersRound size={18} />
                Criar sala
              </button>
            )}
          </div>
        )}
      </div>
    </>
  )
}
export function Empty({ text, icon = <Gamepad2 />, children }) {
  return (
    <div className="empty">
      <div className="bigicon">{icon}</div>
      <h3>{text}</h3>
      {children}
    </div>
  )
}
