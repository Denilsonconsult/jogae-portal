import { byId } from '../src/data.mjs'
// Presença efêmera por aba com rastreamento de jogo, sala e mesa atual.
export function setupPresence({
  app,
  db,
  get,
  run,
  all,
  check,
  rooms,
  limit,
  HALLS = [],
  social,
  halls,
  getAvatarConfig,
}) {
  const hallNameById = new Map(HALLS.map((h) => [h.id, h.name]))
  db.exec(`CREATE TEMP TABLE activity(
    session TEXT NOT NULL,
    tab TEXT NOT NULL,
    seen INTEGER NOT NULL,
    game TEXT,
    hall TEXT,
    PRIMARY KEY(session,tab)
  );
  CREATE INDEX activity_age ON activity(seen);`)
  const expire = () => run('DELETE FROM activity WHERE seen<?', Date.now() - 45000)
  setInterval(expire, 45000).unref()

  function list(req, res) {
    const now = Date.now()
    const rawPeople = all(
      `WITH active AS (
        SELECT s.player, a.game, a.hall,
               row_number() OVER (PARTITION BY s.player ORDER BY a.seen DESC) AS pos
        FROM activity a JOIN sessions s ON a.session=s.key
        WHERE s.expires>? AND a.seen>?
      ) SELECT p.id, p.name, p.avatar, a.game, a.hall
        FROM active a JOIN players p ON p.id=a.player
        WHERE a.pos=1 AND NOT EXISTS (
          SELECT 1 FROM blocked b
          WHERE (b.owner=? AND b.target=p.id) OR (b.owner=p.id AND b.target=?)
        )
        ORDER BY p.id=? DESC, p.name COLLATE NOCASE, p.id`,
      now,
      now - 45000,
      req.uid,
      req.uid,
      req.uid,
    )

    // Mapeia em qual mesa/sala ativa cada jogador está sentado
    const playerRoom = new Map()
    for (const r of rooms.values()) {
      if (!halls.visible(r, req.uid)) continue
      for (const pid of r.players) {
        if (pid) playerRoom.set(pid, r)
      }
    }

    const people = rawPeople.map((p) => {
      const r = playerRoom.get(p.id)
      const hallId = r?.hall || p.hall || null
      const gameId = r?.game || p.game || null
      return {
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        avatarConfig: getAvatarConfig ? getAvatarConfig(p.id) : null,
        game: gameId,
        hall: hallId,
        hallName: hallId ? hallNameById.get(hallId) || hallId : null,
        tableNo: r?.tableNo || null,
        ref: r && !r.locked ? r.uuid : null,
        canInvite: social.canInvite(req.uid, p.id),
        canJoin: Boolean(
          r && r.invite && !r.locked && !r.state && r.players.includes(null) && !r.players.includes(req.uid),
        ),
      }
    })

    const counts = {}
    for (const row of people) if (row.game) counts[row.game] = (counts[row.game] || 0) + 1

    const invites = []
    for (const room of rooms.values()) {
      if (!room.invites?.has(req.uid) || room.state || room.locked || room.players.includes(req.uid)) continue
      if (room.invites.get(req.uid) < now - 180000) {
        room.invites.delete(req.uid)
        continue
      }
      const host = people.find((p) => p.id === room.players[0])
      if (host && social.canInvite(host.id, req.uid))
        invites.push({
          host: host.name,
          game: room.game,
          variant: room.variant,
          code: room.code,
          pairs: room.pairs,
        })
    }
    res.json({ count: people.length, counts, people, invites })
  }

  app.get('/api/online', list)
  app.post('/api/online', (req, res) => {
    limit('online:' + req.uid, 120)
    const { tab, away, code, hall, game } = req.body || {}
    check(typeof tab === 'string' && /^[a-zA-Z0-9-]{12,48}$/.test(tab))
    if (away === true) {
      run('DELETE FROM activity WHERE session=? AND tab=?', req.key, tab)
      return res.json({ ok: true })
    }
    const room = code ? rooms.get(code) : null
    const activeGame =
      room?.players.includes(req.uid) && !room.saved
        ? room.game
        : typeof game === 'string' && Object.hasOwn(byId, game)
          ? game
          : null
    const activeHall =
      room?.players.includes(req.uid) && !room.saved
        ? room.settings?.private
          ? null
          : room.hall || null
        : typeof hall === 'string' && hallNameById.has(hall)
          ? hall
          : null
    run(
      `INSERT INTO activity (session, tab, seen, game, hall)
       VALUES (?,?,?,?,?)
       ON CONFLICT(session,tab) DO UPDATE SET
         seen=excluded.seen,
         game=excluded.game,
         hall=excluded.hall`,
      req.key,
      tab,
      Date.now(),
      activeGame,
      activeHall,
    )
    list(req, res)
  })
}
