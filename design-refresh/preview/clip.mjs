// node preview/clip.mjs <outFile> <name[?query]> <x,y,w,h> [scale] [WxH]
// A zoomed crop of one artboard, for close inspection.
import { createRequire } from 'node:module'
import { start } from './serve.mjs'
const { chromium } = createRequire(import.meta.url)('playwright')
const [outFile, item, clip, scale = '2', vp = '1440x900'] = process.argv.slice(2)
const [x, y, width, height] = clip.split(',').map(Number)
const [w, h] = vp.split('x').map(Number)
const { server, url } = await start()
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: +scale })
page.on('pageerror', (e) => console.log('[pageerror]', e.message))
await page.goto(`${url}/${item.replace('?', '.dc.html?').replace(/^([^?]+)$/, '$1.dc.html')}`)
await page.evaluate(() => document.fonts.ready)
await page.waitForTimeout(350)
await page.screenshot({ path: outFile, clip: { x, y, width, height } })
await browser.close()
server.close()
