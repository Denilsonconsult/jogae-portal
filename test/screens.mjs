import { chromium } from 'playwright'
import { existsSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('tests-output', { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
})
const widths = process.argv.slice(2).map(Number)
for (const width of widths.length ? widths : [1440, 1152, 900, 390]) {
  const page = await browser.newPage({ viewport: { width, height: width > 1100 ? 960 : 880 } })
  page.on('pageerror', (e) => console.error(e))
  await page.goto(process.env.BASE_URL || 'http://127.0.0.1:3000', { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  assert.equal(await page.evaluate(() => document.body.scrollWidth), width)
  console.log('✓', width)
  await page.screenshot({ path: 'tests-output/screen' + width + '.png' })
  await page.close()
}
await browser.close()
