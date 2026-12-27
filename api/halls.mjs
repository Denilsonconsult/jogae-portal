import { HALLS } from './lobbies.mjs'
import { cardTables, seriesGames, pointsOptions } from '../src/halls.mjs'

import { start, auto, view, options, play } from '../engine/index.mjs'

export function setupHalls({ app, rooms, check, limit, identity, store, access }) {
  function settings(input, id, invite, only, uid) {
    const {
      hall = null,
      tableNo: number = null,
      privateTable = false,
      allowSpectators: watch = false,
      turnSec: seconds = 25,
      ranked = true,
      stake = 0,
      express = true,
      targetPoints = 2000,
    } = input
    if (hall === null) {
      check(number === null && stake === 0 && !watch, 'Escolha uma sala para configurar uma mesa.')
      return null
    }
    const room = HALLS.find((h) => h.id === hall)
    check(room && invite && Number.isInteger(number) && number >= 1 && number <= 100, 'Mesa inválida.')
    check(
      [privateTable, watch, ranked, express].every((x) => typeof x === 'boolean') &&
        Number.isInteger(seconds) &&
        seconds >= 15 &&
        seconds <= 60 &&
        seconds % 5 === 0,
      'Revise as opções da mesa.',
    )
    check(privateTable || only == null, 'Restrinja os perfis em uma mesa privada.')
    check(!watch || (!privateTable && cardTables.includes(id)), 'Esta mesa não permite público.')
    const goal = express ? 0 : targetPoints
    check(express || (pointsOptions.includes(goal) && seriesGames.includes(id)), 'Meta inválida.')
    check(
      stake === 0 ||
        (Number.isSafeInteger(stake) &&
          ranked &&
          cardTables.includes(id) &&
          store.enabled &&
          stake >= room.minStake &&
          stake <= room.maxStake),
      'Quantidade de fichas de teste inválida.',
    )
    if (stake)
      check(store.summary(uid).chips >= stake, 'Saldo de teste insuficiente. Escolha uma mesa grátis.', 409)
    if (!privateTable)
      check(
        ![...rooms.values()].some(
          (r) => !r.saved && r.game === id && !r.settings?.private && r.hall === hall && r.tableNo === number,
        ),
        'Outra pessoa já abriu esta mesa.',
        409,
      )
    return { hall, name: room.name, number, private: privateTable, watch, seconds, ranked, stake, goal }
  }
  function visible(r, uid) {
    return (
      !!r?.settings &&
      !r.settings.private &&
      !r.saved &&
      !r.refused.has(uid) &&
      !r.players.some((p) => p && access.blocked(uid, p))
    )
  }
  function lookup(req) {
    const r = [...rooms.values()].find((r) => r.uuid === req.params.ref)
    check(visible(r, req.uid), 'Mesa indisponível.', 404)
    return r
  }
  app.get('/api/tables/:ref/watch', (req, res) => {
    limit('watch:' + req.uid, 150)
    const r = lookup(req)
    check(
      r.settings.watch && r.state && !r.players.includes(req.uid),
      'Esta mesa não aceita espectadores.',
      403,
    )
    const s = view(r.state, 0)
    s.hands = s.hands.map((h) => h.map(() => null))
    s.actions = []
    s.me = -1
    const players = r.players.map((p, i) =>
      p ? identity(p) : { name: ['', 'Robô Jota', 'Robô Lia', 'Robô Max'][i], avatar: [0, 3, 2, 4][i] },
    )
    res.json({ players, state: s, settings: r.settings, series: r.series })
  })
  return { settings, lookup, visible }
}

export function beginRound(r, now = Date.now()) {
  const prior = r.state
  const s = start(r.game, true, r.pairs, r.variant)
  if (prior) {
    s.revision = prior.revision + 1
    s.turn = (r.series.round - 1) % r.players.length
  }
  r.state = s
  r.updated = now
  r.until = r.settings?.seconds ? now + r.settings.seconds * 1000 : null
  if (r.settings?.goal && !r.series) r.series = { round: 1, totals: [0, 0] }
}
export function afterAction(r, prior, now = Date.now()) {
  const s = r.state
  if (s.winner !== undefined && r.series) {
    const { totals } = r.series
    for (let i = 0; i < 2; i++) totals[i] += s.score[i]
    if (Math.max(...totals) < r.settings.goal || totals[0] === totals[1]) {
      r.series.last = s.score
      r.series.round++
      beginRound(r, now)
      return
    }
    s.winner = totals[0] > totals[1] ? 0 : 1
    s.note = 'Meta atingida. Resultado acumulado de ' + r.series.round + ' rodadas.'
  }
  r.updated = now
  if (r.settings?.seconds && (prior !== s.turn || !cardTables.includes(r.game)))
    r.until = now + r.settings.seconds * 1000
}
export function progress(r, now = Date.now()) {
  const s = r.state
  if (!s || s.winner !== undefined) return
  const prior = s.turn
  if (r.players[prior] === null) {
    if (now - r.updated < (r.pairs ? 360 : 690)) return
    auto(s)
  } else if (r.until && now >= r.until) {
    // O servidor encerra o turno vencido. O cliente nunca decide quem joga.
    if (cardTables.includes(s.id)) {
      if (s.draw) play(s, prior, 'stock')
      if (s.winner === undefined) {
        const allowed = options(s)
        play(s, prior, allowed.find((a) => a.startsWith('discard:')) ?? 'pass')
      }
    } else {
      const allowed = options(s)
      play(s, prior, allowed.includes('no') ? 'no' : allowed[0])
    }
    s.timedOut = prior
  } else return
  afterAction(r, prior, now)
}
