import { ModePicker, VariantPicker } from './social'
import { useState, useEffect } from 'react'
import { UsersRound, Check, Plus, ArrowRight, DoorOpen, History, LogIn, CircleHelp, Sparkles } from 'lucide-react'
import { AVATAR_CATALOG, DEFAULT_AVATAR_CONFIG } from './avatar-catalog.mjs'
import { api, Avatar, Empty } from './ui'
import { byId, games } from './data.mjs'

export function Room({ ctx, modal }) {
  const [join, setJoin] = useState(Boolean(modal.join))
  const [game, setGame] = useState(modal.id || 'truco')
  const [only, setOnly] = useState(String(modal.only || ''))
  const [pairs, setPairs] = useState(Boolean(modal.pairs))
  const [variant, chooseVariant] = useState(modal.variant || 'aberto')
  const [code, setCode] = useState('')
  return (
    <div className="modalpad">
      <div className="kicker">
        <UsersRound size={18} />
        Jogar com amigos
      </div>
      <h2>Sala privada</h2>
      <div className="switch">
        <button className={!join ? 'on' : ''} onClick={() => setJoin(false)}>
          Criar sala
        </button>
        <button className={join ? 'on' : ''} onClick={() => setJoin(true)}>
          Entrar com código
        </button>
      </div>
      {join ? (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            ctx.join(code)
          }}
        >
          <label>
            Código da sala
            <input
              className="codeinput"
              placeholder="ABC123"
              autoComplete="off"
              required
              minLength={6}
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
            />
          </label>
          <p>
            Seu perfil é <b>#{ctx.user.id}</b>. Informe o número ao anfitrião para ele confirmar sua
            identidade.
          </p>
          <button className="primary" disabled={code.length !== 6 || ctx.busy}>
            <DoorOpen size={18} />
            Entrar na sala
          </button>
        </form>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const ids = only
              .split(/[, ;]+/)
              .filter(Boolean)
              .map(Number)
            ctx.start(game, true, ids.length ? ids : null, pairs, game === 'buraco' ? variant : undefined)
          }}
        >
          <label>
            Escolha o jogo
            <select
              value={game}
              onChange={(e) => {
                setGame(e.target.value)
                if (!byId[e.target.value].pairs) {
                  setPairs(false)
                  setOnly((value) => value.split(/[, ;]+/)[0])
                }
              }}
            >
              {games
                .filter((g) => g.room)
                .map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
            </select>
          </label>
          {byId[game].pairs && (
            <div className="room-mode">
              <ModePicker
                pairs={pairs}
                set={(v) => {
                  setPairs(v)
                  if (!v) setOnly(only.split(/[, ;]+/)[0])
                }}
              />
            </div>
          )}
          {game === 'buraco' && (
            <>
              <VariantPicker variant={variant} set={chooseVariant} disabled={ctx.busy} />
              <p>
                {variant === 'aberto'
                  ? 'Lixo livre e sequências sem jokers.'
                  : variant === 'fechado'
                    ? 'Use o topo do lixo na hora. Valem sequências, trincas e jokers.'
                    : 'Use o topo do lixo na hora. Valem sequências e jokers, sem trincas.'}
              </p>
            </>
          )}
          <label>
            {pairs ? 'Restringir a até 3 perfis' : 'Restringir ao perfil'} <small>(opcional)</small>
            <input
              inputMode={pairs ? 'text' : 'numeric'}
              value={only}
              onChange={(e) =>
                setOnly(e.target.value.replace(pairs ? /[^0-9, ;]/g : /\D/g, '').slice(0, pairs ? 40 : 12))
              }
              placeholder={pairs ? 'Números separados por vírgula' : 'Número do perfil convidado'}
            />
          </label>
          <p>
            {pairs
              ? 'Escolha os parceiros ao aceitar os pedidos. Você pode preencher lugares livres com robôs. '
              : 'Você aprova cada pedido. '}
            Se indicar perfis, só eles poderão pedir entrada.
          </p>
          <button className="primary" disabled={ctx.busy}>
            <Plus size={18} />
            Criar sala
          </button>
        </form>
      )}
    </div>
  )
}
const PROFILE_3D_PRESETS = [
  { key: 'm_clara', label: '3D Claro (M)', config: { ...DEFAULT_AVATAR_CONFIG, gender: 'm', skin: 'skin_clara', costume: 'costume_none' } },
  { key: 'm_morena', label: '3D Moreno (M)', config: { ...DEFAULT_AVATAR_CONFIG, gender: 'm', skin: 'skin_mel', costume: 'costume_none' } },
  { key: 'm_pardo', label: '3D Pardo (M)', config: { ...DEFAULT_AVATAR_CONFIG, gender: 'm', skin: 'skin_marrom', costume: 'costume_none' } },
  { key: 'm_negro', label: '3D Negro (M)', config: { ...DEFAULT_AVATAR_CONFIG, gender: 'm', skin: 'skin_ebano', costume: 'costume_none' } },
  { key: 'w_clara', label: '3D Clara (F)', config: { ...DEFAULT_AVATAR_CONFIG, gender: 'f', skin: 'skin_clara', costume: 'costume_none' } },
  { key: 'w_morena', label: '3D Morena (F)', config: { ...DEFAULT_AVATAR_CONFIG, gender: 'f', skin: 'skin_mel', costume: 'costume_none' } },
  { key: 'w_parda', label: '3D Cacheada (F)', config: { ...DEFAULT_AVATAR_CONFIG, gender: 'f', skin: 'skin_marrom', costume: 'costume_none' } },
  { key: 'w_negra', label: '3D Tranças (F)', config: { ...DEFAULT_AVATAR_CONFIG, gender: 'f', skin: 'skin_ebano', costume: 'costume_none' } },
]

export function Profile({ ctx }) {
  const { user } = ctx
  const [name, setName] = useState(user.name)
  const [avatar, setAvatar] = useState(user.avatar)
  const [useStore, setUseStore] = useState(Boolean(user.avatarConfig))
  const [storeConfig, setStoreConfig] = useState(() =>
    user.avatarConfig ? { ...DEFAULT_AVATAR_CONFIG, ...user.avatarConfig } : { ...DEFAULT_AVATAR_CONFIG },
  )
  const [ownedKits, setOwnedKits] = useState([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let alive = true
    api('avatars')
      .then((res) => {
        if (!alive) return
        if (res.config) setStoreConfig({ ...DEFAULT_AVATAR_CONFIG, ...res.config })
        const ownedSet = new Set(res.owned || [])
        const kits = AVATAR_CATALOG.filter(
          (i) => i.category === 'kits' && i.id !== 'costume_none' && ownedSet.has(i.id),
        )
        setOwnedKits(kits)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  async function onSubmit(e) {
    e.preventDefault()
    setSaving(true)
    try {
      if (useStore) {
        await api('avatars/equip', { config: storeConfig })
        await ctx.save('profile', { name, avatar })
      } else {
        await ctx.save('profile', { name, avatar, useClassic: true })
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modalpad">
      <h2>Meu perfil</h2>
      <div className="profile-av-hero">
        <div className="profile-av-preview">
          <Avatar id={avatar} config={useStore ? storeConfig : null} frame={user.frame} className="big" />
        </div>
        <div className="profile-av-hero-info">
          <div className="my-number">
            Perfil #{user.id}
            <small>Use este número para receber convites exclusivos.</small>
          </div>
          <button
            type="button"
            className="profile-av-store-btn"
            onClick={() => ctx.open('avatares')}
          >
            <Sparkles size={16} />
            <span>Personalizar na Loja de Avatares 3D</span>
          </button>
        </div>
      </div>
      <div className="personstats">
        {[
          ['Partidas', user.matches],
          ['Vitórias', user.wins],
          ['Pontos', user.points],
        ].map(([label, n]) => (
          <div key={label}>
            <b>{n}</b>
            <small>{label}</small>
          </div>
        ))}
      </div>
      <form onSubmit={onSubmit}>
        <label>
          Apelido
          <input
            required
            minLength={2}
            maxLength={22}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label>Escolha seu avatar da Loja 3D</label>
        <div className="avatars profile-av-3d-grid">
          {PROFILE_3D_PRESETS.map((p) => {
            const chosen =
              useStore &&
              (storeConfig.costume === 'costume_none' || !storeConfig.costume) &&
              (storeConfig.gender || 'm') === p.config.gender &&
              storeConfig.skin === p.config.skin
            return (
              <button
                type="button"
                key={p.key}
                className={chosen ? 'chosen' : ''}
                onClick={() => {
                  setUseStore(true)
                  setStoreConfig((prev) => ({
                    ...prev,
                    gender: p.config.gender,
                    skin: p.config.skin,
                    costume: 'costume_none',
                  }))
                }}
                title={p.label}
                aria-label={p.label}
                aria-pressed={chosen}
              >
                <Avatar config={p.config} frame={user.frame} />
              </button>
            )
          })}
          {ownedKits.map((k) => {
            const kitCfg = { ...storeConfig, costume: k.id }
            const chosen = useStore && storeConfig.costume === k.id
            return (
              <button
                type="button"
                key={k.id}
                className={chosen ? 'chosen' : ''}
                onClick={() => {
                  setUseStore(true)
                  setStoreConfig(kitCfg)
                }}
                title={k.name}
                aria-label={k.name}
                aria-pressed={chosen}
              >
                <Avatar config={kitCfg} frame={user.frame} />
              </button>
            )
          })}
        </div>
        <label className="profile-av-sublabel">Ou escolha um avatar clássico</label>
        <div className="avatars">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <button
              type="button"
              key={i}
              className={!useStore && avatar === i ? 'chosen' : ''}
              onClick={() => {
                setUseStore(false)
                setAvatar(i)
              }}
              aria-label={'Avatar ' + (i + 1)}
              aria-pressed={!useStore && avatar === i}
            >
              <Avatar id={i} frame={user.frame} />
            </button>
          ))}
        </div>
        <p>Seu apelido e avatar ficam visíveis nas salas e no ranking.</p>
        <button className="primary" disabled={ctx.busy || saving}>
          <Check size={17} />
          {saving ? 'Salvando...' : 'Salvar perfil'}
        </button>
      </form>
      {!user.login ? (
        <button className="more center" onClick={() => ctx.open('conta', 'register')}>
          Salvar progresso em uma conta <ArrowRight size={16} />
        </button>
      ) : (
        <div className="endaccount">
          <small>Usuário da conta • {user.login}</small>
          <button
            className="more"
            onClick={() => {
              ctx.close()
              ctx.logout(true)
            }}
          >
            Sair de todos os aparelhos
          </button>
        </div>
      )}
    </div>
  )
}
export function Account({ ctx, initial }) {
  const [mode, setMode] = useState(initial || 'login')
  return (
    <div className="modalpad">
      <h2>Minha conta</h2>
      <div className="switch">
        <button className={mode === 'login' ? 'on' : ''} onClick={() => setMode('login')}>
          Entrar
        </button>
        <button className={mode === 'register' ? 'on' : ''} onClick={() => setMode('register')}>
          Criar conta
        </button>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          ctx.save('account', { mode, ...Object.fromEntries(new FormData(e.target)) })
        }}
      >
        <label>
          Usuário
          <input
            name="login"
            required
            autoComplete="username"
            minLength={3}
            maxLength={24}
            placeholder="Seu nome de usuário"
          />
        </label>
        <label>
          Senha
          <input
            type="password"
            name="password"
            minLength={8}
            maxLength={128}
            required
            placeholder="Pelo menos 8 caracteres"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          />
        </label>
        <p>
          {mode === 'register'
            ? 'Leve seus pontos e favoritos para outros aparelhos. Use uma senha exclusiva. Não há recuperação de senha nesta versão.'
            : 'Ao entrar, os dados da conta substituem a sessão de visitante. Para guardar o progresso atual, crie uma conta.'}
        </p>
        <button className="primary" disabled={ctx.busy}>
          <LogIn size={18} />
          {mode === 'login' ? 'Entrar' : 'Criar minha conta'}
        </button>
      </form>
    </div>
  )
}
export function HistoryList({ ctx }) {
  const [items, set] = useState(null)
  useEffect(() => {
    api('history')
      .then(set)
      .catch(() => set('erro'))
  }, [])
  return (
    <div className="modalpad">
      <div className="kicker">
        <History size={17} />
        Últimas 30 partidas
      </div>
      <h2>Histórico</h2>
      {!items ? (
        <p>Carregando…</p>
      ) : items === 'erro' ? (
        <p>Não foi possível acessar o histórico.</p>
      ) : !items.length ? (
        <Empty text="Nenhuma partida concluída">
          <button className="primary" onClick={() => ctx.go('jogos')}>
            Ver jogos
          </button>
        </Empty>
      ) : (
        items.map((i, k) => (
          <div className="hist" key={k}>
            <span>
              <b>{byId[i.game].name}</b>
              <small>
                {new Date(i.stamp).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
              </small>
            </span>
            <span>{{ win: 'Vitória', loss: 'Derrota', draw: 'Empate' }[i.outcome]}</span>
            <b>+{i.points} pts</b>
          </div>
        ))
      )}
    </div>
  )
}
export function Help() {
  return (
    <div className="modalpad">
      <div className="kicker">
        <CircleHelp size={18} />
        Jogaê
      </div>
      <h2>Ajuda e privacidade</h2>
      <h3>Como começar?</h3>
      <p>
        Escolha um jogo no catálogo. Em jogos como Truco e Xadrez, você enfrenta o Robô Jota. O Bingo pode ser
        jogado a sós ou em sala. O botão de ajuda em cada partida mostra as regras.
      </p>
      <h3>Quem está online?</h3>
      <p>
        Toque no contador verde no topo. Busque um apelido, número de perfil ou jogo. Você pode criar uma sala
        exclusiva para alguém da lista. As pessoas que você bloqueou não aparecem.
      </p>
      <h3>Como jogar em duplas?</h3>
      <p>
        Antes da primeira jogada, selecione “Duplas” para jogar com robôs. Para jogar com amigos, use “Criar
        sala” ou, no celular, “Salas”. Escolha o jogo e o formato. Convide quem estiver online ou compartilhe
        o código com os outros jogadores. Confira os números dos perfis ao escolher as duplas. Se faltar
        alguém, toque em “Completar com robôs”. As salas expiram após uma hora sem jogadas.
      </p>
      <h3>Como funciona o ranking?</h3>
      <p>
        Vitórias somam pontos. Em caso de empate na pontuação, vence quem tem mais vitórias e depois o perfil
        mais antigo. O ranking mostra os 50 primeiros e a sua posição.
      </p>
      <h3>Como meus dados são usados?</h3>
      <p>
        Um cookie de sessão identifica seu perfil por até 30 dias. O site guarda apelido, avatar, favoritos e
        resultados no servidor. Se criar uma conta, também são guardados o usuário e um resumo protegido da
        senha. Seu apelido, número de perfil, avatar e moldura aparecem nas partidas e classificações. Sua
        presença e o nome do jogo ficam visíveis por até 45 segundos após a última conexão. O código da sala é
        privado. A lista de bloqueios e os pedidos de teste ficam vinculados ao perfil.
      </p>
      <h3>Como funcionam as fichas?</h3>
      <p>
        A loja é uma simulação. Pedidos e trocas de molduras ficam no extrato. Não recebemos pagamentos, CPF,
        dados de cartão ou chaves Pix. Os jogos são gratuitos e os pontos do ranking não têm valor financeiro.
      </p>
    </div>
  )
}
