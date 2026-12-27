import { useEffect, useState } from 'react'
import {
  Check,
  Clock,
  Coins,
  Copy,
  CreditCard,
  ExternalLink,
  KeyRound,
  Percent,
  Plus,
  QrCode,
  Receipt,
  RefreshCw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { api } from './ui'
import './offers.css'

function formatBRL(cents) {
  return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function formatCountdown(expiresAt, now) {
  if (!expiresAt || expiresAt <= now) return ''
  const diff = Math.floor((expiresAt - now) / 1000)
  const h = Math.floor(diff / 3600)
  const m = Math.floor((diff % 3600) / 60)
  const s = diff % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function OfferPopup({ offers = [], onClose, ctx }) {
  const [idx, setIdx] = useState(0)
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  if (!offers.length) {
    return (
      <div className="offer-backdrop" onClick={onClose}>
        <div className="offer-card empty" onClick={(e) => e.stopPropagation()}>
          <div className="offer-header">
            <span>OFERTAS ESPECIAIS</span>
            <button type="button" onClick={onClose} aria-label="Fechar">
              <X size={18} />
            </button>
          </div>
          <div className="offer-empty-body">
            <Sparkles size={30} />
            <h3>Nenhuma oferta ativa no momento</h3>
            <p>Confira a loja de fichas ou volte em breve para novas promoções exclusivas!</p>
            <button
              type="button"
              className="offer-buy-btn"
              onClick={() => {
                onClose()
                ctx.open('loja')
              }}
            >
              ABRIR LOJA DE FICHAS
            </button>
          </div>
        </div>
      </div>
    )
  }

  const offer = offers[Math.min(idx, offers.length - 1)]
  const countdown = formatCountdown(offer.expiresAt, now)
  return (
    <div className="offer-backdrop" onClick={onClose}>
      <div className="offer-card" onClick={(e) => e.stopPropagation()} translate="no">
        <div className="offer-header">
          <span>
            <Percent size={15} /> {offer.badge || 'OFERTA ESPECIAL'}
          </span>
          <button type="button" onClick={onClose} aria-label="Fechar">
            <X size={18} />
          </button>
        </div>

        <div className="offer-hero">
          <div className="offer-coins-bg" aria-hidden>
            <span className="oc c1">🪙</span>
            <span className="oc c2">🪙</span>
            <span className="oc c3">🪙</span>
            <span className="oc c4">🪙</span>
            <span className="oc c5">✨</span>
            <span className="oc c6">✨</span>
          </div>

          {countdown && (
            <div className="offer-timer-pill">
              <Clock size={14} /> Termina em <b>{countdown}</b>
            </div>
          )}

          <h2 className="offer-headline">{offer.headline}</h2>
          <p className="offer-subtitle">{offer.subtitle}</p>

          <div className="offer-pack-box">
            <div className="offer-chips-big">
              <Coins size={24} /> {offer.chips.toLocaleString('pt-BR')} fichas
            </div>
            <div className="offer-price-tag">por apenas {formatBRL(offer.cents)}</div>
          </div>

          <button
            type="button"
            className="offer-buy-btn"
            disabled={offer.expiresAt > 0 && now >= offer.expiresAt}
            onClick={() => {
              onClose()
              ctx.open('loja', { offer })
            }}
          >
            Simular compra
          </button>
          <button
            type="button"
            className="offer-all-packs-btn"
            onClick={() => {
              onClose()
              ctx.open('loja')
            }}
          >
            Ver todos os 6 pacotes com 2× fichas →
          </button>

          {offers.length > 1 && (
            <div className="offer-dots">
              {offers.map((o, i) => (
                <button key={o.id} type="button" className={i === idx ? 'on' : ''} onClick={() => setIdx(i)}>
                  Oferta {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
export function OffersAdmin({ ctx }) {
  const [pin, setPin] = useState('')
  const [unlocked, setUnlocked] = useState(false)
  const [customPin, setCustomPin] = useState(false)
  const [offers, setOffers] = useState([])
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  // Formulário de nova oferta
  const [badge, setBadge] = useState('OFERTA ESPECIAL')
  const [headline, setHeadline] = useState('DOBRO DE FICHAS!')
  const [subtitle, setSubtitle] = useState('Mais fichas pelo mesmo preço!')
  const [chips, setChips] = useState('6718800')
  const [bonusPct, setBonusPct] = useState('2615')
  const [priceBRL, setPriceBRL] = useState('13.99')
  const [hoursValid, setHoursValid] = useState('48')
  const [showPopup, setShowPopup] = useState(true)

  async function adminFetch(path, { method = 'GET', body, pinOverride } = {}) {
    const res = await fetch('/api/' + path, {
      method,
      headers: {
        'content-type': 'application/json',
        'X-Jogae': '1',
        'x-admin-pin': pinOverride ?? pin,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.error || 'Erro no painel de ofertas.')
    return data
  }

  async function login(e) {
    e?.preventDefault()
    setErr('')
    setBusy(true)
    try {
      const res = await adminFetch('admin/offers')
      sessionStorage.removeItem('jogae_admin_pin')
      setOffers(res.offers || [])
      setCustomPin(Boolean(res.customPinConfigured))
      setUnlocked(true)
    } catch (e2) {
      setErr(e2.message)
      setUnlocked(false)
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    sessionStorage.removeItem('jogae_admin_pin')
  }, [])

  async function createOffer(e) {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try {
      await adminFetch('admin/offers', {
        method: 'POST',
        body: {
          badge,
          headline,
          subtitle,
          chips: Number(chips),
          bonusPct: Number(bonusPct),
          priceBRL: Number(String(priceBRL).replace(',', '.')),
          hoursValid: Number(hoursValid),
          active: true,
          showPopup,
        },
      })
      const res = await adminFetch('admin/offers')
      setOffers(res.offers || [])
      ctx.notify?.('Nova oferta publicada e ativa para todos os jogadores!')
      ctx.reloadOffers?.()
    } catch (e2) {
      setErr(e2.message)
    } finally {
      setBusy(false)
    }
  }

  async function toggleOffer(o, patch) {
    setBusy(true)
    try {
      await adminFetch(`admin/offers/${o.id}/update`, { method: 'POST', body: patch })
      const res = await adminFetch('admin/offers')
      setOffers(res.offers || [])
      ctx.reloadOffers?.()
    } catch (e2) {
      setErr(e2.message)
    } finally {
      setBusy(false)
    }
  }

  async function removeOffer(o) {
    setBusy(true)
    try {
      await adminFetch(`admin/offers/${o.id}/delete`, { method: 'POST', body: {} })
      const res = await adminFetch('admin/offers')
      setOffers(res.offers || [])
      ctx.reloadOffers?.()
    } catch (e2) {
      setErr(e2.message)
    } finally {
      setBusy(false)
    }
  }

  if (!unlocked) {
    return (
      <section className="offers-admin-login">
        <div className="oa-box">
          <KeyRound size={28} />
          <h1>Painel de Ofertas Especiais</h1>
          <p>Digite o PIN de administrador para criar, ativar ou pausar promoções no Jogaê.</p>
          <form onSubmit={login}>
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Senha administrativa"
              required
            />
            {err && <p className="offer-err">{err}</p>}
            <button type="submit" className="offer-buy-btn small" disabled={busy}>
              {busy ? 'Entrando…' : 'Entrar no painel'}
            </button>
          </form>
        </div>
      </section>
    )
  }

  return (
    <section className="offers-admin">
      <div className="oa-head">
        <button
          onClick={() => {
            setPin('')
            setUnlocked(false)
            setOffers([])
          }}
        >
          Sair do painel
        </button>
        <div>
          <h1>Gerenciar Ofertas Especiais</h1>
          <p>
            As ofertas ativas aparecem em <b>Ofertas</b>. As que você destacar serão exibidas primeiro.
          </p>
        </div>
        <button type="button" className="oa-preview-btn" onClick={() => ctx.open('ofertas')}>
          Visualizar pop-up agora
        </button>
      </div>

      <form className="oa-form" onSubmit={createOffer}>
        <h3>
          <Plus size={17} /> Criar nova oferta especial
        </h3>
        <div className="oa-grid">
          <label>
            Faixa do topo
            <input value={badge} onChange={(e) => setBadge(e.target.value)} maxLength={32} required />
          </label>
          <label>
            Destaque principal
            <input
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="ATÉ 2615%!"
              required
            />
          </label>
          <label>
            Subtítulo
            <input
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Mais fichas pelo mesmo preço!"
            />
          </label>
          <label>
            Quantidade de fichas
            <input
              type="number"
              min={100}
              value={chips}
              onChange={(e) => setChips(e.target.value)}
              required
            />
          </label>
          <label>
            Preço (R$)
            <input
              value={priceBRL}
              onChange={(e) => setPriceBRL(e.target.value)}
              placeholder="19.90"
              required
            />
          </label>
          <label>
            Validade (horas, 0 = sem prazo)
            <input type="number" min={0} value={hoursValid} onChange={(e) => setHoursValid(e.target.value)} />
          </label>
        </div>
        <label className="oa-check">
          <input type="checkbox" checked={showPopup} onChange={(e) => setShowPopup(e.target.checked)} />
          <span>Destacar na lista de ofertas</span>
        </label>
        {err && <p className="offer-err">{err}</p>}
        <button type="submit" className="offer-buy-btn small" disabled={busy}>
          {busy ? 'Publicando…' : 'Publicar oferta agora'}
        </button>
      </form>

      <div className="oa-list">
        <h3>Ofertas cadastradas ({offers.length})</h3>
        {offers.map((o) => (
          <div key={o.id} className={`oa-item ${o.active ? 'active' : 'paused'}`}>
            <div className="oa-item-info">
              <div className="oa-item-top">
                <span className={`oa-status ${o.active ? 'on' : 'off'}`}>
                  {o.active ? 'ATIVA' : 'PAUSADA'}
                </span>
                {o.showPopup && <span className="oa-tag">Destaque</span>}
                <strong>{o.headline}</strong>
              </div>
              <p>{o.subtitle}</p>
              <small>
                {o.chips.toLocaleString('pt-BR')} fichas • {formatBRL(o.cents)}
              </small>
            </div>
            <div className="oa-item-actions">
              <button type="button" disabled={busy} onClick={() => toggleOffer(o, { active: !o.active })}>
                {o.active ? 'Pausar' : 'Ativar'}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => toggleOffer(o, { showPopup: !o.showPopup })}
              >
                {o.showPopup ? 'Tirar destaque' : 'Destacar'}
              </button>
              <button type="button" disabled={busy} onClick={() => toggleOffer(o, { extendHours: 48 })}>
                +48h
              </button>
              <button
                type="button"
                className="del"
                disabled={busy}
                onClick={() => removeOffer(o)}
                aria-label="Excluir"
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
