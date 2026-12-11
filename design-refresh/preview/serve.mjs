// Static stand-in for the canvas host: serves out/project, the stand-in support.js and the two uploaded blobs.
// `node preview/serve.mjs` listens on 4780; the screenshot scripts import start() and use a free port.
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
const root = path.resolve(import.meta.dirname, '..')
const blobs = { '8a54413b9e675d3ee91deee1ae24baf8': 'assets/lmm-wordmark.png', 'e3dd2f7d4ccb96531c4c6ef84b63e197': 'assets/bravura.woff2' }
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json' }
export function start(port = 0) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const u = new URL(req.url, 'http://x')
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
