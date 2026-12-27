import { DatabaseSync, backup } from 'node:sqlite'
import { chmodSync, mkdirSync } from 'node:fs'
import { resolve, dirname, join } from 'node:path'
import { randomUUID } from 'node:crypto'
process.umask(0o077)
const source = resolve(
  process.env.DB_PATH || join(process.env.RAILWAY_VOLUME_MOUNT_PATH || 'data', 'jogae.sqlite'),
)
const folder = resolve(process.argv[2] || join(dirname(source), 'backups'))
const db = new DatabaseSync(source, { readOnly: true })
mkdirSync(folder, { recursive: true, mode: 0o700 })
const dest = join(
  folder,
  'jogae-' + new Date().toISOString().replace(/[:.]/g, '-') + '-' + randomUUID().slice(0, 8) + '.sqlite',
)
try {
  if (!db.prepare("SELECT 1 FROM sqlite_schema WHERE name='players'").get())
    throw Error('Arquivo de origem inválido.')
  await backup(db, dest)
  chmodSync(dest, 0o600)
} finally {
  db.close()
}
const copy = new DatabaseSync(dest, { readOnly: true })
try {
  if (copy.prepare('PRAGMA integrity_check').get().integrity_check !== 'ok')
    throw Error('A cópia não passou na verificação de integridade.')
  console.log('Cópia verificada em ' + dest)
} finally {
  copy.close()
}
