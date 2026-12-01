// Captures the real public website home hero (okurmen-public-website, Vite on 127.0.0.1:5174).
// Backend calls are blocked so the page renders its own static copy only.
import { createRequire } from 'node:module'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const { chromium } = require('/opt/node-tools/node_modules/playwright/index.js')
const here = dirname(fileURLToPath(import.meta.url))
const OUT = join(here, '..', 'public', 'shots')

const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] })
const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1, locale: 'ru-RU' })
await ctx.route('**/*', (route) => {
  const u = route.request().url()
  if (u.startsWith('http://127.0.0.1:5174')) return route.continue()
  return route.abort()
})
const page = await ctx.newPage()
await page.goto('http://127.0.0.1:5174/', { waitUntil: 'domcontentloaded' })
await page.waitForTimeout(2500)
await page.screenshot({ path: join(OUT, 'site-hero.png'), clip: { x: 0, y: 0, width: 1920, height: 830 } })
await browser.close()
console.log('public hero captured')
