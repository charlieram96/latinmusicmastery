// Static stand-in for the canvas host: serves out/project, the stand-in support.js and the two uploaded blobs.
// `node preview/serve.mjs` listens on 4780; the screenshot scripts import start() and use a free port.
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
const root = path.resolve(import.meta.dirname, '..')
const blobs = { '8a54413b9e675d3ee91deee1ae24baf8': 'assets/lmm-wordmark.png', 'e3dd2f7d4ccb96531c4c6ef84b63e197': 'assets/bravura.woff2' }
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json' }
// The list of every artboard, grouped by canvas row, with a link per state (enum tweak) and per theme.
function index() {
  const dir = path.join(root, process.env.LMM_OUT || 'out', 'project')
  let canvas
  try { canvas = JSON.parse(fs.readFileSync(path.join(dir, 'canvas.json'), 'utf8')) } catch { return '<p>Run <code>node design-refresh/build.mjs</code> first.</p>' }
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
  const rows = Object.values(canvas.notes).sort((a, b) => a.y - b.y)
  const out = rows.map((row) => {
    const boards = canvas.order.filter((f) => canvas.boards[f].y === row.y + 260)
    return `<h2>${esc(row.text)}</h2><ul>` + boards.map((f) => {
      const b = canvas.boards[f]
      const m = fs.readFileSync(path.join(dir, f), 'utf8').match(/data-props='([^']*)'/)
      const props = m ? JSON.parse(m[1].replace(/&#39;/g, "'").replace(/&amp;/g, '&')) : {}
      const states = Object.entries(props).filter(([, d]) => d.editor === 'enum').flatMap(([k, d]) => d.options.map((o) => `<a href="/${f}?${encodeURIComponent(k)}=${encodeURIComponent(o)}">${esc(o)}</a>`))
      const other = `<a href="/${f}?noche=${props.noche && props.noche.default ? 'false' : 'true'}">${props.noche && props.noche.default ? 'day' : 'night'}</a>`
      return `<li><a href="/${f}"><b>${esc(f.replace('.dc.html', ''))}</b></a> · ${esc(b.title || '')} · ${b.w}×${b.h}${b.expand ? ' (fluid page)' : ' (fixed size)'}<br><small>${[...states, other].join(' · ')}</small></li>`
    }).join('') + '</ul>'
  }).join('')
  return `<!doctype html><meta charset="utf-8"><title>LMM course design · artboards</title><style>body{font:15px/1.5 system-ui,sans-serif;max-width:980px;margin:32px auto;padding:0 20px;color:#1f1a16}h2{font-size:17px;margin:28px 0 8px}li{margin:6px 0}small a{margin-right:2px}a{color:#a94c0a}</style><h1>LMM course design · artboards</h1><p>Each link opens one artboard in this local stand-in of the canvas runtime. Fluid pages follow the browser window (design size 1440×900); fixed boards keep their own size. State links set the board's tweak; the last link flips day and night.</p>${out}`
}
export function start(port = 0) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const u = new URL(req.url, 'http://x')
      if (u.pathname === '/') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }); res.end(index()); return }
      let file
      if (u.pathname.startsWith('/_blob/')) file = path.join(root, blobs[u.pathname.slice(7)] || 'nope')
      else if (u.pathname.endsWith('/support.js')) file = path.join(root, 'preview/support.js')
      else file = path.join(root, process.env.LMM_OUT || 'out', 'project', decodeURIComponent(u.pathname))
      fs.readFile(file, (err, buf) => {
        if (err) { res.writeHead(404); res.end('not found'); return }
        res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' })
        res.end(buf)
      })
    })
    server.listen(port, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}` }))
  })
}
if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) start(4780).then(({ url }) => console.log('preview on', url))
