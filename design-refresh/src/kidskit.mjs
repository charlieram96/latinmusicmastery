// Kids building blocks shared by the lesson scenes, the phone boards and the system sheet.
import { icon, S } from './kit.mjs'
import { jardin } from './kidsart.mjs'

// ---- kids building blocks ----
export const paper = (x = '') => `background:var(--surface);border:2px solid var(--line);border-radius:var(--r3);box-shadow:var(--shadow);${x}`
export const kh = (px, x = '') => `margin:0;font-family:var(--head);font-size:${px}px;font-weight:600;letter-spacing:-.012em;line-height:1.08;color:var(--ink);${x}`
export const kp = (px = 18, x = '') => `margin:0;font-size:${px}px;font-weight:700;line-height:1.45;color:var(--ink2);text-wrap:pretty;${x}`
export const tag = (t, x = '') => `<span style="display:inline-flex;align-items:center;gap:8px;height:30px;padding:0 14px;border-radius:99px;background:var(--surface);border:2px solid var(--line);color:var(--violet);font-size:12px;font-weight:900;letter-spacing:.11em;text-transform:uppercase;white-space:nowrap;${x}">${t}</span>`
// Chunky means "you can press me": the one orange action, and the quieter second action.
export const kbtn = (x = '') => `display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:56px;padding:0 28px;border:0;border-radius:20px;background:linear-gradient(180deg,var(--primary-hi),var(--primary));color:var(--on-primary);font-family:var(--head);font-size:19px;font-weight:600;white-space:nowrap;box-shadow:inset 0 2px 0 rgba(255,255,255,.35),0 5px 0 var(--primary-deep);${x}`
export const kbtn2 = (x = '') => `display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:56px;padding:0 22px;border:2px solid var(--line);border-radius:20px;background:var(--raised);color:var(--ink);font-family:var(--head);font-size:17px;font-weight:600;white-space:nowrap;box-shadow:0 5px 0 var(--chunk);${x}`
export const round = (name, label, x = '') => `<button aria-label="${label}" class="press" style="display:grid;place-items:center;flex:none;width:44px;height:44px;border:2px solid var(--line);border-radius:50%;background:var(--raised);color:var(--violet);box-shadow:0 4px 0 var(--chunk);${x}">${icon(name, 20, { sw: 2.4 })}</button>`

export const TAILS = {
  left: 'left:-10px;top:30px;border-left:2px solid var(--line);border-bottom:2px solid var(--line)',
  right: 'right:-10px;top:30px;border-right:2px solid var(--line);border-top:2px solid var(--line)',
  down: 'left:46px;bottom:-10px;border-right:2px solid var(--line);border-bottom:2px solid var(--line)',
  downRight: 'right:56px;bottom:-10px;border-right:2px solid var(--line);border-bottom:2px solid var(--line)',
}
/** What a character says. The name tells who is talking; a round button repeats it aloud. */
export function bubble({ name = 'Corcheita', text, foot = '', tail = 'left', x = '', extra = '' }) {
  return `<div style="position:relative;${paper(`border-radius:22px;box-shadow:var(--shadow-sm);padding:13px 18px 15px;text-align:left;${x}`)}">
<span aria-hidden="true" style="position:absolute;width:17px;height:17px;transform:rotate(45deg);background:var(--surface);${TAILS[tail]}"></span>
<div style="position:relative;${S.col(4)}"><span style="font-family:var(--head);font-size:14.5px;font-weight:600;color:var(--violet)">${name}</span><span style="font-size:17px;font-weight:800;line-height:1.35;color:var(--ink);text-wrap:pretty">${text}</span>${foot ? `<span style="font-size:15px;font-weight:700;line-height:1.42;color:var(--ink2);text-wrap:pretty">${foot}</span>` : ''}${extra}</div></div>`
}
/** The lesson scene: the world itself is the page. Content sits on top of the garden. */
export const scene = (inner, o = {}) => `<div style="position:relative;min-height:0;overflow:hidden;background:var(--sky-b)">
${jardin(o)}
<div class="lmm-scroll" style="position:relative;height:100%;overflow:auto">${inner}</div>
</div>`
export const kbar = (left, right) => `<div style="${S.row(12, 'justify-content:space-between;flex-wrap:wrap;padding:10px 14px;border-top:2px solid var(--line2);background:var(--surface)')}">
<div role="toolbar" aria-label="Herramientas" style="${S.row(2)}">${left}</div>
<div style="${S.row(10, 'flex-wrap:wrap;justify-content:flex-end')}">${right}</div>
</div>`
export const spark = (size, color = '#FFD45C', x = '') => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" style="position:absolute;${x}"><path d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z" fill="${color}" stroke="#E0A21A" stroke-width="1.2" stroke-linejoin="round"></path></svg>`

// Celebration rays around the sun (day) or the moon (night). The sector that faces the
// heading is masked out, so the rays never run behind text; the night rays are softer.
export const rays = () => {
  const ring = 'radial-gradient(circle,transparent 0 29%,#000 30% 50%,transparent 68%)'
  const sector = 'conic-gradient(from 0deg,#000 0 24deg,transparent 40deg 130deg,#000 148deg 360deg)'
  const disc = (color) => `<div style="width:100%;height:100%;border-radius:50%;background:repeating-conic-gradient(from 4deg,${color} 0 7deg,transparent 7deg 20deg);-webkit-mask-image:${ring};mask-image:${ring}"></div>`
  const wrap = (cls, color) => `<div class="${cls}" style="position:absolute;left:-124px;top:-126px;width:400px;height:400px;-webkit-mask-image:${sector};mask-image:${sector}">${disc(color)}</div>`
  return wrap('day-only', 'rgba(255,206,84,.6)') + wrap('night-only', 'rgba(255,226,160,.26)')
}
