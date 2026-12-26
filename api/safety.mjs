import { createHash } from 'node:crypto'
export const digest = (s) => createHash('sha256').update(s).digest('hex')
export function safeHeaders(req, res, next) {
  const embed = process.env.CODEX_PREVIEW_HOST
    ? ' https://chatgpt.com https://*.chatgpt.com https://*.chatgpt.site'
    : ''
  const secure = req.secure || req.headers['x-forwarded-proto'] === 'https'
  if (secure) res.set('Strict-Transport-Security', 'max-age=31536000')
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'Content-Security-Policy':
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' ws: wss:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'" +
      embed,
  })
  next()
}
export function guard({ check, limit }) {
  return (req, res, next) => {
    res.set('Cache-Control', 'no-store')
    limit('ip:' + req.ip, 1600)
    check(req.method === 'GET' || req.method === 'POST', 'Método não permitido.', 405)
    const site = req.get('sec-fetch-site')
    check(!site || site === 'same-origin' || site === 'none', 'Origem recusada.', 403)
    if (req.method === 'POST') {
      const origin = req.get('origin')
      if (origin) {
        let from
        try {
          from = new URL(origin)
        } catch {}
        check(
          from &&
            ['http:', 'https:'].includes(from.protocol) &&
            (from.host === req.get('host') ||
              (process.env.PUBLIC_ORIGIN && origin === process.env.PUBLIC_ORIGIN) ||
              (process.env.CODEX_PREVIEW_HOST && origin === 'https://' + process.env.CODEX_PREVIEW_HOST)),
          'Origem recusada.',
          403,
        )
      }
      check(req.is('application/json') && req.get('x-jogae') === '1', 'Requisição inválida.', 403)
    }
    next()
  }
}
