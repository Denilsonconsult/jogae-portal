// Entradas e assentos são decididos pelo servidor. Parceiros ocupam os lugares 0 e 2, 1 e 3.
export function setupAccess({ app, db, get, all, run, check, limit, rooms, identity, drop, social }) {
  db.exec(`CREATE TABLE IF NOT EXISTS blocked(
   owner INTEGER NOT NULL REFERENCES players(id), target INTEGER NOT NULL REFERENCES players(id),
   stamp INTEGER NOT NULL, PRIMARY KEY(owner,target), CHECK(owner<>target));`)
  const blocked = (a, b) =>
    !!get('SELECT 1 FROM blocked WHERE (owner=? AND target=?) OR (owner=? AND target=?)', a, b, b, a)
  const blockedList = (owner) =>
    all(
      'SELECT target AS id,name,avatar FROM blocked JOIN players ON target=players.id WHERE owner=? ORDER BY stamp DESC',
      owner,
    )
  function block(owner, target) {
    check(
      Number.isSafeInteger(target) && target > 0 && owner !== target && identity(target),
      'Perfil inválido.',
    )
    social.cleanup(owner, target)
    run('INSERT OR IGNORE INTO blocked VALUES (?,?,?)', owner, target, Date.now())
    for (const r of rooms.values()) {
      if (!r.invite) continue
      const other = r.players.includes(owner) ? target : r.players.includes(target) ? owner : null
      if (other === null) continue
      r.requests.delete(other)
      r.invites.delete(other)
      if (!r.players.includes(other)) continue
      if (!r.state && r.players[0] === owner) {
        r.players[r.players.indexOf(other)] = null
        r.refused.add(other)
      } else drop(r)
    }
  }
  app.get('/api/blocked', (req, res) => res.json(blockedList(req.uid)))
  app.post('/api/blocked', (req, res) => {
    limit('blocked:' + req.uid, 30)
    const { target, mode } = req.body
    check(['block', 'unblock'].includes(mode) && Number.isSafeInteger(target))
    if (mode === 'block') block(req.uid, target)
    else run('DELETE FROM blocked WHERE owner=? AND target=?', req.uid, target)
    res.json(blockedList(req.uid))
  })
  function init(r, only) {
    const owner = r.players[0]
    const ids = only == null ? [] : Array.isArray(only) ? only : [only]
    check(
      ids.length < r.players.length && new Set(ids).size === ids.length,
      'Confira a quantidade de convidados.',
    )
    for (const id of ids)
      check(
        Number.isSafeInteger(id) && id > 0 && id !== owner && identity(id) && !blocked(owner, id),
        'Confirme o número do perfil convidado.',
      )
    r.only = ids.length ? (r.pairs ? ids : ids[0]) : null
    r.allowed = ids
    r.locked = false
    r.requests = new Map()
    r.invites = new Map()
    r.refused = new Set()
  }
  function prune(r) {
    for (const [id, time] of r.requests) if (Date.now() - time > 180000) r.requests.delete(id)
    for (const [id, time] of r.invites) if (Date.now() - time > 180000) r.invites.delete(id)
  }
  function allowed(r, uid) {
    prune(r)
    check(
      !r.players.some((id) => id && blocked(id, uid)) && !r.refused.has(uid),
      'A entrada nesta sala não foi autorizada.',
      403,
    )
    check(
      !r.allowed.length || r.allowed.includes(uid),
      'Esta sala é exclusiva para os perfis convidados.',
      403,
    )
    check(!r.locked, 'A sala está trancada.', 403)
    check(!r.state, 'Esta sala já está ocupada.', 409)
  }
  function pending(r, uid) {
    allowed(r, uid)
    check(r.requests.has(uid), 'O pedido de entrada foi encerrado.', 403)
    return {
      game: r.game,
      variant: r.variant,
      settings: r.settings,
      hall: r.hall,
      tableNo: r.tableNo,
      code: r.code,
      invite: true,
      pairs: r.pairs,
      state: null,
      players: [identity(r.players[0])],
      pending: true,
    }
  }
  function request(r, uid) {
    allowed(r, uid)
    check(r.requests.has(uid) || r.requests.size < 10, 'Já há muitos pedidos pendentes.', 429)
    r.invites.delete(uid)
    r.requests.set(uid, Date.now())
    return pending(r, uid)
  }
  function info(r, uid) {
    if (!r.invite) return {}
    prune(r)
    if (r.players[0] !== uid) return { host: false, locked: r.locked }
    return {
      host: true,
      locked: r.locked,
      only: r.only,
      invited: [...r.invites.keys()],
      refused: [...r.refused],
      requests: [...r.requests.keys()].map(identity),
    }
  }
  function manage(r, uid, { mode, target, seat }, begin) {
    check(r.invite && r.players[0] === uid, 'Somente o anfitrião pode gerenciar esta sala.', 403)
    prune(r)
    if (mode === 'block') {
      check(
        Number.isSafeInteger(target) &&
          target !== uid &&
          (r.requests.has(target) || r.players.includes(target)),
        'Este jogador não está na sala.',
      )
      block(uid, target)
      return !rooms.has(r.code)
    }
    check(!r.state, 'A partida já começou.', 409)
    if (mode === 'lock' || mode === 'unlock') {
      r.locked = mode === 'lock'
      if (r.locked) {
        r.requests.clear()
        r.invites.clear()
      }
    } else if (mode === 'bots') {
      check(
        r.pairs || (r.settings && ['tranca', 'buraco', 'rummy'].includes(r.game)),
        'Não é possível completar esta mesa.',
      )
      begin(r)
    } else if (mode === 'invite') {
      limit('invites:' + uid, 12)
      check(
        Number.isSafeInteger(target) &&
          identity(target) &&
          !r.players.includes(target) &&
          !r.requests.has(target) &&
          r.invites.size < 10,
        'Confira o perfil a convidar.',
      )
      allowed(r, target)
      check(social.canInvite(uid, target), 'Este perfil não recebe seus convites.', 403)
      check(!r.invites.has(target), 'Este convite ainda está ativo.')
      r.invites.set(target, Date.now())
    } else {
      check(r.requests.has(target), 'O pedido não está mais disponível.', 409)
      if (mode === 'approve') {
        allowed(r, target)
        const index = seat ?? (r.pairs && !r.players[2] ? 2 : r.players.indexOf(null))
        check(
          Number.isInteger(index) && index > 0 && r.players[index] === null,
          'O lugar já está ocupado.',
          409,
        )
        r.players[index] = target
        if (!r.players.includes(null)) {
          try {
            begin(r)
          } catch (e) {
            r.players[index] = null
            throw e
          }
        }
        r.requests.delete(target)
        for (const id of [...r.requests.keys(), ...r.invites.keys()])
          if (blocked(target, id)) {
            r.requests.delete(id)
            r.invites.delete(id)
          }
      } else {
        check(mode === 'deny')
        r.requests.delete(target)
        r.refused.add(target)
      }
    }
    return false
  }
  return { init, info, request, pending, manage, blocked, prune, allowed }
}
