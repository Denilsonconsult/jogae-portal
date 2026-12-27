import pg from 'pg'

const { Pool } = pg

export function setupPgBridge({ all }) {
  const url = process.env.PG_MIRROR === '1' && process.env.DATABASE_URL
  if (!url) {
    return {
      status: () => ({ postgres: 'disabled', lastSyncAt: null }),
      syncNow: async () => {},
      close: async () => {},
    }
  }

  const dbURL = new URL(url)
  const isInternal =
    dbURL.hostname.endsWith('.railway.internal') ||
    ['localhost', '127.0.0.1', '[::1]'].includes(dbURL.hostname)
  for (const key of ['ssl', 'sslmode', 'sslcert', 'sslkey', 'sslrootcert']) dbURL.searchParams.delete(key)
  const pool = new Pool({
    connectionString: dbURL.toString(),
    connectionTimeoutMillis: 4000,
    max: 10,
    idleTimeoutMillis: 30000,
    ssl: isInternal ? false : { rejectUnauthorized: true },
  })

  pool.on('error', () => console.warn('Falha de conexão no espelho opcional.'))
  let pgStatus = 'connecting'
  let lastSyncAt = null
  let syncing = false

  async function init() {
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS pg_players (
          id INTEGER PRIMARY KEY,
          name TEXT,
          avatar INTEGER DEFAULT 0,
          login TEXT,
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS pg_scores (
          match_id TEXT NOT NULL,
          player INTEGER NOT NULL,
          game TEXT,
          outcome TEXT,
          points INTEGER,
          stamp BIGINT,
          PRIMARY KEY (match_id, player)
        );
        CREATE TABLE IF NOT EXISTS pg_ledger (
          id TEXT PRIMARY KEY,
          player INTEGER NOT NULL,
          amount INTEGER NOT NULL,
          label TEXT NOT NULL,
          stamp BIGINT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS pg_daily_bonus (
          player INTEGER PRIMARY KEY,
          streak INTEGER NOT NULL DEFAULT 0,
          last_day TEXT NOT NULL DEFAULT ''
        );
      `)
      pgStatus = 'connected'
      console.log('PostgreSQL conectado e tabelas sincronizadas')
      await syncNow()
    } catch (err) {
      pgStatus = 'error'
      console.error('PostgreSQL erro na inicialização:', err.message)
    }
  }

  async function syncNow() {
    if (syncing || pgStatus !== 'connected') return
    syncing = true
    try {
      const players = all('SELECT id, name, avatar FROM players')
      for (const p of players) {
        await pool.query(
          `INSERT INTO pg_players (id, name, avatar, login, updated_at)
           VALUES ($1, $2, $3, $4, NOW())
           ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name, avatar=EXCLUDED.avatar, login=EXCLUDED.login, updated_at=NOW()`,
          [p.id, p.name, p.avatar, null],
        )
      }
      const scores = all(
        'SELECT match, player, game, outcome, points, stamp FROM scores ORDER BY stamp DESC LIMIT 500',
      )
      for (const s of scores) {
        await pool.query(
          `INSERT INTO pg_scores (match_id, player, game, outcome, points, stamp)
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT (match_id, player) DO NOTHING`,
          [s.match, s.player, s.game, s.outcome, s.points, s.stamp],
        )
      }
      const ledger = all(
        'SELECT id, player, amount, label, stamp FROM demo_ledger ORDER BY stamp DESC LIMIT 500',
      )
      for (const l of ledger) {
        await pool.query(
          `INSERT INTO pg_ledger (id, player, amount, label, stamp)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (id) DO NOTHING`,
          [l.id, l.player, l.amount, l.label, l.stamp],
        )
      }
      const bonuses = all('SELECT player, streak, last_day FROM daily_bonus')
      for (const b of bonuses) {
        await pool.query(
          `INSERT INTO pg_daily_bonus (player, streak, last_day)
           VALUES ($1, $2, $3)
           ON CONFLICT (player) DO UPDATE SET streak=EXCLUDED.streak, last_day=EXCLUDED.last_day`,
          [b.player, b.streak, b.last_day],
        )
      }
      lastSyncAt = new Date().toISOString()
    } catch (err) {
      console.error('PostgreSQL sync erro:', err.message)
    } finally {
      syncing = false
    }
  }

  init()
  const timer = setInterval(syncNow, 60000)
  timer.unref()

  return {
    status: () => ({ postgres: pgStatus, lastSyncAt }),
    syncNow,
    close: async () => {
      clearInterval(timer)
      await syncNow()
      await pool.end()
    },
  }
}
