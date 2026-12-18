#!/usr/bin/env node
/*
 * Deterministic frame renderer for the Solfeo promo composition.
 * Serves ../comp over a local static server, seeks the composition frame by frame with
 * window.__seek(seconds) and captures lossless PNG frames in parallel browser pages.
 *
 *   node render/render.cjs --out <dir> [--fps 60] [--from 0] [--to <dur>] [--workers 3]
 *                          [--scale 1] [--still 12.5,30] [--jpeg 0] [--resume] [--cues audio/cues.json]
 */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const args = Object.fromEntries(process.argv.slice(2).join(' ').split('--').filter(Boolean).map(s => { const [k, ...v] = s.trim().split(/\s+/); return [k, v.join(' ') || '1']; }));
const ROOT = path.resolve(__dirname, '..', 'comp');
const OUT = path.resolve(args.out || path.join(__dirname, '..', 'frames'));
const FPS = Number(args.fps || 60), WORKERS = Number(args.workers || 3), SCALE = Number(args.scale || 1);
const W = 1080, H = 1920;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.mp4': 'video/mp4' };

const server = http.createServer((req, res) => {
  const file = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end('not found'); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(file).pipe(res);
});

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}/index.html?render=1`;
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ['--disable-lcd-text', '--font-render-hinting=none', '--force-color-profile=srgb', '--disable-gpu-vsync', '--disable-checker-imaging'] });
  const open = async () => {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE });
    const page = await ctx.newPage();
    page.on('pageerror', e => console.error('[pageerror]', e.message));
    page.on('console', m => { if (m.type() === 'error') console.error('[console]', m.text()); });
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForFunction('window.__ready === true', null, { timeout: 120000 });
    const cdp = await ctx.newCDPSession(page);
    return { page, cdp };
  };
  const shoot = async ({ page, cdp }, t, file) => {
    await page.evaluate(tt => window.__seek(tt), t);
    const jpeg = Number(args.jpeg || 0);
    const { data } = await cdp.send('Page.captureScreenshot', jpeg ? { format: 'jpeg', quality: jpeg, optimizeForSpeed: true } : { format: 'png', optimizeForSpeed: true });
    fs.writeFileSync(file, Buffer.from(data, 'base64'));
  };

  if (args.cues) { // export the sound cue sheet declared by the scenes
    const w = await open();
    fs.writeFileSync(path.resolve(args.cues), JSON.stringify(await w.page.evaluate('window.__cues()'), null, 1));
    console.log('cues ->', path.resolve(args.cues));
    await browser.close(); server.close(); return;
  }

  if (args.still) { // review stills at specific times
    const w = await open();
    for (const s of String(args.still).split(',').map(Number)) {
      const f = path.join(OUT, `still_${s.toFixed(3).padStart(7, '0')}.${Number(args.jpeg || 0) ? 'jpg' : 'png'}`);
      await shoot(w, s, f); console.log(f);
    }
    await browser.close(); server.close(); return;
  }

  const first = await open();
  const duration = await first.page.evaluate('window.__duration');
  const from = Math.round(Number(args.from || 0) * FPS), to = Math.round(Number(args.to || duration) * FPS);
  const frames = []; for (let i = from; i < to; i++) frames.push(i);
  const todo = frames.filter(i => !args.resume || !fs.existsSync(path.join(OUT, `f_${String(i).padStart(5, '0')}.png`)));
  console.log(`duration ${duration}s, frames ${from}..${to - 1} (${todo.length} to render) @${FPS}fps, ${WORKERS} workers`);
  const t0 = Date.now(); let done = 0;
  // contiguous chunks per worker keep temporal effects cheap to seek
  const per = Math.ceil(todo.length / WORKERS);
  await Promise.all(Array.from({ length: WORKERS }, async (_, w) => {
    const mine = todo.slice(w * per, (w + 1) * per); if (!mine.length) return;
    const worker = w === 0 ? first : await open();
    for (const i of mine) {
      await shoot(worker, i / FPS, path.join(OUT, `f_${String(i).padStart(5, '0')}.png`));
      if (++done % 120 === 0) console.log(`${done}/${todo.length} frames  ${(done / ((Date.now() - t0) / 1000)).toFixed(1)} fps`);
    }
  }));
  console.log(`rendered ${done} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
