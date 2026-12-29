import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Award,
  Ban,
  Check,
  ChevronRight,
  Coins,
  Crown,
  DoorOpen,
  History,
  LockKeyhole,
  LogOut,
  Medal,
  PlayingCards,
  RefreshCw,
  Search,
  ShieldCheck,
  Shirt,
  Sparkles,
  Star,
  Trophy,
  UserRoundCheck,
  UserRoundPen,
  UserRoundPlus,
  UsersRound,
} from 'lucide-react'
import { api, Art, Avatar } from './ui'
import { VipBadge } from './club-suite'
import { LevelBadge } from './game-panel'
import { KIT_AVATARS, avatarForProfile, classicPortraits, matchesProfile } from './avatar-catalog.mjs'
import { games, byId } from './data.mjs'
import './profile.css'

const tabs = [
  ['edit', 'Editar', UserRoundPen],
  ['friends', 'Amigos', UsersRound],
  ['history', 'Histórico', History],
  ['security', 'Segurança', ShieldCheck],
]
const gamesByName = [...games].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))

function useData(path) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    setError('')
    setData(null)
    api(path, undefined, signal)
      .then((result) => {
        if (!signal.aborted) setData(result)
      })
      .catch((e) => {
        if (!signal.aborted) setError(e.message)
      })
    return () => controller.abort()
  }, [path, version])
  return { data, setData, error, retry: () => setVersion((v) => v + 1) }
}

function Loading({ resource }) {
  return resource.error ? (
    <div className="pf-split">
      <p role="alert">{resource.error}</p>
      <button type="button" className="more" onClick={resource.retry}>
        <RefreshCw size={15} /> Tentar de novo
      </button>
    </div>
  ) : (
    <p role="status">Carregando…</p>
  )
}

function Identity({ person, closet }) {
  const avatar = <Avatar id={person.avatar} config={person.avatarConfig} frame={person.frame} />
  return (
    <div className="pf-hero">
      <PlayingCards className="pf-cards" aria-hidden />
      <Sparkles className="pf-spark" size={22} aria-hidden />
      {closet ? (
        <button
          type="button"
          className="pf-portrait"
          onClick={closet}
          aria-label="Personalizar avatar no armário"
        >
          {avatar}
          <span>
            <Shirt size={18} />
          </span>
        </button>
      ) : (
        <div className="pf-portrait">{avatar}</div>
      )}
      <div className="pf-title">
        <div className="pf-caption">
          {closet ? 'Meu perfil' : 'Perfil'} #{person.id}
          <VipBadge tier={person.vipTier || person.vip?.id} />
        </div>
        <h2 dir="auto">{person.name}</h2>
        <div style={{ margin: '6px 0 10px' }}>
          <LevelBadge level={person.level || 1} xp={person.xp || 0} nextXp={person.nextXp || 100} showBar />
        </div>
        {person.show !== false && (
          <dl className="pf-stats">
            {[
              ['Partidas', person.matches],
              ['Vitórias', person.wins],
              ['Pontos', person.points],
            ].map(([label, n]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{(n ?? 0).toLocaleString('pt-BR')}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  )
}

function AvailableAvatars({ config, gender, onSelect }) {
  const wardrobe = useData('avatars')
  if (!wardrobe.data) return <Loading resource={wardrobe} />
  const items = KIT_AVATARS.filter(
    (item) => matchesProfile(item, gender) && (!item.price || wardrobe.data.owned.includes(item.id)),
  )
  const base = avatarForProfile(config || wardrobe.data.config, gender)
  return (
    <div className="pf-faces" role="group" aria-label="Minhas fantasias no armário">
      {items.map((item) => {
        const next = { ...base, mode: 'kit', avatarId: item.id }
        const active = base.mode !== 'custom' && base.avatarId === item.id
        return (
          <button
            type="button"
            key={item.id}
            title={item.name}
            aria-label={item.name}
            aria-pressed={active}
            onClick={() => onSelect({ avatarConfig: next })}
          >
            <Avatar config={next} />
          </button>
        )
      })}
    </div>
  )
}

function Edit({ draft, change, closet, save, busy }) {
  const [custom, showCustom] = useState(!!draft.avatarConfig)
  function preference(field) {
    return {
      value: draft.preferences[field],
      onChange: (e) => change({ preferences: { ...draft.preferences, [field]: e.target.value } }),
    }
  }
  return (
    <form className="pf-form" onSubmit={save}>
      <div>
        <div className="pf-split">
          <div className="pf-picker" role="group" aria-label="Tipo de avatar">
            <button type="button" aria-pressed={!custom} onClick={() => showCustom(false)}>
              Clássicos
            </button>
            <button type="button" aria-pressed={custom} onClick={() => showCustom(true)}>
              Meus 3D
            </button>
          </div>
          <button type="button" className="more" onClick={closet}>
            <Shirt size={16} /> Armário <ChevronRight size={14} />
          </button>
        </div>
        {custom ? (
          <AvailableAvatars config={draft.avatarConfig} gender={draft.gender} onSelect={change} />
        ) : (
          <div className="pf-faces" role="group" aria-label="Avatares clássicos">
            {classicPortraits[draft.gender].map((avatar) => (
              <button
                type="button"
                key={avatar}
                aria-label={'Avatar ' + (avatar + 1)}
                aria-pressed={!draft.avatarConfig && draft.avatar === avatar}
                onClick={() => change({ avatar, avatarConfig: null })}
              >
                <Avatar id={avatar} />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="pf-fields">
        <label>
          Apelido
          <input
            required
            value={draft.name}
            minLength={2}
            maxLength={22}
            autoComplete="nickname"
            onChange={(e) => change({ name: e.target.value })}
          />
        </label>
        <label>
          Gênero dos avatares
          <select
            value={draft.gender}
            onChange={(e) => {
              const gender = e.target.value
              change({
                gender,
                avatar: classicPortraits[gender][0],
                avatarConfig: draft.avatarConfig && avatarForProfile(draft.avatarConfig, gender),
              })
            }}
          >
            <option value="m">Masculino</option>
            <option value="f">Feminino</option>
          </select>
        </label>
        <label>
          Jogo preferido
          <select {...preference('game')}>
            <option value="">Nenhum</option>
            {gamesByName.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label>
        <span className="pf-split">
          Sobre mim <small aria-hidden>{draft.preferences.bio.length}/110</small>
        </span>
        <input {...preference('bio')} maxLength={110} placeholder="Escreva uma frase curta" />
      </label>
      <div className="pf-fields">
        <label>
          Detalhes visíveis para
          <select {...preference('visibility')}>
            <option value="everyone">Todos</option>
            <option value="friends">Amigos</option>
            <option value="none">Só eu</option>
          </select>
        </label>
        <label>
          Convites de sala
          <select {...preference('invitations')}>
            <option value="everyone">Todos</option>
            <option value="friends">Amigos</option>
            <option value="none">Ninguém</option>
          </select>
        </label>
      </div>
      <p className="pf-note">
        <LockKeyhole size={15} />
        Você decide quem vê sua frase, seu jogo preferido e suas estatísticas no perfil. Apelido, número,
        avatar e ranking são públicos.
      </p>
      <button className="primary" disabled={busy || draft.name.trim().length < 2}>
        <Check size={18} /> {busy ? 'Salvando…' : 'Salvar perfil'}
      </button>
    </form>
  )
}

const achievementIcons = {
  a_first_win: Medal,
  a_10_matches: PlayingCards,
  a_5_wins: Trophy,
  a_25_wins: Star,
  a_vip: Crown,
  a_collector: Sparkles,
}
function Achievements() {
  const missions = useData('missions')
  if (!missions.data) return <Loading resource={missions} />
  const { achievements } = missions.data
  const earned = achievements.filter((a) => a.claimed || a.progress >= a.target)
  return (
    <section>
      <div className="pf-split">
        <h3>Minhas conquistas</h3>
        <small>
          {earned.length} de {achievements.length}
        </small>
      </div>
      <div className="pf-medals">
        {achievements.map((a) => {
          const Icon = achievementIcons[a.id] || Award
          const unlocked = earned.includes(a)
          return (
            <div key={a.id} className={unlocked ? 'pf-earned' : ''} title={a.desc}>
              <span>
                <Icon size={22} />
              </span>
              <b>{a.title}</b>
              <small>{unlocked ? 'Conquistada' : a.progress + ' de ' + a.target}</small>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function Activity({ ctx }) {
  return (
    <>
      <Achievements />
      <div className="pf-links">
        <button onClick={() => ctx.open('missoes')}>
          <Award /> Missões e recompensas <ChevronRight />
        </button>
        <button onClick={() => ctx.open('historico')}>
          <History /> Histórico de partidas <ChevronRight />
        </button>
        {ctx.user.demo !== false && (
          <button onClick={() => ctx.open('loja', 2)}>
            <Coins /> Extrato de fichas <ChevronRight />
          </button>
        )}
      </div>
    </>
  )
}

function Password({ ctx }) {
  const [error, setError] = useState('')
  function submit(e) {
    e.preventDefault()
    const { current, password, confirm } = Object.fromEntries(new FormData(e.currentTarget))
    if (current === password) return setError('Escolha uma senha diferente da atual.')
    if (confirm !== password) return setError('As novas senhas precisam ser iguais.')
    ctx.save('password', { current, password })
  }
  return (
    <form className="pf-form" onSubmit={submit} onInput={() => setError('')}>
      <div className="pf-split">
        <h3>Alterar senha</h3>
        <small>{ctx.user.login}</small>
      </div>
      <input hidden readOnly name="username" autoComplete="username" value={ctx.user.login} />
      <label>
        Senha atual
        <input required type="password" name="current" maxLength={128} autoComplete="current-password" />
      </label>
      <div className="pf-fields pf-passwords">
        <label>
          Nova senha
          <input
            type="password"
            name="password"
            minLength={8}
            maxLength={128}
            required
            autoComplete="new-password"
            placeholder="Mínimo de 8 caracteres"
          />
        </label>
        <label>
          Confirmar nova senha
          <input
            type="password"
            name="confirm"
            minLength={8}
            maxLength={128}
            required
            autoComplete="new-password"
          />
        </label>
      </div>
      <p className="pf-note">
        <LockKeyhole size={15} /> Ao trocar a senha, você sai da conta nos outros aparelhos.
      </p>
      {error && <p role="alert">{error}</p>}
      <button className="primary" disabled={ctx.busy}>
        <Check size={18} /> Salvar nova senha
      </button>
    </form>
  )
}

function Security({ ctx }) {
  return (
    <>
      {ctx.user.login ? (
        <Password ctx={ctx} />
      ) : (
        <>
          <div>
            <h3>Você está como visitante</h3>
            <p>
              Crie uma conta para proteger seu perfil com uma senha e levar seu progresso para outros
              aparelhos.
            </p>
          </div>
          <div className="pf-actions">
            <button className="primary" onClick={() => ctx.open('conta', 'register')}>
              Criar conta <ArrowRight size={17} />
            </button>
            <button className="secondary" onClick={() => ctx.open('conta', 'login')}>
              Entrar
            </button>
          </div>
        </>
      )}
      <div className="pf-links">
        <button onClick={() => ctx.open('bloqueados')}>
          <Ban /> Jogadores bloqueados <ChevronRight />
        </button>
        {ctx.user.login && (
          <button disabled={ctx.busy} onClick={() => ctx.logout(true)}>
            <LogOut /> Sair de todos os aparelhos <ChevronRight />
          </button>
        )}
      </div>
    </>
  )
}

const friendLists = [
  ['received', 'Pedidos recebidos'],
  ['friends', 'Meus amigos'],
  ['sent', 'Pedidos enviados'],
]

function Friends({ ctx }) {
  const list = useData('friends')
  const [target, setTarget] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function respond(mode, id) {
    setError('')
    setBusy(true)
    try {
      list.setData(await api('friends', { mode, target: id }))
      ctx.presence.refresh()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <div>
        <div className="pf-split">
          <h3>Encontrar amigos</h3>
          <button className="more" onClick={() => ctx.open('online')}>
            Quem está online <ArrowRight size={15} />
          </button>
        </div>
        <form
          className="pf-find"
          onSubmit={(e) => {
            e.preventDefault()
            ctx.open('player', Number(target))
          }}
        >
          <input
            inputMode="numeric"
            aria-label="Número do perfil"
            placeholder="Número do perfil"
            required
            value={target}
            onChange={(e) => setTarget(e.target.value.replace(/\D/g, '').slice(0, 12))}
          />
          <button className="primary" disabled={!Number(target) || busy}>
            <Search size={17} /> Ver perfil
          </button>
        </form>
        <p>
          Para receber um pedido de amizade, compartilhe o número <b>#{ctx.user.id}</b>.
        </p>
      </div>
      {error && <p role="alert">{error}</p>}
      {!list.data ? (
        <Loading resource={list} />
      ) : (
        <div>
          <div className="pf-split">
            <h3>Amizades</h3>
            <button
              className="more"
              disabled={busy}
              onClick={() => {
                setError('')
                list.retry()
              }}
            >
              <RefreshCw size={14} /> Atualizar
            </button>
          </div>
          {!list.data.length && <p>Seus amigos e pedidos de amizade aparecerão aqui.</p>}
          {friendLists.map(([status, title]) => {
            const players = list.data.filter((p) => p.status === status)
            if (!players.length) return null
            return (
              <section key={status} className="pf-group">
                <h4>
                  {title} · {players.length}
                </h4>
                {players.map((p) => {
                  const online = ctx.presence.people.find((a) => a.id === p.id)
                  return (
                    <div className="pf-friend" key={p.id}>
                      <button className="pf-person" onClick={() => ctx.open('player', p.id)} disabled={busy}>
                        <Avatar id={p.avatar} frame={p.frame} config={p.avatarConfig} />
                        <span>
                          <b dir="auto">{p.name}</b>
                          <small>
                            #{p.id}
                            {online && <em> • Online</em>}
                          </small>
                        </span>
                        <ChevronRight size={15} />
                      </button>
                      {status === 'friends' && online && online.canInvite !== false && (
                        <button
                          className="secondary"
                          disabled={busy}
                          onClick={() =>
                            ctx.room(byId[online.game]?.room ? online.game : null, false, false, p.id)
                          }
                        >
                          <DoorOpen size={16} /> Criar sala
                        </button>
                      )}
                      {status === 'received' && (
                        <button className="primary" disabled={busy} onClick={() => respond('accept', p.id)}>
                          Aceitar
                        </button>
                      )}
                      {status !== 'friends' && (
                        <button className="secondary" disabled={busy} onClick={() => respond('remove', p.id)}>
                          {status === 'received' ? 'Recusar' : 'Cancelar'}
                        </button>
                      )}
                    </div>
                  )
                })}
              </section>
            )
          })}
        </div>
      )}
    </>
  )
}

export function Profile({ ctx, initial }) {
  const { user } = ctx
  const [draft, setDraft] = useState(() => ({
    name: user.name,
    avatar: user.avatar,
    gender: user.gender === 'f' ? 'f' : 'm',
    avatarConfig: user.avatarConfig,
    preferences: { game: '', bio: '', visibility: 'everyone', invitations: 'everyone', ...user.preferences },
  }))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const tab = initial || 'edit'
  function closet() {
    if (draft.gender !== (user.gender === 'f' ? 'f' : 'm')) {
      setError('Salve o perfil para abrir o armário ' + (draft.gender === 'f' ? 'feminino.' : 'masculino.'))
      return
    }
    ctx.open('closet')
  }
  async function save(e) {
    e.preventDefault()
    const { name, avatar, gender, avatarConfig, preferences } = draft
    setError('')
    setSaving(true)
    try {
      await ctx.save('profile', { name, avatar, gender, avatarConfig, useClassic: !avatarConfig, preferences })
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }
  return (
    <>
      <Identity person={tab === 'edit' ? { ...user, ...draft } : user} closet={closet} />
      <div className="pf-tabs" role="group" aria-label="Meu perfil">
        {tabs.map(([key, label, Icon]) => (
          <button
            key={key}
            aria-pressed={tab === key}
            disabled={ctx.busy || saving}
            onClick={() => {
              setError('')
              ctx.open('perfil', key)
            }}
          >
            <Icon size={17} /> {label}
          </button>
        ))}
      </div>
      <div className="pf-body">
        {tab === 'edit' && (
          <Edit
            draft={draft}
            change={(part) => setDraft((prev) => ({ ...prev, ...part }))}
            closet={closet}
            save={save}
            busy={ctx.busy || saving}
          />
        )}
        {tab === 'friends' && <Friends ctx={ctx} />}
        {tab === 'history' && <Activity ctx={ctx} />}
        {tab === 'security' && <Security ctx={ctx} />}
        {error && <p role="alert">{error}</p>}
      </div>
    </>
  )
}

function PlayerActions({ ctx, person, reload }) {
  const [confirmation, confirm] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { status, id } = person
  async function action(mode) {
    setError('')
    setBusy(true)
    try {
      await api(mode === 'block' ? 'blocked' : 'friends', { mode, target: id })
      ctx.presence.refresh()
      if (mode === 'block') {
        ctx.close()
        ctx.notify('Perfil bloqueado.')
      } else reload()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }
  if (status === 'self') {
    return (
      <button className="primary" onClick={() => ctx.open('perfil')}>
        Editar meu perfil
      </button>
    )
  }
  return (
    <>
      {confirmation ? (
        <div className="pf-confirm">
          <h3>{confirmation === 'block' ? 'Bloquear este perfil?' : 'Desfazer amizade?'}</h3>
          <p>
            {confirmation === 'block'
              ? 'O bloqueio desfaz a amizade e encerra as partidas entre vocês. Você pode desbloquear o perfil em Segurança.'
              : 'Para voltar a ser amigos, será preciso enviar um novo pedido.'}
          </p>
          <div className="pf-actions">
            <button className="secondary" disabled={busy} onClick={() => confirm(null)}>
              Voltar
            </button>
            <button className="primary" disabled={busy} onClick={() => action(confirmation)}>
              {confirmation === 'block' ? 'Bloquear perfil' : 'Desfazer amizade'}
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="pf-actions">
            {status === 'none' && (
              <button className="primary" disabled={busy} onClick={() => action('request')}>
                <UserRoundPlus size={17} /> Adicionar amigo
              </button>
            )}
            {status === 'received' && (
              <>
                <button className="primary" disabled={busy} onClick={() => action('accept')}>
                  <Check size={17} /> Aceitar amizade
                </button>
                <button className="secondary" disabled={busy} onClick={() => action('remove')}>
                  Recusar
                </button>
              </>
            )}
            {status === 'sent' && (
              <>
                <span role="status">Pedido enviado</span>
                <button className="secondary" disabled={busy} onClick={() => action('remove')}>
                  Cancelar pedido
                </button>
              </>
            )}
            {status === 'friends' && (
              <>
                <span role="status">
                  <UserRoundCheck size={19} /> Vocês são amigos
                </span>
                <button className="secondary" disabled={busy} onClick={() => confirm('remove')}>
                  Desfazer amizade
                </button>
              </>
            )}
          </div>
          <div className="pf-split">
            <button className="more" disabled={busy} onClick={() => ctx.open('perfil', 'friends')}>
              <UsersRound size={16} /> Meus amigos
            </button>
            <button className="pf-ban" disabled={busy} onClick={() => confirm('block')}>
              <Ban size={15} /> Bloquear
            </button>
          </div>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </>
  )
}

export function Player({ ctx, id }) {
  const resource = useData('players/' + encodeURIComponent(id))
  const person = resource.data
  if (!person || person.id !== Number(id))
    return (
      <div className="pf-body">
        <h3>Perfil do jogador</h3>
        <Loading resource={resource} />
        {resource.error && (
          <button className="more" onClick={() => ctx.open('perfil', 'friends')}>
            Voltar para amigos
          </button>
        )}
      </div>
    )
  return (
    <>
      <Identity person={person} />
      <div className="pf-body">
        {person.show ? (
          <>
            {person.bio && (
              <p className="pf-bio" dir="auto">
                {person.bio}
              </p>
            )}
            {byId[person.game] && (
              <div className="pf-game">
                <Art game={byId[person.game]} />
                <div>
                  <small>Jogo preferido</small>
                  <h3>{byId[person.game].name}</h3>
                </div>
              </div>
            )}
          </>
        ) : (
          <p className="pf-note">
            <LockKeyhole size={17} /> Os detalhes deste perfil são privados.
          </p>
        )}
        <PlayerActions ctx={ctx} person={person} reload={resource.retry} />
      </div>
    </>
  )
}
