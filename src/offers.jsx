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
  const [checkoutMode, setCheckoutMode] = useState(false)
  const [method, setMethod] = useState('pix')
  const [name, setName] = useState(() => ctx.user?.name && !ctx.user.name.startsWith('Visitante') ? ctx.user.name : '')
  const [cpfCnpj, setCpfCnpj] = useState('')
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [order, setOrder] = useState(null)
  const [copied, setCopied] = useState(false)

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

  async function submitCheckout(e) {
    e.preventDefault()
    if (busy) return
    setErr('')
    setBusy(true)
    try {
      const res = await api('payments/asaas/checkout', {
        pack: 'offer:' + offer.id,
        method,
        name,
        cpfCnpj,
        email,
      })
      setOrder(res)
    } catch (e2) {
      setErr(e2.message || 'Não foi possível gerar o pagamento.')
    } finally {
      setBusy(false)
    }
  }

  async function checkPayment() {
    if (!order?.id || busy) return
    setBusy(true)
    try {
      const res = await api(`payments/asaas/orders/${order.id}/check`, {})
      if (res.status === 'approved') {
        await ctx.refresh?.()
        ctx.notify?.(`Pagamento confirmado! +${offer.chips.toLocaleString('pt-BR')} fichas creditadas!`)
        onClose()
      } else {
        setErr('Pagamento ainda pendente. Aguarde alguns segundos após pagar e tente novamente.')
      }
    } catch (e2) {
      setErr(e2.message)
    } finally {
      setBusy(false)
    }
  }

  async function copyPix() {
    if (!order?.pixCopy) return
    try {
      await navigator.clipboard.writeText(order.pixCopy)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {}
  }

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

        {!checkoutMode ? (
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
              onClick={() => {
                setCheckoutMode(true)
                setOrder(null)
                setErr('')
              }}
            >
              COMPRAR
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
                  <button
                    key={o.id}
                    type="button"
                    className={i === idx ? 'on' : ''}
                    onClick={() => setIdx(i)}
                  >
                    Oferta {i + 1}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="offer-checkout">
            <div className="offer-checkout-summary">
              <b>{offer.headline}</b>
              <span>
                {offer.chips.toLocaleString('pt-BR')} fichas • <strong>{formatBRL(offer.cents)}</strong>
              </span>
            </div>

            {!order ? (
              <form onSubmit={submitCheckout} className="offer-form">
                <div className="offer-methods">
                  <button type="button" className={method === 'pix' ? 'on' : ''} onClick={() => setMethod('pix')}>
                    <QrCode size={15} /> Pix
                  </button>
                  <button type="button" className={method === 'card' ? 'on' : ''} onClick={() => setMethod('card')}>
                    <CreditCard size={15} /> Cartão
                  </button>
                  <button type="button" className={method === 'boleto' ? 'on' : ''} onClick={() => setMethod('boleto')}>
                    <Receipt size={15} /> Boleto
                  </button>
                </div>

                <label>
                  Nome completo
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome completo" required />
                </label>
                <label>
                  CPF ou CNPJ
                  <input
                    value={cpfCnpj}
                    onChange={(e) => setCpfCnpj(e.target.value)}
                    placeholder="Somente números"
                    inputMode="numeric"
                    required
                  />
                </label>
                <label>
                  E-mail (opcional)
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Para comprovante"
                  />
                </label>

                {err && <p className="offer-err">{err}</p>}

                <div className="offer-form-actions">
                  <button type="submit" className="offer-buy-btn small" disabled={busy}>
                    {busy ? 'Gerando pagamento…' : `Pagar ${formatBRL(offer.cents)}`}
                  </button>
                  <button type="button" className="offer-back-btn" onClick={() => setCheckoutMode(false)}>
                    Voltar
                  </button>
                </div>
              </form>
            ) : (
              <div className="offer-pix-box">
                {order.pixQr && (
                  <img src={`data:image/png;base64,${order.pixQr}`} alt="QR Code Pix" className="offer-qr" />
                )}
                {order.pixCopy && (
                  <button type="button" className="offer-copy-btn" onClick={copyPix}>
                    <span>{copied ? <Check size={15} /> : <Copy size={15} />}</span>
                    <span>{copied ? 'Código Pix copiado!' : 'Copiar Pix Copia e Cola'}</span>
                  </button>
                )}
                {order.invoiceUrl && (
                  <a href={order.invoiceUrl} target="_blank" rel="noreferrer" className="offer-link-btn">
                    <ExternalLink size={15} /> Abrir fatura / pagar no Asaas
                  </a>
                )}
                {err && <p className="offer-err">{err}</p>}
                <button type="button" className="offer-check-btn" disabled={busy} onClick={checkPayment}>
                  <RefreshCw size={15} /> {busy ? 'Verificando…' : 'Já paguei — verificar fichas'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export function OffersAdmin({ ctx }) {
  const [pin, setPin] = useState(() => sessionStorage.getItem('jogae_admin_pin') || '')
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
      sessionStorage.setItem('jogae_admin_pin', pin)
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
    if (pin && !unlocked) login()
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
      await adminFetch(`admin/offers/${o.id}`, { method: 'PATCH', body: patch })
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
      await adminFetch(`admin/offers/${o.id}`, { method: 'DELETE' })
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
              placeholder="PIN (padrão inicial: jogae2026)"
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
        <div>
          <h1>Gerenciar Ofertas Especiais</h1>
          <p>
            Tudo que você ativar aqui aparece imediatamente no pop-up e no botão <b>Ofertas %</b> para todos os jogadores.
          </p>
        </div>
        <button type="button" className="oa-preview-btn" onClick={() => ctx.open('ofertas')}>
          Visualizar pop-up agora
        </button>
      </div>

      {!customPin && (
        <div className="oa-tip">
          Dica de segurança: defina a variável <code>ADMIN_PIN</code> no Railway para trocar o PIN padrão (<code>jogae2026</code>).
        </div>
      )}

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
            <input value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="ATÉ 2615%!" required />
          </label>
          <label>
            Subtítulo
            <input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="Mais fichas pelo mesmo preço!" />
          </label>
          <label>
            Quantidade de fichas
            <input type="number" min={100} value={chips} onChange={(e) => setChips(e.target.value)} required />
          </label>
          <label>
            Preço (R$)
            <input value={priceBRL} onChange={(e) => setPriceBRL(e.target.value)} placeholder="19.90" required />
          </label>
          <label>
            Validade (horas, 0 = sem prazo)
            <input type="number" min={0} value={hoursValid} onChange={(e) => setHoursValid(e.target.value)} />
          </label>
        </div>
        <label className="oa-check">
          <input type="checkbox" checked={showPopup} onChange={(e) => setShowPopup(e.target.checked)} />
          <span>Abrir automaticamente como pop-up quando o jogador entrar no site</span>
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
                <span className={`oa-status ${o.active ? 'on' : 'off'}`}>{o.active ? 'ATIVA' : 'PAUSADA'}</span>
                {o.showPopup && <span className="oa-tag">Pop-up automático</span>}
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
              <button type="button" disabled={busy} onClick={() => toggleOffer(o, { showPopup: !o.showPopup })}>
                {o.showPopup ? 'Tirar pop-up' : 'Ativar pop-up'}
              </button>
              <button type="button" disabled={busy} onClick={() => toggleOffer(o, { extendHours: 48 })}>
                +48h
              </button>
              <button type="button" className="del" disabled={busy} onClick={() => removeOffer(o)} aria-label="Excluir">
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
