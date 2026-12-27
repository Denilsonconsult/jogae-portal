import { useEffect, useState, useRef } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Barcode,
  Check,
  CircleCheck,
  Clock3,
  Copy,
  CreditCard,
  Diamond,
  ExternalLink,
  LockKeyhole,
  Plus,
  RefreshCw,
  ShieldCheck,
  Star,
  Wallet,
} from 'lucide-react'
import { api, Avatar } from './ui'
import { packs, methods, frames } from './shop-data.mjs'

const fmt = (n) => n.toLocaleString('pt-BR')
const price = (n) => (n / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const status = {
  pending: 'Pendente',
  approved: 'Aprovado',
  declined: 'Recusado',
  cancelled: 'Cancelado',
  expired: 'Expirado',
}
const icons = { pix: Diamond, card: CreditCard, boleto: Barcode, paypal: Wallet }

export function Coin() {
  return (
    <span className="chipstar" aria-hidden>
      <Star size={14} strokeWidth={2.6} fill="currentColor" />
    </span>
  )
}

export function Balance({ ctx }) {
  return (
    <button
      className="chipbtn"
      title="Loja de fichas"
      onClick={() => ctx.open('loja')}
      aria-label={'Loja de fichas • saldo ' + fmt(ctx.user.chips ?? 0)}
    >
      <Coin />
      <span>{fmt(ctx.user.chips ?? 0)}</span>
      <b>
        <Plus size={14} strokeWidth={3.2} />
      </b>
    </button>
  )
}

export function Shop({ ctx }) {
  const [wallet, walletSet] = useState(null)
  const [asaas, setAsaas] = useState({ enabled: false, env: 'sandbox' })
  const [tab, choose] = useState(0)
  const [pack, select] = useState(packs[1])
  const [method, pay] = useState('pix')
  const [order, show] = useState(null)
  const [stage, next] = useState('list')
  const [busy, setBusy] = useState(false)
  const [msg, feedback] = useState('')
  const [copied, setCopied] = useState(false)
  const [item, setItem] = useState()
  const [payerName, setPayerName] = useState(() => localStorage.getItem('jogae_payer_name') || ctx.user?.name || '')
  const [payerDoc, setPayerDoc] = useState(() => localStorage.getItem('jogae_payer_doc') || '')
  const [payerEmail, setPayerEmail] = useState(() => localStorage.getItem('jogae_payer_email') || '')

  const taken = useRef(false)
  const request = useRef(null)
  const ref = useRef()

  const change = (step) => {
    feedback('')
    setCopied(false)
    next(step)
    ref.current?.closest('dialog')?.scrollTo(0, 0)
  }

  async function run(task) {
    if (taken.current) return
    taken.current = true
    setBusy(true)
    feedback('')
    try {
      await task()
    } catch (e) {
      feedback(e.message)
    } finally {
      setBusy(false)
      taken.current = false
    }
  }

  function load() {
    run(async () => {
      const [w, a] = await Promise.all([
        api('shop'),
        api('payments/asaas/status').catch(() => ({ enabled: false, env: 'sandbox' })),
      ])
      walletSet(w)
      setAsaas(a)
    })
  }

  useEffect(load, [])

  // Auto-verifica pagamento Asaas a cada 5s enquanto estiver na tela de pagamento
  useEffect(() => {
    if (stage !== 'pay' || !order?.asaasId || order.status !== 'pending') return
    const t = setInterval(async () => {
      try {
        const updated = await api('payments/asaas/order/' + order.id)
        if (updated.status !== 'pending') {
          show(updated)
          const w = await api('shop')
          walletSet(w)
          await ctx.refresh()
          change('result')
        }
      } catch {}
    }, 5000)
    return () => clearInterval(t)
  }, [stage, order?.id, order?.asaasId, order?.status])

  const create = () =>
    run(async () => {
      if (asaas.enabled) {
        localStorage.setItem('jogae_payer_name', payerName.trim())
        localStorage.setItem('jogae_payer_doc', payerDoc.trim())
        localStorage.setItem('jogae_payer_email', payerEmail.trim())
        const r = await api('payments/asaas/checkout', {
          pack: pack.id,
          method,
          name: payerName.trim(),
          cpfCnpj: payerDoc.trim(),
          email: payerEmail.trim(),
        })
        show(r)
        change('pay')
        return
      }
      if (!request.current)
        request.current = Array.from(crypto.getRandomValues(new Uint8Array(16)))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('')
      const r = await api('shop/orders', { pack: pack.id, method, request: request.current })
      show(r)
      change('pay')
    })

  const checkAsaasOrder = () =>
    run(async () => {
      const updated = await api('payments/asaas/order/' + order.id)
      show(updated)
      if (updated.status !== 'pending') {
        const w = await api('shop')
        walletSet(w)
        await ctx.refresh()
        change('result')
      } else {
        feedback('Pagamento ainda pendente de confirmação pelo banco.')
      }
    })

  const simulate = (decision) =>
    run(async () => {
      const { order: r, wallet: w } = await api('shop/orders/' + order.id + '/simulate', { decision })
      walletSet(w)
      show(r)
      change('result')
      await ctx.refresh()
    })

  const activate = (frame) =>
    run(async () => {
      const w = await api('shop/frame', { id: frame.id, redeem: item?.id === frame.id })
      walletSet(w)
      setItem(null)
      change('list')
      await ctx.refresh()
    })

  const copyCode = async (text) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {}
  }

  const toList = () => {
    change('list')
    load()
  }

  const badgeLabel = asaas.enabled
    ? asaas.env === 'production'
      ? 'Pagamento Seguro Asaas'
      : 'Asaas Sandbox (Testes)'
    : 'Modo de teste'

  return (
    <div ref={ref} className="shop">
      <div className="shophero">
        <div className="shopart" aria-hidden />
        <small>
          <ShieldCheck size={15} /> {badgeLabel}
        </small>
        <h2>Loja de fichas</h2>
        <span>
          <Coin /> {fmt(wallet?.chips ?? ctx.user.chips ?? 0)} fichas
        </span>
      </div>
      <div className="shopbody">
        {stage !== 'list' && (
          <button className="shopback" onClick={toList} disabled={busy}>
            <ArrowLeft size={16} /> Voltar à loja
          </button>
        )}
        {msg && (
          <p className="shopmsg" role="alert">
            {msg}
          </p>
        )}
        {!wallet ? (
          busy ? (
            <p>Carregando…</p>
          ) : (
            <button onClick={load}>Tentar de novo</button>
          )
        ) : stage === 'list' ? (
          <>
            <div className="switch">
              {['Pacotes', 'Molduras', 'Extrato'].map((name, i) => (
                <button
                  key={i}
                  className={tab === i ? 'on' : ''}
                  onClick={() => {
                    choose(i)
                    feedback('')
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
            {tab === 0 ? (
              <>
                <p>Escolha um pacote de fichas para jogar nas salas e trocar por molduras.</p>
                <div className="packs">
                  {packs.map((p, i) => (
                    <button key={p.id} onClick={() => select(p)} aria-pressed={pack === p}>
                      <div className="coinstack">
                        {Array.from({ length: Math.min(i + 1, 5) }, (_, k) => (
                          <Coin key={k} />
                        ))}
                      </div>
                      {p.promo && <em className="pack-promo-tag">{p.promo}</em>}
                      {p.baseChips && <s className="pack-old-chips">{fmt(p.baseChips)}</s>}
                      <span>{fmt(p.chips)} fichas</span>
                      <strong>{price(p.cents)}</strong>
                      {pack === p && <CircleCheck size={17} />}
                    </button>
                  ))}
                </div>
                <h3>Forma de pagamento</h3>
                <div className="methods">
                  {Object.keys(methods)
                    .filter((k) => !asaas.enabled || k !== 'paypal')
                    .map((k) => {
                      const Icon = icons[k] || CreditCard
                      return (
                        <button key={k} aria-pressed={method === k} onClick={() => pay(k)}>
                          <Icon size={17} />
                          {methods[k]}
                        </button>
                      )
                    })}
                </div>
                <button
                  className="primary"
                  onClick={() => {
                    request.current = null
                    change('summary')
                  }}
                >
                  Continuar <ArrowRight size={17} />
                </button>
              </>
            ) : tab === 1 ? (
              <>
                <p>Escolha uma moldura para usar no perfil, nas salas e no ranking.</p>
                <div className="frames">
                  {frames.map((f) => {
                    const owned = wallet.owned.includes(f.id),
                      active = wallet.frame === f.id
                    return (
                      <button
                        key={f.id}
                        disabled={busy || active}
                        className={active ? 'equipped' : ''}
                        onClick={() => {
                          if (owned) activate(f)
                          else {
                            setItem(f)
                            change('frame')
                          }
                        }}
                      >
                        <Avatar id={ctx.user.avatar} frame={f.id} />
                        <b>{f.name}</b>
                        <small>
                          {active ? (
                            <>
                              <Check size={14} /> Em uso
                            </>
                          ) : owned ? (
                            'Equipar'
                          ) : (
                            <>
                              <Coin />
                              {fmt(f.price)}
                            </>
                          )}
                        </small>
                      </button>
                    )
                  })}
                </div>
              </>
            ) : (
              <>
                <h3>Movimentações de fichas</h3>
                {!wallet.history.length && <p>Sem movimentações ainda.</p>}
                {wallet.history.map((r, i) => (
                  <div className="receipt" key={i}>
                    <span>
                      {r.label}
                      <small>
                        {new Date(r.stamp).toLocaleString('pt-BR', {
                          dateStyle: 'short',
                          timeStyle: 'short',
                        })}
                      </small>
                    </span>
                    <strong>
                      {r.amount > 0 ? '+' : ''}
                      {fmt(r.amount)}
                    </strong>
                  </div>
                ))}
              </>
            )}
          </>
        ) : stage === 'frame' ? (
          <div className="review">
            <Avatar id={ctx.user.avatar} frame={item.id} />
            <h2>{item.name}</h2>
            <p>
              Trocar {fmt(item.price)} fichas pela moldura {item.name}?
            </p>
            {wallet.chips >= item.price ? (
              <>
                <p>Seu saldo após a troca será de {fmt(wallet.chips - item.price)} fichas.</p>
                <button className="primary" disabled={busy} onClick={() => activate(item)}>
                  Confirmar troca
                </button>
              </>
            ) : (
              <>
                <p>Faltam {fmt(item.price - wallet.chips)} fichas.</p>
                <button
                  className="primary"
                  onClick={() => {
                    choose(0)
                    change('list')
                  }}
                >
                  Ver pacotes
                </button>
              </>
            )}
          </div>
        ) : stage === 'summary' ? (
          <>
            <h3>Confira seu pedido</h3>
            <div className="receipt">
              <span>Pacote</span>
              <b>{fmt(pack.chips)} fichas</b>
            </div>
            <div className="receipt">
              <span>Pagamento</span>
              <b>{methods[method]}</b>
            </div>
            <div className="receipt">
              <span>Saldo após aprovação</span>
              <b>{fmt(wallet.chips + pack.chips)} fichas</b>
            </div>
            <div className="receipt">
              <b>Total</b>
              <strong>{price(pack.cents)}</strong>
            </div>
            {asaas.enabled && (
              <div className="asaas-fields">
                <label>
                  Nome completo
                  <input
                    type="text"
                    placeholder="Seu nome completo"
                    value={payerName}
                    onChange={(e) => setPayerName(e.target.value)}
                  />
                </label>
                <label>
                  CPF ou CNPJ (exigido pelo Banco Central / Asaas)
                  <input
                    type="text"
                    placeholder="000.000.000-00"
                    value={payerDoc}
                    onChange={(e) => setPayerDoc(e.target.value)}
                  />
                </label>
                <label>
                  E-mail (opcional, para recibo)
                  <input
                    type="email"
                    placeholder="voce@email.com"
                    value={payerEmail}
                    onChange={(e) => setPayerEmail(e.target.value)}
                  />
                </label>
              </div>
            )}
            <button className="primary" disabled={busy} onClick={create}>
              <LockKeyhole size={17} />
              {busy ? 'Gerando cobrança…' : `Gerar ${methods[method]}`}
            </button>
          </>
        ) : stage === 'pay' ? (
          order.asaasId ? (
            <>
              <h3>
                {methods[order.method]} • {price(order.cents)}
              </h3>
              {order.method === 'pix' && order.pixQr && (
                <div className="asaas-pix-box">
                  <img
                    src={`data:image/png;base64,${order.pixQr}`}
                    alt="QR Code Pix"
                    className="asaas-qr"
                  />
                  <small>Escaneie no app do seu banco ou copie o código abaixo</small>
                  {order.pixCopy && (
                    <button className="primary" onClick={() => copyCode(order.pixCopy)}>
                      <Copy size={16} />
                      {copied ? 'Código Pix copiado!' : 'Copiar Pix Copia e Cola'}
                    </button>
                  )}
                </div>
              )}
              {order.boletoLine && (
                <div className="asaas-pix-box">
                  <small>Linha digitável do boleto</small>
                  <code className="asaas-code">{order.boletoLine}</code>
                  <button className="primary" onClick={() => copyCode(order.boletoLine)}>
                    <Copy size={16} />
                    {copied ? 'Linha copiada!' : 'Copiar código de barras'}
                  </button>
                </div>
              )}
              {order.invoiceUrl && (
                <a
                  href={order.invoiceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="asaas-link-btn"
                >
                  <ExternalLink size={16} />
                  Abrir fatura segura no Asaas
                </a>
              )}
              <button className="asaas-check-btn" disabled={busy} onClick={checkAsaasOrder}>
                <RefreshCw size={16} />
                {busy ? 'Verificando…' : 'Já paguei — verificar agora'}
              </button>
              <small>Assim que o Asaas confirmar, as fichas caem automaticamente na sua conta.</small>
            </>
          ) : (
            <>
              <h3>
                {methods[order.method]} de teste • {price(order.cents)}
              </h3>
              <div className="mockmethod">
                {order.method === 'pix' ? (
                  <Diamond size={36} />
                ) : order.method === 'card' ? (
                  <CreditCard size={36} />
                ) : order.method === 'paypal' ? (
                  <Wallet size={36} />
                ) : (
                  <Barcode size={36} />
                )}
                <b>
                  {order.method === 'pix'
                    ? 'Pix simulado'
                    : order.method === 'card'
                      ? 'Cartão fictício •••• 4242'
                      : order.method === 'paypal'
                        ? 'PayPal simulado'
                        : 'Boleto sem valor bancário'}
                </b>
                <small>
                  Pedido {order.id.slice(0, 8).toUpperCase()} • {fmt(order.chips)} fichas
                </small>
              </div>
              <p>Selecione o resultado do teste. Este pedido expira em 30 minutos.</p>
              <button className="primary" disabled={busy} onClick={() => simulate('approved')}>
                Simular aprovação
              </button>
              <div className="negative">
                <button disabled={busy} onClick={() => simulate('declined')}>
                  Simular recusa
                </button>
                <button disabled={busy} onClick={() => simulate('cancelled')}>
                  Cancelar pedido
                </button>
              </div>
            </>
          )
        ) : (
          <div className="review">
            {order.status === 'approved' ? <CircleCheck size={44} /> : <Clock3 size={40} />}
            <h2>{order.status === 'approved' ? 'Fichas creditadas!' : 'Pedido encerrado'}</h2>
            <p>
              Pedido {order.id.slice(0, 8).toUpperCase()} • {status[order.status]}
            </p>
            <p>
              {methods[order.method]} • {price(order.cents)} • {fmt(order.chips)} fichas
            </p>
            <p>
              {order.status === 'approved'
                ? 'Seu saldo atual é de ' + fmt(wallet.chips) + ' fichas.'
                : 'Nenhuma ficha foi creditada.'}
            </p>
            <button
              className="primary"
              onClick={() => {
                choose(order.status === 'approved' ? 1 : 0)
                change('list')
              }}
            >
              {order.status === 'approved' ? 'Escolher moldura' : 'Ver pacotes'}
            </button>
          </div>
        )}
        <div className="disclaimer">
          <ShieldCheck size={17} />
          {asaas.enabled
            ? asaas.env === 'production'
              ? 'Pagamento processado com segurança pelo Asaas (Banco Central). Fichas virtuais de uso exclusivo no portal.'
              : 'Ambiente Asaas Sandbox ativo: cobranças de teste sem débito real.'
            : 'Simulação sem cobrança. As fichas são de teste e não servem para apostar ou sacar dinheiro.'}
        </div>
      </div>
    </div>
  )
}
