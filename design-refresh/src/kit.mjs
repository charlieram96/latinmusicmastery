// Shared tokens, icons and small markup helpers for every artboard.
import { createRequire } from 'node:module'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const require = createRequire(import.meta.url)
const lucideDir = path.join(path.dirname(require.resolve('lucide-react/package.json')), 'dist/esm/icons')

export const ASSET = {
  wordmark: '/_blob/8a54413b9e675d3ee91deee1ae24baf8',
  bravura: '/_blob/e3dd2f7d4ccb96531c4c6ef84b63e197',
}

export const FONTS =
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Montserrat:wght@600;700;800;900&family=Nunito:wght@500;600;700;800;900&display=swap'

// One token set, four themes. Values follow app/globals.css (Studio Amber) and app/learning-mode.css.
export const TOKENS = `
.lmm{--bg:#FAF8F5;--surface:#FFFFFF;--sunken:#F4F0EB;--raised:#FFFFFF;--ink:#221E1B;--ink2:#5F564F;--ink3:#7A7068;--line:#E3DDD6;--line2:#EEE9E3;
--primary:#EC7A13;--primary-deep:#B8530F;--primary-text:#A94C0A;--on-primary:#20130A;--tint:#FDF0E2;--tint2:#FBE3CB;
--success:#1F7A45;--success-tint:#E4F3EA;--danger:#B3261E;--danger-tint:#FBE9E7;--gold:#9A6B10;--gold-tint:#FBF1D9;--info:#1E5FA8;--info-tint:#E6EFFA;
--paper:#FFFFFF;--note:#221E1B;--staff:#6B635C;--guide:#26705A;--shadow:0 1px 2px rgba(48,32,18,.05),0 8px 24px -14px rgba(48,32,18,.18);
--r1:8px;--r2:12px;--r3:16px;--head:'Montserrat',system-ui,sans-serif;--body:'Inter',system-ui,sans-serif;
font-family:var(--body);color:var(--ink);background:var(--bg);-webkit-font-smoothing:antialiased}
.lmm.dark{--bg:#0F0D0C;--surface:#181513;--sunken:#0A0908;--raised:#221E1B;--ink:#F1EEEA;--ink2:#B5ADA6;--ink3:#948B84;--line:#2E2925;--line2:#231F1C;
--primary:#F0902C;--primary-deep:#A85A14;--primary-text:#F5A452;--on-primary:#1F1206;--tint:#2B1D10;--tint2:#3A2612;
--success:#5CC98A;--success-tint:#12261A;--danger:#F2877F;--danger-tint:#2C1513;--gold:#E3B455;--gold-tint:#2A2110;--info:#7DB4F0;--info-tint:#11202F;
--paper:#181513;--note:#FFFFFF;--staff:#C9C2BB;--guide:#83D6B4;--shadow:0 1px 2px rgba(0,0,0,.3),0 10px 28px -14px rgba(0,0,0,.7)}
.lmm.kids{--bg:#F1FAF5;--surface:#FFFDF7;--sunken:#E6F4EE;--raised:#FFFFFF;--ink:#26334F;--ink2:#4C5975;--ink3:#66728C;--line:#D5E2EA;--line2:#E4EEF0;
--primary:#F98A0C;--primary-deep:#C2620A;--primary-text:#A8500A;--on-primary:#2B1703;--tint:#FFF0D9;--tint2:#FFE2B8;
--violet:#6B4BB0;--violet-tint:#EEE7FB;--paper:#FFFDF7;--note:#26334F;--staff:#5D6A85;--guide:#2B8A6E;
--sky:#E3F4FF;--hill1:#CFECC2;--hill2:#B5E0A6;--hill-line:#86C173;--cloud:#FFFFFF;--cloud-line:#BCD6EA;--shadow:0 5px 0 #D3E3DA;--r1:14px;--r2:20px;--r3:28px;--head:'Nunito',system-ui,sans-serif;--body:'Nunito',system-ui,sans-serif}
.lmm.kids.dark{--bg:#171B33;--surface:#232847;--sunken:#11142A;--raised:#2C3257;--ink:#F6EEDD;--ink2:#C5C9E0;--ink3:#A3A9C8;--line:#3D4470;--line2:#2F355C;
--primary:#FFA23A;--primary-deep:#B8660F;--primary-text:#FFB964;--on-primary:#2B1703;--tint:#3A2C1F;--tint2:#4A361F;
--violet:#C3ACF5;--violet-tint:#2F2A55;--paper:#232847;--note:#FFFFFF;--staff:#C5C9E0;--guide:#8FE0C4;--sky:#1C2246;--hill1:#28395A;--hill2:#22304D;--hill-line:#3C527A;--cloud:#2E3560;--cloud-line:#4B548F;--shadow:0 5px 0 #0F1227}
`

export const BASE_CSS = `
body{margin:0}
@font-face{font-family:'Bravura';src:url(${ASSET.bravura}) format('woff2');font-display:block}
.lmm *{box-sizing:border-box}
.lmm button{font:inherit;color:inherit;cursor:pointer}
.lmm a{color:inherit;text-decoration:none}
.lmm a:hover{color:var(--primary-text)}
.lmm .hov:hover{background:var(--sunken)}
.lmm .press:active{transform:translateY(2px)}
.lmm :focus-visible{outline:3px solid var(--primary);outline-offset:2px}
.lmm .sm{font-family:'Bravura';font-weight:400;line-height:1}
.lmm input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:20px;margin:0;background:transparent;cursor:pointer}
.lmm input[type=range]::-webkit-slider-runnable-track{height:6px;border-radius:99px;background:linear-gradient(to right,var(--primary) 0 33.3%,var(--line) 33.3% 100%)}
.lmm input[type=range]::-moz-range-track{height:6px;border-radius:99px;background:linear-gradient(to right,var(--primary) 0 33.3%,var(--line) 33.3% 100%)}
.lmm input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;margin-top:-5px;border-radius:50%;border:0;background:var(--primary);box-shadow:0 0 0 4px var(--surface)}
.lmm input[type=range]::-moz-range-thumb{width:16px;height:16px;border-radius:50%;border:0;background:var(--primary);box-shadow:0 0 0 4px var(--surface)}
.lmm.dark .day-only{display:none}
.lmm:not(.dark) .night-only{display:none}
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

const NAMES = ['book-open', 'list-checks', 'pen-line', 'pencil', 'chevrons-left', 'chevron-right', 'chevron-left', 'chevron-down', 'chevron-up', 'play', 'pause', 'rotate-ccw', 'headphones', 'sliders-horizontal', 'settings-2', 'sun', 'moon', 'languages', 'maximize', 'rainbow', 'flame', 'message-square-text', 'star', 'check', 'lock', 'volume-2', 'volume-x', 'audio-lines', 'repeat', 'x', 'arrow-right', 'arrow-left', 'panel-bottom-close', 'house', 'music', 'music-2', 'ear', 'hand', 'eraser', 'undo-2', 'redo-2', 'circle-help', 'trophy', 'target', 'clock', 'video', 'eye', 'captions', 'gauge', 'square', 'mic', 'keyboard', 'list', 'sparkles', 'panel-left-close', 'columns-2', 'rows-2', 'picture-in-picture-2', 'locate-fixed', 'minus', 'plus', 'timer', 'drum', 'graduation-cap', 'user-round', 'award', 'map', 'route', 'flag', 'lightbulb', 'circle', 'mouse-pointer-click', 'paintbrush', 'grip-vertical', 'info', 'trending-up', 'library', 'crown', 'users', 'audio-waveform', 'shield', 'settings', 'send', 'minimize', 'skip-back', 'circle-check', 'circle-x', 'circle-play', 'eye-off', 'heart', 'search', 'bookmark', 'message-circle', 'layout-panel-top', 'puzzle', 'gem', 'hand-metal', 'package-open', 'party-popper', 'footprints', 'flower-2', 'thumbs-up']
const ICONS = { ...CUSTOM }
for (const n of NAMES) ICONS[n] = await load(n)

/** Inline stroke icon. Decorative by default; pass label for a meaningful one. */
export function icon(name, size = 20, opts = {}) {
  const node = ICONS[name]
  if (!node) throw new Error('icon not loaded: ' + name)
  const { sw = 2, fill = 'none', style = '', label } = opts
  const kids = node.map(([tag, a]) => `<${tag} ${Object.entries(a).filter(([k]) => k !== 'key').map(([k, v]) => `${k}="${v}"`).join(' ')}></${tag}>`).join('')
  const a11y = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'
  return `<svg ${a11y} width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" style="flex:none;${style}">${kids}</svg>`
}

/** The LMM mark (public/logo-solo-color.svg), inlined so it themes and scales. */
export function mark(size = 28, id = 'lg') {
  return `<svg role="img" aria-label="Latin Music Mastery" width="${size}" height="${Math.round(size * 534 / 714)}" viewBox="0 0 714 534" fill="none" style="flex:none"><defs><linearGradient id="${id}" x1="700" y1="40" x2="0" y2="520" gradientUnits="userSpaceOnUse"><stop stop-color="#FFA524"></stop><stop offset="1" stop-color="#FF324D"></stop></linearGradient></defs><path d="M138 271.802V383.152L357 492.5L485 414.5V533.7H576V254.5L357 385L138 271.802Z" fill="url(#${id})"></path><path d="M0 533.192V0L91.0572 54.5V442.944H142.824L238.643 489.5V533.192H0Z" fill="url(#${id})"></path><path d="M138.824 212.5V84L359.894 219.538L713.977 1.49982V99.8065V533.998H622.491V172.058L357 330L138.824 212.5Z" fill="url(#${id})"></path></svg>`
}

// ---- tiny style helpers (inline styles stay editable in the canvas) ----
export const S = {
  row: (gap = 8, x = '') => `display:flex;align-items:center;gap:${gap}px;${x}`,
  col: (gap = 8, x = '') => `display:flex;flex-direction:column;gap:${gap}px;${x}`,
  eyebrow: (x = '') => `font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--primary-text);${x}`,
  h: (px, w = 800, x = '') => `margin:0;font-family:var(--head);font-size:${px}px;font-weight:${w};letter-spacing:-.02em;line-height:1.12;color:var(--ink);${x}`,
  iconBtn: (x = '') => `display:grid;place-items:center;width:36px;height:36px;border:0;border-radius:var(--r1);background:transparent;color:var(--ink2);${x}`,
  btn: (x = '') => `display:inline-flex;align-items:center;justify-content:center;gap:8px;height:40px;padding:0 16px;border:1px solid var(--line);border-radius:var(--r1);background:var(--surface);color:var(--ink);font-size:14px;font-weight:600;white-space:nowrap;${x}`,
  primary: (x = '') => `display:inline-flex;align-items:center;justify-content:center;gap:8px;height:40px;padding:0 18px;border:0;border-radius:var(--r1);background:var(--primary);color:var(--on-primary);font-size:14px;font-weight:700;white-space:nowrap;${x}`,
  // The single "do the next thing" action: keeps the app's pressed-key edge.
  chunky: (x = '') => `display:inline-flex;align-items:center;justify-content:center;gap:10px;height:48px;padding:0 26px;border:0;border-radius:12px;background:var(--primary);color:var(--on-primary);font-family:var(--head);font-size:15px;font-weight:800;letter-spacing:.01em;white-space:nowrap;box-shadow:0 4px 0 var(--primary-deep);${x}`,
}

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
