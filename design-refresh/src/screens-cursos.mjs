// Timba Cubana en el Timbal, Bomba Timbal and Timba Conga exactly as they exist today, and the
// class menu of every real course. These three courses are still being authored: a lesson can be
// a Soundslice embed or have no video yet, an exercise can be empty and a quiz can have no
// questions. Each board shows what the approved frame does with that state. Titles, tabs,
// descriptions, durations and the score heading come from the course database (read on 2026-12-11).
import { icon, S } from './kit.mjs'
import { page, sidebar, sidebarMini } from './frame.mjs'
import { SON, TIMBA, BOMBA, CONGA } from './courses.mjs'
import { dbScreen, actionBar, nextBtn, emptyState, menuOf, miniOf, H } from './coursekit.mjs'
import { picture, watermark, soundslice, scoreHeading, layoutSwitch, transport } from './player.mjs'

// ---- real texts (class_items.description_es, as authored) ----
const BOMBA_INTRO = 'Aprende la historia y el significado cultural de la música bomba de Puerto Rico. Cubriremos la estructura básica y el carácter del ritmo.'
const CONGA_INTRO = 'En esta lección comenzamos a conocer el instrumento que será el corazón de nuestro estudio rítmico dentro de la timba y la música cubana contemporánea: la tumbadora, también conocida como conga. Antes de aprender patrones, variaciones o recursos interpretativos, es fundamental comprender el instrumento desde su esencia, su construcción y su función musical.'

// ---- small shared pieces ----
const eyebrowLine = (t, x = '') => `<span style="${S.row(10, S.eyebrow(x))}"><span aria-hidden="true" style="flex:none;width:22px;height:2px;border-radius:2px;background:var(--primary)"></span>${t}</span>`
const teacher = (course, x = '') => `<span style="${S.row(9, x)}"><span style="display:grid;place-items:center;flex:none;width:30px;height:30px;border-radius:50%;background:var(--sunken);border:1px solid var(--line);font-size:10.5px;font-weight:700;color:var(--ink2)">${course.initials}</span><span style="font-size:13.5px;font-weight:600;color:var(--ink);white-space:nowrap">${course.teacher}</span><span style="font-size:13px;color:var(--ink3);white-space:nowrap">· Instructor</span></span>`
const discusion = (x = '') => `<a href="#" class="ghost" style="${S.ghost(`height:36px;font-size:13.5px;${x}`)}">${icon('message-circle', 15)}Discusión</a>`
const chip = (name, t) => `<span style="${S.row(6, 'height:30px;padding:0 12px 0 10px;border-radius:99px;background:var(--raised);border:1px solid var(--line);font-size:13px;font-weight:600;color:var(--ink2);white-space:nowrap')}">${icon(name, 14)}${t}</span>`

// ---------- read-aloud ("Escuchar la lección") ----------
// The app offers it at the left of the action strip on every lesson that has no app video player.
// `pop` is the open settings popover; it hangs from its own button, as the app's popover does.
const narrSettings = (attrs = '', pop = '') => `<span style="position:relative;display:grid;flex:none"><button class="ghost" aria-label="Ajustes de narración" title="Ajustes de narración" aria-haspopup="dialog" ${attrs} style="${S.iconBtn('width:40px;height:46px;border-radius:11px')}">${icon('settings-2', 18)}</button>${pop}</span>`
const narrIdle = (attrs = '') => `<button class="lift" ${attrs} aria-label="Escuchar la lección" title="Escuchar la lección" style="${S.btn('height:46px;padding:0 15px 0 12px;border-radius:12px;font-family:var(--head);font-weight:700')}">${icon('headphones', 17)}<span class="lmm-tool-label">Escuchar la lección</span></button>`
const narrToggle = (label, glyph, attrs) => `<button class="press" ${attrs} aria-label="${label}" title="${label}" style="display:grid;place-items:center;flex:none;width:36px;height:36px;border:0;border-radius:50%;background:linear-gradient(180deg,var(--primary-hi),var(--primary));color:var(--on-primary);box-shadow:inset 0 1px 0 rgba(255,255,255,.3)">${glyph}</button>`
const narrOn = (pct) => `<div style="${S.row(4, 'height:46px;padding:0 14px 0 5px;border:1px solid var(--line);border-radius:12px')}">
<sc-if value="{{ running }}" hint-placeholder-val="{{ true }}">${narrToggle('Pausar narración', icon('pause', 15, { fill: 'currentColor' }), 'onClick="{{ pause }}"')}</sc-if><sc-if value="{{ paused }}" hint-placeholder-val="{{ false }}">${narrToggle('Continuar narración', icon('headphones', 17, { sw: 2.3 }), 'onClick="{{ listen }}"')}</sc-if>
<button class="ghost" onClick="{{ stop }}" aria-label="Detener narración" title="Detener narración" style="${S.iconBtn('width:34px;height:36px;border-radius:9px')}">${icon('square', 13, { fill: 'currentColor' })}</button>
<input type="range" min="0" max="100" step="1" value="${pct}" aria-label="Progreso de la narración" title="Arrastra para adelantar o retroceder" style="width:128px;margin-left:4px;--p:${pct}%">
</div>`
const speeds = ['0.8×', '0.9×', '1×', '1.1×', '1.2×']
const narrPopover = `<div role="dialog" aria-label="Ajustes de narración" style="position:absolute;left:50%;bottom:calc(100% + 18px);z-index:8;margin-left:-170px;${S.col(14, 'width:340px;padding:16px 16px 15px;border:1px solid var(--line);border-radius:16px;background:var(--raised);box-shadow:0 1px 2px rgba(0,0,0,.3),0 24px 48px -18px rgba(0,0,0,.7)')}">
<div style="${S.row(10)}"><span style="display:grid;place-items:center;flex:none;width:30px;height:30px;border-radius:9px;background:var(--tint);color:var(--primary-text)">${icon('headphones', 16)}</span><strong style="font-family:var(--head);font-size:14.5px;font-weight:800;letter-spacing:-.01em;color:var(--ink)">Escuchar la lección</strong></div>
<label style="${S.row(10)}"><span style="flex:none;width:88px;font-size:13px;font-weight:600;color:var(--ink2)">Voz femenina</span>
<span style="position:relative;flex:1;min-width:0;display:block"><select aria-label="Voz femenina" style="-webkit-appearance:none;appearance:none;width:100%;height:36px;padding:0 30px 0 11px;border:1px solid var(--line);border-radius:10px;background:var(--surface);font:inherit;font-size:13px;font-weight:600;color:var(--ink)"><option>Paulina · es-MX</option><option>Mónica · es-ES</option></select><span aria-hidden="true" style="position:absolute;right:9px;top:10px;display:grid;color:var(--ink3);pointer-events:none">${icon('chevron-down', 15)}</span></span></label>
<div style="${S.row(10)}"><span style="flex:none;width:88px;font-size:13px;font-weight:600;color:var(--ink2)">Velocidad</span>
<div role="group" aria-label="Velocidad" style="${S.row(2, 'flex:1;height:36px;padding:3px;border-radius:10px;background:var(--well);border:1px solid var(--line2)')}">${speeds.map((s) => `<button aria-pressed="${s === '1×'}" class="${s === '1×' ? '' : 'ghost'}" style="flex:1;height:28px;padding:0;border:0;border-radius:7px;font-size:12.5px;font-weight:${s === '1×' ? 700 : 600};font-variant-numeric:tabular-nums;background:${s === '1×' ? 'var(--surface)' : 'transparent'};color:${s === '1×' ? 'var(--primary-text)' : 'var(--ink3)'};box-shadow:${s === '1×' ? 'var(--shadow-sm)' : 'none'}">${s}</button>`).join('')}</div></div>
<p style="${S.p(12, 'line-height:1.5;color:var(--ink3)')}">Voz sintética. Se priorizan las voces naturales disponibles; la calidad depende del navegador y del dispositivo.</p>
<span aria-hidden="true" style="position:absolute;left:calc(50% - 6px);bottom:-7px;width:12px;height:12px;transform:rotate(45deg);border-right:1px solid var(--line);border-bottom:1px solid var(--line);background:var(--raised)"></span>
</div>`
const narrGroup = (inner) => `<div role="group" aria-label="Narración de la lección" style="${S.row(4, 'flex:none')}">${inner}</div>`

// ---------- a lesson that has text but no video yet ----------
const rings = `<svg aria-hidden="true" viewBox="0 0 400 400" style="position:absolute;right:-150px;top:-170px;width:440px;height:440px">${[60, 104, 148, 192].map((r, i) => `<circle cx="200" cy="200" r="${r}" fill="none" stroke="var(--primary)" stroke-opacity="${0.2 - i * 0.04}" stroke-width="1.2"></circle>`).join('')}</svg>`
/** The place of the picture when a lesson has no video: it says so, once, and points at what can be done. */
const noVideo = (facts = []) => `<figure class="cu-doc-fig" style="position:relative;min-width:0;min-height:0;${S.col(0, 'align-items:center;justify-content:center;padding:28px 32px;border-radius:18px;border:1px solid var(--line2);background:radial-gradient(70% 55% at 86% 0%,var(--art-glow),transparent 72%),linear-gradient(165deg,var(--art-a),var(--art-b));overflow:hidden;text-align:center')}">
${rings}
<span class="cu-nv-tile" style="position:relative;display:grid;place-items:center;border-radius:24px;background:var(--raised);border:1px solid var(--line);color:var(--primary-text);box-shadow:var(--shadow)">${icon('video-off', 32, { sw: 1.7 })}</span>
<span style="position:relative;${S.eyebrow('margin-top:var(--g)')}">Muy pronto</span>
<strong class="cu-nv-h" style="position:relative;margin-top:8px;max-width:18ch;font-family:var(--head);font-weight:800;letter-spacing:-.022em;line-height:1.2;color:var(--ink);text-wrap:balance">El video de esta lección aún no está disponible.</strong>
<figcaption style="position:relative;margin-top:10px;max-width:32ch;font-size:15px;line-height:1.55;color:var(--ink2);text-wrap:balance">Mientras tanto, puedes leerla o escucharla.</figcaption>
${facts.length ? `<div style="position:relative;${S.row(8, 'margin-top:var(--g);flex-wrap:wrap;justify-content:center')}">${facts.map(([n, t]) => chip(n, t)).join('')}</div>` : ''}
</figure>`

/**
 * The lesson as a document: what it is, who teaches it and its text on the left, the picture's
 * place on the right. The text sizes itself to the room it gets and scrolls when it is longer.
 */
const DOC_CSS = `
.cu-doc-wrap{container:cudoc / size;display:grid;min-width:0;min-height:0}
.cu-doc{--g:20px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.12fr);grid-template-rows:minmax(0,1fr);min-width:0;min-height:0}
.cu-doc-text{display:flex;flex-direction:column;min-width:0;min-height:0;overflow:auto;padding:36px 36px 40px 52px}
.cu-doc-text>div{margin:auto 0}
.cu-doc-h{font-size:34px}
.cu-doc-p{font-size:17px;line-height:1.7}
.cu-doc-fig{margin:14px 14px 14px 0}
.cu-nv-tile{width:76px;height:76px}
.cu-nv-h{font-size:24px}
@container cudoc (max-height:580px){
.cu-doc{--g:16px}
.cu-doc-text{padding:24px 30px 40px 44px}
.cu-doc-h{font-size:30px}
.cu-doc-p{font-size:16px;line-height:1.62}
.cu-nv-tile{width:66px;height:66px}
.cu-nv-h{font-size:22px}
}
@container cudoc (max-height:460px){
.cu-doc{--g:13px}
.cu-doc-text{padding:18px 28px 40px 40px}
.cu-doc-h{font-size:27px}
.cu-doc-p{font-size:15px;line-height:1.58}
.cu-nv-tile{width:58px;height:58px}
.cu-nv-h{font-size:20px}
}
@container cudoc (max-width:700px){
.cu-doc{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto;overflow:auto}
.cu-doc-text{overflow:visible;padding-bottom:24px;-webkit-mask-image:none;mask-image:none}
.cu-doc-fig{margin:0 14px 14px;min-height:280px}
}
`
const lectura = ({ course, n, total, title, text, facts = [] }) => `<div class="cu-doc-wrap"><div class="cu-doc lmm-scroll">
<article class="cu-doc-text lmm-scroll lmm-fade"><div style="${S.col(0)}">
${eyebrowLine(`Lección ${n} de ${total}`)}
<h2 class="cu-doc-h" style="margin:calc(var(--g) - 4px) 0 0;font-family:var(--head);font-weight:800;letter-spacing:-.03em;line-height:1.08;color:var(--ink);text-wrap:balance">${title}</h2>
${teacher(course, 'margin-top:calc(var(--g) - 2px)')}
<p class="cu-doc-p" style="margin:var(--g) 0 0;max-width:50ch;color:var(--ink);text-wrap:pretty">${text}</p>
<div style="${S.row(8, 'margin-top:var(--g)')}">${discusion('margin-left:-10px')}</div>
</div></article>
${noVideo(facts)}
</div></div>`

// ---------- one 16:9 media slot with the lesson's facts under it ----------
// Below the slot on an ordinary stage; beside it when the stage is short and wide.
// (Container units measure the content box of .cu-media, so its padding is already out of 100cqw / 100cqh.)
const MEDIA_CSS = `
.cu-media{container:cumedia / size;display:grid;min-width:0;min-height:0;padding:12px}
.cu-media-in{display:grid;grid-template-columns:minmax(0,1fr);grid-auto-rows:auto;gap:14px;min-width:0;min-height:0;justify-items:center;align-content:center}
.cu-slot,.cu-info{width:min(100%,calc((100cqh - 14px - 88px) * 16 / 9))}
@container cumedia (min-aspect-ratio:2/1){
.cu-media-in{grid-template-columns:auto 270px;gap:24px;justify-content:center;align-items:center}
.cu-slot{width:min(calc(100cqw - 24px - 270px),calc(100cqh * 16 / 9))}
.cu-info{width:auto}
.cu-info-in{flex-direction:column!important;align-items:flex-start!important;gap:14px!important;padding:0!important}
.cu-info-side{align-items:flex-start!important}
.cu-info-side p{white-space:normal!important}
}
`

// ---------- T1 · Timba Cubana, class 1.1, Lección: a Soundslice embed ----------
function timbaLeccion() {
  const info = `<div class="cu-info"><div class="cu-info-in" style="${S.row(24, 'justify-content:space-between;align-items:flex-start;padding:0 4px')}">
<div style="${S.col(8, 'min-width:0')}">
<span style="${S.eyebrow('font-size:10.5px')}">Lección · Soundslice</span>
<h2 style="${S.h(20, 800, 'letter-spacing:-.02em;line-height:1.2')}">Nuevo Video</h2>
${teacher(TIMBA)}
</div>
<div class="cu-info-side" style="${S.col(6, 'flex:none;align-items:flex-end')}">
<p style="${S.p(13.5, 'color:var(--ink3);white-space:nowrap')}">Esta lección aún no tiene descripción.</p>
${discusion('margin:0 -10px')}
</div>
</div></div>`
  const body = `<div class="cu-media"><div class="cu-media-in">
<div class="cu-slot">${soundslice()}</div>
${info}
</div></div>`
  return dbScreen({
    course: TIMBA, m: 0, c: 0, i: 0, title: 'Timba Cubana en el Timbal · Lección en Soundslice', doneItems: 0, extraCss: MEDIA_CSS,
    hrefs: { 1: H('Timba-ejercicio'), 3: H('Timba-cuestionario') },
    body,
    bar: actionBar({ lead: narrGroup(narrIdle() + narrSettings()), title: 'Lección en progreso', detail: '0 de 4 partes completadas', progress: 0, buttons: nextBtn('Siguiente', { href: H('Timba-ejercicio') }) }),
    navHrefs: { nextHref: H('Timba-ejercicio') },
  })
}

// ---------- T2 · Timba Cubana, class 1.1, Ejercicio 1: nothing authored yet ----------
const badge = (name) => `<span aria-hidden="true" style="position:absolute;right:-13px;top:-13px;display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:var(--tint);border:3px solid var(--surface);color:var(--primary-text)">${icon(name, 16, { sw: 2.2 })}</span>`
const staffArt = `<span style="position:relative;display:grid;place-items:center;width:264px;height:124px;border-radius:22px;background:var(--sunken);border:1px solid var(--line2)">
<svg aria-hidden="true" width="216" height="68" viewBox="0 0 216 68" fill="none">
${[12, 23, 34, 45, 56].map((y) => `<path d="M2 ${y}H214" stroke="var(--staff)" stroke-opacity=".42" stroke-width="1.1"></path>`).join('')}
<path d="M2 12V56M112 12V56M208.5 12V56" stroke="var(--staff)" stroke-opacity=".42" stroke-width="1.1"></path><rect x="211" y="12" width="3" height="44" fill="var(--staff)" fill-opacity=".42"></rect>
<rect x="12" y="23" width="4.2" height="22" fill="var(--ink3)"></rect><rect x="20.5" y="23" width="4.2" height="22" fill="var(--ink3)"></rect>
${[46, 68, 90, 132, 154, 176].map((x) => `<ellipse cx="${x}" cy="28.5" rx="6.4" ry="4.7" transform="rotate(-20 ${x} 28.5)" stroke="var(--ink2)" stroke-width="1.5" stroke-dasharray="3 2.6"></ellipse>`).join('')}
</svg>${badge('hourglass')}</span>`
function timbaEjercicio() {
  return dbScreen({
    course: TIMBA, m: 0, c: 0, i: 1, title: 'Timba Cubana en el Timbal · Ejercicio sin contenido', doneItems: 1,
    hrefs: { 0: H('Timba-leccion'), 3: H('Timba-cuestionario') },
    body: emptyState({
      art: staffArt, eyebrow: 'Ejercicio 1', title: 'Este ejercicio aún no está listo',
      text: 'Todavía no tiene video ni partitura. Puedes seguir con la clase.',
      x: 'background:radial-gradient(46% 56% at 50% 44%,var(--tint),transparent 74%)',
    }),
    bar: actionBar({ prev: true, title: 'Lección en progreso', detail: '1 de 4 partes completadas', progress: 0.25, buttons: nextBtn('Siguiente') }),
    navHrefs: { prevHref: H('Timba-leccion') },
  })
}

// ---------- T3 · Timba Cubana, class 1.1, Cuestionario: no questions yet ----------
const quizArt = `<span style="position:relative;${S.col(8, 'width:264px;padding:16px;border-radius:22px;background:var(--sunken);border:1px solid var(--line2)')}">
${['A', 'B', 'C'].map((l, i) => `<span style="${S.row(10, 'height:24px;padding:0 9px 0 5px;border:1px dashed var(--line);border-radius:9px')}"><span style="display:grid;place-items:center;flex:none;width:15px;height:15px;border-radius:5px;background:var(--well);font-family:var(--head);font-size:8.5px;font-weight:800;color:var(--ink3)">${l}</span><span style="height:5px;width:${[58, 76, 44][i]}%;border-radius:99px;background:var(--line)"></span></span>`).join('')}
${badge('hourglass')}</span>`
function timbaCuestionario() {
  return dbScreen({
    course: TIMBA, m: 0, c: 0, i: 3, title: 'Timba Cubana en el Timbal · Cuestionario sin preguntas', doneItems: 1,
    hrefs: { 0: H('Timba-leccion'), 1: H('Timba-ejercicio') },
    body: emptyState({
      art: quizArt, eyebrow: 'Cuestionario', title: 'Este cuestionario aún no tiene preguntas.',
      text: 'Puedes pasar a la siguiente clase.',
      x: 'background:radial-gradient(46% 56% at 50% 44%,var(--tint),transparent 74%)',
    }),
    bar: actionBar({ prev: true, title: 'Lección en progreso', detail: '1 de 4 partes completadas', progress: 0.25, buttons: nextBtn('Siguiente lección') }),
    // Only the lesson is complete: the two exercises have nothing to finish.
    navHrefs: { done: [0] },
  })
}

// ---------- B1 · Bomba Timbal, class "Lecciones", Lección 1 of 8: text, no video ----------
// Its second module is titled only "Módulo 2": the menu row keeps the name and says the rest once.
const bombaMenu = (html) => html.replace('>Módulo 2 · Muy pronto<', '>Muy pronto<')
// A module of one class counts "0 de 1 clase".
const one = (html) => html.replace('>0 de 1 clases<', '>0 de 1 clase<').replace('aria-label="0 de 1 clases completadas"', 'aria-label="0 de 1 clase completada"')
function bombaLeccion() {
  return one(bombaMenu(dbScreen({
    course: BOMBA, m: 0, c: 0, i: 0, title: 'Bomba Timbal · Lección sin video', doneItems: 0, extraCss: DOC_CSS,
    body: lectura({ course: BOMBA, n: 1, total: 8, title: 'Introducción a los Ritmos de Bomba', text: BOMBA_INTRO, facts: [['clock', '12 min']] }),
    bar: actionBar({ lead: narrGroup(narrIdle() + narrSettings()), title: 'Lección en progreso', detail: '0 de 8 partes completadas', progress: 0, buttons: nextBtn('Siguiente') }),
  })))
}

// ---------- conga notation ----------
const PUA = (cp) => String.fromCodePoint(cp)
const GLYPH = { four: PUA(0xE084), rest8: PUA(0xE4E6), head: PUA(0xE0A4), xhead: PUA(0xE0A9) }
/**
 * A conga staff in the app's engraving: five lines, percussion clef, the time signature before the
 * first bar only, a final barline, "1 y 2 y" under the notes and the synchronized playhead.
 * bars: [[eighthSlot, kind], …] with kind 's' slap (cross head), 'o' open, 'l' open on the low drum, 'r' rest.
 */
function congaStaff({ bars, perLine = 4, width = 930, sp = 11, now = null, label = 'Partitura' }) {
  const lead = sp * 6.4, lead2 = sp * 3.2, sysH = sp * 11.2, top = sp * 3.6
  const systems = []
  for (let i = 0; i < bars.length; i += perLine) systems.push(bars.slice(i, i + perLine).map((b, k) => ({ b, n: i + k })))
  let out = ''
  systems.forEach((sys, si) => {
    const y0 = si * sysH + top, x0 = 1, xl = si === 0 ? lead : lead2
    const mw = (width - xl - 2) / perLine, xe = xl + mw * sys.length
    const lastSys = si === systems.length - 1
    for (let l = 0; l < 5; l++) out += `<line x1="${x0}" x2="${xe}" y1="${y0 + l * sp}" y2="${y0 + l * sp}" stroke="var(--staff)" stroke-width="1.1"></line>`
    out += `<line x1="${x0}" x2="${x0}" y1="${y0}" y2="${y0 + 4 * sp}" stroke="var(--staff)" stroke-width="1.1"></line>`
    out += `<rect x="${x0 + sp * 0.9}" y="${y0 + sp}" width="${sp * 0.42}" height="${sp * 2}" fill="var(--note)"></rect><rect x="${x0 + sp * 1.75}" y="${y0 + sp}" width="${sp * 0.42}" height="${sp * 2}" fill="var(--note)"></rect>`
    if (si === 0) out += `<text class="sm" x="${x0 + sp * 3.5}" y="${y0 + sp}" font-size="${4 * sp}" fill="var(--note)">${GLYPH.four}</text><text class="sm" x="${x0 + sp * 3.5}" y="${y0 + 3 * sp}" font-size="${4 * sp}" fill="var(--note)">${GLYPH.four}</text>`
    sys.forEach(({ b, n }, mi) => {
      const mx = xl + mi * mw, pad = sp * 1.7
      const sx = (slot) => mx + pad + ((mw - pad * 1.5) * slot) / 8
      const isNow = now && now.bar === n
      if (isNow) out += `<rect x="${mx + 1}" y="${y0 - sp * 0.6}" width="${mw - 2}" height="${sp * 5.2}" rx="4" fill="var(--primary)" fill-opacity=".1"></rect>`
      out += `<text x="${mx + 4}" y="${y0 - sp * 0.95}" font-family="Inter,system-ui,sans-serif" font-size="${sp * 0.82}" font-weight="600" fill="${isNow ? 'var(--primary-text)' : 'var(--ink3)'}">${n + 1}</text>`
      const end = mx + mw
      if (lastSys && mi === sys.length - 1) out += `<line x1="${end - 6}" x2="${end - 6}" y1="${y0}" y2="${y0 + 4 * sp}" stroke="var(--note)" stroke-width="1.3"></line><rect x="${end - 3.6}" y="${y0}" width="3.6" height="${4 * sp}" fill="var(--note)"></rect>`
      else out += `<line x1="${end}" x2="${end}" y1="${y0}" y2="${y0 + 4 * sp}" stroke="var(--staff)" stroke-width="1.1"></line>`
      const stemTop = y0 - sp * 1.6, hw = sp * 1.18
      b.forEach(([slot, kind], ei) => {
        const cx = sx(slot)
        if (kind === 'r') { out += `<text class="sm" x="${cx - sp * 0.4}" y="${y0 + 2 * sp}" font-size="${4 * sp}" fill="var(--note)">${GLYPH.rest8}</text>`; return }
        const yN = y0 + sp * (kind === 'l' ? 2.5 : 1.5)
        const hot = isNow && now.slot === slot
        const col = hot ? 'var(--primary)' : 'var(--note)'
        const stemX = cx + hw / 2 - 0.7
        if (hot) out += `<circle cx="${cx}" cy="${yN}" r="${sp * 1.2}" fill="none" stroke="var(--primary)" stroke-width="1.6" opacity=".7"></circle>`
        out += `<text class="sm" x="${cx - hw / 2}" y="${yN}" font-size="${4 * sp}" fill="${col}">${kind === 's' ? GLYPH.xhead : GLYPH.head}</text>`
        out += `<line x1="${stemX}" x2="${stemX}" y1="${yN - sp * (kind === 's' ? 0.42 : 0.17)}" y2="${stemTop}" stroke="${col}" stroke-width="1.4"></line>`
        const next = b[ei + 1], prev = b[ei - 1]
        const pairNext = next && next[1] !== 'r' && next[0] === slot + 1 && slot % 2 === 0
        const pairPrev = prev && prev[1] !== 'r' && prev[0] === slot - 1 && slot % 2 === 1
        if (pairNext) out += `<rect x="${stemX - 0.7}" y="${stemTop}" width="${sx(slot + 1) - cx + 1.4}" height="${sp * 0.5}" fill="var(--note)"></rect>`
        else if (!pairPrev) out += `<path d="M${stemX} ${stemTop} q${sp * 0.15} ${sp * 0.95} ${sp * 0.95} ${sp * 1.45} q${sp * 0.5} ${sp * 0.55} ${sp * 0.05} ${sp * 1.5} q${sp * 0.25} -${sp * 0.95} -${sp} -${sp * 1.6}z" fill="${col}"></path>`
      })
      const cy = y0 + sp * 6.5
      for (let k = 0; k < 8; k++) {
        const hot = isNow && now.slot === k
        out += `<text x="${sx(k)}" y="${cy}" text-anchor="middle" font-family="Montserrat,system-ui,sans-serif" font-size="${hot ? sp * 1.25 : k % 2 ? sp * 0.86 : sp}" font-weight="${hot ? 800 : k % 2 ? 500 : 700}" fill="${hot ? 'var(--primary)' : k % 2 ? 'var(--ink3)' : 'var(--ink2)'}">${k % 2 === 0 ? k / 2 + 1 : 'y'}</text>`
      }
      if (isNow) {
        const px = sx(now.slot)
        out += `<line x1="${px}" x2="${px}" y1="${y0 - sp * 2.4}" y2="${y0 + sp * 4.6}" stroke="var(--primary)" stroke-width="2" stroke-linecap="round"></line><path d="M${px} ${y0 - sp * 3.1}l${sp * 0.45} ${sp * 0.5}l-${sp * 0.45} ${sp * 0.5}l-${sp * 0.45} -${sp * 0.5}z" fill="var(--primary)"></path>`
      }
    })
  })
  const h = systems.length * sysH + sp * 0.6
  return `<svg role="img" aria-label="${label}" viewBox="0 0 ${width} ${h}" style="display:block;width:min(100cqw,calc(100cqh * ${(width / h).toFixed(4)}));height:auto;max-width:${Math.round(width * 1.06)}px;color:var(--note)">${out}</svg>`
}
// One bar of tumbao, the pattern of the app's own conga fixture: slap, two open tones, the low drum, two open tones.
const TUMBAO = [[0, 's'], [1, 'r'], [2, 'o'], [3, 'o'], [4, 'l'], [5, 'r'], [6, 'o'], [7, 'o']]

// ---------- C1 · Timba Conga, Lección 1: video and score, stacked ----------
const seg = (cells, label, x = '') => `<div role="group" aria-label="${label}" style="${S.row(2, `flex:none;height:36px;padding:3px;border-radius:11px;background:var(--well);border:1px solid var(--line2);${x}`)}">${cells}</div>`
const segBtn = (name, label, on = false, text = '') => `<button aria-label="${label}" title="${label}" aria-pressed="${on}" class="${on ? '' : 'ghost'}" style="${S.row(6, `justify-content:center;min-width:30px;height:28px;padding:0 ${text ? 10 : 6}px;border:0;border-radius:8px;font-size:12.5px;font-weight:${on ? 700 : 600};background:${on ? 'var(--raised)' : 'transparent'};color:${on ? 'var(--primary-text)' : 'var(--ink3)'};box-shadow:${on ? 'var(--shadow-sm)' : 'none'}`)}">${icon(name, 15)}${text ? `<span class="lmm-tool-label">${text}</span>` : ''}</button>`
const tool = (label, control) => `<span style="${S.row(8, 'flex:none')}"><span class="lmm-tool-label" style="font-size:12px;font-weight:600;color:var(--ink3);white-space:nowrap">${label}</span>${control}</span>`
const WORK_CSS = `
.cu-work{container:cuwork / size;display:grid;min-width:0;min-height:0;padding:12px}
.cu-work-in{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,46fr) 14px minmax(0,54fr);min-width:0;min-height:0}
.cu-video{height:100%;max-width:54cqw;aspect-ratio:16 / 9}
.cu-staff{container-type:size;flex:1;min-height:0;display:grid;place-items:center}
@container cuwork (max-height:470px){
.cu-work-in{grid-template-rows:minmax(0,40fr) 14px minmax(0,60fr)}
.cu-head>div{display:grid!important;grid-template-columns:minmax(0,1fr);gap:2px!important}
.cu-head h3,.cu-head h3+div{grid-area:1 / 1}
.cu-hide-short{display:none!important}
}
`
function congaLeccion() {
  const zoom = 50
  const video = `<section aria-label="Video de la lección" style="display:grid;grid-template-columns:auto minmax(0,1fr);gap:22px;align-items:center;min-width:0;min-height:0">
<div class="cu-video">${picture({ caption: 'Video de la lección', layers: watermark() })}</div>
<div style="${S.col(10, 'min-width:0;padding-right:8px')}">
<span style="${S.eyebrow('font-size:10.5px')}">Lección 1 de 3</span>
<h2 style="${S.h(22, 800, 'letter-spacing:-.02em;line-height:1.18;text-wrap:balance')}">Partes de la Tumbadora y Afinación</h2>
${teacher(CONGA)}
<p class="cu-hide-short" style="${S.p(13.5, 'color:var(--ink3)')}">Esta lección aún no tiene descripción.</p>
<div style="${S.row(8, 'margin-top:2px')}">${discusion('margin-left:-10px')}</div>
</div>
</section>`
  const grip = `<button aria-label="Cambiar tamaño de video y música" title="Arrastra para cambiar el tamaño · flechas para ajustar · doble clic para restablecer" class="ghost" style="display:grid;place-items:center;width:100%;height:14px;padding:0;border:0;border-radius:8px;background:transparent;cursor:row-resize"><span style="width:44px;height:4px;border-radius:99px;background:var(--line)"></span></button>`
  const tools = `<div role="toolbar" aria-label="Herramientas de la partitura" style="${S.row(16, 'flex:none;justify-content:space-between;flex-wrap:wrap;row-gap:6px;padding:6px 8px 6px 12px;border-top:1px solid var(--line2);background:var(--surface)')}">
${tool('Diseño', layoutSwitch('stack'))}
<div style="${S.row(16, 'flex:none')}">
${tool('Pentagrama', seg(segBtn('rows-2', 'Pentagrama apilado', true, 'Apilado') + segBtn('scan-line', 'Pentagrama horizontal', false, 'Horizontal'), 'Disposición del pentagrama'))}
${tool('Tamaño', `<div role="group" aria-label="Tamaño de la partitura" style="${S.row(4, 'flex:none;height:36px;padding:0 6px;border-radius:11px;background:var(--well);border:1px solid var(--line2)')}">
<button aria-label="Reducir partitura" class="ghost" style="${S.iconBtn('width:26px;height:26px')}">${icon('minus', 14)}</button>
<input type="range" min="25" max="200" step="5" value="${zoom}" aria-label="Tamaño de la partitura" style="width:72px;--p:${(((zoom - 25) / 175) * 100).toFixed(1)}%">
<button aria-label="Ampliar partitura" class="ghost" style="${S.iconBtn('width:26px;height:26px')}">${icon('plus', 14)}</button>
<button aria-label="Restablecer tamaño" title="Restablecer tamaño" class="ghost" style="height:26px;padding:0 6px;border:0;border-radius:7px;background:transparent;font-size:12px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--ink2)">${zoom}%</button>
</div>`)}
<button aria-label="Descargar partitura" title="Descargar partitura" aria-haspopup="menu" class="ghost" style="${S.iconBtn('flex:none;border:1px solid var(--line);border-radius:10px;background:var(--raised)')}">${icon('download', 16)}</button>
</div>
</div>`
  const score = `<section aria-label="Partitura sincronizada" style="${S.col(0, 'min-width:0;min-height:0;border:1px solid var(--line2);border-radius:16px;background:var(--sunken);overflow:hidden')}">
<div style="${S.col(8, 'flex:1;min-height:0;padding:12px 20px 10px')}">
<div class="cu-head">${scoreHeading({ title: 'Partes de la Tumbadora y Afinacion', instrument: 'Conga', tempo: '120 BPM · 4/4' })}</div>
<div class="cu-staff">${congaStaff({ bars: [TUMBAO, TUMBAO, TUMBAO, TUMBAO], now: { bar: 1, slot: 2 }, label: 'Partitura sincronizada: compás 2' })}</div>
</div>
${tools}
</section>`
  return one(dbScreen({
    course: CONGA, m: 0, c: 0, i: 0, title: 'Timba Conga · Lección con video y partitura, apilado', doneItems: 0, extraCss: WORK_CSS,
    hrefs: { 1: H('Conga-lectura') },
    body: `<div class="cu-work"><div class="cu-work-in">${video}${grip}${score}</div></div>`,
    bar: transport({ time: '1:12', total: '5:40', pct: 21.2, playing: true, bpm: 120, cc: false, action: { label: 'Siguiente', icon: 'arrow-right', href: H('Conga-lectura') } }),
    navHrefs: { nextHref: H('Conga-lectura') },
  }))
}

// ---------- C2 · Timba Conga, Lección 2: a lesson to read or listen to ----------
function congaLectura() {
  const lead = narrGroup(`<sc-if value="{{ idle }}" hint-placeholder-val="{{ false }}">${narrIdle('onClick="{{ listen }}"')}</sc-if><sc-if value="{{ active }}" hint-placeholder-val="{{ true }}">${narrOn(38)}</sc-if>${narrSettings('onClick="{{ toggle }}" aria-expanded="{{ openAttr }}"', `<sc-if value="{{ settings }}" hint-placeholder-val="{{ false }}">${narrPopover}</sc-if>`)}`)
  // The tweak sets the state the board opens in; the control itself also works (listen, pause, stop, settings).
  const logic = `
const start = this.props.estado ?? 'Narración en curso';
const t = !!this.state.touched;
const mode = t ? this.state.mode : start === 'Narración en reposo' ? 'idle' : start === 'Narración en pausa' ? 'paused' : 'running';
const open = t ? !!this.state.open : start === 'Ajustes de narración';
vals.idle = mode === 'idle';
vals.active = mode !== 'idle';
vals.running = mode === 'running';
vals.paused = mode === 'paused';
vals.settings = open;
vals.openAttr = open ? 'true' : 'false';
vals.listen = () => this.setState({ touched: true, mode: 'running', open });
vals.pause = () => this.setState({ touched: true, mode: 'paused', open });
vals.stop = () => this.setState({ touched: true, mode: 'idle', open });
vals.toggle = () => this.setState({ touched: true, mode, open: !open });
`
  return one(dbScreen({
    course: CONGA, m: 0, c: 0, i: 1, title: 'Timba Conga · Lección para leer o escuchar', doneItems: 1, logic, extraCss: DOC_CSS,
    props: { estado: { editor: 'enum', options: ['Narración en reposo', 'Narración en curso', 'Narración en pausa', 'Ajustes de narración'], default: 'Narración en curso', section: 'Estado' } },
    hrefs: { 0: H('Conga-leccion') },
    body: lectura({ course: CONGA, n: 2, total: 3, title: 'Introducción a las Tumbadoras', text: CONGA_INTRO }),
    bar: actionBar({ prev: true, lead, title: 'Lección en progreso', detail: '1 de 3 partes completadas', progress: 1 / 3, buttons: nextBtn('Siguiente') }),
    navHrefs: { prevHref: H('Conga-leccion') },
  }))
}

// ---------- the class menu of every real course ----------
/** The size of the sheet, for sheet(w, h) on the canvas. */
export const MENU_CURSOS = { w: 2046, h: 1500 }
export function menuCursos() {
  const PW = 332, PH = 1110, CAP = 112
  const { w: W, h: H0 } = MENU_CURSOS
  const shell = (cls, inner, h = PH, w = PW) => `<div class="lmm ${cls}" style="position:relative;box-sizing:content-box;flex:none;width:${w}px;height:${h}px;border:1px solid var(--line);border-radius:26px;overflow:hidden;box-shadow:var(--shadow-lg)">${inner}</div>`
  const panel = (label, notes, inner, { w = PW, cap = CAP, fact = '' } = {}) => `<figure style="${S.col(14, 'margin:0;flex:none')}">
<figcaption style="${S.col(5, `width:${w + 2}px;height:${cap}px;justify-content:flex-end`)}"><strong style="font-family:var(--head);font-size:14.5px;font-weight:800;letter-spacing:-.01em;line-height:1.25;color:var(--ink)">${label}</strong>${fact ? `<span style="font-size:12.5px;line-height:1.42;font-weight:600;color:var(--ink);font-variant-numeric:tabular-nums">${fact}</span>` : ''}${notes.map((t) => `<span style="font-size:12.5px;line-height:1.42;color:var(--ink2);text-wrap:pretty">${t}</span>`).join('')}</figcaption>
<div style="display:flex;gap:12px">${inner}</div>
</figure>`
  const menu = (course, m, o = {}) => sidebar({ standalone: true, ...menuOf(course, m, { kids: o.kids }), kids: o.kids, activeId: o.at ?? 'x', doneIds: o.done ?? [], act: o.act ?? null })
  // What each course holds today, counted from the same data the menus are drawn from.
  const census = (course) => {
    const classes = course.modules.flatMap((mod) => mod.classes)
    const ready = classes.filter((c) => c.items.length).length
    const n = (k, one, many) => `${k} ${k === 1 ? one : many}`
    return `${n(course.modules.length, 'module', 'modules')} · ${n(classes.length, 'class', 'classes')} · ${ready} with content`
  }
  const code = (t) => `<code style="padding:1px 5px;border-radius:5px;background:var(--well);font:600 11.5px var(--body);color:var(--ink);white-space:nowrap">${t}</code>`
  const rule = (name, title, text) => `<li style="display:grid;grid-template-columns:30px minmax(0,1fr);column-gap:11px;align-items:start"><span aria-hidden="true" style="display:grid;place-items:center;width:30px;height:30px;border-radius:9px;background:var(--tint);color:var(--primary-text)">${icon(name, 15)}</span><span style="font-size:13px;line-height:1.45;color:var(--ink2);text-wrap:pretty"><strong style="font-weight:700;color:var(--ink)">${title}.</strong> ${text}</span></li>`
  // Two short menus share one column: its foot lines up with the long ones.
  const CAP2 = 92, GAP2 = 26, hBomba = 520, hConga = PH - hBomba - 2 - GAP2 - CAP2 - 14
  const body = `<div style="${S.col(28, `width:${W}px;height:${H0}px;padding:44px 44px 0;background:var(--bg)`)}">
<header style="display:grid;grid-template-columns:minmax(0,540px) minmax(0,1fr);gap:64px;align-items:start">
<div style="${S.col(10)}"><span style="${S.eyebrow()}">The class menu · the courses as they are today</span><h1 style="${S.h(36, 800, 'letter-spacing:-.03em;white-space:nowrap')}">Four real courses, one menu</h1><p style="${S.p(15.5, 'line-height:1.55')}">The same menu, fed with the modules and classes of the course database. Nothing was renamed, reordered or hidden. Where a course is unfinished, the menu says so plainly.</p></div>
<div style="${S.col(12, 'padding-top:6px')}"><h2 style="margin:0;font-size:11.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--ink3)">What the real data asked of it</h2>
<ol style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 34px;margin:0;padding:0;list-style:none">
${rule('hourglass', 'A module with nothing to study', `It keeps its place in the course and reads ${code('Muy pronto')}, whether it has no classes or only empty ones.`)}
${rule('circle-dashed', 'A class without activities', `It stays on the path, marked ${code('Aún sin contenido')}, so the shape of the course is visible.`)}
${rule('heading', 'Modules titled only "Módulo 1"', 'The description becomes the name when there is one. Otherwise the course name leads the card.')}
${rule('text-wrap', 'Long class titles', 'They wrap at 14 px and the row grows. No title is shortened or cut.')}
${rule('pencil-line', 'Titles as authored', 'Typos, an English title and "Nuevo Video" appear as written. Fixing them is an edit to the course.')}
${rule('hash', 'One numbering', 'Classes are numbered module.class in every course, the number the header and the navigation use.')}
</ol></div>
</header>
<div style="display:flex;gap:24px;align-items:flex-start">
${panel('Son Cubano Timbal · module 3 open', ['Module 2 holds ten classes without content; modules 4 and 5 hold no classes yet.'], shell('dark', menu(SON, 2, { at: '3.2', done: ['3.1'], act: { done: 0, at: 0, total: 7, label: 'Lección' } })), { fact: census(SON) })}
${panel('Son Cubano Timbal · module 2 open', ['Ten classes, none with an activity yet. Three titles are kept as authored: one in English, two with typos.'], shell('dark', menu(SON, 1)))}
${panel('Timba Cubana en el Timbal', ['Both modules are titled "Módulo n", so their descriptions name them.'], shell('dark', menu(TIMBA, 0, { at: '1.1', act: { done: 0, at: 0, total: 4, label: 'Lección' } })), { fact: census(TIMBA) })}
<div style="${S.col(GAP2, 'flex:none')}">
${panel('Bomba Timbal', ['One class, "Lecciones", holding eight lessons. No module has a description.'], shell('dark', one(bombaMenu(menu(BOMBA, 0, { at: '1.1', act: { done: 0, at: 0, total: 8, label: 'Lección 1' } }))), hBomba), { fact: census(BOMBA) })}
${panel('Timba Conga', ['The smallest course: one class of three lessons.'], shell('dark', one(menu(CONGA, 0, { at: '1.1', act: { done: 1, at: 1, total: 3, label: 'Lección 2' } })), hConga), { cap: CAP2, fact: census(CONGA) })}
</div>
${panel('Son Cubano Timbal · kids world', ['The same data as a trail, with Timbalito as guide. The line under each module name comes from the app.'], shell('kids', menu(SON, 2, { kids: true, at: '3.2', done: ['3.1'], act: { done: 0, at: 0, total: 7, label: 'Lección' } })))}
${panel('Folded', ['A dot per class, module by module. A module with nothing yet is one clock.'], `${shell('dark', sidebarMini({ standalone: true, ...miniOf(SON), activeId: '3.2', doneIds: ['3.1'] }), PH, 76)}${shell('dark', sidebarMini({ standalone: true, ...miniOf(TIMBA), activeId: '1.1' }), PH, 76)}`, { w: 166 })}
</div>
</div>`
  return page({ title: 'Menú de clases · Cursos reales', dark: false, body, w: W, h: H0, fixed: true })
}

// ---------- the row of these courses on the canvas ----------
export const rows = ({ live, sheet }) => [
  { key: 'cursos', title: 'Timba Cubana, Bomba Timbal and Timba Conga · the other courses as they are today', boards: [
    ['Timba-leccion', 'Timba Cubana · Lesson in a Soundslice player', timbaLeccion()],
    ['Timba-ejercicio', 'Timba Cubana · Exercise with nothing authored yet', timbaEjercicio()],
    ['Timba-cuestionario', 'Timba Cubana · Quiz without questions', timbaCuestionario()],
    ['Bomba-leccion', 'Bomba Timbal · Lesson 1 of 8, text and no video yet', bombaLeccion()],
    ['Conga-leccion', 'Timba Conga · Lesson 1, video and score stacked (staff is a stand-in)', congaLeccion()],
    ['Conga-lectura', 'Timba Conga · Lesson 2, to read or listen to', congaLectura(), live],
    ['Menu-cursos', 'Class menu · every real course', menuCursos(), sheet(MENU_CURSOS.w, MENU_CURSOS.h)],
  ] },
]
