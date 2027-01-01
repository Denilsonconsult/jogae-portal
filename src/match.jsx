import { Teams, ModePicker, VariantPicker } from './social'
import { isMeldGame, variants } from './meld-rules.mjs'
import { MeldTable, Joker, Bicho, DrawGame, Parcheesi, Words } from './tables'
import { lazy, Suspense, useEffect, useState, useRef } from 'react'
import {
  Ban,
  CircleHelp,
  ArrowLeft,
  Trophy,
  RefreshCw,
  DoorOpen,
  Star,
  Handshake,
  Coins,
  Target,
  Timer,
} from 'lucide-react'
import { Lobby, BlockPlayer } from './moderation'

import { api, Avatar, Rules, Modal } from './ui'
import { TableEmojiChat } from './club-suite'
import { GameTopBar, GameRoomsModal, GameSidePanel, BichoFullBoard, DEFAULT_ROOM } from './game-panel'
import { byId, isCardGame } from './data.mjs'
import { CardMatchSidebar } from './card-match-sidebar'
import { Bingo, Memoria, Frutas, Roleta } from './single'
import { DamasXadrez, Domino, Ludo } from './boards'
import { Truco, Poker, Blackjack, Paciencia } from './cards'

const VideoSlots = lazy(() => import('./video-slots'))

const views = {
  bingo: Bingo,
  tropical: Bingo,
  truco: Truco,
  poker: Poker,
  blackjack: Blackjack,
  paciencia: Paciencia,
  domino: Domino,
  ludo: Ludo,
  xadrez: DamasXadrez,
  damas: DamasXadrez,
  memoria: Memoria,
  frutas: Frutas,
  roleta: Roleta,
  tranca: MeldTable,
  buraco: MeldTable,
  rummy: MeldTable,
  joker: Joker,
  bicho: Bicho,
  tombola: DrawGame,
  videobingo: DrawGame,
  parcheesi: Parcheesi,
  cruzadas: Words,
}
export function Match({ initial, ctx, onRestart }) {
  const [match, setMatch] = useState(initial)
  const { state: s, game, invite, players, code } = match
  const [busy, setBusy] = useState(false)
  const [blockId, selectBlock] = useState(null)
  const [overlay, setOverlay] = useState('')
  const [error, setError] = useState('')
  const [expired, setExpired] = useState(false)
  const [copied, setCopied] = useState(false)
  const [finished, setFinished] = useState(false)
  const [review, setReview] = useState(false)
  const [slotIndex, selectSlot] = useState(initial.slotIndex ?? null)
  const [guideIndex, setGuideIndex] = useState(null)
  const [secsLeft, setSecsLeft] = useState(() => match.turnSec || 25)
  const [currentRoom, setCurrentRoom] = useState(DEFAULT_ROOM)
  const [showRooms, setShowRooms] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)

  const top = useRef(),
    destination = useRef(),
    sending = useRef(false)
  const g = byId[game],
    cardGame = isCardGame(g),
    videoSlots = game === 'videoslots',
    Table = views[game],
    done = s?.winner !== undefined
  const waiting = !s,
    solo = !invite && g.players === 1
  const bot = !invite && !solo
  const hallName = match.settings?.name || initial.quickTable?.name
  const path = 'match/' + code
  const won = done && s.winner === s.me % 2
  const targetPlayer = players.find((v) => v && v.id === blockId)
  function block(id) {
    selectBlock(id)
    setOverlay('block')
  }
  function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.()
        setFullscreen(true)
      } else {
        document.exitFullscreen?.()
        setFullscreen(false)
      }
    } catch {}
  }
  async function setup(pairs, room = false, variant = match.variant) {
    if (pairs === match.pairs && variant === match.variant && !room) return
    submit(async () => {
      if (room) {
        await api(path + '/leave', {})
        ctx.leave()
        ctx.room(game, false, pairs, null, variant)
      } else {
        await onRestart(pairs, variant)
        await api(path + '/leave', {}).catch(() => {})
      }
    })
  }
  const interrupted = s?.note === 'O outro jogador saiu da sala.'
  async function copy() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code)
      } else {
        const ta = document.createElement('textarea')
        ta.value = code
        ta.style.position = 'fixed'
        ta.style.opacity = '0'
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        document.body.removeChild(ta)
      }
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      setError('Selecione o código acima para copiar.')
    }
  }
  function failed(e) {
    setError(e.status === 404 ? 'Esta sala foi encerrada ou expirou.' : e.message)
    if ([401, 403, 404].includes(e.status)) setExpired(true)
  }
  useEffect(() => {
    if (expired || done || busy || solo || overlay === 'block' || (!invite && s?.turn === s?.me)) return
    const controller = new AbortController()
    let valid = true,
      t
    async function poll() {
      if (sending.current) return
      try {
        const next = await api(path, undefined, controller.signal)
        if (valid && !sending.current) {
          setMatch((prev) =>
            prev.state && (!next.state || prev.state.revision >= next.state.revision) ? prev : next,
          )
          setError('')
        }
      } catch (e) {
        if (valid && !sending.current) failed(e)
      }
      if (valid) t = setTimeout(poll, invite && !players[s?.turn]?.robot ? 930 : 430)
    }
    t = setTimeout(poll, match.pairs && players[s?.turn]?.robot ? 440 : invite ? 850 : 760)
    return () => {
      valid = false
      controller.abort()
      clearTimeout(t)
    }
  }, [s?.revision, expired, done, busy, overlay === 'block'])
  useEffect(() => {
    if (done || waiting || !match.until) return
    const offset = Date.now() - match.now
    const update = () => setSecsLeft(Math.max(0, Math.ceil((match.until + offset - Date.now()) / 1000)))
    update()
    const id = setInterval(update, 400)
    return () => clearInterval(id)
  }, [match.until, match.now, done, waiting])
  useEffect(() => {
    if (!waiting && match.stake) ctx.refresh()
  }, [waiting])
  useEffect(() => {
    if (!done) return
    ctx.refresh()
    const t = setTimeout(
      () => {
        setFinished(true)
        setOverlay('')
        top.current?.closest('dialog')?.scrollTo(0, 0)
      },
      interrupted
        ? 0
        : game === 'roleta'
          ? 2200
          : ['frutas', 'joker', 'bicho', 'videoslots', 'videobingo', 'cruzadas'].includes(game)
            ? 1550
            : 750,
    )
    return () => clearTimeout(t)
  }, [done])

  async function submit(fn) {
    if (sending.current) return
    setError('')
    sending.current = true
    setBusy(true)
    try {
      await fn()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
      sending.current = false
    }
  }
  function manage(mode, target, seat) {
    submit(async () => {
      const response = await api(path + '/manage', { mode, target, seat })
      if (response.closed) {
        ctx.leave()
        ctx.notify('Perfil bloqueado e sala encerrada.')
        return
      }
      if (mode === 'block') {
        setOverlay('')
        ctx.presence.refresh()
      }
      setMatch(response)
    })
  }
  function move(action) {
    if (
      (!s.actions.includes(action) &&
        !(isMeldGame(game) && s.turn === s.me && /^(set|add|take|fit|other):/.test(action)) &&
        !(game === 'cruzadas' && /^[0-9]:[A-Z]{2,12}$/.test(action))) ||
      done ||
      expired
    )
      return
    submit(async () => {
      try {
        setMatch(await api(path, { action, revision: s.revision }))
      } catch (e) {
        if (e.status !== 409) throw e
        setMatch(await api(path))
      }
    })
  }
  const leave = (toHall = false) =>
    submit(async () => {
      if (!done && !expired)
        try {
          await api(path + '/leave', { waiting })
        } catch (e) {
          if (e.status === 409 && waiting) {
            setMatch(await api(path))
            setOverlay(toHall === true ? 'exit-hall' : 'exit')
            return
          }
          if (![403, 404].includes(e.status)) throw e
        }
      ctx.leave()
      if (toHall === true) ctx.openLobby(game, match.hall || initial.quickTable?.hall)
      else if (destination.current) ctx.go(destination.current)
    })
  function close(toHall = false, page) {
    destination.current = page
    if (overlay) {
      setOverlay('')
      return
    }
    if (match.pending || done || expired || (!invite && s?.revision === 0)) {
      leave(toHall)
      return
    }
    setOverlay(toHall === true ? 'exit-hall' : 'exit')
  }
  const props = { s, move, busy, players, paused: Boolean(overlay), done }
  const restart = () => submit(() => onRestart(undefined, undefined, slotIndex))
  const newGallery = () => submit(() => onRestart())
  return (
    <Modal
      onClose={() => close()}
      extra={
        'match ' +
        (videoSlots && !overlay && !expired ? 'slot-match ' : '') +
        (cardGame && !overlay && !expired ? (s ? 'card-match card-active ' : 'card-match ') : '') +
        (overlay ? 'compact' : isMeldGame(game) && s ? 'wide-felt' : match.pairs ? 'duo-match' : '')
      }
      wide
      label={g.name}
    >
      <div ref={top} className="matchhead">
        {overlay ? (
          <button className="back" onClick={() => setOverlay('')}>
            <ArrowLeft size={18} />
            Voltar à partida
          </button>
        ) : (
          <>
            {cardGame && !expired && (
              <button className="ludi-salas-btn" title="Voltar ao salão" onClick={() => close(true)}>
                <DoorOpen size={17} /> Salas
              </button>
            )}
            <h2>
              {g.name}
              {match.variant && (invite || s?.revision > 0) && (
                <small className="table-variant">{variants[match.variant]}</small>
              )}
            </h2>
            {cardGame && !expired && (
              <small className="card-hall-name">
                {hallName ? 'Sala ' + hallName : invite ? 'Sala por convite' : 'Partida rápida'}
                {initial.quickTable?.number && ' · Mesa ' + initial.quickTable.number}
              </small>
            )}
            {invite && match.host && s && !done && players.some((v, i) => i && v.id) && (
              <button
                className="hostblock"
                aria-label="Bloquear jogador"
                title="Bloquear jogador"
                onClick={() => block(match.pairs ? null : players[1].id)}
              >
                <Ban size={16} />
                <span>Bloquear</span>
              </button>
            )}
            <button
              className="matchhelp"
              aria-label="Como jogar"
              title="Como jogar"
              onClick={() => setOverlay('rules')}
            >
              <CircleHelp size={20} />
              <span>Como jogar</span>
            </button>
          </>
        )}
      </div>
      {!cardGame && !videoSlots && !overlay && !expired && (
        <GameTopBar
          ctx={ctx}
          game={game}
          gameName={g.name}
          room={currentRoom}
          onOpenRooms={() => setShowRooms(true)}
          fullscreen={fullscreen}
          onToggleFullscreen={toggleFullscreen}
        />
      )}
      {(match.hall || match.stake > 0 || match.tableNo) && !overlay && (
        <div className="match-meta-bar">
          {match.tableNo && <span className="mm-pill mesa">Mesa {match.tableNo}</span>}
          {match.stake > 0 && (
            <span className="mm-pill stake">
              <Coins size={14} /> {match.stake.toLocaleString('pt-BR')} de teste
            </span>
          )}
          {match.settings?.private && <span className="mm-pill mesa">Privada</span>}
          {match.settings?.watch && <span className="mm-pill mesa">Com público</span>}
          {match.ranked === false && <span className="mm-pill mesa">Treino</span>}
          {match.series && (
            <span className="mm-pill pts">
              Rodada {match.series.round} · {match.series.totals[match.seat % 2]} ×{' '}
              {match.series.totals[1 - (match.seat % 2)]}
            </span>
          )}
          {match.targetPoints > 0 && (
            <span className="mm-pill pts">
              <Target size={14} /> Meta {match.targetPoints.toLocaleString('pt-BR')} pts
            </span>
          )}
          <span
            className={`mm-pill timer ${!waiting && !done && secsLeft <= 5 ? 'danger' : !waiting && !done && secsLeft <= 10 ? 'warn' : ''}`}
          >
            <Timer size={14} />{' '}
            {waiting || done
              ? `${match.turnSec || 25} s/turno`
              : secsLeft > 0
                ? `${secsLeft} s`
                : 'Tempo esgotado!'}
          </span>
        </div>
      )}
      {error && (
        <div className="error" role="alert">
          {error}
          {expired && <button onClick={ctx.leave}>Voltar ao início</button>}
        </div>
      )}
      {overlay === 'block' && !targetPlayer && (
        <div className="modalpad blocking-list">
          <h2>Bloquear jogador</h2>
          {players.map((v, i) =>
            v?.id && i > 0 ? (
              <button key={v.id} onClick={() => block(v.id)}>
                <Avatar id={v.avatar} config={v.avatarConfig} frame={v.frame} />
                {v.name} • #{v.id}
                <Ban size={18} />
              </button>
            ) : null,
          )}
        </div>
      )}
      {overlay === 'block' && targetPlayer && (
        <BlockPlayer
          busy={busy}
          player={targetPlayer}
          back={() => setOverlay('')}
          confirm={() => manage('block', targetPlayer.id)}
        />
      )}
      {overlay === 'rules' && <Rules id={game} inside ctx={ctx} slotIndex={guideIndex} />}
      {(overlay === 'exit' || overlay === 'exit-hall') && (
        <div className="modalpad confirm">
          <div className="bigicon">
            <DoorOpen />
          </div>
          <h2>Sair da partida?</h2>
          <p>
            {waiting
              ? match.host
                ? 'A sala será encerrada.'
                : 'Seu lugar na sala ficará livre.'
              : invite
                ? match.pairs
                  ? 'A outra dupla receberá a vitória.'
                  : 'O outro jogador receberá a vitória.'
                : 'Você vai perder o progresso desta partida.'}
          </p>
          {!waiting && !!match.stake && (
            <p>Você perderá {match.stake.toLocaleString('pt-BR')} fichas de teste.</p>
          )}
          <div className="row">
            <button className="secondary" onClick={() => leave(overlay === 'exit-hall')}>
              Sair
            </button>
            <button className="primary" onClick={() => setOverlay('')}>
              Continuar
            </button>
          </div>
        </div>
      )}
      <div hidden={Boolean(overlay) || expired}>
        {waiting ? (
          <Lobby
            ctx={ctx}
            block={block}
            match={match}
            manage={manage}
            leave={leave}
            copied={copied}
            copy={copy}
            busy={busy}
          />
        ) : (
          <>
            {g.pairs && !invite && !done && s.revision === 0 && (
              <div className="quickmodes">
                <ModePicker pairs={match.pairs} set={(v) => setup(v)} disabled={busy} />
                {game === 'buraco' && (
                  <VariantPicker
                    variant={match.variant}
                    set={(v) => setup(match.pairs, false, v)}
                    disabled={busy}
                  />
                )}
                <button className="quickroom" disabled={busy} onClick={() => setup(match.pairs, true)}>
                  <DoorOpen size={16} />
                  Criar sala
                </button>
              </div>
            )}
            {match.pairs && (
              <>
                <Teams match={match} />
                <div className="turnline" role="status">
                  {done
                    ? 'Fim de jogo'
                    : s.turn === s.me
                      ? 'Sua vez'
                      : 'Vez de ' + players[s.turn].name + (s.turn % 2 === s.me % 2 ? ' • sua dupla' : '')}
                </div>
              </>
            )}
            {!solo && !match.pairs && (
              <div className="versus">
                {[s.me, 1 - s.me].map((i) => (
                  <div key={i} className={'player ' + (s.turn === i && !done ? 'on' : '')}>
                    <Avatar
                      id={players[i].avatar}
                      config={players[i].avatarConfig}
                      frame={players[i].frame}
                    />
                    <span>
                      <b>{i === s.me ? 'Você' : players[i].name}</b>
                      <small>
                        {s.score
                          ? s.score[i] + ' pts'
                          : s.duel
                            ? s.counts[i] + ' marcados'
                            : ['parcheesi', 'ludo'].includes(game)
                              ? i
                                ? 'Azul'
                                : 'Vermelho'
                              : ['damas', 'xadrez'].includes(game)
                                ? i
                                  ? 'Pretas'
                                  : 'Brancas'
                                : game === 'domino'
                                  ? s.hands[i].length + ' peças'
                                  : i === s.me
                                    ? players[i].name
                                    : bot
                                      ? 'Computador'
                                      : 'Convidado'}
                      </small>
                    </span>
                  </div>
                ))}
                <span className="whose">
                  {done ? 'Fim de jogo' : s.me === s.turn ? 'Sua vez' : bot ? 'Pensando…' : 'Aguarde…'}
                </span>
              </div>
            )}
            {videoSlots ? (
              <div className="playing videoslots">
                <Suspense fallback={<div role="status">Carregando jogos…</div>}>
                  <VideoSlots
                    {...props}
                    ctx={ctx}
                    paused={Boolean(overlay || expired || ctx.dialogOpen)}
                    spinError={error}
                    selected={slotIndex}
                    onSelect={selectSlot}
                    onNewGallery={newGallery}
                    onNavigate={(page) => close(false, page)}
                    onRules={(index) => {
                      setGuideIndex(index)
                      setOverlay('rules')
                    }}
                  />
                </Suspense>
              </div>
            ) : (
              <div className={cardGame ? 'ludi-body card-match-layout' : 'jg-match-layout'}>
                <div className="jg-match-main">
                  <div className={'playing ' + game + (busy ? ' busy' : '')}>
                    {game === 'bicho' ? (
                      <BichoFullBoard ctx={ctx} room={currentRoom} />
                    ) : (
                      <Table {...props} />
                    )}
                  </div>
                </div>
                {cardGame ? (
                  <CardMatchSidebar
                    match={match}
                    quickTable={initial.quickTable}
                    ctx={ctx}
                    fullscreen={fullscreen}
                    toggleFullscreen={toggleFullscreen}
                    onReturn={() => close(true)}
                  />
                ) : (
                  <GameSidePanel game={game} ctx={ctx} room={currentRoom} />
                )}
              </div>
            )}
            {finished && !review && (
              <div className="outcome">
                <div className={'result ' + (won ? 'victory' : '')}>
                  <span>{won ? <Trophy /> : s.winner === -1 ? <Handshake /> : <RefreshCw />}</span>
                  <h2>
                    {won
                      ? game === 'tombola'
                        ? 'Tômbola!'
                        : g.category === 'Bingo'
                          ? 'Bingo!'
                          : match.pairs
                            ? 'Sua dupla venceu!'
                            : 'Você venceu!'
                      : s.winner === -1
                        ? 'Empate!'
                        : solo
                          ? 'Fim da rodada'
                          : match.pairs
                            ? 'Sua dupla perdeu'
                            : 'Você perdeu'}
                  </h2>
                  <p>{s.note}</p>
                  {videoSlots && <b>{s.credits.toLocaleString('pt-BR')} créditos de demonstração</b>}
                  {match.pairs && s.score && (
                    <b>
                      {s.score[s.me % 2]} × {s.score[1 - (s.me % 2)]}
                    </b>
                  )}
                  {!!match.stake && (
                    <b>
                      {s.winner === -1
                        ? 'Reserva devolvida'
                        : (won ? '+' : '−') + match.stake.toLocaleString('pt-BR') + ' fichas de teste'}
                    </b>
                  )}
                  {won && match.ranked !== false && (
                    <div className="prize">
                      <Star fill="currentColor" size={17} />+{match.points ?? g.points} pontos
                    </div>
                  )}
                  <button className="primary" disabled={busy} onClick={restart}>
                    <RefreshCw size={17} />
                    {match.hall ? 'Voltar às mesas' : invite ? 'Criar nova sala' : 'Jogar novamente'}
                  </button>
                  {videoSlots && (
                    <button className="secondary" disabled={busy} onClick={newGallery}>
                      Escolher outro jogo
                    </button>
                  )}
                  <button className="more" onClick={() => setReview(true)}>
                    Conferir partida
                  </button>
                </div>
              </div>
            )}
            {review && (
              <div className="after">
                <b>{s.winner === -1 ? 'Empate' : won ? 'Vitória' : 'Derrota'}</b>
                <button className="primary" onClick={restart}>
                  {match.hall ? 'Voltar às mesas' : invite ? 'Criar nova sala' : 'Jogar novamente'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
      {!cardGame && !videoSlots && match?.id && !expired && !waiting && !done && !overlay && (
        <TableEmojiChat matchId={match.id} ctx={ctx} />
      )}
      {!cardGame && showRooms && (
        <GameRoomsModal
          currentRoomId={currentRoom.id}
          onSelect={(r) => {
            setCurrentRoom(r)
            setShowRooms(false)
            ctx.notify(`Você entrou na sala ${r.name}`)
          }}
          onClose={() => setShowRooms(false)}
        />
      )}
    </Modal>
  )
}
