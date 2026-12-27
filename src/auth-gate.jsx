import { useState } from 'react'
import { Crown, UserRound } from 'lucide-react'
import { api } from './ui'

export function AuthGate({ ctx, onDone }) {
  const [choice, setChoice] = useState('official') // 'official' | 'guest'
  const [mode, setMode] = useState('register') // 'register' | 'login'
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [gender, setGender] = useState('m')
  const [guestName, setGuestName] = useState(() =>
    ctx.user?.name && !ctx.user.name.startsWith('Visitante ') ? ctx.user.name : '',
  )
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  async function submitOfficial(e) {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try {
      await api('account', { mode, login: login.trim(), password, gender })
      localStorage.setItem('jogae_mode', 'official')
      await ctx.refresh()
      ctx.notify(mode === 'register' ? 'Conta oficial criada com sucesso!' : 'Bem-vindo de volta ao Jogaê!')
      onDone?.()
    } catch (ex) {
      setErr(ex.message || 'Não foi possível concluir o acesso.')
    } finally {
      setBusy(false)
    }
  }

  async function submitGuest(e) {
    e.preventDefault()
    setErr('')
    const clean = guestName.trim()
    if (clean.length < 2 || clean.length > 22) {
      setErr('Digite um apelido de 2 a 22 caracteres para entrar como visitante.')
      return
    }
    setBusy(true)
    try {
      await api('profile', { name: clean, avatar: ctx.user?.avatar ?? 0 })
      localStorage.setItem('jogae_mode', 'guest')
      await ctx.refresh()
      ctx.notify(`Entrou como visitante (${clean}). Bom jogo!`)
      onDone?.()
    } catch (ex) {
      setErr(ex.message || 'Não foi possível entrar como visitante.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="authgate-backdrop" role="dialog" aria-modal="true" aria-label="Acesso ao Jogaê">
      <div className="authgate-card">
        <button className="auth-dismiss" aria-label="Fechar" onClick={onDone}>
          ×
        </button>
        <div className="authgate-hero">
          <span className="authgate-badge">Sua conta</span>
          <h2>Bem-vindo ao Clube Jogaê</h2>
          <p>Escolha como deseja jogar: crie sua conta oficial ou entre como visitante.</p>
        </div>

        <div className="authgate-tabs">
          <button
            type="button"
            className={'authgate-tab' + (choice === 'official' ? ' active' : '')}
            onClick={() => {
              setChoice('official')
              setErr('')
            }}
          >
            <Crown size={18} />
            <span>Jogador Oficial</span>
            <small>Salva fichas, avatares e ranking</small>
          </button>
          <button
            type="button"
            className={'authgate-tab' + (choice === 'guest' ? ' active' : '')}
            onClick={() => {
              setChoice('guest')
              setErr('')
            }}
          >
            <UserRound size={18} />
            <span>Entrar como Visitante</span>
            <small>Escolha um apelido e jogue já</small>
          </button>
        </div>

        {choice === 'official' ? (
          <form className="authgate-form" onSubmit={submitOfficial}>
            <div className="authgate-subtabs">
              <button
                type="button"
                className={'authgate-subtab' + (mode === 'register' ? ' on' : '')}
                onClick={() => {
                  setMode('register')
                  setErr('')
                }}
              >
                Criar conta oficial
              </button>
              <button
                type="button"
                className={'authgate-subtab' + (mode === 'login' ? ' on' : '')}
                onClick={() => {
                  setMode('login')
                  setErr('')
                }}
              >
                Já tenho conta
              </button>
            </div>

            <div className="authgate-field">
              <label htmlFor="ag-login">Usuário (apelido de login)</label>
              <input
                id="ag-login"
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                placeholder="ex.: denilson10"
                autoComplete="username"
                required
                minLength={3}
                maxLength={24}
              />
            </div>

            <div className="authgate-field">
              <label htmlFor="ag-pass">Senha (mínimo 8 caracteres)</label>
              <input
                id="ag-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                required
                minLength={8}
                maxLength={128}
              />
            </div>

            {mode === 'register' && (
              <div className="authgate-field">
                <label>Gênero do avatar</label>
                <div className="authgate-subtabs">
                  <button type="button" className={'authgate-subtab' + (gender === 'm' ? ' on' : '')} onClick={() => setGender('m')}>
                    ♂ Masculino
                  </button>
                  <button type="button" className={'authgate-subtab' + (gender === 'f' ? ' on' : '')} onClick={() => setGender('f')}>
                    ♀ Feminino
                  </button>
                </div>
              </div>
            )}

            {err && (
              <p className="authgate-err" role="alert">
                {err}
              </p>
            )}

            <button type="submit" className="authgate-submit" disabled={busy}>
              {busy
                ? 'Conectando...'
                : mode === 'register'
                  ? 'Cadastrar e jogar como Oficial'
                  : 'Entrar na minha conta'}
            </button>
          </form>
        ) : (
          <form className="authgate-form" onSubmit={submitGuest}>
            <div className="authgate-field">
              <label htmlFor="ag-guest">Seu apelido nas mesas</label>
              <input
                id="ag-guest"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Digite seu nome ou apelido"
                required
                minLength={2}
                maxLength={22}
              />
            </div>
            <p className="authgate-hint">
              Como visitante você pode jogar em todas as 50 salas imediatamente e criar sua conta oficial
              quando quiser.
            </p>

            {err && (
              <p className="authgate-err" role="alert">
                {err}
              </p>
            )}

            <button type="submit" className="authgate-submit guest" disabled={busy}>
              {busy ? 'Entrando...' : 'Entrar e jogar como Visitante'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
