// Geração opcional das 32 bases WebP com ImageMagick, a partir das quatro artes originais.
import { mkdirSync, copyFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { BODY_TYPES, SKIN_TONES } from '../src/avatar-catalog.mjs'
import { applySkinTone } from '../src/ebony.mjs'

const destination = 'public/art/modular/bodies'
const convert = process.env.IMAGEMAGICK || 'convert'
mkdirSync(destination, { recursive: true })
for (const body of BODY_TYPES) {
  const original = 'public' + body.img
  const bytes = execFileSync(convert, [original, '-depth', '8', 'rgba:-'])
  if (bytes.length !== 420 * 620 * 4) throw new Error('Base inválida em ' + original)
  for (const skin of SKIN_TONES) {
    const path = destination + '/' + body.id + '_' + skin.id + '.webp'
    if (skin.id === 'skin_3') {
      copyFileSync(original, path)
      continue
    }
    const pixels = new Uint8ClampedArray(bytes)
    applySkinTone(pixels, 420, body.metrics, skin)
    execFileSync(
      convert,
      [
        '-size',
        '420x620',
        '-depth',
        '8',
        'rgba:-',
        '-define',
        'webp:lossless=true',
        '-quality',
        '100',
        '-define',
        'webp:exact=true',
        path,
      ],
      { input: pixels },
    )
  }
}
