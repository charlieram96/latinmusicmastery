// node preview/shoot.mjs <outDir> name[?query][@WxH] ...
// Screenshots artboards through the stand-in host and reports overflow and console errors.
import { createRequire } from 'node:module'
import fs from 'node:fs'
import { start } from './serve.mjs'
const { chromium } = createRequire(import.meta.url)('playwright')
const [outDir, ...items] = process.argv.slice(2)
fs.mkdirSync(outDir, { recursive: true })
const { server, url } = await start()
const browser = await chromium.launch()
for (const it of items) {
  const m = it.match(/^([^?@]+)(\?[^@]*)?(?:@(\d+)x(\d+))?$/)
  const [, name, q = '', w = '1440', h = '900'] = m
  const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 })
  page.on('console', (msg) => { if (msg.type() === 'error') console.log('[console]', name, msg.text()) })
  page.on('pageerror', (e) => console.log('[pageerror]', name, e.message))
  await page.goto(`${url}/${name}.dc.html${q}`)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(350)
  const tag = q ? '-' + q.replace(/[^a-z0-9]+/gi, '') : ''
  await page.screenshot({ path: `${outDir}/${name}${tag}${w !== '1440' || h !== '900' ? '-' + w + 'x' + h : ''}.png`, fullPage: false })
  const over = await page.evaluate(() => { const r = document.querySelector('.lmm'); return r ? [r.scrollWidth, r.clientWidth, document.documentElement.scrollHeight] : null })
  console.log(name + tag, 'root', over)
  await page.close()
}
await browser.close()
server.close()
