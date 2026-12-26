// Presença efêmera por aba. Só sessões ativas contam, mesmo com vários aparelhos.
export function setupPresence({ app, db, get, run, all, check, rooms, limit }) {
  db.exec(`CREATE TEMP TABLE activity(
  session TEXT NOT NULL, tab TEXT NOT NULL, seen INTEGER NOT NULL, game TEXT,
  PRIMARY KEY(session,tab));
  CREATE INDEX activity_age ON activity(seen);`)
  const expire = () => run('DELETE FROM activity WHERE seen<?', Date.now() - 45000)
  setInterval(expire, 45000).unref()
  function list(req, res) {
    const now = Date.now()
    const people = all(
      `WITH active AS (
    SELECT s.player, a.game, row_number() OVER (PARTITION BY s.player ORDER BY a.seen DESC) AS pos
     FROM activity a JOIN sessions s ON a.session=s.key
     WHERE s.expires>? AND a.seen>?
    ) SELECT p.id,p.name,p.avatar,a.game FROM active a JOIN players p ON p.id=a.player
    WHERE a.pos=1 AND NOT EXISTS (SELECT 1 FROM blocked b WHERE
      (b.owner=? AND b.target=p.id) OR (b.owner=p.id AND b.target=?))
    ORDER BY p.id=? DESC, p.name COLLATE NOCASE, p.id`,
      now,
      now - 45000,
      req.uid,
      req.uid,
      req.uid,
    )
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
      if (host)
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
    const { tab, away, code } = req.body
    check(typeof tab === 'string' && /^[a-zA-Z0-9-]{12,48}$/.test(tab))
    if (away === true) {
      run('DELETE FROM activity WHERE session=? AND tab=?', req.key, tab)
      return res.json({ ok: true })
    }
    const room = rooms.get(code)
    const game = room?.players.includes(req.uid) && !room.saved ? room.game : null
    run(
      'INSERT INTO activity VALUES(?,?,?,?) ON CONFLICT(session,tab) DO UPDATE SET seen=excluded.seen,game=excluded.game',
      req.key,
      tab,
      Date.now(),
      game,
    )
    list(req, res)
  })
}
