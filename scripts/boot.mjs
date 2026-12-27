// Railway mounts its volume after the image has been built. Limit ownership changes
// to the app's own directory and SQLite files, then drop root before starting HTTP.
import { lstatSync, chownSync, mkdirSync } from 'node:fs'
if (process.getuid?.() === 0) {
  if (process.env.DB_PATH === '/data/jogae.sqlite') {
    mkdirSync('/data', { recursive: true, mode: 0o700 })
    if (!lstatSync('/data').isDirectory()) throw Error('Volume /data inválido.')
    chownSync('/data', 1000, 1000)
    for (const suffix of ['', '-wal', '-shm', '-journal']) {
      const file = '/data/jogae.sqlite' + suffix
      if (lstatSync(file, { throwIfNoEntry: false })?.isFile()) chownSync(file, 1000, 1000)
    }
  }
  process.setgroups([])
  process.setgid(1000)
  process.setuid(1000)
}
process.umask(0o077)
await import('../server.mjs')
