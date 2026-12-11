// node preview/audit.mjs [--shots <dir>] [--sizes 1440x900,1280x800,1100x700] [name ...]
// Opens every artboard of the built canvas (and every value of its enum tweaks) through the stand-in
// host and reports what a person would see as broken: overflow of the frame, controls or text cut
// by a clipping parent, text cut without an ellipsis, and console or page errors.
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import { start } from './serve.mjs'
const { chromium } = createRequire(import.meta.url)('playwright')

const args = process.argv.slice(2)
const opt = (name, fallback) => { const i = args.indexOf(name); if (i < 0) return fallback; const v = args[i + 1]; args.splice(i, 2); return v }
const shots = opt('--shots', null)
const sizes = opt('--sizes', '1440x900,1280x800,1100x700').split(',').map((s) => s.split('x').map(Number))
const only = args

const root = path.resolve(import.meta.dirname, '..', process.env.LMM_OUT || 'out', 'project')
const canvas = JSON.parse(fs.readFileSync(path.join(root, 'canvas.json'), 'utf8'))
const jobs = []
for (const file of canvas.order) {
  const name = file.replace(/\.dc\.html$/, '')
  if (only.length && !only.includes(name)) continue
  const board = canvas.boards[file]
  const html = fs.readFileSync(path.join(root, file), 'utf8')
  const m = html.match(/data-props='([^']*)'/)
  const props = m ? JSON.parse(m[1]) : {}
  const states = [null]
  for (const [key, def] of Object.entries(props)) if (def.editor === 'enum') for (const o of def.options) if (o !== def.default) states.push([key, o])
  const fluid = board.expand === 'fill'
  for (const [w, h] of fluid ? sizes : [[board.w, board.h]]) for (const st of states) jobs.push({ name, w, h, st, fluid })
}

const check = (fluid) => {
  const out = []
  const vw = innerWidth, vh = innerHeight
  const el0 = document.querySelector('.lmm')
  if (!el0) return ['no .lmm root']
  if (el0.scrollWidth > el0.clientWidth + 1) out.push(`root wider than the frame: ${el0.scrollWidth} > ${el0.clientWidth}`)
  if (fluid && document.documentElement.scrollHeight > vh + 1) out.push(`document taller than the frame: ${document.documentElement.scrollHeight} > ${vh}`)
  const label = (el) => (el.getAttribute('aria-label') || el.textContent || el.tagName).replace(/\s+/g, ' ').trim().slice(0, 46)
  const shown = (el) => { const s = getComputedStyle(el); if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity === 0) return false; const r = el.getBoundingClientRect(); return r.width > 0.5 && r.height > 0.5 }
  // How much of `el` is cut by clipping ancestors that cannot be scrolled (px per side), or null when a scroller holds it.
  const cut = (el) => {
    const r = el.getBoundingClientRect()
    let l = r.left, t = r.top, rt = r.right, b = r.bottom, scrollX = false, scrollY = false
    for (let p = el.parentElement; p; p = p.parentElement) {
      const s = getComputedStyle(p)
      if (/(auto|scroll)/.test(s.overflowX)) scrollX = true
      if (/(auto|scroll)/.test(s.overflowY) || p.hasAttribute('data-shown-scrolled')) scrollY = true
      const cx = /(hidden|clip)/.test(s.overflowX), cy = /(hidden|clip)/.test(s.overflowY)
      if (!cx && !cy) continue
      const pr = p.getBoundingClientRect()
      if (cx && !scrollX) { l = Math.max(l, pr.left); rt = Math.min(rt, pr.right) }
      if (cy && !scrollY) { t = Math.max(t, pr.top); b = Math.min(b, pr.bottom) }
    }
    if (!scrollX) { l = Math.max(l, 0); rt = Math.min(rt, vw) }
    if (!scrollY && fluid) { t = Math.max(t, 0); b = Math.min(b, vh) }
    const lost = [Math.round(l - r.left), Math.round(t - r.top), Math.round(r.right - rt), Math.round(r.bottom - b)]
    return lost.some((n) => n > 2) ? lost : null
  }
  const seen = new Set()
  const add = (msg) => { if (!seen.has(msg)) { seen.add(msg); out.push(msg) } }
  for (const el of el0.querySelectorAll('a,button,input,select,textarea,[tabindex]')) {
    if (!shown(el) || el.closest('[aria-hidden="true"]')) continue
    const c = cut(el)
    if (c) add(`control cut [l,t,r,b]=${c}: "${label(el)}"`)
  }
  for (const el of el0.querySelectorAll('*')) {
    if (!shown(el) || el.closest('[aria-hidden="true"]') || el.closest('svg')) continue
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
    if (!own) continue
    const s = getComputedStyle(el)
    if (s.display === 'inline') continue
    if (el.clientWidth <= 1 && el.clientHeight <= 1) continue // text kept for screen readers only
    const clamp = s.webkitLineClamp && s.webkitLineClamp !== 'none'
    if (el.scrollWidth > el.clientWidth + 1 && s.textOverflow !== 'ellipsis' && !clamp && !/(auto|scroll)/.test(s.overflowX)) {
      // measure the text itself: scrollWidth also counts decorations positioned outside the box
      const box = el.getBoundingClientRect()
      const spill = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).some((n) => { const r = document.createRange(); r.selectNodeContents(n); const t = r.getBoundingClientRect(); return t.right > box.right + 1 || t.left < box.left - 1 })
      if (spill) add(`text wider than its box (${el.scrollWidth} > ${el.clientWidth}, overflow ${s.overflowX}): "${label(el)}"`)
    }
    if (el.scrollHeight > el.clientHeight + 3 && /(hidden|clip)/.test(s.overflowY) && !clamp) add(`text taller than its box (${el.scrollHeight} > ${el.clientHeight}): "${label(el)}"`)
    const c = cut(el)
    if (c) add(`text cut [l,t,r,b]=${c}: "${label(el)}"`)
  }
  return out
}

const { server, url } = await start()
const browser = await chromium.launch()
let bad = 0, done = 0
const lines = []
async function run(job) {
  const { name, w, h, st, fluid } = job
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })
  const errs = []
  page.on('console', (msg) => { if (msg.type() === 'error') errs.push('console: ' + msg.text().slice(0, 160)) })
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message.slice(0, 160)))
  const q = st ? `?${encodeURIComponent(st[0])}=${encodeURIComponent(st[1])}` : ''
  await page.goto(`${url}/${name}.dc.html${q}`)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(350)
  const issues = [...errs, ...(await page.evaluate(check, fluid))]
  const tag = `${name}${st ? ` [${st[1]}]` : ''} @${w}x${h}`
  if (shots) {
    const dir = path.join(shots, `${w}x${h}`)
    fs.mkdirSync(dir, { recursive: true })
    await page.screenshot({ path: path.join(dir, `${name}${st ? '-' + st[1].replace(/[^a-z0-9áéíóúñ]+/gi, '_') : ''}.png`) })
  }
  await page.close()
  done++
  if (issues.length) { bad++; lines.push(`✗ ${tag}\n${issues.slice(0, 12).map((i) => '    ' + i).join('\n')}${issues.length > 12 ? `\n    … ${issues.length - 12} more` : ''}`) }
}
const queue = jobs.slice()
await Promise.all(Array.from({ length: 5 }, async () => { while (queue.length) await run(queue.shift()) }))
await browser.close()
server.close()
console.log(lines.sort().join('\n'))
console.log(`\naudited ${done} views of ${new Set(jobs.map((j) => j.name)).size} boards · ${bad} with findings`)
