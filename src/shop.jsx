import { useEffect, useState, useRef } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Barcode,
  Check,
  CircleCheck,
  Clock3,
  CreditCard,
  Diamond,
  LockKeyhole,
  Plus,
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
  const [wallet, walletSet] = useState(null),
    [tab, choose] = useState(0),
    [pack, select] = useState(packs[1])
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
      if (!request.current)
        request.current = Array.from(crypto.getRandomValues(new Uint8Array(16)))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('')
      const r = await api('shop/orders', { pack: pack.id, method, request: request.current })
      show(r)
      change('pay')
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
      <div className="shophero">
        <div className="shopart" aria-hidden />
        <small>
          <ShieldCheck size={15} /> Modo de teste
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
                <p>Escolha um pacote para trocar por molduras de perfil.</p>
                <div className="packs">
                  {packs.map((p, i) => (
                    <button key={p.id} onClick={() => select(p)} aria-pressed={pack === p}>
                      <div className="coinstack">
                        {Array.from({ length: i + 1 }, (_, k) => (
                          <Coin key={k} />
                        ))}
                      </div>
                      <span>{fmt(p.chips)} fichas</span>
                      <strong>{price(p.cents)}</strong>
                      {pack === p && <CircleCheck size={17} />}
                    </button>
                  ))}
                </div>
                <h3>Forma de pagamento</h3>
                <div className="methods">
                  {Object.keys(methods).map((k) => {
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
                <h3>Pedidos de teste</h3>
                {!wallet.orders.length && <p>Você ainda não fez pedidos.</p>}
                {wallet.orders.map((r) => (
                  <button
                    className="receipt"
                    key={r.id}
                    onClick={() => {
                      show(r)
                      change(r.status === 'pending' ? 'pay' : 'result')
                    }}
                  >
                    <span>
                      <b>
                        {methods[r.method]} • {price(r.cents)}
                      </b>
                      <small>{fmt(r.chips)} fichas</small>
                    </span>
                    <span>
                      {status[r.status]} <ArrowRight size={14} />
                    </span>
                  </button>
                ))}
                <h3>Movimentações de fichas</h3>
                {!wallet.history.length && <p>Sem movimentações.</p>}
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
          Simulação sem cobrança. As fichas são de teste e não servem para apostar ou sacar dinheiro.
        </div>
      </div>
    </div>
  )
}
