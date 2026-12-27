import { useEffect, useState, useRef } from 'react'
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Barcode,
  Check,
  CircleCheck,
  Clock3,
  CreditCard,
  LockKeyhole,
  Plus,
  ReceiptText,
  ShieldCheck,
  Shirt,
  Star,
  Wallet,
} from 'lucide-react'
import { api, Avatar } from './ui'
import { packs, methods, frames } from './shop-data.mjs'
import './shop.css'

const fmt = (n) => n.toLocaleString('pt-BR')
const price = (n) => (n / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const date = (stamp) => new Date(stamp).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
const bestValue = packs.reduce((a, b) => (a.chips / a.cents >= b.chips / b.cents ? a : b))
const status = {
  pending: 'Pendente',
  approved: 'Aprovado',
  declined: 'Recusado',
  cancelled: 'Cancelado',
  expired: 'Expirado',
}
function Pix({ size }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden fill="#0ba28d">
      <path d="m5.4 5.8 4.1-4.1a3.5 3.5 0 0 1 5 0l4.1 4.1h-.8a3.2 3.2 0 0 0-2.3.96l-3 3a.7.7 0 0 1-1 0l-3-3a3.2 3.2 0 0 0-2.3-.96Z" />
      <path d="m5.4 18.2 4.1 4.1a3.5 3.5 0 0 0 5 0l4.1-4.1h-.8a3.2 3.2 0 0 1-2.3-.96l-3-3a.7.7 0 0 0-1 0l-3 3a3.2 3.2 0 0 1-2.3.96Z" />
      <path d="M4 7.2h2.2q.7 0 1.3.6l3 3a2.1 2.1 0 0 0 3 0l3-3q.6-.6 1.3-.6H20l2.3 2.3a3.5 3.5 0 0 1 0 5L20 16.8h-2.2q-.7 0-1.3-.6l-3-3a2.1 2.1 0 0 0-3 0l-3 3q-.6.6-1.3.6H4l-2.3-2.3a3.5 3.5 0 0 1 0-5Z" />
    </svg>
  )
}
const icons = { pix: Pix, card: CreditCard, boleto: Barcode, paypal: Wallet }
const mockLabels = {
  pix: 'Pix simulado',
  card: 'Cartão fictício •••• 4242',
  boleto: 'Boleto sem valor bancário',
  paypal: 'PayPal simulado',
}

// Pilhas de trás para frente. Cada trio indica a posição da base e o número de fichas.
const piles = [
  [[62, 59, 1]],
  [[59, 59, 3]],
  [[55, 59, 5]],
  [
    [82, 53, 6],
    [48, 59, 3],
  ],
  [
    [86, 53, 7],
    [48, 58, 5],
    [77, 62, 2],
  ],
  [
    [72, 50, 7],
    [38, 55, 4],
    [107, 56, 5],
    [62, 62, 3],
  ],
]

function GoldArt() {
  return (
    <svg width="0" height="0" aria-hidden style={{ position: 'absolute' }}>
      <defs>
        <linearGradient id="chip-edge">
          <stop stopColor="#cd5103" />
          <stop offset=".13" stopColor="#ff9711" />
          <stop offset=".23" stopColor="#fff358" />
          <stop offset=".37" stopColor="#ffbf05" />
          <stop offset=".67" stopColor="#ff7100" />
          <stop offset=".84" stopColor="#ffb420" />
          <stop offset="1" stopColor="#b84800" />
        </linearGradient>
        <linearGradient id="chip-rim" x2=".4" y2="1">
          <stop stopColor="#fffec3" />
          <stop offset=".38" stopColor="#ffe93c" />
          <stop offset=".63" stopColor="#ff9b07" />
          <stop offset="1" stopColor="#ffef45" />
        </linearGradient>
        <linearGradient id="chip-face" x2=".47" y2="1">
          <stop stopColor="#ff8300" />
          <stop offset=".55" stopColor="#ffc513" />
          <stop offset="1" stopColor="#ff8a02" />
        </linearGradient>
        <g id="chip-medal">
          <circle r="23.5" fill="url(#chip-rim)" stroke="#f48604" />
          <circle r="18.5" cy="1" fill="#fff471" />
          <circle r="18" fill="url(#chip-face)" stroke="#df6a05" strokeWidth="1.5" />
          <path
            d="M0-14 4-5l10 1-7.5 7 1.8 10L0 8l-8.3 5 1.8-10-7.5-7 10-1Z"
            strokeLinejoin="round"
            strokeWidth="1.5"
            fill="#d96c00"
            stroke="#d96c00"
            transform="translate(0 1.5)"
          />
          <path
            d="M0-14 4-5l10 1-7.5 7 1.8 10L0 8l-8.3 5 1.8-10-7.5-7 10-1Z"
            strokeLinejoin="round"
            strokeWidth="1.5"
            fill="#fff67c"
            stroke="#fffdb7"
          />
          <path
            d="M-20-5A21 21 0 0 1-5-20"
            stroke="#fffbd6"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
        </g>
        <g id="stack-layer">
          <path d="M-24 0h48v7a24 9 0 0 1-48 0Z" fill="url(#chip-edge)" stroke="#d16500" />
          <use href="#chip-medal" transform="scale(1 .37)" />
        </g>
        <path id="gold-glint" d="M0-9Q1-1 7 0 1 1 0 9-1 1-7 0-1-1 0-9" />
      </defs>
    </svg>
  )
}

function Stack({ level }) {
  const layers = piles[level]
  return (
    <span className="pack-art" aria-hidden>
      <svg viewBox="0 0 144 84">
        <ellipse cx="72" cy="74" rx={level < 3 ? 39 : 58} ry="6" fill="#b54b0b" opacity=".13" />
        {layers.map(([x, y, n]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            {Array.from({ length: n }, (_, i) => (
              <use href="#stack-layer" key={i} y={-7 * i} />
            ))}
          </g>
        ))}
        <g transform={`translate(${84 + level * 3} 53) rotate(19) scale(.9 1)`}>
          <circle cx="-4" cy="1" r="24" fill="url(#chip-edge)" stroke="#cb5501" />
          <use href="#chip-medal" />
          <use href="#gold-glint" x="-15" y="-15" fill="white" />
        </g>
        <use href="#gold-glint" fill="#ffb714" x={level < 3 ? 35 : 23} y={level < 3 ? 36 - level * 6 : 16} />
        <use href="#gold-glint" fill="#ffd319" x={level < 3 ? 113 : 120} y={level < 3 ? 26 : 12} />
      </svg>
    </span>
  )
}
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
      className={ctx.user.chips >= 10000 ? 'chipbtn funded' : 'chipbtn'}
      title="Loja de fichas"
      onClick={() => ctx.open('loja')}
      aria-label={'Loja de fichas • Comprar fichas • saldo disponível ' + fmt(ctx.user.chips ?? 0)}
    >
      <Coin />
      <span>{fmt(ctx.user.chips ?? 0)}</span>
      <em>Comprar fichas</em>
      <b>
        <Plus size={14} strokeWidth={3.2} />
      </b>
    </button>
  )
}

function Packages({ pack, select }) {
  if (pack.headline) {
    return (
      <>
        <div className="highlight-offer">
          <Stack level={5} />
          <div>
            <small>{pack.badge}</small>
            <h3>{pack.headline}</h3>
            <p>{pack.subtitle}</p>
            <strong>
              {fmt(pack.chips)} fichas • {price(pack.cents)}
            </strong>
          </div>
        </div>
        <button className="shopback" onClick={() => select(packs[1])}>
          <ArrowLeft size={16} /> Ver todos os pacotes
        </button>
      </>
    )
  }
  return (
    <>
      <h3 className="pack-title">
        Pacotes de fichas
        <em className="pack-promo-tag">{packs[0].promo}</em>
      </h3>
      <div className="packs">
        {packs.map((p, i) => (
          <button
            key={p.id}
            onClick={() => select(p)}
            aria-pressed={pack === p}
            aria-label={
              fmt(p.chips) + ' fichas por ' + price(p.cents) + (p === bestValue ? ' • Melhor valor' : '')
            }
          >
            {p === bestValue && <span className="pack-best">Melhor valor</span>}
            <Stack level={i} />
            <span className="pack-details">
              {p.baseChips && <s className="pack-old-chips">{fmt(p.baseChips)}</s>}
              <b>{fmt(p.chips)}</b>
              <strong>{price(p.cents)}</strong>
            </span>
            {pack === p && <CircleCheck size={18} className="pack-check" />}
          </button>
        ))}
      </div>
    </>
  )
}

function Statement({ wallet, viewOrder }) {
  const [orders, toggle] = useState(false)
  const pending = wallet.orders.filter((r) => r.status === 'pending').length
  return (
    <>
      <div className="ledger-header">
        <h3>{orders ? 'Pedidos de teste' : 'Movimentações'}</h3>
        <button onClick={() => toggle(!orders)}>
          {orders ? (
            <>
              <ArrowLeft size={15} /> Ver extrato
            </>
          ) : (
            <>
              <ReceiptText size={15} /> Pedidos {pending > 0 && <b>{pending}</b>}
            </>
          )}
        </button>
      </div>
      {orders ? (
        <>
          <p>
            {wallet.orders.length
              ? 'Até 30 pedidos recentes. Abra um pedido para ver os detalhes.'
              : 'Você ainda não fez pedidos.'}
          </p>
          <div className="ledger-list" key="orders">
            {wallet.orders.map((r) => (
              <button className="receipt" key={r.id} onClick={() => viewOrder(r)}>
                <span>
                  <b>
                    {methods[r.method]} • {price(r.cents)}
                  </b>
                  <small>{fmt(r.chips)} fichas</small>
                  <small>{date(r.stamp)}</small>
                </span>
                <span className={r.status}>
                  {status[r.status]} <ArrowRight size={14} />
                </span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <p>
            {wallet.history.length
              ? 'Até 100 movimentações recentes de fichas.'
              : 'Nenhuma movimentação de fichas até agora.'}
          </p>
          <div
            className="ledger-list"
            key="history"
            tabIndex={wallet.history.length ? 0 : undefined}
            role="region"
            aria-label="Movimentações de fichas"
          >
            {wallet.history.map((r, i) => (
              <div className={'receipt ' + (r.amount > 0 ? 'credit' : 'debit')} key={i}>
                {r.amount > 0 ? <ArrowDownLeft size={17} /> : <ArrowUpRight size={17} />}
                <span>
                  {r.label}
                  <small>{date(r.stamp)}</small>
                </span>
                <strong>
                  {r.amount > 0 ? '+' : ''}
                  {fmt(r.amount)}
                </strong>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  )
}

function MethodIcon({ method, size }) {
  const Icon = icons[method]
  return <Icon size={size} aria-hidden />
}

export function Shop({ ctx, initial = 0, offer }) {
  const [wallet, walletSet] = useState(null),
    [tab, choose] = useState(initial),
    [pack, select] = useState(offer ? { ...offer, id: 'offer:' + offer.id } : packs[1])
  const [method, pay] = useState('pix'),
    [order, show] = useState(null),
    [stage, next] = useState('list')
  const [busy, setBusy] = useState(false),
    [msg, feedback] = useState(''),
    [item, setItem] = useState()
  const taken = useRef(false),
    request = useRef(null),
    ref = useRef()
  const change = (step) => {
    feedback('')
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
      walletSet(await api('shop'))
    })
  }
  useEffect(load, [])
  const create = () =>
    run(async () => {
      if (pack.expiresAt && pack.expiresAt <= Date.now()) {
        throw new Error('A oferta expirou. Volte à loja para escolher outro pacote.')
      }
      if (!request.current)
        request.current = Array.from(crypto.getRandomValues(new Uint8Array(16)))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('')
      const r = await api('shop/orders', { pack: pack.id, method, request: request.current })
      show(r)
      change(r.status === 'pending' ? 'pay' : 'result')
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
  const toList = () => {
    change('list')
    load()
  }
  return (
    <div ref={ref} className="shop">
      <GoldArt />
      <div className="shophero">
        <div className="shopart" aria-hidden />
        <small>
          <ShieldCheck size={15} /> Modo de teste
        </small>
        <h2>Loja de fichas</h2>
        <div className="shop-balance" aria-live="polite">
          <div>
            <span>Saldo disponível</span>
            <b>
              <Coin /> {fmt(wallet?.chips ?? ctx.user.chips ?? 0)}
            </b>
          </div>
          <div>
            <span>Reservado em mesas</span>
            <b>
              <LockKeyhole size={14} /> {fmt(wallet?.held ?? ctx.user.held ?? 0)}
            </b>
          </div>
        </div>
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
            <div className="switch" role="group" aria-label="Seções da loja">
              {['Pacotes', 'Molduras', 'Extrato'].map((name, i) => (
                <button
                  key={i}
                  className={tab === i ? 'on' : ''}
                  aria-pressed={tab === i}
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
                <h3>Forma de pagamento</h3>
                <div className="methods" role="group" aria-label="Forma de pagamento">
                  {Object.keys(icons).map((k) => (
                    <button key={k} aria-pressed={method === k} onClick={() => pay(k)}>
                      <MethodIcon method={k} size={18} />
                      {methods[k]}
                    </button>
                  ))}
                </div>
                <Packages pack={pack} select={select} />
                <button
                  className="primary"
                  onClick={() => {
                    request.current = null
                    change('summary')
                  }}
                >
                  Revisar pedido <ArrowRight size={17} />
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
                        <Avatar id={ctx.user.avatar} config={ctx.user.avatarConfig} frame={f.id} />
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
                <button className="secondary shop-closet" onClick={() => ctx.open('closet')}>
                  <Shirt size={18} /> Vestir avatar <ArrowRight size={16} />
                </button>
              </>
            ) : (
              <Statement
                wallet={wallet}
                viewOrder={(r) => {
                  show(r)
                  change(r.status === 'pending' ? 'pay' : 'result')
                }}
              />
            )}
          </>
        ) : stage === 'frame' ? (
          <div className="review">
            <Avatar id={ctx.user.avatar} config={ctx.user.avatarConfig} frame={item.id} />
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
              <span>{pack.headline || 'Pacote'}</span>
              <b>{fmt(pack.chips)} fichas</b>
            </div>
            <div className="receipt">
              <span>Pagamento</span>
              <b>{methods[method]}</b>
            </div>
            <div className="receipt">
              <span>Saldo disponível após aprovação</span>
              <b>{fmt(wallet.chips + pack.chips)} fichas</b>
            </div>
            <div className="receipt">
              <b>Total simulado</b>
              <strong>{price(pack.cents)}</strong>
            </div>
            <button className="primary" disabled={busy} onClick={create}>
              <LockKeyhole size={17} />
              Continuar com {methods[method]}
            </button>
          </>
        ) : stage === 'pay' ? (
          <>
            <h3>
              {methods[order.method]} de teste • {price(order.cents)}
            </h3>
            <div className="mockmethod">
              <MethodIcon method={order.method} size={36} />
              <b>{mockLabels[order.method]}</b>
              <small>
                Pedido {order.id.slice(0, 8).toUpperCase()} • {fmt(order.chips)} fichas
              </small>
            </div>
            <p>Selecione o resultado do teste. O pedido expira em {date(order.stamp + 30 * 60000)}.</p>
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
        ) : (
          <div className="review">
            {order.status === 'approved' ? <CircleCheck size={44} /> : <Clock3 size={40} />}
            <h2>{order.status === 'approved' ? 'Fichas creditadas' : 'Pedido encerrado'}</h2>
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
          Simulação sem cobrança. As fichas de teste não têm valor em dinheiro nem permitem saques.
        </div>
      </div>
    </div>
  )
}
