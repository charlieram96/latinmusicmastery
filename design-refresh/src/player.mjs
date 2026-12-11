// The shared video and notation pieces of the instrument courses: picture slot, watermark,
// the approved lesson layers, the percussion staff, the score pane and the one TransportBar.
import { icon, S, ASSET } from './kit.mjs'

// ---------- video picture ----------
/** A 16:9 picture. The film itself is a slot (a neutral studio frame); every layer that the app
 *  draws over the picture is real and sized in container units, so it scales with the picture. */
export function picture({ caption = 'Video de la lección', layers = '', x = '', play = false, radius = 14, dim = false }) {
  return `<div data-picture-slot style="position:relative;container-type:inline-size;aspect-ratio:16 / 9;border-radius:${radius}px;overflow:hidden;background:radial-gradient(60% 70% at 50% 36%,#2A1D12,#0C0908 80%);color:#8C8279;${x}">
<div style="position:absolute;inset:0;display:grid;place-items:center;${dim ? 'opacity:.35' : ''}"><span style="${S.col(10, 'align-items:center;font-size:max(11px,2.3cqw);font-weight:600')}"><span style="display:grid;place-items:center;width:max(40px,10.5cqw);height:max(40px,10.5cqw);border-radius:50%;border:1.5px solid rgba(255,255,255,.14);color:#B9AFA5">${icon('video', 22, { sw: 1.6, style: 'width:42%;height:42%' })}</span>${caption}</span></div>
${layers}
${play ? `<button aria-label="Reproducir video" class="press" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:grid;place-items:center;width:max(56px,13cqw);height:max(56px,13cqw);border:0;border-radius:50%;background:linear-gradient(180deg,#FFA94F,#F28C28);color:#1E1105;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 18px 40px -12px rgba(242,140,40,.7)">${icon('play', 24, { fill: 'currentColor', style: 'width:38%;height:38%;margin-left:6%' })}</button>` : ''}
</div>`
}

/** The supplied logo, lower right of the visible picture: 18 % of its width, never interactive. */
export const watermark = (x = '') => `<img src="${ASSET.wordmark}" alt="Latin Music Mastery" style="position:absolute;right:2.2%;bottom:3%;width:18%;max-width:180px;height:auto;opacity:.92;pointer-events:none;filter:drop-shadow(0 0 12px rgba(242,140,40,.4));${x}">`

/** A dark glass pill over the picture (layer toggles, round counter). */
export const glass = (inner, x = '', attrs = '') => `<button ${attrs} style="position:absolute;${S.row(7, 'height:max(26px,5.4cqw);max-height:36px;padding:0 max(9px,2.2cqw);border:1px solid rgba(255,255,255,.16);border-radius:99px;background:rgba(13,11,10,.72);color:#F4EFE9;font-size:clamp(11px,2.1cqw,13px);font-weight:600;backdrop-filter:blur(10px);white-space:nowrap;')}${x}">${inner}</button>`

/** The approved lower-third banner of the lesson videos (reference frame 1280 x 720):
 *  a 58 % black band, the heading in brand red, the line under it in off-white. */
export function banner({ title, label, parts = null }) {
  const head = parts ? parts.map((p, i) => `<span style="color:${i === 1 ? '#F3EFE6' : '#DF4934'}">${p}</span>`).join(' ') : title
  return `<div style="position:absolute;left:0;right:0;top:80.5%;height:15.9%;${S.col(0, 'justify-content:center;padding:0 4.2%;background:rgba(0,0,0,.58)')}">
<span style="font-family:var(--head);font-size:3.75cqw;font-weight:800;letter-spacing:.01em;line-height:1.05;color:#DF4934;white-space:nowrap">${head}</span>
<span style="margin-top:.5cqw;font-size:2.03cqw;font-weight:700;letter-spacing:.04em;line-height:1.1;color:#F3EFE6;white-space:nowrap">${label}</span>
</div>`
}

/**
 * The shared start card of an exercise video (LessonStartCard): it covers the picture with the
 * theme's own surface until the student presses the button. `done` draws the finished card.
 * Sizes are container units, so the card scales with the picture, also on the classroom board.
 */
export function startCard({ title, label, detail = '', pills = ['Precisión', 'Tiempo', 'Control'], button = 'Comenzar', name = 'play', done = false, note = '', kids = false }) {
  const pill = (t) => `<span style="display:inline-flex;align-items:center;height:max(22px,3.1cqw);padding:0 max(9px,1.5cqw);border:1px solid var(--line);border-radius:99px;font-size:max(10.5px,1.35cqw);font-weight:${kids ? 800 : 600};color:var(--ink2)">${t}</span>`
  return `<div data-start-card style="position:absolute;inset:0;display:grid;place-items:center;padding:3cqw;background:radial-gradient(70% 80% at 50% 30%,var(--tint),transparent 70%),var(--surface);text-align:center;color:var(--ink)">
<div style="${S.col(0, 'align-items:center;max-width:82%')}">
${done ? `<span style="display:grid;place-items:center;width:max(34px,5.6cqw);height:max(34px,5.6cqw);margin-bottom:1.6cqw;border-radius:1.6cqw;background:var(--success-tint);color:var(--success)">${icon('check', 20, { sw: 3, style: 'width:52%;height:52%' })}</span>` : ''}
<span style="font-size:max(9.5px,1.1cqw);font-weight:800;letter-spacing:.2em;color:var(--primary-text)">LATIN MUSIC MASTERY</span>
<strong style="margin-top:1.3cqw;font-family:var(--head);font-size:clamp(22px,5.3cqw,56px);font-weight:${kids ? 600 : 800};letter-spacing:-.025em;line-height:1.04;text-wrap:balance">${title}</strong>
<span style="margin-top:1.5cqw;font-size:max(10px,1.3cqw);font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:var(--ink2)">${label}</span>
${detail ? `<span style="margin-top:1cqw;max-width:46ch;font-size:max(12px,1.75cqw);line-height:1.45;font-weight:${kids ? 700 : 400};color:var(--ink2);text-wrap:balance">${detail}</span>` : ''}
${pills.length ? `<div style="${S.row(0, 'gap:max(6px,.9cqw);margin-top:2cqw;flex-wrap:wrap;justify-content:center')}">${pills.map(pill).join('')}</div>` : ''}
<button class="press" style="${S.chunky(`margin-top:2.6cqw;height:max(40px,5.6cqw);padding:0 max(20px,3.2cqw);border-radius:${kids ? 'max(14px,1.8cqw)' : 'max(11px,1.5cqw)'};font-size:max(14px,1.75cqw);${kids ? 'font-weight:600;' : ''}`)}">${icon(name, 16, { fill: name === 'play' ? 'currentColor' : 'none', style: 'width:1.15em;height:1.15em' })}${button}</button>
${note ? `<span style="margin-top:1.4cqw;font-size:max(10px,1.15cqw);color:var(--ink3)">${note}</span>` : ''}
</div></div>`
}

/** A coaching card over the picture (the cáscara template): dark warm panel, primary edge on the left. */
export const coachCard = ({ eyebrow, title, x = 'left:3%;top:5%', w = 'max(42%,min(200px,60%))', extra = '' }) => `<div style="position:absolute;${x};max-width:${w};${S.col(0, 'gap:.5cqw;padding:1.5cqw 2.3cqw 1.6cqw 1.9cqw;border-left:max(3px,.45cqw) solid #F28C28;border-radius:0 1.5cqw 1.5cqw 0;background:linear-gradient(120deg,rgba(40,25,12,.95),rgba(17,13,10,.9));box-shadow:0 1.2cqw 3cqw -1cqw rgba(0,0,0,.75)')}">
<span style="font-size:max(8.5px,1.15cqw);font-weight:800;letter-spacing:.15em;text-transform:uppercase;color:#F7A552;white-space:nowrap">${eyebrow}</span>
<span style="font-family:var(--head);font-size:max(12px,2.2cqw);font-weight:800;letter-spacing:-.01em;line-height:1.12;color:#fff">${title}</span>${extra}
</div>`

/** "Te muestro cómo hacerlo": the demonstration banner of every exercise Watch video (seconds 3 to 8). */
export const demoBanner = (x = '') => `<div role="status" style="position:absolute;left:50%;top:max(8px,2.2%);transform:translateX(-50%);${S.row(0, 'gap:max(8px,1.2cqw);padding:max(5px,.8cqw) max(6px,.8cqw) max(5px,.8cqw) max(12px,1.9cqw);border:max(1.5px,.2cqw) solid #FF8500;border-radius:99px;background:#FFF6E6;color:#3B2409;box-shadow:0 1cqw 2.6cqw -1cqw rgba(0,0,0,.6);white-space:nowrap;')}${x}">
<span style="${S.col(0)}"><strong style="font-family:var(--head);font-size:max(11.5px,1.75cqw);font-weight:800;line-height:1.15">Te muestro cómo hacerlo</strong><span style="font-size:max(9.5px,1.25cqw);font-weight:600;color:#7A5320">Observa al instructor</span></span>
<button aria-label="Ocultar cartel de demostración" style="display:grid;place-items:center;width:max(22px,3cqw);height:max(22px,3cqw);border:0;border-radius:50%;background:rgba(59,36,9,.1);color:#3B2409">${icon('x', 13, { sw: 2.6, style: 'width:50%;height:50%' })}</button>
</div>`

/** A lesson whose media is a Soundslice embed: the provider's own player lives in this 16:9 box. */
export const soundslice = ({ x = '', radius = 14 } = {}) => `<div data-embed-slot="soundslice" style="position:relative;container-type:inline-size;aspect-ratio:16 / 9;border-radius:${radius}px;overflow:hidden;background:#0B0A09;color:#8C8279;${x}">
<div style="position:absolute;inset:0;display:grid;place-items:center"><span style="${S.col(8, 'align-items:center;text-align:center')}"><span style="display:grid;place-items:center;width:max(44px,9cqw);height:max(44px,9cqw);border-radius:2cqw;border:1.5px solid rgba(255,255,255,.14);color:#B9AFA5">${icon('list-music', 22, { sw: 1.6, style: 'width:46%;height:46%' })}</span><span style="font-size:max(12px,2.1cqw);font-weight:700;color:#D8CFC6">Reproductor de Soundslice</span><span style="max-width:44ch;font-size:max(10.5px,1.45cqw);line-height:1.45">Video y partitura sincronizada del proveedor. Sus controles son los del propio reproductor.</span></span></div>
</div>`

/** Spoken-count tiles: shown only while the instructor counts aloud; the spoken number is lit. */
export const countTiles = (now = 2) => `<div role="img" aria-label="Cuenta: ${now}" style="position:absolute;left:50%;bottom:23%;transform:translateX(-50%);${S.row(6, 'padding:1cqw 1.2cqw;border-radius:99px;background:rgba(13,11,10,.66);backdrop-filter:blur(8px)')}">${[1, 2, 3, 4].map((n) => `<span style="display:grid;place-items:center;width:5.6cqw;height:5.6cqw;border-radius:1.4cqw;font-family:var(--head);font-size:3cqw;font-weight:800;${n === now ? 'background:#F28C28;color:#1E1105' : 'background:rgba(255,255,255,.1);color:#F4EFE9'}">${n}</span>`).join('')}</div>`

// ---------- percussion notation ----------
const PUA = (cp) => String.fromCodePoint(cp)
const GLYPH = { ts: (n) => PUA(0xE080 + n), rest8: PUA(0xE4E6), rest4: PUA(0xE4E5), accent: PUA(0xE4A0) }

/**
 * A percussion staff, engraved like the app's: five lines, percussion clef, the time signature
 * before the first bar only, "+" heads for cáscara strokes, a final barline, and the counts
 * "1 y 2 y 3 y 4 y" under the notes. `now` = { bar, slot } draws the synchronized playhead.
 * bars: array of bars; each bar = [[eighthSlot, eighths, 'r' | 'n'?, hand?], …] (r = rest, n = round head).
 * perLine: bars per system. offset: bars already scrolled out of view (numbering continues, no time
 * signature); end: false when the score goes on after the last bar shown.
 */
export function percStaff({ bars, perLine = 4, width = 620, sp = 12, now = null, counts = true, numbers = true, label = 'Partitura', hands = false, loop = null, accents = [], offset = 0, end = true }) {
  const lead = sp * 6.4, lead2 = sp * 3.2
  const sysH = sp * (counts ? 11.2 : 8.6)
  const systems = []
  for (let i = 0; i < bars.length; i += perLine) systems.push(bars.slice(i, i + perLine).map((b, k) => ({ b, n: i + k })))
  const top = sp * 3.6
  let out = ''
  systems.forEach((sys, si) => {
    const y0 = si * sysH + top
    const yN = y0 + sp * 1.5 // strokes sit in the top space, stems up
    const x0 = 1, xl = si === 0 && !offset ? lead : lead2
    const mw = (width - xl - 2) / perLine
    const xe = xl + mw * sys.length
    const lastSys = si === systems.length - 1
    for (let l = 0; l < 5; l++) out += `<line x1="${x0}" x2="${xe}" y1="${y0 + l * sp}" y2="${y0 + l * sp}" stroke="var(--staff)" stroke-width="1.1"></line>`
    out += `<line x1="${x0}" x2="${x0}" y1="${y0}" y2="${y0 + 4 * sp}" stroke="var(--staff)" stroke-width="1.1"></line>`
    // percussion clef: two upright bars
    out += `<rect x="${x0 + sp * 0.9}" y="${y0 + sp}" width="${sp * 0.42}" height="${sp * 2}" fill="var(--note)"></rect><rect x="${x0 + sp * 1.75}" y="${y0 + sp}" width="${sp * 0.42}" height="${sp * 2}" fill="var(--note)"></rect>`
    if (si === 0 && !offset) out += `<text class="sm" x="${x0 + sp * 3.5}" y="${y0 + sp}" font-size="${4 * sp}" fill="var(--note)">${GLYPH.ts(4)}</text><text class="sm" x="${x0 + sp * 3.5}" y="${y0 + 3 * sp}" font-size="${4 * sp}" fill="var(--note)">${GLYPH.ts(4)}</text>`
    sys.forEach(({ b, n }, mi) => {
      const mx = xl + mi * mw
      const pad = sp * 1.5
      const sx = (slot) => mx + pad + ((mw - pad * 1.55) * slot) / 8
      const isNow = now && now.bar === n
      if (loop && n >= loop[0] && n <= loop[1]) out += `<rect x="${mx + 1}" y="${y0 - sp * 0.6}" width="${mw - 2}" height="${sp * 5.2}" rx="4" fill="var(--info)" fill-opacity=".1"></rect>`
      if (isNow) out += `<rect x="${mx + 1}" y="${y0 - sp * 0.6}" width="${mw - 2}" height="${sp * 5.2}" rx="4" fill="var(--primary)" fill-opacity=".1"></rect>`
      if (numbers) out += `<text x="${mx + 4}" y="${y0 - sp * 0.95}" font-family="Inter,system-ui,sans-serif" font-size="${sp * 0.82}" font-weight="600" fill="${isNow ? 'var(--primary-text)' : 'var(--ink3)'}">${n + 1 + offset}</text>`
      // barline (final bar closes the section)
      const xEnd = mx + mw
      if (end && lastSys && mi === sys.length - 1) out += `<line x1="${xEnd - 6}" x2="${xEnd - 6}" y1="${y0}" y2="${y0 + 4 * sp}" stroke="var(--note)" stroke-width="1.3"></line><rect x="${xEnd - 3.6}" y="${y0}" width="3.6" height="${4 * sp}" fill="var(--note)"></rect>`
      else out += `<line x1="${xEnd}" x2="${xEnd}" y1="${y0}" y2="${y0 + 4 * sp}" stroke="var(--staff)" stroke-width="1.1"></line>`
      const stemTop = yN - sp * 3.1
      b.forEach((ev, ei) => {
        const [slot, dur, kind, hand] = ev
        const cx = sx(slot)
        const hot = isNow && now.slot === slot
        const col = hot ? 'var(--primary)' : hands && hand === 'L' ? 'var(--info)' : hands && hand === 'R' ? 'var(--primary-text)' : 'var(--note)'
        if (kind === 'r') {
          out += `<text class="sm" x="${cx - sp * 0.4}" y="${y0 + 2 * sp}" font-size="${4 * sp}" fill="var(--note)">${dur >= 2 ? GLYPH.rest4 : GLYPH.rest8}</text>`
          return
        }
        if (hot) out += `<circle cx="${cx}" cy="${yN}" r="${sp * 1.15}" fill="none" stroke="var(--primary)" stroke-width="1.6" opacity=".7"></circle>`
        const a = sp * 0.52
        // a stroke written with an ordinary round head keeps its stem at the right of the head
        const round = kind === 'n'
        const stemX = round ? cx + a * 1.1 : cx + a * 0.1
        if (round) out += `<ellipse cx="${cx}" cy="${yN}" rx="${a * 1.2}" ry="${a * 0.86}" transform="rotate(-22 ${cx} ${yN})" fill="${col}"></ellipse>`
        else out += `<path d="M${cx - a} ${yN}h${a * 2}M${cx} ${yN - a}v${a * 2}" stroke="${col}" stroke-width="${sp * 0.2}" stroke-linecap="round"></path>`
        out += `<line x1="${stemX}" x2="${stemX}" y1="${round ? yN - a * 0.3 : yN - a}" y2="${stemTop}" stroke="${col}" stroke-width="1.4"></line>`
        if (accents.includes((n + offset) * 8 + slot)) out += `<path d="M${cx - a * 1.1} ${stemTop - sp * 1.2}l${a * 2.2} ${sp * 0.4}l-${a * 2.2} ${sp * 0.4}" fill="none" stroke="var(--primary)" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"></path>`
        if (dur === 1) {
          // beam two neighbouring eighths that share a beat; otherwise a flag
          const next = b[ei + 1], prev = b[ei - 1]
          const pairNext = next && next[1] === 1 && next[2] !== 'r' && next[0] === slot + 1 && slot % 2 === 0
          const pairPrev = prev && prev[1] === 1 && prev[2] !== 'r' && prev[0] === slot - 1 && slot % 2 === 1
          if (pairNext) out += `<rect x="${stemX - 0.7}" y="${stemTop}" width="${sx(slot + 1) - cx + 1.4}" height="${sp * 0.5}" fill="${hot ? 'var(--primary)' : 'var(--note)'}"></rect>`
          else if (!pairPrev) out += `<path d="M${stemX} ${stemTop} q${sp * 0.15} ${sp * 0.95} ${sp * 0.95} ${sp * 1.45} q${sp * 0.5} ${sp * 0.55} ${sp * 0.05} ${sp * 1.5} q${sp * 0.25} -${sp * 0.95} -${sp} -${sp * 1.6}z" fill="${col}"></path>`
        }
      })
      if (counts) {
        const cy = y0 + sp * 6.5
        for (let k = 0; k < 8; k++) {
          const hot = isNow && now.slot === k
          const t = k % 2 === 0 ? String(k / 2 + 1) : 'y'
          out += `<text x="${sx(k)}" y="${cy}" text-anchor="middle" font-family="Montserrat,system-ui,sans-serif" font-size="${hot ? sp * 1.25 : k % 2 ? sp * 0.86 : sp}" font-weight="${hot ? 800 : k % 2 ? 500 : 700}" fill="${hot ? 'var(--primary)' : k % 2 ? 'var(--ink3)' : 'var(--ink2)'}">${t}</text>`
        }
      }
      if (isNow) {
        const px = sx(now.slot)
        out += `<line x1="${px}" x2="${px}" y1="${y0 - sp * 1.5}" y2="${y0 + sp * 4.6}" stroke="var(--primary)" stroke-width="2" stroke-linecap="round"></line><path d="M${px} ${y0 - sp * 2.2}l${sp * 0.45} ${sp * 0.5}l-${sp * 0.45} ${sp * 0.5}l-${sp * 0.45} -${sp * 0.5}z" fill="var(--primary)"></path>`
      }
    })
  })
  const h = systems.length * sysH + sp * 0.6
  return `<svg role="img" aria-label="${label}" viewBox="0 0 ${width} ${h}" width="${width}" height="${h}" style="display:block;flex:none;max-width:100%;height:auto;color:var(--note)">${out}</svg>`
}

/** The platform score heading: centred title, instrument left, credit right, BPM above the staff. */
export const scoreHeading = ({ title, instrument = 'Timbal', credit = 'LMM', tempo = '120 BPM · 4/4', kids = false }) => `<div style="${S.col(4)}">
<h3 style="margin:0;font-family:var(--head);font-size:${kids ? 19 : 18}px;font-weight:${kids ? 600 : 800};letter-spacing:-.01em;line-height:1.2;text-align:center;color:var(--primary-text);text-wrap:balance">${title}</h3>
<div style="${S.row(12, 'justify-content:space-between;align-items:baseline')}"><span style="font-size:13px;font-weight:600;color:var(--ink)">${instrument}</span><span style="font-size:12.5px;color:var(--ink3)">${credit}</span></div>
<span style="font-size:12.5px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--ink2)">${tempo}</span>
</div>`

export const seg = (cells, label, x = '') => `<div role="group" aria-label="${label}" style="${S.row(2, `height:36px;padding:3px;border-radius:11px;background:var(--well);border:1px solid var(--line2);${x}`)}">${cells}</div>`
export const segBtn = (name, label, on = false, text = '') => `<button aria-label="${label}" title="${label}" aria-pressed="${on}" class="${on ? '' : 'ghost'}" style="${S.row(6, `justify-content:center;min-width:30px;height:28px;padding:0 ${text ? 10 : 6}px;border:0;border-radius:8px;font-size:12.5px;font-weight:${on ? 700 : 600};background:${on ? 'var(--raised)' : 'transparent'};color:${on ? 'var(--primary-text)' : 'var(--ink3)'};box-shadow:${on ? 'var(--shadow-sm)' : 'none'}`)}">${icon(name, 15)}${text ? `<span class="lmm-tool-label">${text}</span>` : ''}</button>`

/** One control for how video and score share the workspace (the app's five layouts and "swap sides"). */
export const layoutSwitch = (active = 'side') => seg(
  [['columns-2', 'Lado a lado', 'side'], ['rows-2', 'Apilado', 'stack'], ['picture-in-picture-2', 'Imagen en imagen', 'pip'], ['music', 'Solo partitura', 'score'], ['video', 'Solo video', 'video']].map(([n, l, k]) => segBtn(n, l, k === active)).join('')
  + `<span aria-hidden="true" style="width:1px;height:18px;margin:0 3px;background:var(--line)"></span>` + segBtn('arrow-left-right', 'Intercambiar lados'), 'Diseño del espacio')

/** The synchronized score pane of a Watch workspace. */
export function scorePane({ kicker = 'PlaySense Studio', title, meta, heading, staff, layout = 'side', follow = false, zoom = 50, note = '', x = '', fade = false }) {
  return `<section aria-label="Partitura sincronizada" style="position:relative;${S.col(0, `min-width:0;min-height:0;border:1px solid var(--line2);border-radius:16px;background:var(--sunken);overflow:hidden;${x}`)}">
<header style="${S.row(10, 'flex:none;flex-wrap:wrap;row-gap:8px;justify-content:space-between;padding:10px 10px 10px 16px;border-bottom:1px solid var(--line2);background:var(--surface)')}">
<div style="${S.col(2, 'min-width:0;flex:1 1 180px')}"><span style="${S.row(6, S.eyebrow('font-size:10px'))}"><span aria-hidden="true" style="width:6px;height:6px;border-radius:50%;background:var(--primary);box-shadow:0 0 8px var(--glow)"></span>${kicker}</span>
<span style="font-size:13.5px;font-weight:700;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${title}</span>
<span style="font-size:12px;color:var(--ink3);font-variant-numeric:tabular-nums">${meta}</span></div>
<div style="${S.row(8, 'flex:none')}">${layoutSwitch(layout)}
<button aria-label="Descargar partitura" title="Descargar partitura (PDF o MusicXML)" class="ghost" style="${S.iconBtn('border:1px solid var(--line);border-radius:10px;background:var(--raised)')}">${icon('download', 16)}</button></div>
</header>
<div class="lmm-scroll" style="flex:1;min-height:0;overflow:auto;padding:16px 20px 60px;${S.col(12)}${fade ? ';-webkit-mask-image:linear-gradient(to bottom,#000 calc(100% - 78px),transparent calc(100% - 22px));mask-image:linear-gradient(to bottom,#000 calc(100% - 78px),transparent calc(100% - 22px))' : ''}">
${heading}
${staff}
${note ? `<p style="margin:0;font-size:12.5px;color:var(--ink3);text-align:center">${note}</p>` : ''}
</div>
<div style="position:absolute;left:12px;right:12px;bottom:10px;${S.row(8, 'justify-content:space-between;pointer-events:none')}">
<span style="pointer-events:auto">${follow ? `<button aria-label="Seguir el compás actual" title="Vuelve a seguir el compás actual." class="lift" style="${S.row(6, 'height:34px;padding:0 13px 0 10px;border:1px solid var(--primary);border-radius:99px;background:var(--tint);color:var(--primary-text);font-size:12.5px;font-weight:700;box-shadow:var(--shadow)')}">${icon('locate-fixed', 15)}Seguir</button>` : ''}</span>
<div style="pointer-events:auto;${S.row(8)}">
${seg(segBtn('rows-2', 'Pentagrama apilado', true, 'Apilado') + segBtn('scan-line', 'Pentagrama horizontal', false, 'Horizontal'), 'Disposición del pentagrama', 'background:var(--surface);box-shadow:var(--shadow)')}
<div role="group" aria-label="Tamaño de la partitura" style="${S.row(4, 'height:36px;padding:0 6px;border-radius:11px;background:var(--surface);border:1px solid var(--line2);box-shadow:var(--shadow)')}">
<button aria-label="Reducir partitura" class="ghost" style="${S.iconBtn('width:26px;height:26px')}">${icon('minus', 14)}</button>
<input type="range" min="25" max="200" step="5" value="${zoom}" aria-label="Tamaño de la partitura" style="width:72px;--p:${(((zoom - 25) / 175) * 100).toFixed(1)}%">
<button aria-label="Ampliar partitura" class="ghost" style="${S.iconBtn('width:26px;height:26px')}">${icon('plus', 14)}</button>
<button aria-label="Restablecer tamaño" title="Restablecer tamaño" class="ghost" style="height:26px;padding:0 6px;border:0;border-radius:7px;background:transparent;font-size:12px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--ink2)">${zoom}%</button>
</div></div></div>
</section>`
}

// ---------- the one TransportBar ----------
const tb = (name, label, x = '', on = false, attrs = '') => `<button class="${on ? '' : 'ghost'}" aria-label="${label}" title="${label}" aria-pressed="${on}" ${attrs} style="${S.iconBtn(`width:38px;height:38px;border-radius:10px;${on ? 'background:var(--tint);color:var(--primary-text);' : ''}${x}`)}">${icon(name, 18)}</button>`
const letter = (t, label, off = false) => `<button class="ghost" aria-label="${label}" title="${label}" ${off ? 'disabled="true"' : ''} style="${S.iconBtn(`width:32px;height:38px;border-radius:9px;font-family:var(--head);font-size:13px;font-weight:800;color:var(--info);${off ? 'opacity:.4;cursor:default;' : ''}`)}">${t}</button>`
const read = (k, v) => `<span style="${S.col(2, 'align-items:flex-start;min-width:44px')}"><span style="font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--ink3)">${k}</span><span style="font-family:var(--head);font-size:15px;font-weight:800;font-variant-numeric:tabular-nums;color:var(--ink);white-space:nowrap">${v}</span></span>`
const mark = (t, pct) => `<span aria-hidden="true" style="position:absolute;left:${pct}%;top:-3px;transform:translateX(-50%);${S.col(0, 'align-items:center;pointer-events:none')}"><span style="font-size:9.5px;line-height:1;font-weight:800;color:var(--info)">${t}</span><span style="width:2px;height:15px;margin-top:1px;border-radius:2px;background:var(--info)"></span></span>`

/**
 * Play, restart, time and drag-to-seek; where notation exists the scored sections are marked on
 * the track. Then the musical readouts, the metronome with its tempo and speed, the class action
 * (Siguiente / Tu turno), loop A–B with saved clips, subtitles, volume and full screen.
 */
export function transport({ time = '0:00', total = '0:00', pct = 0, playing = false, sections = [], loop = null, loopOn = false, reads = [], metronome = true, bpm = 120, rate = '1×', action = null, second = null, cc = true, clips = 0, kids = false, aria = 'Posición del video', volume = 'Volumen del video' }) {
  const blocks = sections.map(([a, b]) => `<span aria-hidden="true" style="position:absolute;left:${a}%;width:${Math.max(0.6, b - a)}%;top:5px;height:10px;border-radius:3px;background:var(--success);opacity:.3;pointer-events:none"></span>`).join('')
  const act = action ? `<a href="${action.href || '#'}" class="press" style="${S.chunky(`height:48px;font-size:15px;padding:0 24px;${kids ? 'border-radius:16px;font-weight:600;font-size:17px;' : ''}`)}">${action.icon && action.lead ? icon(action.icon, 17) : ''}${action.label}${action.icon && !action.lead ? icon(action.icon, 17) : ''}</a>` : ''
  const sec = second ? `<a href="${second.href || '#'}" class="lift" style="${S.btn(`height:48px;padding:0 ${second.trail ? 14 : 16}px 0 16px;font-family:var(--head);font-weight:700;${kids ? 'border-radius:16px;' : ''}`)}">${second.icon && !second.trail ? icon(second.icon, 16) : ''}${second.label}${second.icon && second.trail ? icon(second.icon, 16) : ''}</a>` : ''
  return `<div data-transport style="${S.col(8, `padding:12px 16px 12px;border-top:${kids ? 2 : 1}px solid var(--line2);background:var(--surface)`)}">
<div style="${S.row(12)}">
<span style="font-size:12.5px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--ink2);white-space:nowrap">${time}<span style="color:var(--ink3)"> / ${total}</span></span>
<div style="position:relative;flex:1;display:grid;align-items:center">
${blocks}
<input type="range" min="0" max="100" step="0.1" value="${pct}" aria-label="${aria}" aria-valuetext="${time} de ${total}" style="position:relative;--p:${pct}%">
${loop ? `<span aria-hidden="true" title="Tramo en loop A–B" style="position:absolute;left:${loop[0]}%;right:${100 - loop[1]}%;top:7px;height:6px;background:var(--info);opacity:${loopOn ? 0.45 : 0.25};pointer-events:none"></span>${mark('A', loop[0])}${mark('B', loop[1])}` : ''}
</div>
</div>
<div style="display:grid;grid-template-columns:minmax(max-content,1fr) auto minmax(max-content,1fr);align-items:center;gap:12px">
<div style="${S.row(8, 'justify-self:start;min-width:0')}">
<button aria-label="${playing ? 'Pausar' : 'Reproducir'}" class="press" style="display:grid;place-items:center;flex:none;width:48px;height:48px;border:0;border-radius:50%;background:linear-gradient(180deg,var(--primary-hi),var(--primary));color:var(--on-primary);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 10px 22px -8px var(--glow)">${icon(playing ? 'pause' : 'play', 20, { fill: 'currentColor', style: playing ? '' : 'margin-left:2px' })}</button>
${tb('rotate-ccw', 'Reiniciar')}
${reads.length ? `<div class="lmm-hide-md" style="${S.row(18, 'height:48px;margin-left:6px;padding:0 18px;border-radius:12px;background:var(--well);border:1px solid var(--line2)')}">${reads.map(([k, v]) => read(k, v)).join('')}</div>` : ''}
</div>
<div style="${S.row(10)}">
<div role="group" aria-label="${metronome === null ? 'Tempo y velocidad' : 'Metrónomo y tempo'}" style="${S.row(2, 'height:48px;padding:0 5px;border:1px solid var(--line);border-radius:12px')}">
${metronome === null ? '' : tb('metronome', metronome ? 'Apagar metrónomo' : 'Encender metrónomo', '', metronome)}
<button aria-haspopup="dialog" aria-label="Tempo y velocidad: ${bpm} BPM, ${rate}. Abrir cronómetro" title="Tempo, velocidad, cuenta previa y clic" class="ghost" style="${S.row(6, 'height:38px;padding:0 8px 0 10px;border:0;border-radius:10px;background:transparent;font-family:var(--head);font-size:14px;font-weight:800;font-variant-numeric:tabular-nums;color:var(--ink);white-space:nowrap')}">${bpm}<span class="lmm-tool-label" style="font-family:var(--body);font-size:11px;font-weight:700;letter-spacing:.06em;color:var(--ink3)">BPM · ${rate}</span>${icon('chevron-up', 14)}</button>
</div>
${sec}${act}
</div>
<div style="${S.row(2, 'justify-self:end')}">
<div role="group" aria-label="Repetir un tramo" style="${S.row(0, 'height:38px;padding:0 2px;margin-right:4px;border:1px solid var(--line2);border-radius:11px')}">${letter('A', 'Marcar inicio del loop (A)')}${letter('B', 'Marcar fin del loop (B)', !loop)}${tb('repeat', loop ? (loopOn ? 'Bucle activado' : 'Bucle desactivado') : 'Marca A y B para repetir un fragmento', `width:34px;${loopOn ? 'color:var(--info);background:var(--info-tint)' : ''}`, loopOn)}${loop ? tb('x', 'Quitar bucle', 'width:32px') : ''}<span aria-hidden="true" style="width:1px;height:18px;margin:0 2px;background:var(--line2)"></span><button aria-haspopup="dialog" aria-label="Fragmentos guardados${clips ? `: ${clips}` : ''}" title="Fragmentos guardados" class="ghost" style="position:relative;${S.iconBtn('width:36px;height:38px;border-radius:9px')}">${icon('bookmark', 17)}${clips ? `<span aria-hidden="true" style="position:absolute;top:3px;right:1px;display:grid;place-items:center;min-width:15px;height:15px;padding:0 3px;border-radius:99px;background:var(--info);color:var(--surface);font-size:9.5px;font-weight:800;line-height:1">${clips}</span>` : ''}</button></div>
${cc ? `<button aria-label="Subtítulos" title="Subtítulos" aria-pressed="true" aria-haspopup="menu" class="ghost" style="${S.iconBtn('width:38px;height:38px;border-radius:10px;color:var(--primary-text)')}"><span style="display:grid;place-items:center;width:26px;height:19px;border:1.5px solid currentColor;border-radius:5px;font-size:10px;font-weight:800;letter-spacing:.02em">CC</span></button>` : ''}
${tb('volume-2', volume)}${tb('maximize', 'Pantalla completa')}
</div>
</div>
</div>`
}
