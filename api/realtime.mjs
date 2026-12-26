import { WebSocketServer } from 'ws'
import Redis from 'ioredis'

const CHANNEL = 'jogae:rt:v1'

export function setupRealtime({ server }) {
  const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 16 * 1024 })
  let redisStatus = process.env.REDIS_URL ? 'connecting' : 'disabled'
  let pub = null
  let sub = null

  function localEmit(raw) {
    for (const ws of wss.clients) {
      if (ws.readyState === 1) ws.send(raw)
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
      if (channel === CHANNEL) localEmit(message)
    })
  }

  wss.on('connection', (ws) => {
    ws.isAlive = true
    ws.on('pong', () => {
      ws.isAlive = true
    })
    ws.on('message', (buf) => {
      try {
        const msg = JSON.parse(String(buf))
        if (msg?.type === 'ping') ws.send(JSON.stringify({ type: 'pong', ts: Date.now() }))
      } catch {}
    })
    ws.send(JSON.stringify({ type: 'hello', ts: Date.now(), redis: redisStatus }))
  })

  // Self-healing heartbeat: terminate stale sockets every 30s
  const hb = setInterval(() => {
    for (const ws of wss.clients) {
      if (!ws.isAlive) {
        ws.terminate()
        continue
      }
      ws.isAlive = false
      ws.ping()
    }
  }, 30000)
  hb.unref()

  function broadcast(type, payload = {}) {
    const raw = JSON.stringify({ type, payload, ts: Date.now() })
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
    wss.close()
    pub?.disconnect()
    sub?.disconnect()
  }

  return { broadcast, status, close }
}
