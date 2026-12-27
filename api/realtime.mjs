import { digest } from './safety.mjs'
import { WebSocketServer } from 'ws'
import Redis from 'ioredis'

const CHANNEL = 'jogae:rt:v1'

export function setupRealtime({ server, valid }) {
  const wss = new WebSocketServer({
    server,
    path: '/api/ws',
    maxPayload: 512,
    perMessageDeflate: false,
    verifyClient: ({ origin, req }) => {
      try {
        const url = new URL(origin)
        if (
          !['http:', 'https:'].includes(url.protocol) ||
          !(
            url.host === req.headers.host ||
            origin === process.env.PUBLIC_ORIGIN ||
            origin === 'https://' + process.env.CODEX_PREVIEW_HOST
          )
        )
          return false
        const sid = req.headers.cookie?.match(/(?:^|; *)jogae_id=([\w-]+)/)?.[1]
        if (!sid || wss.clients.size >= 1500) return false
        req.sessionKey = digest(sid)
        let n = 0
        for (const peer of wss.clients) if (peer.key === req.sessionKey && ++n >= 8) return false
        return !!valid(req.sessionKey)
      } catch {
        return false
      }
    },
  })
  let redisStatus = process.env.REDIS_URL ? 'connecting' : 'disabled'
  let pub = null
  let sub = null

  function localEmit(raw) {
    for (const ws of wss.clients) {
      if (ws.readyState === 1 && ws.bufferedAmount < 16384) ws.send(raw)
    }
  }

  if (process.env.REDIS_URL) {
    const opts = {
      maxRetriesPerRequest: 3,
      retryStrategy: (times) => Math.min(times * 500, 5000),
      enableReadyCheck: true,
    }
    pub = new Redis(process.env.REDIS_URL, opts)
    sub = new Redis(process.env.REDIS_URL, opts)

    pub.on('ready', () => {
      redisStatus = 'connected'
      console.log('Redis conectado (Pub/Sub ativo)')
    })
    pub.on('error', (err) => {
      redisStatus = 'error'
      console.error('Redis pub erro:', err.message)
    })
    sub.on('ready', () => {
      sub.subscribe(CHANNEL).catch((err) => console.error('Redis subscribe erro:', err.message))
    })
    sub.on('error', (err) => {
      console.error('Redis sub erro:', err.message)
    })
    sub.on('message', (channel, message) => {
      if (channel !== CHANNEL) return
      try {
        const { type, payload } = JSON.parse(message)
        const raw = safeEvent(type, payload)
        if (raw) localEmit(raw)
      } catch {}
    })
  }

  wss.on('connection', (ws, req) => {
    ws.key = req.sessionKey
    ws.on('error', () => ws.terminate())
    ws.isAlive = true
    ws.on('pong', () => {
      ws.isAlive = true
    })
    ws.on('message', () => ws.close(1008))
  })

  // Self-healing heartbeat: terminate stale sockets every 30s
  const hb = setInterval(() => {
    for (const ws of wss.clients) {
      if (!ws.isAlive || !valid(ws.key)) {
        ws.terminate()
        continue
      }
      ws.isAlive = false
      ws.ping()
    }
  }, 30000)
  hb.unref()

  // Events invalidate a public list. Contents and permissions are fetched via the authenticated API.
  function safeEvent(type, payload) {
    if (
      !['chat:message', 'tables:update'].includes(type) ||
      typeof payload?.hall !== 'string' ||
      !/^[a-z-]{1,32}$/.test(payload.hall)
    )
      return null
    return JSON.stringify({ type, payload: { hall: payload.hall } })
  }
  function broadcast(type, payload = {}) {
    const raw = safeEvent(type, payload)
    if (!raw) return
    if (pub && redisStatus === 'connected') {
      pub.publish(CHANNEL, raw).catch(() => localEmit(raw))
    } else {
      localEmit(raw)
    }
  }

  function status() {
    return {
      wsClients: wss.clients.size,
      redis: redisStatus,
    }
  }

  function close() {
    clearInterval(hb)
    for (const ws of wss.clients) ws.terminate()
    wss.close()
    pub?.disconnect()
    sub?.disconnect()
  }

  return { broadcast, status, close }
}
