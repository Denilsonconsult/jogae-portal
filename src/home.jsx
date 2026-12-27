import { OnlineButton, ConnectedFriends } from './social'
import { VipBadge } from './club-suite'
import { LevelBadge } from './game-panel'
import { useState, useEffect, useRef } from 'react'
import {
  Ban,
  Sparkles,
  BookOpen,
  Coins,
  ArrowRight,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Dices,
  Gamepad2,
  Heart,
  Home,
  LayoutGrid,
  LogIn,
  LogOut,
  Play,
  Plus,
  Search,
  PlayingCards,
  Trophy,
  UsersRound,
  X,
  ChessPawn,
  ChartNoAxesColumn,
  UserRoundPen,
  Crown,
  Target,
  Check,
  History,
  Timer,
  Medal,
  DoorOpen,
  Gift,
  Percent,
} from 'lucide-react'
import { Balance } from './shop'

import { Avatar, Logo, Fire, BingoIcon, Grid, Section, Empty, api, Art } from './ui'
import { games, byId, featured, subtitles, monday } from './data.mjs'

const navigation = [
  ['inicio', 'Início', Home],
  ['jogos', 'Jogos', Gamepad2],
  ['salas', 'Salas', UsersRound],
  ['torneios', 'Torneios', Trophy],
  ['ranking', 'Ranking', ChartNoAxesColumn],
]
const categories = [
  ['Todos', LayoutGrid],
  ['Cartas', PlayingCards],
  ['Tabuleiro', ChessPawn],
  ['Bingo', BingoIcon],
  ['Cassino', Dices],
  ['Palavras', BookOpen],
  ['Favoritos', Heart],
]
export function Header({ ctx }) {
  const { page, user, go, query, search, open } = ctx
  const [menu, setMenu] = useState('')
  const [read, setRead] = useState(() => localStorage.getItem('alert') === String(monday()))
  const [mobileSearch, setMobileSearch] = useState(false)
  const box = useRef(),
    input = useRef()
  const dismiss = () => {
    setMobileSearch(false)
    setMenu('')
  }
  useEffect(() => {
    const click = (e) => {
      if (!box.current?.contains(e.target)) setMenu('')
    }
    const key = (e) => {
      if (document.querySelector('dialog[open]')) return
      if (e.key === 'Escape') {
        dismiss()
        search('')
        input.current.blur()
      }
      if (e.key === '/' && !['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
        e.preventDefault()
        setMobileSearch(true)
        requestAnimationFrame(() => input.current.focus())
      }
    }
    document.addEventListener('pointerdown', click)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('pointerdown', click)
      document.removeEventListener('keydown', key)
    }
  }, [page, query])
  function toggle(k) {
    setMenu(menu === k ? '' : k)
    if (k === 'bell') {
      setRead(true)
      localStorage.setItem('alert', String(monday()))
    }
  }
  const nav = (
    <nav>
      {navigation.map(([k, label, Icon]) => (
        <a
          href={'#' + k}
          className={(query ? 'jogos' : page) === k ? 'current' : ''}
          key={k}
          onClick={(e) => {
            e.preventDefault()
            dismiss()
            go(k)
          }}
        >
          <Icon size={20} strokeWidth={2.25} />
          {label}
        </a>
      ))}
    </nav>
  )
  return (
    <header>
      <div className="wrap topbar">
        <Logo go={go} />
        {nav}
        <div className={'find ' + (mobileSearch ? 'mobileSearch' : '')}>
          <Search size={20} />
          <input
            value={query}
            ref={input}
            onChange={(e) => search(e.target.value)}
            aria-label="Buscar jogos"
            placeholder="Buscar jogos..."
            maxLength="60"
          />
          {query || mobileSearch ? (
            <button
              className="icon"
              aria-label="Limpar busca"
              onClick={() => {
                search('')
                dismiss()
              }}
            >
              <X size={17} />
            </button>
          ) : (
            <kbd>/</kbd>
          )}
        </div>
        <button
          className="icon mobilefind"
          aria-label="Abrir busca"
          onClick={() => {
            setMobileSearch(true)
            requestAnimationFrame(() => input.current.focus())
          }}
        >
          <Search size={23} />
        </button>
        <div className="actions" ref={box}>
          <OnlineButton ctx={ctx} />
          <span className="jg-header-lv" title={`Nível ${user.level || 1} • ${user.xp || 0}/${user.nextXp || 100} XP`}>
            <LevelBadge level={user.level || 1} xp={user.xp || 0} nextXp={user.nextXp || 100} compact />
            <span>Nv.{user.level || 1}</span>
          </span>
          {user.demo && <Balance ctx={ctx} />}
          <button
            aria-label="Notificações"
            onClick={() => toggle('bell')}
            aria-expanded={menu === 'bell'}
            className={'icon bell ' + (read ? '' : 'unread')}
          >
            <Bell size={23} />
          </button>
          <button
            className="profile"
            aria-label="Menu do perfil"
            aria-expanded={menu === 'profile'}
            onClick={() => toggle('profile')}
          >
            <span className="online">
              <Avatar id={user.avatar} config={user.avatarConfig} frame={user.frame} />
            </span>
            <strong className="player-name">{user.name}</strong>
            <ChevronDown size={17} strokeWidth={2.6} />
          </button>
          {menu === 'profile' && (
            <div className="popover" onClick={dismiss}>
              <div className="person">
                <Avatar id={user.avatar} config={user.avatarConfig} frame={user.frame} />
                <span>
                  <b>{user.name}</b>
                  <small>
                    Perfil #{user.id} • {user.points} pontos
                  </small>
                </span>
              </div>
              <button onClick={() => open('perfil')}>
                <UserRoundPen />
                Meu perfil
              </button>
              <button onClick={() => open('perfil', 'friends')}>
                <UsersRound />
                Meus amigos
              </button>
              {user.demo && (
                <>
                  <button onClick={() => open('missoes')}>
                    <Target />
                    Missões e conquistas
                  </button>
                  <button onClick={() => open('vip')}>
                    <Crown />
                    Clube VIP
                  </button>
                  <button onClick={() => open('bonus')}>
                    <Gift />
                    Bônus diário
                  </button>
                  <button onClick={() => open('ofertas')}>
                    <Percent />
                    Ofertas
                  </button>
                </>
              )}
              <button onClick={() => open('avatares')}>
                <Sparkles />
                Loja de Avatares
              </button>
              {user.demo !== false && (
                <button onClick={() => open('loja')}>
                  <Coins />
                  Loja de fichas
                </button>
              )}
              <button onClick={() => open('online')}>
                <UsersRound />
                Jogadores online
              </button>
              <button onClick={() => open('bloqueados')}>
                <Ban />
                Jogadores bloqueados
              </button>
              <button onClick={() => go('jogos', 'Favoritos')}>
                <Heart />
                Favoritos
              </button>
              <button onClick={() => open('historico')}>
                <History />
                Histórico de partidas
              </button>
              <button onClick={() => ctx.room(null, true)}>
                <DoorOpen />
                Entrar em uma sala
              </button>
              {!user.login && (
                <button className="accent" onClick={() => open('conta')}>
                  <LogIn />
                  Entrar ou criar conta
                </button>
              )}
              {!user.login && (
                <button onClick={ctx.accessMenu}>
                  <UserRoundPen />
                  Escolher como entrar
                </button>
              )}
              <button onClick={ctx.logout}>
                <LogOut />
                {user.login ? 'Sair da conta' : 'Sair do site'}
              </button>
            </div>
          )}
          {menu === 'bell' && (
            <div className="popover alerts" onClick={dismiss}>
              <h3>Notificações</h3>
              <button onClick={() => go('torneios')}>
                <Trophy />
                <span>
                  <b>Torneios da semana</b>
                  <small>Bingo Tropical, Truco e Dominó estão valendo pontos. Ver torneios</small>
                </span>
              </button>
              <button onClick={() => ctx.room()}>
                <UsersRound />
                <span>
                  <b>Partida com um amigo</b>
                  <small>Crie uma sala e compartilhe o código para jogar em dupla.</small>
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export function Hero({ ctx }) {
  const [slide, setSlide] = useState(0)
  const touch = useRef()
  const change = (d) => setSlide((s) => (s + d + featured.length) % featured.length)
  const g = byId[featured[slide]]
  return (
    <section
      className={'hero hero' + slide}
      aria-label="Destaques"
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - touch.current
        if (Math.abs(dx) > 65) change(dx < 0 ? 1 : -1)
      }}
    >
      <div className="heroart" key={g.id}></div>
      <div className="heroshade" />
      <div className="herocopy" aria-live="polite">
        <button className="tag" onClick={() => ctx.go('torneios')}>
          <Trophy size={16} fill="#ffdb54" strokeWidth={2.1} /> Torneio da semana
        </button>
        <h1>{g.name}</h1>
        <p>{subtitles[slide]}</p>
        <div className="herocta">
          <button className="yellow" onClick={() => ctx.start(g.id)}>
            <Play size={20} fill="currentColor" strokeWidth={2.2} />
            Jogar agora
          </button>
          <button className="how" onClick={() => ctx.open('regras', g.id)}>
            <CircleHelp size={19} />
            Como jogar
          </button>
        </div>
      </div>
      <div className="dots">
        {featured.map((id, i) => (
          <button
            className={i === slide ? 'selected' : ''}
            key={id}
            aria-label={'Destaque ' + byId[id].name}
            aria-pressed={i === slide}
            onClick={() => setSlide(i)}
          />
        ))}
      </div>
      <div className="arrows">
        <button aria-label="Destaque anterior" onClick={() => change(-1)}>
          <ChevronLeft size={21} />
        </button>
        <button aria-label="Próximo destaque" onClick={() => change(1)}>
          <ChevronRight size={21} />
        </button>
      </div>
    </section>
  )
}
const clean = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
export function Catalog({ ctx }) {
  const { page, filter, user, query } = ctx
  const [count, changeCount] = useState(window.innerWidth > 1020 ? 5 : window.innerWidth > 780 ? 4 : 6)
  useEffect(() => {
    const resize = () => changeCount(window.innerWidth > 1020 ? 5 : window.innerWidth > 780 ? 4 : 6)
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])
  const topGames = ['tranca', 'buraco', 'domino', 'rummy', 'parcheesi', 'truco']
    .slice(0, count)
    .map((id) => byId[id])
  const home = page === 'inicio' && !query
  const all = filter === 'Todos'
  const list = games
    .filter((g) => all || (filter === 'Favoritos' ? user.favorites.includes(g.id) : g.category === filter))
    .filter((g) =>
      clean(g.name + ' ' + g.category)
        .replace(/\s/g, '')
        .includes(clean(query).replace(/\s/g, '')),
    )
  const Symbol = categories.find((c) => c[0] === filter)?.[1] || LayoutGrid
  return (
    <>
      {home ? (
        <div className="home-top-grid">
          <Hero ctx={ctx} />
          <ConnectedFriends ctx={ctx} />
        </div>
      ) : (
        <div className="pagetitle">
          <h1>{query ? 'Resultados da busca' : 'Todos os jogos'}</h1>
          <p>
            {query
              ? list.length + ' ' + (list.length === 1 ? 'resultado' : 'resultados') + ' para “' + query + '”'
              : 'Escolha um jogo para começar ou crie uma sala com um amigo.'}
          </p>
        </div>
      )}
      <div className="categories">
        <div className="scroller" role="group" aria-label="Categorias">
          {categories.map(([c, Icon]) => (
            <button
              key={c}
              aria-pressed={filter === c}
              className={filter === c ? 'active' : ''}
              onClick={() => ctx.setFilter(c)}
            >
              <Icon size={19} strokeWidth={2.15} />
              {c}
            </button>
          ))}
        </div>
        <button className="create" onClick={() => ctx.room()}>
          <Plus size={20} strokeWidth={2.5} />
          Criar sala
        </button>
      </div>
      {home && all ? (
        <>
          <Section title="Jogos em alta" icon={<Fire />} action={() => ctx.go('jogos')}>
            <Grid items={topGames} ctx={ctx} />
          </Section>
          <Section title="Novidades" icon={<Sparkles className="purple" size={27} />}>
            <Grid items={games.slice(13).filter((g) => !topGames.includes(g))} ctx={ctx} />
          </Section>
          <Section title="Mais jogos" icon={<Gamepad2 className="purple" size={30} strokeWidth={2.4} />}>
            <Grid items={games.slice(0, 13).filter((g) => !topGames.includes(g))} ctx={ctx} />
          </Section>
        </>
      ) : (
        <Section
          title={
            all
              ? 'Todos os jogos'
              : filter === 'Favoritos'
                ? 'Meus favoritos'
                : filter === 'Bingo'
                  ? 'Jogos de bingo'
                  : 'Jogos de ' + filter.toLowerCase()
          }
          icon={<Symbol size={27} className="purple" />}
        >
          {list.length ? (
            <Grid items={list} ctx={ctx} />
          ) : (
            <Empty
              text={
                filter === 'Favoritos' && !query ? 'Você ainda não tem favoritos' : 'Nenhum jogo encontrado'
              }
              icon={filter === 'Favoritos' ? <Heart /> : <Search />}
            >
              <p>
                {filter === 'Favoritos' && !query
                  ? 'Toque no coração de um jogo para salvá-lo aqui.'
                  : 'Tente outro nome ou remova os filtros.'}
              </p>
              <button className="primary" onClick={() => ctx.go('jogos')}>
                Ver todos os jogos
              </button>
            </Empty>
          )}
        </Section>
      )}
      <section className="inviteBar">
        <div className="bigicon">
          <UsersRound />
        </div>
        <div>
          <h2>Jogue com um amigo</h2>
          <p>Abra uma sala privada ou entre com um código.</p>
        </div>
        <button className="secondary" onClick={() => ctx.room(null, true)}>
          Entrar em sala
        </button>
        <button className="primary" onClick={() => ctx.room()}>
          <Plus size={18} /> Criar sala
        </button>
      </section>
    </>
  )
}

function Countdown() {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const remaining = Math.max(0, Math.floor((monday(now) + 604800000 - now) / 1000))
  const part = (n) => String(Math.floor(n)).padStart(2, '0')
  return (
    <span className="counter">
      <Timer size={19} />
      Termina em {Math.floor(remaining / 86400)}d {part((remaining / 3600) % 24)}h{' '}
      {part((remaining / 60) % 60)}m {part(remaining % 60)}s
    </span>
  )
}
const QUICK_RANK_GAMES = [
  ['', 'Todos'],
  ['buraco', 'Buraco'],
  ['tranca', 'Tranca'],
  ['truco', 'Truco'],
  ['poker', 'Poker'],
  ['domino', 'Dominó'],
  ['bingo', 'Bingo'],
  ['rummy', 'Rummy'],
]

export function Tournaments({ ctx }) {
  const [list, setList] = useState(null)
  const [joining, setJoining] = useState('')
  const [confirm, setConfirm] = useState('')
  const [err, setErr] = useState('')

  useEffect(() => {
    let alive = true
    api('tournaments')
      .then((res) => alive && setList(res.tournaments || []))
      .catch((e) => alive && setErr(e.message))
    return () => {
      alive = false
    }
  }, [])

  async function joinTournament(t) {
    setErr('')
    if (t.entryChips && confirm !== t.id) {
      setConfirm(t.id)
      return
    }
    setConfirm('')
    setJoining(t.id)
    try {
      const res = await api('tournaments/join', { tournamentId: t.id, confirm: t.entryChips })
      setList(res.tournaments || [])
      await ctx.refresh()
      ctx.notify(`Inscrição confirmada em "${t.title}"!`)
    } catch (e) {
      setErr(e.message)
    } finally {
      setJoining('')
    }
  }

  return (
    <>
      <div className="pagetitle">
        <h1>Torneios do Jogaê</h1>
        <p>
          Simule a inscrição e treine nos jogos da semana. Os prêmios são ilustrativos e não são distribuídos.
        </p>
        <Countdown />
      </div>
      {err && <div className="csuite-err">{err}</div>}
      {!list ? (
        <div className="csuite-loading">Carregando torneios...</div>
      ) : (
        <div className="tourn-prize-grid">
          {list.map((t) => {
            const pct = Math.min(100, Math.round((t.players / t.maxPlayers) * 100))
            return (
              <article key={t.id} className="tourn-card">
                <div className="tourn-card-top">
                  <span className="tourn-badge">{t.badge}</span>
                  <h3>{t.title}</h3>
                  <p>{t.subtitle}</p>
                </div>
                <div className="tourn-card-body">
                  <div className="tourn-stats">
                    <div className="tourn-stat prize">
                      <small>Prêmio ilustrativo</small>
                      <strong>{t.prizePool.toLocaleString('pt-BR')} fichas</strong>
                    </div>
                    <div className="tourn-stat">
                      <small>Inscrição de teste</small>
                      <strong>
                        {t.entryChips === 0 ? 'Grátis' : t.entryChips.toLocaleString('pt-BR') + ' fichas'}
                      </strong>
                    </div>
                  </div>
                  <div>
                    <small style={{ color: '#475569', fontWeight: 700, fontSize: 12 }}>
                      Jogadores inscritos: {t.players} / {t.maxPlayers}
                    </small>
                    <div className="tourn-players-bar">
                      <div style={{ width: pct + '%' }} />
                    </div>
                  </div>
                  {confirm === t.id && (
                    <p role="status">
                      Usar {t.entryChips.toLocaleString('pt-BR')} fichas de teste para se inscrever?{' '}
                      <button className="more" onClick={() => setConfirm('')}>
                        Cancelar
                      </button>
                    </p>
                  )}
                  <div className="tourn-actions">
                    {t.joined ? (
                      <button type="button" className="tourn-btn-joined" disabled>
                        <Check size={14} style={{ verticalAlign: -2 }} /> Inscrito
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="tourn-btn-join"
                        disabled={
                          !!joining || t.players >= t.maxPlayers || !!(t.entryChips && !ctx.user.demo)
                        }
                        onClick={() => joinTournament(t)}
                      >
                        {joining === t.id
                          ? 'Inscrevendo...'
                          : t.players >= t.maxPlayers
                            ? 'Lotado'
                            : t.entryChips && !ctx.user.demo
                              ? 'Indisponível'
                              : confirm === t.id
                                ? 'Confirmar inscrição'
                                : 'Inscrever-se'}
                      </button>
                    )}
                    <button type="button" className="tourn-btn-play" onClick={() => ctx.start(t.game)}>
                      Treinar
                    </button>
                  </div>
                  <button className="more" onClick={() => ctx.ranking(t.game)}>
                    Ranking do jogo <ArrowRight size={16} />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}

export function Ranking({ ctx }) {
  const [game, setGame] = useState(ctx.rankId || '')
  const [period, setPeriod] = useState('week')
  const [list, setList] = useState(null)
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    let valid = true
    setList(null)
    api('ranking?period=' + period + '&game=' + game)
      .then((r) => {
        if (valid) setList(r)
      })
      .catch(() => {
        if (valid) setList('erro')
      })
    return () => {
      valid = false
    }
  }, [period, game, retry, ctx.user.matches])

  const top3 = Array.isArray(list) ? list.slice(0, 3) : []
  const medals = ['🥇', '🥈', '🥉']

  return (
    <>
      <div className="pagetitle">
        <h1>Ranking por Jogo {game && byId[game] ? '• ' + byId[game].name : '• Geral'}</h1>
        <p>Filtre por modalidade, acompanhe o pódio dos campeões e dispute a liderança da semana.</p>
      </div>
      <div className="rank-quick-games">
        {QUICK_RANK_GAMES.map(([gid, label]) => (
          <button
            key={gid || 'all'}
            type="button"
            className={'rank-game-pill' + (game === gid ? ' on' : '')}
            onClick={() => setGame(gid)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="rank-options">
        <div className="switch">
          <button className={period === 'week' ? 'on' : ''} onClick={() => setPeriod('week')}>
            Semanal
          </button>
          <button className={period === 'all' ? 'on' : ''} onClick={() => setPeriod('all')}>
            Geral
          </button>
        </div>
        <select aria-label="Filtrar por jogo" value={game} onChange={(e) => setGame(e.target.value)}>
          <option value="">Todos os 23 jogos</option>
          {games.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </div>

      {top3.length > 0 && (
        <div className="rank-podium">
          {top3.map((p, idx) => (
            <div key={p.id} className={'rank-podium-card p' + (idx + 1)}>
              <span className="rank-podium-medal">{medals[idx]}</span>
              <Avatar id={p.avatar} config={p.avatarConfig} frame={p.frame} />
              <strong>
                {p.name} {p.id === ctx.user.id ? '(você)' : ''}
              </strong>
              <VipBadge tier={p.vipTier} />
              <small>
                {p.points.toLocaleString('pt-BR')} pts • {p.wins} vitórias ({p.winRate || 0}%)
              </small>
            </div>
          ))}
        </div>
      )}

      <div className="panel">
        {list === null ? (
          <p>Carregando…</p>
        ) : list === 'erro' ? (
          <Empty text="Não foi possível carregar o ranking">
            <button className="more" onClick={() => setRetry((x) => x + 1)}>
              Tentar novamente
            </button>
          </Empty>
        ) : list.length ? (
          <div className="ranking">
            <div>
              <span>Posição</span>
              <span>Jogador</span>
              <span>Partidas</span>
              <span>Vitórias</span>
              <span>Pontos</span>
            </div>
            {list.map((p) => (
              <div key={p.id} className={p.id === ctx.user.id ? 'mine' : ''}>
                <span>
                  {p.place <= 3 && <Medal className={'medal m' + p.place} size={20} />}
                  {p.place}º
                </span>
                <span>
                  <Avatar id={p.avatar} config={p.avatarConfig} frame={p.frame} />
                  {p.name}
                  {p.id === ctx.user.id ? ' (você)' : ''} <VipBadge tier={p.vipTier} />
                </span>
                <span>{p.matches}</span>
                <span>
                  {p.wins} ({p.winRate || 0}%)
                </span>
                <span>{p.points}</span>
              </div>
            ))}
          </div>
        ) : (
          <Empty icon={<Trophy />} text="Seja o primeiro no ranking">
            <p>Termine uma partida {game && byId[game] ? 'de ' + byId[game].name : ''} para aparecer aqui.</p>
            <button className="primary" onClick={() => (game ? ctx.start(game) : ctx.go('jogos'))}>
              Jogar agora
            </button>
          </Empty>
        )}
      </div>
    </>
  )
}
