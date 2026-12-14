// node preview/reference.mjs [name ...]
// Writes handoff/reference/<Board>[--<state>].jpg: every artboard and every value of its enum tweaks,
// rendered through the stand-in host at the board's design size. Needs Playwright (NODE_PATH=$(npm root -g)).
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import { start } from './serve.mjs'
const { chromium } = createRequire(import.meta.url)('playwright')
const only = process.argv.slice(2)
const base = path.resolve(import.meta.dirname, '..')
const root = path.join(base, process.env.LMM_OUT || 'out', 'project')
const outDir = path.join(base, 'handoff', 'reference')
fs.mkdirSync(outDir, { recursive: true })
if (!only.length) for (const f of fs.readdirSync(outDir)) if (f.endsWith('.jpg')) fs.rmSync(path.join(outDir, f))
const canvas = JSON.parse(fs.readFileSync(path.join(root, 'canvas.json'), 'utf8'))
export const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase()
const jobs = []
for (const file of canvas.order) {
  const name = file.replace(/\.dc\.html$/, '')
  if (only.length && !only.includes(name)) continue
  const b = canvas.boards[file]
  const m = fs.readFileSync(path.join(root, file), 'utf8').match(/data-props='([^']*)'/)
  const props = m ? JSON.parse(m[1].replace(/&#39;/g, "'").replace(/&amp;/g, '&')) : {}
  jobs.push({ name, w: b.w, h: b.h, q: '', out: `${name}.jpg` })
  for (const [key, def] of Object.entries(props)) if (def.editor === 'enum') for (const o of def.options) if (o !== def.default) jobs.push({ name, w: b.w, h: b.h, q: `?${encodeURIComponent(key)}=${encodeURIComponent(o)}`, out: `${name}--${slug(o)}.jpg` })
}
const { server, url } = await start()
const browser = await chromium.launch()
const queue = jobs.slice()
await Promise.all(Array.from({ length: 4 }, async () => {
  while (queue.length) {
    const j = queue.shift()
    const page = await browser.newPage({ viewport: { width: j.w, height: j.h }, deviceScaleFactor: 1 })
    await page.goto(`${url}/${j.name}.dc.html${j.q}`)
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(400)
    await page.screenshot({ path: path.join(outDir, j.out), type: 'jpeg', quality: 78 })
    await page.close()
  }
}))
await browser.close()
server.close()
console.log(`wrote ${jobs.length} reference images to handoff/reference`)
