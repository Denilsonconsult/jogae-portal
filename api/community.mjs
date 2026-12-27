import { byId } from '../src/data.mjs'

export function community({ app, db, all, run, get, limit, rooms, identity, check, stats }) {
  db.exec(`CREATE TABLE IF NOT EXISTS preferences(
    player INTEGER PRIMARY KEY REFERENCES players(id), game TEXT, invitations TEXT NOT NULL,
    visibility TEXT NOT NULL, bio TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS friendships(
    a INTEGER REFERENCES players(id), b INTEGER REFERENCES players(id), sender INTEGER REFERENCES players(id),
    accepted INTEGER NOT NULL DEFAULT 0, stamp INTEGER NOT NULL, PRIMARY KEY(a,b), CHECK(a<b));
    CREATE INDEX IF NOT EXISTS friends_second ON friendships(b);`)
  const defaults = { game: '', bio: '', visibility: 'everyone', invitations: 'everyone' }
  const prefs = (id) =>
    get('SELECT game,bio,visibility,invitations FROM preferences WHERE player=?', id) || defaults
  const pair = (a, b) => [Math.min(a, b), Math.max(a, b)]
  const relation = (a, b) => get('SELECT sender,accepted FROM friendships WHERE a=? AND b=?', ...pair(a, b))
  const permitted = (mode, viewer, target) =>
    viewer === target || mode === 'everyone' || (mode === 'friends' && !!relation(viewer, target)?.accepted)
  const canInvite = (sender, receiver) => permitted(prefs(receiver).invitations, sender, receiver)
  function cleanup(a, b) {
    run('DELETE FROM friendships WHERE a=? AND b=?', ...pair(a, b))
    for (const room of rooms.values()) {
      if (room.players[0] === a) room.invites?.delete(b)
      if (room.players[0] === b) room.invites?.delete(a)
    }
  }
  function edit(uid, p) {
    if (!p) return
    const { game, bio, visibility, invitations } = p
    check(typeof game === 'string' && (!game || Object.hasOwn(byId, game)), 'Jogo preferido inválido.')
    check(
      typeof bio === 'string' &&
        bio.length <= 110 &&
        !/[\x00-\x1f\x7f-\x9f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/.test(bio),
      'Use uma frase de até 110 caracteres.',
    )
    check(
      [visibility, invitations].every((k) => ['everyone', 'friends', 'none'].includes(k)),
      'Opção de privacidade inválida.',
    )
    run(
      'INSERT INTO preferences VALUES(?,?,?,?,?) ON CONFLICT(player) DO UPDATE SET game=excluded.game,invitations=excluded.invitations,visibility=excluded.visibility,bio=excluded.bio',
      uid,
      game,
      invitations,
      visibility,
      bio.trim(),
    )
    for (const room of rooms.values())
      if (room.invites?.has(uid) && !canInvite(room.players[0], uid)) room.invites.delete(uid)
  }
  function friends(id) {
    return all(
      'SELECT CASE WHEN a=? THEN b ELSE a END AS target,sender,accepted FROM friendships WHERE a=? OR b=? ORDER BY stamp DESC',
      id,
      id,
      id,
    ).map((r) => ({
      ...identity(r.target),
      status: r.accepted ? 'friends' : r.sender === id ? 'sent' : 'received',
    }))
  }
  function routes(access) {
    function validate(uid, id) {
      check(
        Number.isSafeInteger(id) && id > 0 && !access.blocked(uid, id) && identity(id),
        'Perfil indisponível.',
        404,
      )
    }
    app.get('/api/players/:id', (req, res) => {
      limit('cards:' + req.uid, 80)
      const id = Number(req.params.id),
        uid = req.uid
      validate(uid, id)
      const p = prefs(id),
        r = relation(uid, id)
      const show = permitted(p.visibility, uid, id)
      const status =
        id === uid ? 'self' : !r ? 'none' : r.accepted ? 'friends' : r.sender === uid ? 'sent' : 'received'
      res.json({ ...identity(id), status, show, ...(show ? { game: p.game, bio: p.bio, ...stats(id) } : {}) })
    })
    app.get('/api/friends', (req, res) => res.json(friends(req.uid)))
    app.post('/api/friends', (req, res) => {
      const uid = req.uid,
        { target, mode } = req.body
      limit('friends:' + uid, 24)
      validate(uid, target)
      check(uid !== target)
      const r = relation(uid, target)
      if (mode === 'request') {
        check(!r, 'Já há uma solicitação ou amizade.', 409)
        check(
          get('SELECT COUNT(*) n FROM friendships WHERE a=? OR b=?', uid, uid).n < 200 &&
            get('SELECT COUNT(*) n FROM friendships WHERE a=? OR b=?', target, target).n < 200,
          'Limite de amizades atingido.',
          409,
        )
        run(
          'INSERT INTO friendships(a,b,sender,stamp) VALUES(?,?,?,?)',
          ...pair(uid, target),
          uid,
          Date.now(),
        )
      } else if (mode === 'accept') {
        check(r && !r.accepted && r.sender === target, 'Solicitação inválida.', 403)
        run('UPDATE friendships SET accepted=1,stamp=? WHERE a=? AND b=?', Date.now(), ...pair(uid, target))
      } else {
        check(mode === 'remove' && r, 'Solicitação não encontrada.')
        cleanup(uid, target)
      }
      res.json(friends(uid))
    })
  }
  return { prefs, edit, cleanup, canInvite, routes }
}
