// Shared tokens, icons and small markup helpers for every artboard.
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const require = createRequire(import.meta.url)
const lucideDir = path.join(path.dirname(require.resolve('lucide-react/package.json')), 'dist/esm/icons')

export const ASSET = {
  wordmark: '/_blob/8a54413b9e675d3ee91deee1ae24baf8',
  bravura: '/_blob/e3dd2f7d4ccb96531c4c6ef84b63e197',
}

export const FONTS =
  'https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Inter:wght@400;500;600;700&family=Montserrat:wght@600;700;800;900&family=Nunito:wght@600;700;800;900&display=swap'

// One token set, four themes. Brand values follow app/globals.css (Studio Amber) and app/learning-mode.css.
// Layout idea: a quiet app canvas (--bg) carries the menu; the activity lives on one raised stage (--surface).
export const TOKENS = `
.lmm{--bg:#F4EFE8;--rail:#EEE8DF;--surface:#FFFEFC;--raised:#FFFFFF;--sunken:#F7F3EE;--well:#F0EBE4;
--ink:#1F1A16;--ink2:#5B514A;--ink3:#72675D;--line:#E5DDD3;--line2:#EFE9E1;
--primary:#EC7A13;--primary-hi:#F7953A;--primary-deep:#B8530F;--primary-text:#A94C0A;--on-primary:#20130A;--tint:#FDF0E2;--tint2:#FBE3CB;--glow:rgba(236,122,19,.30);
--success:#1F7A45;--success-tint:#E4F3EA;--danger:#B3261E;--danger-tint:#FBE9E7;--gold:#8A5F0C;--gold-tint:#FBF1D9;--gold-line:#E9D29A;--info:#1E5FA8;--info-tint:#E6EFFA;
--ok-a:#24824B;--ok-b:#1F7A45;--ok-deep:#135230;--on-ok:#FFFFFF;--bad-a:#D0463C;--bad-b:#B3261E;--bad-deep:#7E1812;--on-bad:#FFFFFF;
--paper:#FFFEFC;--note:#1F1A16;--staff:#6B635C;--guide:#26705A;
--art-a:#FFF9F1;--art-b:#FBE5CB;--art-glow:rgba(236,122,19,.22);--art-ink:rgba(169,76,10,.09);
--shadow-sm:0 1px 2px rgba(58,38,18,.07);--shadow:0 1px 2px rgba(58,38,18,.05),0 10px 28px -14px rgba(58,38,18,.20);--shadow-lg:0 1px 2px rgba(58,38,18,.04),0 30px 60px -30px rgba(58,38,18,.28);
--r1:8px;--r2:12px;--r3:16px;--r4:22px;--head:'Montserrat',system-ui,sans-serif;--body:'Inter',system-ui,sans-serif;
font-family:var(--body);color:var(--ink);background:var(--bg);-webkit-font-smoothing:antialiased;color-scheme:light}
.lmm.dark{--bg:#0D0B0A;--rail:#090807;--surface:#161311;--raised:#1F1B17;--sunken:#110F0D;--well:#0B0A09;
--ink:#F4EFE9;--ink2:#B9AFA5;--ink3:#8E847B;--line:#2C2622;--line2:#221D1A;
--primary:#F28C28;--primary-hi:#FFA94F;--primary-deep:#9A5311;--primary-text:#F7A552;--on-primary:#1E1105;--tint:#2A1C0F;--tint2:#3D2812;--glow:rgba(242,140,40,.42);
--success:#5CC98A;--success-tint:#12261A;--danger:#F2877F;--danger-tint:#2C1513;--gold:#E3B455;--gold-tint:#2A2110;--gold-line:#5B4517;--info:#7DB4F0;--info-tint:#11202F;
--ok-a:#74D79D;--ok-b:#4CBF7E;--ok-deep:#1E7A48;--on-ok:#06210F;--bad-a:#F79A91;--bad-b:#EF7A70;--bad-deep:#9E332B;--on-bad:#2A0906;
--paper:#161311;--note:#FFFFFF;--staff:#C9C2BB;--guide:#83D6B4;
--art-a:#231910;--art-b:#12100E;--art-glow:rgba(242,140,40,.24);--art-ink:rgba(247,165,82,.09);
--shadow-sm:0 1px 2px rgba(0,0,0,.4);--shadow:0 1px 2px rgba(0,0,0,.3),0 12px 30px -14px rgba(0,0,0,.75);--shadow-lg:inset 0 1px 0 rgba(255,255,255,.035),0 30px 70px -30px rgba(0,0,0,.9);color-scheme:dark}
.lmm.kids{--bg:#E9F5EE;--rail:#DDEEE5;--surface:#FFFDF7;--raised:#FFFFFF;--sunken:#F1F8F2;--well:#E2F0E8;
--ink:#24314E;--ink2:#4B5874;--ink3:#5C6882;--line:#CADDD4;--line2:#DFEBE5;
--primary:#F98A0C;--primary-hi:#FFAA45;--primary-deep:#C2620A;--primary-text:#A8500A;--on-primary:#2B1703;--tint:#FFF0D9;--tint2:#FFE2B8;--glow:rgba(249,138,12,.30);
--violet:#6B4BB0;--violet-tint:#EEE7FB;--success:#1F7A45;--success-tint:#DFF3E6;--danger:#B3261E;--danger-tint:#FBE9E7;--gold:#8A5F06;--gold-tint:#FFF4CC;--gold-line:#E9C766;
--paper:#FFFDF7;--note:#24314E;--staff:#5D6A85;--guide:#2B8A6E;
--sky-a:#C9E9FF;--sky-b:#EDF9FF;--hill0:#DDF2CF;--hill1:#C3E7B1;--hill2:#A6D994;--hill-line:#7CBB68;--cloud:#FFFFFF;--cloud-line:#B3D1E8;--chunk:#C6DCD0;
--shadow-sm:0 3px 0 var(--chunk);--shadow:0 5px 0 var(--chunk);--shadow-lg:0 6px 0 var(--chunk);
--r1:14px;--r2:18px;--r3:24px;--r4:30px;--head:'Fredoka','Nunito',system-ui,sans-serif;--body:'Nunito',system-ui,sans-serif}
.lmm.kids.dark{--bg:#131732;--rail:#0E1127;--surface:#222748;--raised:#2B3157;--sunken:#1B2040;--well:#101328;
--ink:#F6EEDD;--ink2:#C6CAE2;--ink3:#9DA4C7;--line:#3B4272;--line2:#2D335A;
--primary:#FFA23A;--primary-hi:#FFBC66;--primary-deep:#B8660F;--primary-text:#FFB964;--on-primary:#2B1703;--tint:#3A2C1F;--tint2:#4A361F;--glow:rgba(255,162,58,.34);
--violet:#C3ACF5;--violet-tint:#2F2A55;--success:#6FD79B;--success-tint:#1C3A2C;--danger:#F2877F;--danger-tint:#3A1D22;--gold:#F2CF6B;--gold-tint:#3A3015;--gold-line:#6A5620;
--paper:#222748;--note:#FFFFFF;--staff:#C6CAE2;--guide:#8FE0C4;
--sky-a:#141939;--sky-b:#2A3166;--hill0:#2E3F68;--hill1:#273759;--hill2:#202D4B;--hill-line:#3C527A;--cloud:#2F3663;--cloud-line:#4C5591;--chunk:#0B0E22;color-scheme:dark}
`

export const BASE_CSS = `
body{margin:0}
@font-face{font-family:'Bravura';src:url(${ASSET.bravura}) format('woff2');font-display:block}
.lmm *{box-sizing:border-box}
.lmm button{font:inherit;color:inherit;cursor:pointer}
.lmm a{color:inherit;text-decoration:none}
.lmm .sm{font-family:'Bravura';font-weight:400;line-height:1}
.lmm :focus-visible{outline:3px solid var(--primary);outline-offset:2px}
.lmm .ghost,.lmm .row,.lmm .lift,.lmm .opt,.lmm .press{transition:background-color .15s,border-color .15s,color .15s,transform .15s,box-shadow .15s}
.lmm .ghost:hover{background:var(--sunken);color:var(--ink)}
.lmm .row:hover{background:var(--sunken)}
.lmm .lift:hover{transform:translateY(-2px)}
.lmm .opt:hover{border-color:var(--primary)}
.lmm .press:active{transform:translateY(2px)}
.lmm .link:hover{color:var(--primary-text)}
.lmm input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:20px;margin:0;background:transparent;cursor:pointer}
.lmm input[type=range]::-webkit-slider-runnable-track{height:6px;border-radius:99px;background:linear-gradient(to right,var(--primary) 0 var(--p,33.3%),var(--line) var(--p,33.3%) 100%)}
.lmm input[type=range]::-moz-range-track{height:6px;border-radius:99px;background:linear-gradient(to right,var(--primary) 0 var(--p,33.3%),var(--line) var(--p,33.3%) 100%)}
.lmm input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;margin-top:-5px;border-radius:50%;border:0;background:var(--primary);box-shadow:0 0 0 4px var(--surface),0 0 18px 2px var(--glow)}
.lmm input[type=range]::-moz-range-thumb{width:16px;height:16px;border-radius:50%;border:0;background:var(--primary);box-shadow:0 0 0 4px var(--surface)}
.lmm{--day:block;--night:none}
.lmm.dark{--day:none;--night:block}
.lmm .day-only{display:var(--day)!important}
.lmm .night-only{display:var(--night)!important}
@keyframes lmm-pulse{0%,100%{box-shadow:0 0 0 4px var(--tint2)}50%{box-shadow:0 0 0 7px var(--tint)}}
@keyframes lmm-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes lmm-bars{0%,100%{transform:scaleY(.45)}50%{transform:scaleY(1)}}
@media (prefers-reduced-motion:reduce){.lmm *{animation:none!important;transition:none!important}}
`

const cache = new Map()
async function load(name) {
  if (cache.has(name)) return cache.get(name)
  const mod = await import(pathToFileURL(path.join(lucideDir, name + '.js')).href)
  cache.set(name, mod.__iconNode)
  return mod.__iconNode
}

const CUSTOM = {
  // Pendulum metronome, drawn on the lucide 24px grid.
  metronome: [
    ['path', { d: 'M9 3h6l4 17a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z' }],
    ['path', { d: 'M12 17 17 5' }],
    ['path', { d: 'M6.5 16h11' }],
  ],
}

const NAMES = ['book-open', 'list-checks', 'pen-line', 'pencil', 'chevrons-left', 'chevrons-right', 'chevron-right', 'chevron-left', 'chevron-down', 'chevron-up', 'play', 'pause', 'rotate-ccw', 'headphones', 'sliders-horizontal', 'settings-2', 'sun', 'moon', 'languages', 'maximize', 'rainbow', 'star', 'check', 'lock', 'volume-2', 'audio-lines', 'repeat', 'x', 'arrow-right', 'arrow-left', 'panel-bottom-close', 'house', 'music', 'music-2', 'ear', 'eraser', 'undo-2', 'trophy', 'target', 'video', 'eye', 'captions', 'gauge', 'list', 'sparkles', 'drum', 'graduation-cap', 'award', 'lightbulb', 'mouse-pointer-click', 'paintbrush', 'info', 'trending-up', 'library', 'crown', 'users', 'audio-waveform', 'shield', 'settings', 'skip-back', 'circle-check', 'circle-x', 'search', 'puzzle', 'keyboard', 'map', 'layers', 'file-text', 'clock', 'hand', 'pointer', 'flag', 'corner-down-right', 'menu', 'ellipsis', 'grid-2x2', 'route', 'user-round', 'book-marked', 'tree-deciduous', 'volume-x', 'sprout', 'plus', 'door-open', 'sparkle', 'party-popper', 'heart', 'circle-help', 'medal', 'leaf', 'rotate-cw', 'panel-left-close', 'panel-left-open', 'smartphone', 'monitor', 'palette', 'type', 'component', 'shapes', 'circle-play', 'arrow-up', 'flower-2', 'bird', 'message-circle', 'circle-alert', 'badge-check', 'music-3', 'flame', 'message-square-text', 'download', 'columns-2', 'rows-2', 'picture-in-picture-2', 'arrow-left-right', 'zoom-in', 'zoom-out', 'bookmark', 'trash-2', 'send', 'smile-plus', 'thumbs-up', 'reply', 'bell', 'bell-off', 'minus', 'square', 'gamepad-2', 'mic', 'timer', 'camera', 'image', 'move', 'hand-metal', 'circle-dot', 'volume-1', 'scan-line', 'crosshair', 'calendar', 'chart-no-axes-column', 'external-link', 'grip-vertical', 'mouse-pointer-2', 'wand-sparkles', 'locate-fixed', 'keyboard-music', 'triangle-alert', 'loader', 'refresh-cw', 'history', 'list-music', 'presentation', 'log-out']
const ICONS = { ...CUSTOM }
for (const n of NAMES) ICONS[n] = await load(n)

/** Any other lucide icon is read on first use (the icon files are tiny ES modules holding one array). */
function loadSync(name) {
  let src
  try { src = fs.readFileSync(path.join(lucideDir, name + '.js'), 'utf8') } catch { return null }
  const m = src.match(/const __iconNode = (\[[\s\S]*?\]);/)
  return m ? (ICONS[name] = new Function('return ' + m[1])()) : null
}

/** Inline stroke icon. Decorative by default; pass label for a meaningful one. */
export function icon(name, size = 20, opts = {}) {
  const node = ICONS[name] ?? loadSync(name)
  if (!node) throw new Error('icon not found: ' + name)
  const { sw = 2, fill = 'none', style = '', label } = opts
  const kids = node.map(([tag, a]) => `<${tag} ${Object.entries(a).filter(([k]) => k !== 'key').map(([k, v]) => `${k}="${v}"`).join(' ')}></${tag}>`).join('')
  const a11y = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'
  return `<svg ${a11y} width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" style="flex:none;${style}">${kids}</svg>`
}

/** The LMM mark (public/logo-solo-color.svg), inlined so it themes and scales. */
export function mark(size = 28, id = 'lg') {
  return `<svg role="img" aria-label="Latin Music Mastery" width="${size}" height="${Math.round(size * 534 / 714)}" viewBox="0 0 714 534" fill="none" style="flex:none"><defs><linearGradient id="${id}" x1="700" y1="40" x2="0" y2="520" gradientUnits="userSpaceOnUse"><stop stop-color="#FFA524"></stop><stop offset="1" stop-color="#FF324D"></stop></linearGradient></defs><path d="M138 271.802V383.152L357 492.5L485 414.5V533.7H576V254.5L357 385L138 271.802Z" fill="url(#${id})"></path><path d="M0 533.192V0L91.0572 54.5V442.944H142.824L238.643 489.5V533.192H0Z" fill="url(#${id})"></path><path d="M138.824 212.5V84L359.894 219.538L713.977 1.49982V99.8065V533.998H622.491V172.058L357 330L138.824 212.5Z" fill="url(#${id})"></path></svg>`
}

/** A treble clef as a stroked path (works before the music font loads). h is its height in px. */
export const clefPath = (h = 30, sw = 12) => `<svg aria-hidden="true" width="${Math.round(h * 74 / 226)}" height="${h}" viewBox="227 99 74 226" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><path d="M 268 240 C 267 226 281 219 291 230 C 306 249 285 273 261 262 C 235 251 236 231 250 210 C 264 190 287 169 287 143 C 287 127 283 116 279 111 C 264 120 258 137 261 156 C 265 185 271 214 276 243 C 280 266 288 292 276 308 C 267 320 248 314 248 303 C 248 297 251 294 255 294"></path></svg>`

/** Circular progress with a centred label. pct 0..1 */
export function ring({ size = 40, pct = 0, sw = 3, label = '', color = 'var(--primary)', track = 'var(--line)', font = 13, x = '' }) {
  const r = (size - sw) / 2, c = 2 * Math.PI * r
  return `<span style="position:relative;display:grid;place-items:center;flex:none;width:${size}px;height:${size}px;${x}"><svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="position:absolute;inset:0;transform:rotate(-90deg)"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${track}" stroke-width="${sw}"></circle>${pct > 0 ? `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${(c * pct).toFixed(2)} ${c.toFixed(2)}"></circle>` : ''}</svg><span style="position:relative;font-family:var(--head);font-size:${font}px;font-weight:800;font-variant-numeric:tabular-nums;line-height:1">${label}</span></span>`
}

// ---- tiny style helpers (inline styles stay editable in the canvas) ----
export const S = {
  row: (gap = 8, x = '') => `display:flex;align-items:center;gap:${gap}px;${x}`,
  col: (gap = 8, x = '') => `display:flex;flex-direction:column;gap:${gap}px;${x}`,
  eyebrow: (x = '') => `font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--primary-text);${x}`,
  h: (px, w = 800, x = '') => `margin:0;font-family:var(--head);font-size:${px}px;font-weight:${w};letter-spacing:-.022em;line-height:1.1;color:var(--ink);${x}`,
  p: (px = 16, x = '') => `margin:0;font-size:${px}px;line-height:1.62;color:var(--ink2);text-wrap:pretty;${x}`,
  iconBtn: (x = '') => `display:grid;place-items:center;width:36px;height:36px;border:0;border-radius:var(--r1);background:transparent;color:var(--ink2);${x}`,
  btn: (x = '') => `display:inline-flex;align-items:center;justify-content:center;gap:8px;height:40px;padding:0 16px;border:1px solid var(--line);border-radius:10px;background:var(--raised);color:var(--ink);font-size:14px;font-weight:600;white-space:nowrap;box-shadow:var(--shadow-sm);${x}`,
  ghost: (x = '') => `display:inline-flex;align-items:center;justify-content:center;gap:8px;height:36px;padding:0 10px;border:0;border-radius:var(--r1);background:transparent;color:var(--ink2);font-size:13px;font-weight:600;white-space:nowrap;${x}`,
  primary: (x = '') => `display:inline-flex;align-items:center;justify-content:center;gap:8px;height:40px;padding:0 18px;border:0;border-radius:10px;background:linear-gradient(180deg,var(--primary-hi),var(--primary));color:var(--on-primary);font-size:14px;font-weight:700;white-space:nowrap;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 2px 0 var(--primary-deep);${x}`,
  // The single "do the next thing" action: keeps the app's pressed-key edge.
  chunky: (x = '') => `display:inline-flex;align-items:center;justify-content:center;gap:10px;height:52px;padding:0 28px;border:0;border-radius:14px;background:linear-gradient(180deg,var(--primary-hi),var(--primary));color:var(--on-primary);font-family:var(--head);font-size:15.5px;font-weight:800;letter-spacing:.005em;white-space:nowrap;box-shadow:inset 0 1px 0 rgba(255,255,255,.32),0 4px 0 var(--primary-deep),0 16px 28px -12px var(--glow);${x}`,
}

/** The chunky action in an outcome colour ('ok' | 'bad'), as the app's chunky-success / chunky-danger. */
export const chunkyTone = (tone, x = '') => S.chunky(`background:linear-gradient(180deg,var(--${tone}-a),var(--${tone}-b));color:var(--on-${tone});box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 4px 0 var(--${tone}-deep);${x}`)

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// ---------- design pixels ----------
// A fitted stage defines --u, one "design pixel", from its own size. fluid() rewrites fixed px
// sizes into multiples of --u, so a scene scales like a canvas on short or small screens
// instead of clipping. Art inside an <svg> already scales with its viewBox and is left alone.
export const fluidCss = (css) => css.replace(/(-?\d*\.?\d+)px\b/g, (m, n) => (+n === 0 ? m : `calc(${n}*var(--u,1px))`))
function fluidSvgRoot(tag) {
  const w = tag.match(/\swidth="(\d*\.?\d+)"/), h = tag.match(/\sheight="(\d*\.?\d+)"/)
  const size = (w ? `width:calc(${w[1]}*var(--u,1px));` : '') + (h ? `height:calc(${h[1]}*var(--u,1px));` : '')
  if (/\sstyle="/.test(tag)) return tag.replace(/\sstyle="([^"]*)"/, (m, st) => ` style="${size}${fluidCss(st)}"`)
  return size ? tag.replace(/^<svg\b/, `<svg style="${size}"`) : tag
}
export function fluid(html) {
  const re = /<svg\b[^>]*>|<\/svg>/g
  let out = '', i = 0, depth = 0, m
  while ((m = re.exec(html))) {
    const between = html.slice(i, m.index)
    out += depth === 0 ? fluidCss(between) : between
    if (m[0] === '</svg>') { depth--; out += m[0] } else { out += depth === 0 ? fluidSvgRoot(m[0]) : m[0]; depth++ }
    i = re.lastIndex
  }
  const rest = html.slice(i)
  return out + (depth === 0 ? fluidCss(rest) : rest)
}
/** The rule a fitted stage body needs: it becomes a size container whose design size is w x h and
 *  defines --u from the room it gets. Where container units are missing the rule is skipped and
 *  every var(--u,1px) falls back to one real pixel, so the scene simply keeps its design size. */
export const fitCss = ({ w, h, min = 0.7, max = 1.5 }) => `@supports (width:1cqh){.lmm-fit{container-type:size;--u:clamp(${min}px,min(calc(100cqh / ${h}),calc(100cqw / ${w})),${max}px)}}`
