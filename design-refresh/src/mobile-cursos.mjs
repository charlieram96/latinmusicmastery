// Phone screens of the instrument courses (390 × 844), drawn with the real classes 3.1 and 3.2 of
// Son Cubano Timbal. The same parts as the desktop boards, restacked in one column: the video stays
// in view while the score scrolls under it, the transport keeps every control in two rows of
// 44 px targets, and what is a row of small tools on a desk becomes one "Vista" sheet.
import { icon, S, chunkyTone } from './kit.mjs'
import { page } from './frame.mjs'
import { phone } from './mobile.mjs'
import { SON, RITMO_SECTIONS, SCORE_LECCION, SCORE_GRADED, TRACKS_120, QUIZ_SONIDOS, tabsOf } from './courses.mjs'
import { H } from './coursekit.mjs'
import { picture, watermark, glass, banner, percStaff } from './player.mjs'
import { listenLogic, LISTEN_STATES } from './screens-son-b.mjs'
import { timbalito } from './kidsart.mjs'
import { AULA_CSS, pizarra, tiza, techo, guia, reloj, punto, alumno } from './aula.mjs'

const [INTRO, RITMO] = SON.modules[2].classes // classes 3.1 and 3.2
const SCORE = 'Ritmo Basico de la Cascara en el Son'
const MODULE = 'Son Cubano Timbal · Módulo 3'
const W = 390, HH = 844
const withHrefs = (list, hrefs) => list.map((t, k) => ({ ...t, href: hrefs[k] ?? '#' }))
const T32 = { 0: H('Movil-son-leccion'), 1: H('Movil-son-turno') }

// ---------- the phone transport: the same controls, 44 px targets ----------
const playBtn = (playing, label = playing ? 'Pausar' : 'Reproducir') => `<button aria-label="${label}" class="press" style="display:grid;place-items:center;flex:none;width:48px;height:48px;border:0;border-radius:50%;background:linear-gradient(180deg,var(--primary-hi),var(--primary));color:var(--on-primary);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 10px 22px -8px var(--glow)">${icon(playing ? 'pause' : 'play', 20, { fill: 'currentColor', style: playing ? '' : 'margin-left:2px' })}</button>`
const tb = (name, label, { on = false, off = false, x = '', attrs = '', size = 19 } = {}) => `<button class="${on || off ? '' : 'ghost'}" aria-label="${label}" ${on ? 'aria-pressed="true"' : ''} ${off ? 'disabled="true"' : ''} ${attrs} style="${S.iconBtn(`flex:none;width:44px;height:44px;border-radius:12px;${on ? 'background:var(--tint);color:var(--primary-text);' : ''}${off ? 'opacity:.38;cursor:default;' : ''}${x}`)}">${icon(name, size)}</button>`
const letter = (t, label, off = false) => `<button class="ghost" aria-label="${label}" ${off ? 'disabled="true"' : ''} style="${S.iconBtn(`flex:none;width:40px;height:40px;border-radius:10px;font-family:var(--head);font-size:14px;font-weight:800;color:var(--info);${off ? 'opacity:.4;cursor:default;' : ''}`)}">${t}</button>`
/** Metronome switch and the tempo button (tempo, speed, count-in and click live in its popover). */
const metro = (bpm, label = 'Tempo y velocidad') => `<div role="group" aria-label="Metrónomo y tempo" style="${S.row(0, 'flex:none;height:48px;padding:0 3px;border:1px solid var(--line);border-radius:13px')}">
${tb('metronome', 'Apagar metrónomo', { on: true, x: 'width:42px;height:40px;border-radius:10px;' })}
<button aria-haspopup="dialog" aria-label="${label}: ${bpm} BPM" class="ghost" style="${S.row(4, 'height:40px;padding:0 5px 0 8px;border:0;border-radius:10px;background:transparent;color:var(--ink)')}"><span style="${S.col(2, 'align-items:center')}"><span style="font-family:var(--head);font-size:14.5px;line-height:1;font-weight:800;font-variant-numeric:tabular-nums">${bpm}</span><span style="font-size:9px;line-height:1;font-weight:700;letter-spacing:.08em;color:var(--ink3)">BPM</span></span>${icon('chevron-up', 13)}</button>
</div>`
const scrub = ({ time, total, pct, sections = [], aria, text = `${time} de ${total}`, tail = '' }) => `<div style="${S.row(10, 'height:20px')}">
<span style="flex:none;font-size:12px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--ink2);white-space:nowrap">${time}<span style="color:var(--ink3)"> / ${total}</span></span>
<div style="position:relative;flex:1;min-width:0;display:grid;align-items:center">
${sections.map(([a, b]) => `<span aria-hidden="true" style="position:absolute;left:${a}%;width:${Math.max(0.9, b - a)}%;top:5px;height:10px;border-radius:3px;background:var(--success);opacity:.3;pointer-events:none"></span>`).join('')}
<input type="range" min="0" max="100" step="0.1" value="${pct}" aria-label="${aria}" aria-valuetext="${text}" style="position:relative;--p:${pct}%">
</div>${tail}
</div>`
const barShell = (rows, kids = false) => `<div data-transport style="${S.col(6, `padding:10px 10px 9px;border-top:${kids ? 2 : 1}px solid var(--line2);background:var(--surface)`)}">${rows}</div>`

// ---------- the score, with the platform heading at the width of a phone ----------
const heading = (chip = '') => `<div style="${S.col(3, 'flex:none')}">
<h3 style="margin:0;font-family:var(--head);font-size:14.5px;font-weight:800;letter-spacing:-.01em;line-height:1.2;text-align:center;color:var(--primary-text);text-wrap:balance">${SCORE}</h3>
<div style="${S.row(12, 'justify-content:space-between;align-items:baseline')}"><span style="font-size:12.5px;font-weight:600;color:var(--ink)">Cáscara timbal</span><span style="font-size:12px;color:var(--ink3)">LMM</span></div>
<div style="${S.row(10, 'justify-content:space-between;min-height:26px')}"><span style="font-size:12px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--ink2)">120 BPM · 4/4</span>${chip}</div>
</div>`
const beats = (beat) => `<span role="img" aria-label="${beat ? `Tiempo ${beat} de 4` : 'Sin empezar'}" style="${S.row(3)}">${[1, 2, 3, 4].map((n) => `<span style="width:6px;height:6px;border-radius:50%;background:${n === beat ? 'var(--primary)' : 'var(--line)'}"></span>`).join('')}</span>`
const barChip = (bar, of, beat, x = '') => `<span style="${S.row(8, `flex:none;height:32px;padding:0 11px;border-radius:99px;font-size:12.5px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--ink);white-space:nowrap;${x}`)}">Compás ${bar} / ${of}${beats(beat)}</span>`

// ---------- M1 · video lesson with synchronized score (class 3.2, Lección) ----------
/** The sheet behind "Vista": how video and score share the screen, the staff layout, its size and the download. */
function vistaSheet() {
  const tile = (name, label, on = false) => `<button aria-pressed="${on}" class="${on ? '' : 'opt'}" style="${S.row(10, `min-height:52px;padding:0 12px;border:1.5px solid ${on ? 'var(--primary)' : 'var(--line)'};border-radius:14px;background:${on ? 'var(--tint)' : 'var(--raised)'};font-size:13.5px;font-weight:${on ? 700 : 600};color:${on ? 'var(--primary-text)' : 'var(--ink)'};text-align:left`)}"><span style="display:grid;flex:none;color:${on ? 'var(--primary-text)' : 'var(--ink2)'}">${icon(name, 18)}</span><span style="flex:1;min-width:0;line-height:1.2">${label}</span>${on ? `<span style="display:grid;flex:none">${icon('check', 16, { sw: 3 })}</span>` : ''}</button>`
  const group = (label, inner) => `<div style="${S.col(8)}"><h3 style="margin:0;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--ink3)">${label}</h3>${inner}</div>`
  const segOpt = (name, label, on) => `<button aria-pressed="${on}" class="${on ? '' : 'ghost'}" style="${S.row(8, `flex:1;justify-content:center;height:40px;border:0;border-radius:10px;font-size:14px;font-weight:${on ? 700 : 600};background:${on ? 'var(--raised)' : 'transparent'};color:${on ? 'var(--primary-text)' : 'var(--ink2)'};box-shadow:${on ? 'var(--shadow-sm)' : 'none'}`)}">${icon(name, 16)}${label}</button>`
  return `<div style="position:absolute;inset:0;background:rgba(6,5,4,.62)"></div>
<section aria-label="Vista" style="position:absolute;left:0;right:0;bottom:0;${S.col(16, 'padding:8px 16px 20px;border:1px solid var(--line);border-bottom:0;border-radius:26px 26px 0 0;background:var(--surface);box-shadow:0 -24px 60px rgba(0,0,0,.5)')}">
<span aria-hidden="true" style="align-self:center;width:40px;height:4px;border-radius:99px;background:var(--line)"></span>
<header style="${S.row(10, 'justify-content:space-between;margin-top:-6px')}"><h2 style="${S.h(19, 800, 'letter-spacing:-.02em')}">Vista</h2><button aria-label="Cerrar" class="ghost" style="${S.iconBtn('width:44px;height:44px;margin-right:-8px;border-radius:50%')}">${icon('x', 20)}</button></header>
${group('Diseño', `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">${tile('rows-2', 'Apilado', true)}${tile('picture-in-picture-2', 'Imagen en imagen')}${tile('music', 'Solo partitura')}${tile('video', 'Solo video')}</div>
<button class="ghost" style="${S.row(10, 'height:44px;padding:0 12px;border:0;border-radius:12px;background:transparent;font-size:14px;font-weight:600;color:var(--ink2)')}">${icon('arrow-left-right', 17)}Intercambiar lados</button>`)}
${group('Pentagrama', `<div role="group" aria-label="Disposición del pentagrama" style="${S.row(2, 'height:48px;padding:4px;border-radius:14px;background:var(--well);border:1px solid var(--line2)')}">${segOpt('rows-2', 'Apilado', true)}${segOpt('scan-line', 'Horizontal', false)}</div>`)}
${group('Tamaño', `<div style="${S.row(6)}">${tb('minus', 'Reducir partitura', { x: 'border:1px solid var(--line);background:var(--raised);' })}<input type="range" min="25" max="200" step="5" value="50" aria-label="Tamaño de la partitura" style="flex:1;--p:14.3%">${tb('plus', 'Ampliar partitura', { x: 'border:1px solid var(--line);background:var(--raised);' })}<button aria-label="Restablecer tamaño" class="ghost" style="flex:none;width:52px;height:44px;border:0;border-radius:12px;background:transparent;font-size:14px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--ink)">50%</button></div>`)}
<button class="lift" style="${S.btn('height:48px;border-radius:13px;font-size:14.5px')}">${icon('download', 17)}Descargar partitura<span style="font-weight:500;color:var(--ink3)">PDF o MusicXML</span></button>
</section>`
}

export function movilSonLeccion() {
  const tabList = withHrefs(tabsOf(RITMO, { done: 0 }), T32)
  const anim = glass(`${icon('sparkles', 15)}${icon('check', 12, { sw: 3.2 })}`, 'right:2.4%;top:4%;height:36px;max-height:none;padding:0 11px;gap:5px', 'aria-pressed="true" aria-label="Ocultar las animaciones de la lección" title="Animaciones"')
  const video = `<div style="padding:8px 8px 0">${picture({ caption: 'Video de la lección', layers: banner({ title: 'RITMO BÁSICO', label: '"LA CÁSCARA"' }) + anim + watermark('bottom:8.6%'), radius: 14 })}</div>`
  const grip = `<button aria-label="Cambiar tamaño de video y partitura" title="Arrastra para cambiar el tamaño" class="ghost" style="display:grid;place-items:center;width:100%;height:14px;padding:0;border:0;background:transparent;cursor:row-resize"><span style="width:44px;height:4px;border-radius:99px;background:var(--line)"></span></button>`
  const pill = (label, on, extra = '') => `<button role="tab" aria-selected="${on}" class="${on ? '' : 'ghost'}" style="${S.row(6, `flex:1 1 auto;justify-content:center;height:36px;padding:0 10px;border:0;border-radius:9px;font-size:13px;font-weight:${on ? 700 : 600};background:${on ? 'var(--raised)' : 'transparent'};color:${on ? 'var(--primary-text)' : 'var(--ink2)'};box-shadow:${on ? 'var(--shadow-sm)' : 'none'};white-space:nowrap`)}">${label}${extra}</button>`
  const count = `<span style="display:grid;place-items:center;min-width:19px;height:19px;padding:0 5px;border-radius:99px;background:var(--sunken);border:1px solid var(--line);font-size:11px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--ink2)">3</span>`
  const under = `<div style="${S.row(8, 'padding:0 8px')}">
<div role="tablist" aria-label="Debajo del video" style="${S.row(2, 'flex:1;min-width:0;height:44px;padding:4px;border-radius:13px;background:var(--well);border:1px solid var(--line2)')}">${pill('Partitura', true)}${pill('Notas', false)}${pill('Discusión', false, count)}</div>
<button aria-haspopup="dialog" aria-label="Vista: diseño de video y partitura, pentagrama, tamaño y descarga" title="Vista" class="lift" style="${S.iconBtn('flex:none;width:44px;height:44px;border:1px solid var(--line);border-radius:13px;background:var(--raised);box-shadow:var(--shadow-sm)')}">${icon('layout-panel-top', 18)}</button>
</div>`
  const staff = percStaff({ bars: SCORE_LECCION, perLine: 2, width: 330, sp: 10, now: { bar: 1, slot: 5 }, label: 'Partitura sincronizada: ritmo básico de la cáscara, compás 2 de 9' })
  const score = `<div style="min-height:0;padding:8px 8px 0">
<section aria-label="Partitura sincronizada" class="lmm-scroll" style="${S.col(8, 'height:100%;overflow:auto;padding:12px 12px 40px;border:1px solid var(--line2);border-bottom:0;border-radius:16px 16px 0 0;background:var(--sunken);-webkit-mask-image:linear-gradient(to bottom,#000 calc(100% - 34px),transparent);mask-image:linear-gradient(to bottom,#000 calc(100% - 34px),transparent)')}">
${heading(barChip(2, 9, 3, 'height:26px;padding:0 10px;background:var(--well);border:1px solid var(--line2)'))}
<div style="flex:none;margin-top:-12px">${staff}</div>
</section>
</div>`
  const body = `<div style="display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto auto minmax(0,1fr);min-height:0">
${video}
${grip}
${under}
${score}
</div>`
  const clips = `<button aria-haspopup="dialog" aria-label="Fragmentos guardados: 2" class="ghost" style="position:relative;${S.iconBtn('flex:none;width:42px;height:40px;border-radius:10px')}">${icon('bookmark', 18)}<span aria-hidden="true" style="position:absolute;top:4px;right:3px;display:grid;place-items:center;min-width:15px;height:15px;padding:0 3px;border-radius:99px;background:var(--info);color:var(--surface);font-size:9.5px;font-weight:800;line-height:1">2</span></button>`
  const cc = `<button aria-label="Subtítulos" aria-pressed="true" aria-haspopup="menu" class="ghost" style="${S.iconBtn('flex:none;width:44px;height:44px;border-radius:12px;color:var(--primary-text)')}"><span style="display:grid;place-items:center;width:27px;height:20px;border:1.5px solid currentColor;border-radius:5px;font-size:10px;font-weight:800;letter-spacing:.02em">CC</span></button>`
  const bar = barShell(`
${scrub({ time: '1:23', total: '7:20', pct: 18.9, sections: RITMO_SECTIONS, aria: 'Posición del video' })}
<div style="${S.row(6, 'justify-content:space-between')}">
<div style="${S.row(4)}">${playBtn(true)}${tb('rotate-ccw', 'Reiniciar')}${metro(120)}</div>
<a href="${H('Movil-son-turno')}" class="press" style="${S.chunky('flex:none;height:48px;padding:0 16px;gap:7px;border-radius:13px;font-size:14.5px')}">Siguiente${icon('arrow-right', 16)}</a>
</div>
<div style="${S.row(6, 'justify-content:space-between')}">
<div role="group" aria-label="Repetir un tramo" style="${S.row(0, 'height:44px;padding:0 2px;border:1px solid var(--line2);border-radius:12px')}">${letter('A', 'Marcar inicio del loop (A)')}${letter('B', 'Marcar fin del loop (B)', true)}${tb('repeat', 'Marca A y B para repetir un fragmento', { x: 'width:40px;height:40px;border-radius:10px;', size: 18 })}<span aria-hidden="true" style="width:1px;height:20px;margin:0 2px;background:var(--line2)"></span>${clips}</div>
<div style="${S.row(0)}">${cc}${tb('volume-2', 'Volumen del video')}${tb('maximize', 'Pantalla completa')}</div>
</div>`)
  return page({
    title: 'Móvil · Son Cubano · Lección con partitura', dark: true, w: W, h: HH, fixed: true,
    props: { estado: { editor: 'enum', options: ['Lección', 'Vista abierta'], default: 'Lección', section: 'Estado' } },
    logic: `vals.sheet = (this.props.estado ?? 'Lección') === 'Vista abierta';`,
    body: phone({
      moduleLine: MODULE, classId: '3.2', classTitle: RITMO.title, tabList, active: 0, body, bar, more: 'acerca de y comentarios, ',
      nav: { prev: INTRO.title, current: 'Lección', next: 'Ejercicio 1', nextFull: 'Ejercicio 1 · Cascara Mano derecha', nextHref: H('Movil-son-turno'), steps: tabList.length, step: 0 },
      overlay: `<sc-if value="{{ sheet }}" hint-placeholder-val="{{ false }}">${vistaSheet()}</sc-if>`,
    }),
  })
}

// ---------- M2 · your turn on a phone (class 3.2, Ejercicio 1) ----------
/** The PlaySense scene of the desktop board, cropped by the same rule; here only its near half matters. */
function stageArt(playing) {
  // the pier, the hit line and the two pailas, drawn flat (a stand-in for the app's 3D scene)
  const L = (t) => 330 - 232 * t, R = (t) => 390 + 232 * t, Y = (t) => 268 + 260 * t
  let seed = 11
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  let city = ''
  for (let x = 70; x < 660;) {
    const w = 14 + Math.round(rnd() * 20)
    const h = Math.round(26 + rnd() * 34 + 78 * Math.max(0, 1 - Math.abs(x - 352) / 250) * (0.55 + rnd() * 0.45))
    city += `<rect x="${x}" y="${252 - h}" width="${w}" height="${h}" fill="#170D29"></rect><rect x="${x + 2}" y="${256 - h}" width="${w - 4}" height="${h - 8}" fill="url(#mt-win)"></rect>`
    x += w + 1 + Math.round(rnd() * 4)
  }
  let planks = ''
  for (let k = 1; k < 13; k++) { const t = (k / 13) ** 1.8; planks += `<line x1="${L(t)}" x2="${R(t)}" y1="${Y(t)}" y2="${Y(t)}" stroke="#FFFFFF" stroke-opacity=".05" stroke-width="${1 + t * 1.5}"></line>` }
  const lamp = (t, side) => {
    const x = side < 0 ? L(t) - 6 - 16 * t : R(t) + 6 + 16 * t, y = Y(t), h = 26 + 80 * t
    return `<line x1="${x}" x2="${x}" y1="${y}" y2="${y - h}" stroke="#0E0916" stroke-width="${1.5 + 3 * t}"></line><circle cx="${x}" cy="${y - h}" r="${9 + 16 * t}" fill="url(#mt-bulb)"></circle><circle cx="${x}" cy="${y - h}" r="${2 + 4.5 * t}" fill="#FFF2D6"></circle>`
  }
  const gem = (t, hit = false) => {
    const cx = (360 + R(t)) / 2, cy = Y(t), s = 6 + 22 * t
    return `${hit ? `<ellipse cx="${cx}" cy="${cy}" rx="${s * 2.1}" ry="${s * 0.95}" fill="none" stroke="#FFE2B0" stroke-width="2.5" opacity=".8"></ellipse>` : ''}<ellipse cx="${cx}" cy="${cy}" rx="${s * 1.25}" ry="${s * 0.56}" fill="${hit ? '#FFD08A' : '#F28C28'}" stroke="#FFE2B0" stroke-width="${0.6 + t}"></ellipse><path d="M${cx - s * 0.5} ${cy}h${s}M${cx} ${cy - s * 0.24}v${s * 0.48}" stroke="#2A1505" stroke-width="${0.8 + 1.6 * t}" stroke-linecap="round"></path>`
  }
  const far = playing ? [0.06, 0.2, 0.29, 0.47] : [0.05, 0.12, 0.17, 0.26, 0.32]
  const word = playing ? `<text x="448" y="438" text-anchor="middle" fill="#FFE2B0" stroke="#3A1608" stroke-width="6" stroke-linejoin="round" paint-order="stroke" style="font-family:var(--head);font-size:34px;font-weight:900;letter-spacing:.12em">PERFECTO</text>` : ''
  return `<svg aria-hidden="true" viewBox="0 0 720 624" preserveAspectRatio="xMidYMax slice" style="position:absolute;inset:0;width:100%;height:100%">
<defs>
<linearGradient id="mt-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140A29"></stop><stop offset=".45" stop-color="#3E1756"></stop><stop offset=".78" stop-color="#9C2F68"></stop><stop offset="1" stop-color="#F08A52"></stop></linearGradient>
<linearGradient id="mt-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6B2A69"></stop><stop offset=".5" stop-color="#3A1850"></stop><stop offset="1" stop-color="#160B26"></stop></linearGradient>
<linearGradient id="mt-pier" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A2040"></stop><stop offset="1" stop-color="#140C1B"></stop></linearGradient>
<radialGradient id="mt-sun" cx=".5" cy="1" r="1"><stop offset="0" stop-color="#FFC27A" stop-opacity=".85"></stop><stop offset=".5" stop-color="#F0638A" stop-opacity=".25"></stop><stop offset="1" stop-color="#F0638A" stop-opacity="0"></stop></radialGradient>
<radialGradient id="mt-bulb"><stop offset="0" stop-color="#FFE6B8" stop-opacity=".9"></stop><stop offset="1" stop-color="#FFB45C" stop-opacity="0"></stop></radialGradient>
<linearGradient id="mt-shell" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6E5220"></stop><stop offset=".35" stop-color="#E7C97A"></stop><stop offset=".6" stop-color="#B8923C"></stop><stop offset="1" stop-color="#5A4318"></stop></linearGradient>
<pattern id="mt-win" width="6" height="8" patternUnits="userSpaceOnUse"><rect x="1" y="1" width="2" height="3" fill="#FFD9A0" opacity=".75"></rect><rect x="4" y="5" width="1.6" height="2" fill="#FFB7D5" opacity=".5"></rect></pattern>
</defs>
<rect width="720" height="256" fill="url(#mt-sky)"></rect>
<ellipse cx="360" cy="254" rx="330" ry="120" fill="url(#mt-sun)"></ellipse>
${city}
<rect y="252" width="720" height="372" fill="url(#mt-sea)"></rect>
<rect y="252" width="720" height="5" fill="#FFB98A" opacity=".35"></rect>
<polygon points="${L(0)},${Y(0)} ${R(0)},${Y(0)} ${R(1.24)},${Y(1.24)} ${L(1.24)},${Y(1.24)}" fill="url(#mt-pier)"></polygon>
${planks}
<line x1="360" x2="360" y1="${Y(0)}" y2="${Y(1.24)}" stroke="#FFFFFF" stroke-opacity=".09" stroke-width="1.5"></line>
<line x1="${L(0)}" y1="${Y(0)}" x2="${L(1.24)}" y2="${Y(1.24)}" stroke="#F7A552" stroke-opacity=".7" stroke-width="2"></line>
<line x1="${R(0)}" y1="${Y(0)}" x2="${R(1.24)}" y2="${Y(1.24)}" stroke="#F7A552" stroke-opacity=".7" stroke-width="2"></line>
${[0.1, 0.34, 0.66].map((t) => lamp(t, -1) + lamp(t, 1)).join('')}
<line x1="${L(0.78)}" x2="${R(0.78)}" y1="${Y(0.78)}" y2="${Y(0.78)}" stroke="#FFD9A0" stroke-opacity=".28" stroke-width="12" stroke-linecap="round"></line>
<line x1="${L(0.78)}" x2="${R(0.78)}" y1="${Y(0.78)}" y2="${Y(0.78)}" stroke="#FFE9C4" stroke-width="3" stroke-linecap="round"></line>
<g>
<rect x="352" y="520" width="16" height="110" fill="#C9CED2"></rect>
<path d="M148 540 v90 h196 v-90z" fill="url(#mt-shell)"></path><ellipse cx="246" cy="540" rx="98" ry="27" fill="#D8D4C8" stroke="#E6EAED" stroke-width="5"></ellipse><ellipse cx="246" cy="540" rx="98" ry="27" fill="none" stroke="#7E848A" stroke-width="1.2"></ellipse>
<path d="M384 536 v94 h172 v-94z" fill="url(#mt-shell)"></path><ellipse cx="470" cy="536" rx="86" ry="24" fill="#D8D4C8" stroke="#E6EAED" stroke-width="5"></ellipse><ellipse cx="470" cy="536" rx="86" ry="24" fill="none" stroke="#7E848A" stroke-width="1.2"></ellipse>
</g>
${far.map((t) => gem(t)).join('')}${playing ? gem(0.78, true) : ''}${word}
</svg>`
}

export function movilSonTurno() {
  const tabList = withHrefs(tabsOf(RITMO, { done: 1 }), T32)
  const either = (a, b) => `<sc-if value="{{ uno }}" hint-placeholder-val="{{ true }}">${a}</sc-if><sc-if value="{{ dos }}" hint-placeholder-val="{{ false }}">${b}</sc-if>`
  const GLASS = 'border:1px solid rgba(255,255,255,.16);background:rgba(13,9,20,.74);backdrop-filter:blur(12px);color:#F4EFE9'
  // --- the four steps of a graded exercise, and one button for which screens show and how
  const step = (label, k, state) => {
    const on = state === 'now', ok = state === 'ok'
    const dot = ok
      ? `<span style="display:grid;place-items:center;flex:none;width:22px;height:22px;border-radius:50%;background:var(--success-tint);color:var(--success)">${icon('check', 12, { sw: 3.2 })}</span>`
      : `<span style="display:grid;place-items:center;flex:none;width:22px;height:22px;border-radius:50%;font-family:var(--head);font-size:11.5px;font-weight:800;font-variant-numeric:tabular-nums;${on ? 'background:var(--primary);color:var(--on-primary)' : 'border:1.5px solid var(--line);color:var(--ink3)'}">${k}</span>`
    const line = k < 4 ? `<span aria-hidden="true" style="flex:none;width:12px;height:2px;border-radius:2px;background:${ok ? 'var(--success)' : 'var(--line)'};opacity:${ok ? 0.5 : 1}"></span>` : ''
    const link = on
      ? `<a href="#" aria-current="step" style="${S.row(0, 'height:44px')}"><span style="${S.row(7, 'height:32px;padding:0 12px 0 5px;border-radius:99px;background:var(--tint);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap')}">${dot}${label}</span></a>`
      : `<a href="#" aria-label="${label}" title="${label}" class="ghost" style="display:grid;place-items:center;width:36px;height:44px;border-radius:12px">${dot}</a>`
    return `<li style="${S.row(3)}">${link}${line}</li>`
  }
  const path = `<nav aria-label="Pasos del ejercicio" style="${S.row(6, 'justify-content:space-between;height:52px;padding:0 8px 0 4px;border-bottom:1px solid var(--line2)')}">
<ol style="${S.row(3, 'margin:0;padding:0;list-style:none')}">${step('Demostración', 1, 'ok')}${step('Revisión', 2, 'ok')}${step('Tu turno', 3, 'now')}${step('Resultados', 4, 'todo')}</ol>
<button aria-haspopup="dialog" aria-label="Vista: pantallas visibles (PlaySense, Video, Partitura), distribución y orden de los paneles" title="Vista" class="lift" style="${S.iconBtn('flex:none;width:44px;height:40px;border:1px solid var(--line);border-radius:12px;background:var(--raised);box-shadow:var(--shadow-sm)')}">${icon('layout-panel-top', 18)}</button>
</nav>`
  // --- the stage: session readout, the teacher's video as a small picture, the two stage tools
  const stat = (k, v, x = '') => `<span style="${S.col(3, 'align-items:flex-start')}"><span style="font-size:9.5px;font-weight:700;letter-spacing:.04em;color:#B9AFC4">${k}</span><span style="font-family:var(--head);font-size:19px;line-height:1;font-weight:800;font-variant-numeric:tabular-nums;${x}">${v}</span></span>`
  const rule = `<span aria-hidden="true" style="align-self:stretch;width:1px;background:rgba(255,255,255,.14)"></span>`
  const hud = ({ live, score, combo, acc }) => `<div style="position:absolute;left:8px;top:8px;${S.col(7, `padding:8px 10px 9px;border-radius:13px;${GLASS}`)}">
<span style="${S.row(6, `font-size:10px;letter-spacing:.04em;font-weight:700;color:${live ? '#7CE0A3' : '#D8CFC6'}`)}"><span aria-hidden="true" style="width:7px;height:7px;border-radius:50%;background:${live ? '#5CC98A' : '#8A8077'};${live ? 'box-shadow:0 0 0 3px rgba(92,201,138,.25)' : ''}"></span>${live ? 'Tu sesión · En curso' : 'Tu sesión · Listo'}</span>
<div style="${S.row(9, 'align-items:flex-start')}">${stat('Puntos', `${score}<span style="font-family:var(--body);font-size:10px;font-weight:600;color:#B9AFC4"> /100</span>`)}${rule}${stat('Combo', combo, 'color:#FFA94F')}${rule}${stat('Precisión', acc === null ? '—' : `${acc}%`)}</div>
</div>`
  const pip = `<div style="position:absolute;right:8px;top:8px;width:120px;border-radius:11px;overflow:hidden;box-shadow:0 0 0 1px rgba(255,255,255,.22),0 10px 24px rgba(0,0,0,.5)">
${picture({ caption: 'Video', radius: 0, layers: watermark() })}
<button aria-label="Ampliar el video del profesor" title="Ampliar el video" style="position:absolute;inset:0;display:grid;place-items:end start;padding:5px;border:0;background:transparent;color:#F4EFE9"><span style="display:grid;place-items:center;width:24px;height:24px;border-radius:7px;background:rgba(13,11,10,.72)">${icon('maximize', 13)}</span></button>
</div>`
  const tools = `<div style="position:absolute;right:8px;top:84px;${S.row(6)}">
<button aria-haspopup="listbox" aria-label="Ciudad del escenario: Miami" title="Ciudad del escenario" style="${S.row(4, `height:40px;padding:0 8px 0 11px;border-radius:12px;font-size:12.5px;font-weight:700;white-space:nowrap;${GLASS}`)}">Miami${icon('chevron-down', 13)}</button>
<button aria-haspopup="dialog" aria-label="Colocar instrumentos" title="Colocar instrumentos" style="display:grid;place-items:center;width:44px;height:40px;border-radius:12px;${GLASS}">${icon('move', 16)}</button>
</div>`
  const lanes = `<div aria-hidden="true" style="position:absolute;left:0;right:0;bottom:6px;display:grid;grid-template-columns:1fr 1fr;justify-items:center;padding:0 9%;pointer-events:none"><span style="height:22px;padding:0 9px;border-radius:99px;background:rgba(13,9,20,.74);font-size:11px;line-height:22px;font-weight:700;color:#D8CFC6">Paila grave</span><span style="height:22px;padding:0 9px;border-radius:99px;background:rgba(242,140,40,.92);font-size:11px;line-height:22px;font-weight:800;color:#1E1105">Paila aguda</span></div>`
  const judgment = `<span role="status" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">Perfecto</span>`
  const ready = `<span role="status" style="position:absolute;left:8px;top:86px;${S.row(7, `height:28px;padding:0 11px 0 9px;border-radius:99px;font-size:12px;font-weight:700;${GLASS}`)}"><span aria-hidden="true" style="width:7px;height:7px;border-radius:50%;background:#5CC98A"></span>Escenario listo</span>`
  const stage = (playing) => `<section aria-label="PlaySense" style="position:relative;min-width:0;min-height:0;border:1px solid var(--line2);border-radius:14px;overflow:hidden;background:#140A29">
${stageArt(playing)}
${hud(playing ? { live: true, score: 88, combo: 14, acc: 92 } : { live: false, score: '—', combo: 0, acc: null })}
${pip}${tools}${playing ? judgment : ready}${lanes}
</section>`
  // --- the score strip: where the take is, the line being played and the next one
  const strip = (playing) => `<section aria-label="Partitura desplazable" style="position:relative;${S.col(0, 'flex:none;min-width:0;border:1px solid var(--line2);border-radius:14px;background:var(--sunken);overflow:hidden')}">
<header style="${S.row(8, 'flex:none;height:44px;padding:0 0 0 12px;border-bottom:1px solid var(--line2);background:var(--surface)')}">
<span style="${S.row(7, 'font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap')}"><span style="display:grid;color:var(--primary-text)">${icon('music', 15)}</span>Partitura</span>
${barChip(playing ? '07' : '01', 21, playing ? 2 : 0, 'height:28px;background:var(--well)')}
<span style="flex:1"></span>
${tb('locate-fixed', 'Seguir: la partitura acompaña la toma. Desactívalo para explorarla.', { on: true, x: 'background:transparent;', size: 18 })}
</header>
<div style="padding:2px 12px 0">${playing
    ? percStaff({ bars: SCORE_GRADED.slice(6, 8), perLine: 2, width: 330, sp: 9.6, offset: 6, end: false, now: { bar: 0, slot: 2 }, label: 'Partitura del ejercicio, compás 7 de 21' })
    : percStaff({ bars: SCORE_GRADED.slice(0, 2), perLine: 2, width: 330, sp: 9.6, end: false, label: 'Partitura del ejercicio, primeros compases' })}</div>
</section>`
  const body = `<div style="display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);min-height:0">
${path}
<div style="position:relative;min-height:0">${either(...[true, false].map((p) => `<div style="position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;gap:8px;padding:8px">${stage(p)}${strip(p)}</div>`))}</div>
</div>`
  // --- the bar of a take: nothing of the desktop bar is dropped
  const pillBtn = (inner, attrs = '', x = '') => `<button ${attrs} class="ghost" style="${S.row(6, `flex:none;height:44px;padding:0 10px;border:1px solid var(--line);border-radius:12px;background:transparent;font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;${x}`)}">${inner}</button>`
  const tracks = pillBtn(`${icon('sliders-horizontal', 17)}<span style="display:grid;place-items:center;height:22px;padding:0 7px;border-radius:99px;background:var(--tint);font-size:12px;font-weight:800;font-variant-numeric:tabular-nums;color:var(--primary-text)">${TRACKS_120.length}/${TRACKS_120.length}</span>`, `aria-haspopup="dialog" aria-label="Tocar junto con: ${TRACKS_120.length} de ${TRACKS_120.length} pistas activas" title="Tocar junto con"`)
  const takeBar = (playing) => barShell(`
${scrub({ time: playing ? '0:12' : '0:00', total: '0:42', pct: playing ? 29.8 : 0, aria: 'Posición en la toma', text: playing ? 'Compás 7 de 21' : 'Inicio', tail: playing ? `<span role="status" aria-label="Golpes recibidos: 32" style="${S.row(5, 'flex:none;font-size:12px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--ink2);white-space:nowrap')}">${icon('mic', 14)}32 golpes</span>` : '' })}
<div style="${S.row(6, 'justify-content:space-between')}">
<div role="group" aria-label="Reproducción" style="${S.row(4)}">${playBtn(playing, playing ? 'Pausa' : 'Reproducir')}${tb('square', 'Stop', { off: !playing, size: 18 })}${tb('rotate-ccw', 'Empezar de nuevo', { off: !playing })}</div>
${playing
    ? `<button class="lift" style="${S.btn('flex:none;height:48px;padding:0 16px;border-radius:13px;font-family:var(--head);font-weight:700')}">${icon('check', 16, { sw: 2.6 })}Terminar toma</button>`
    : `<a href="#" class="press" style="${chunkyTone('ok', 'flex:none;height:48px;padding:0 18px;gap:8px;border-radius:13px;font-size:14.5px')}">${icon('play', 15, { fill: 'currentColor' })}Empezar a tocar</a>`}
</div>
<div style="${S.row(6, 'justify-content:space-between')}">
<div style="${S.row(6)}">${metro(120, 'Ajustes del metrónomo')}${tracks}</div>
<div style="${S.row(playing ? 6 : 0)}">
${playing
    ? pillBtn(`<span style="display:grid;color:var(--success)">${icon('check', 14, { sw: 3 })}</span>12.3 ms`, 'disabled="true" aria-label="Micrófono sincronizado: 12.3 ms"', 'cursor:default;color:var(--ink2);font-weight:600;font-variant-numeric:tabular-nums')
    : `${tb('mic', 'Sincronizar micrófono', { attrs: 'aria-haspopup="dialog"' })}<a href="#" aria-label="Ver la demostración" title="Ver la demostración" class="ghost" style="${S.iconBtn('flex:none;width:44px;height:44px;border-radius:12px')}">${icon('eye', 19)}</a>`}
<a href="#" aria-label="Recalibrar" title="Recalibrar" class="ghost" style="${S.iconBtn('flex:none;width:44px;height:44px;border-radius:12px')}">${icon('settings', 19)}</a>
</div>
</div>`)
  const first = 'Tocando', second = 'Antes de empezar'
  return page({
    title: 'Móvil · Son Cubano · Tu turno', dark: true, w: W, h: HH, fixed: true,
    props: { estado: { editor: 'enum', options: [first, second], default: first, section: 'Estado' } },
    logic: `vals.dos = (this.props.estado ?? ${JSON.stringify(first)}) === ${JSON.stringify(second)}; vals.uno = !vals.dos;`,
    body: phone({
      moduleLine: MODULE, classId: '3.2', classTitle: RITMO.title, tabList, active: 1, body, bar: `<div>${either(takeBar(true), takeBar(false))}</div>`, more: 'acerca de y comentarios, ',
      nav: { prev: 'Lección', prevFull: 'Lección · Ritmo Básico en el Son Cubano', current: 'Ejercicio 1', next: 'Ejercicio 2', nextFull: 'Ejercicio 2 · Cascara - Mano derecha Rapido', steps: tabList.length, step: 1 },
    }),
  })
}

// ---------- M3 · listening quiz on a phone (class 3.1, Cuestionario 3; works: pick, check, continue) ----------
export function movilSonQuiz() {
  const at = 2, q = QUIZ_SONIDOS[at], total = QUIZ_SONIDOS.length
  const tabList = withHrefs(tabsOf(INTRO, { done: 3 }), {})
  const segs = QUIZ_SONIDOS.map((_, i) => `<span style="flex:1;min-width:4px;height:6px;border-radius:99px;${i < at ? 'background:var(--success)' : i === at ? '{{ segNow }}' : 'background:var(--line)'}"></span>`).join('')
  // one row: the question map, where the quiz is, the streak and the answer sounds
  const top = `<div style="${S.row(8)}">
<button aria-expanded="false" aria-label="Mapa de preguntas: ${total} preguntas. Elige una para ir directamente a ella." class="ghost" style="${S.row(5, 'flex:none;height:44px;padding:0 8px 0 10px;border:1px solid var(--line2);border-radius:12px;background:var(--sunken);font-size:12.5px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--primary-text)')}">${icon('list', 16, { sw: 2.4 })}${total}${icon('chevron-down', 14)}</button>
<div role="img" aria-label="Pregunta ${at + 1} de ${total}" style="${S.row(3, 'flex:1;min-width:0')}">${segs}</div>
<span style="flex:none;font-size:13px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--ink2);white-space:nowrap">${at + 1} / ${total}</span>
<sc-if value="{{ streak }}" hint-placeholder-val="{{ true }}"><span role="img" aria-label="{{ streakText }}" style="${S.row(4, 'flex:none;height:28px;padding:0 10px 0 7px;border-radius:99px;background:var(--tint);font-size:12.5px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--primary-text)')}">${icon('flame', 14, { fill: 'currentColor', sw: 1.6 })}{{ streakN }}</span></sc-if>
<button aria-pressed="true" aria-label="Sonido activado" class="ghost" style="${S.iconBtn('flex:none;width:44px;height:44px;border:1px solid var(--line);border-radius:12px;background:var(--raised)')}">${icon('volume-2', 17)}</button>
</div>`
  const levels = Array.from({ length: 26 }, (_, i) => Math.round(22 + Math.min(1, Math.abs(Math.sin(i * 0.83) * 0.55 + Math.sin(i * 0.27 + 0.9) * 0.3 + Math.sin(i * 2.1) * 0.15)) * 78))
  const clip = `<div role="group" aria-label="Clip de la pregunta" style="${S.col(8, 'padding:12px 14px 11px 12px;border:1px solid var(--line2);border-radius:18px;background:var(--sunken)')}">
<div style="${S.row(12)}">
${playBtn(false, 'Reproducir clip')}
<div aria-hidden="true" style="${S.row(0, 'flex:1;min-width:0;height:38px;justify-content:space-between;overflow:hidden')}">${levels.map((h) => `<span style="flex:none;width:4px;height:${h}%;border-radius:99px;background:var(--gold);opacity:.62"></span>`).join('')}</div>
<span style="flex:none;font-size:13px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--ink2)">0:03</span>
</div>
<div style="${S.row(14, 'min-height:44px;margin:-4px 0')}">
<label style="${S.row(8, 'min-height:44px;font-size:13.5px;font-weight:600;color:var(--ink);white-space:nowrap')}"><input type="checkbox" checked="true" style="width:18px;height:18px;margin:0;accent-color:var(--primary)">Metrónomo</label>
<label style="${S.row(8, 'font-size:12px;font-weight:700;letter-spacing:.06em;color:var(--ink3);white-space:nowrap')}">BPM<input type="number" min="20" max="300" value="90" aria-label="Tempo del metrónomo" style="width:64px;height:38px;padding:0 8px;border:1px solid var(--line);border-radius:10px;background:var(--raised);font:700 13.5px var(--body);font-variant-numeric:tabular-nums;color:var(--ink)"></label>
<span style="${S.row(5, 'flex:1;min-width:0;justify-content:flex-end;font-size:12px;line-height:1.25;color:var(--ink3)')}" title="Cuenta previa: 4 tiempos antes de escuchar.">${icon('timer', 14)}Cuenta de 4</span>
</div>
</div>`
  const tiles = `<div role="radiogroup" aria-label="${q.q}" style="${S.col(8)}">
<sc-for list="{{ options }}" as="o" hint-placeholder-count="3">
<button role="radio" aria-checked="{{ o.pressed }}" onClick="{{ o.pick }}" class="opt" style="${S.row(12, 'width:100%;min-height:58px;padding:9px 14px 9px 12px;border-width:1.5px;border-style:solid;border-radius:16px;text-align:left;font-size:15.5px;line-height:1.25;font-weight:500;color:var(--ink);')}{{ o.style }}">
<span style="display:grid;place-items:center;flex:none;width:34px;height:34px;border-radius:10px;font-family:var(--head);font-size:13px;font-weight:800;{{ o.badge }}">{{ o.letter }}</span>
<span style="flex:1;min-width:0">{{ o.text }}</span>
<sc-if value="{{ o.tagged }}" hint-placeholder-val="{{ false }}"><span style="${S.row(6, 'flex:none;font-size:12px;font-weight:700;white-space:nowrap;')}{{ o.tagStyle }}">{{ o.tag }}</span></sc-if>
<sc-if value="{{ o.ok }}" hint-placeholder-val="{{ false }}"><span style="color:var(--success);display:grid;flex:none">${icon('circle-check', 22)}</span></sc-if>
<sc-if value="{{ o.bad }}" hint-placeholder-val="{{ false }}"><span style="color:var(--danger);display:grid;flex:none">${icon('circle-x', 22)}</span></sc-if>
</button>
</sc-for>
</div>`
  const body = `<div class="lmm-scroll" style="${S.col(14, 'min-height:0;overflow:auto;padding:12px 12px 14px')}">
${top}
<div style="${S.col(10, 'padding:2px 4px 0')}">
<div style="${S.row(10, 'flex-wrap:wrap;row-gap:6px')}"><span style="${S.row(10, S.eyebrow('white-space:nowrap'))}"><span aria-hidden="true" style="width:22px;height:2px;border-radius:2px;background:var(--primary)"></span>Pregunta ${at + 1} de ${total}</span><span style="${S.row(6, 'height:24px;padding:0 10px;border-radius:99px;background:var(--tint);font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--primary-text);white-space:nowrap')}">${icon('ear', 12, { sw: 2.4 })}Escucha y elige</span></div>
<h2 style="${S.h(24, 800, 'letter-spacing:-.03em;line-height:1.15;text-wrap:balance')}">${q.q}</h2>
</div>
${clip}
${tiles}
</div>`
  const msg = (tone, name, title, detail = '') => `<div style="${S.row(12, detail ? 'align-items:flex-start' : '')}"><span style="display:grid;place-items:center;flex:none;width:36px;height:36px;border-radius:50%;background:var(--${tone});color:var(--surface)">${icon(name, 18, { sw: 3 })}</span><div style="${S.col(2, 'min-width:0')}"><strong style="font-family:var(--head);font-size:16px;font-weight:800;color:var(--${tone})">${title}</strong>${detail ? `<span style="font-size:14px;line-height:1.4;color:var(--ink);text-wrap:pretty">${detail}</span>` : ''}</div></div>`
  const wide = 'flex:1;height:48px;padding:0 16px;border-radius:13px;font-size:14.5px;'
  const bar = `<div>
<sc-if value="{{ open }}" hint-placeholder-val="{{ true }}">
<div style="${S.row(8, 'padding:10px 10px 10px;border-top:1px solid var(--line2)')}">
<a href="#" aria-label="Pregunta anterior" class="lift" style="${S.btn('flex:none;width:48px;height:48px;padding:0;border-radius:13px')}">${icon('arrow-left', 18)}</a>
<button onClick="{{ check }}" disabled="{{ noPick }}" class="press" style="${S.chunky(wide)}{{ checkStyle }}">Comprobar respuesta</button>
</div>
</sc-if>
<sc-if value="{{ right }}" hint-placeholder-val="{{ false }}">
<div role="status" style="${S.col(10, 'padding:12px 10px 10px 12px;border-top:1px solid var(--line2);background:var(--success-tint)')}">
${msg('success', 'check', '¡Correcto!')}
<a href="#" class="press" style="${chunkyTone('ok', wide)}flex:none">Continuar${icon('arrow-right', 17)}</a>
</div>
</sc-if>
<sc-if value="{{ wrong }}" hint-placeholder-val="{{ false }}">
<div role="status" style="${S.col(10, 'padding:12px 10px 10px 12px;border-top:1px solid var(--line2);background:var(--danger-tint)')}">
${msg('danger', 'x', 'No es correcto', `<strong style="font-weight:600">Respuesta correcta:</strong> ${q.options[q.correct]}`)}
<a href="#" class="press" style="${chunkyTone('bad', wide)}flex:none">Continuar${icon('arrow-right', 17)}</a>
</div>
</sc-if>
</div>`
  return page({
    title: 'Móvil · Son Cubano · Cuestionario de escucha', dark: true, w: W, h: HH, fixed: true,
    props: { estado: { editor: 'enum', options: LISTEN_STATES, default: 'Respuesta elegida', section: 'Estado' } },
    logic: `${listenLogic(q, at)}
vals.streakN = good ? ${at + 1} : ${at};`,
    body: phone({
      moduleLine: MODULE, classId: '3.1', classTitle: INTRO.title, tabList, active: 3, body, bar, tabScroll: 300, more: 'acerca de y comentarios, ',
      nav: { prev: 'Cuestionario', prevTail: '2', prevFull: 'Cuestionario 2 · La Importancia del Timbal', current: 'Cuestionario 3', next: 'Cuestionario', nextTail: '4', nextFull: 'Cuestionario 4 · Partes de los timbales', steps: tabList.length, step: 3 },
    }),
  })
}

// ---------- M4 · the kids classroom on a phone (class 3.2, Lección, kids world by day) ----------
/**
 * "Mi aula musical" in one column. The blackboard takes the width of the room; the header keeps the
 * scene name, Día / Noche and Animaciones; one row of pupils and the guide stay on the floor. The
 * board shows the video or the score: one chalk switch, because both at a child's size do not fit.
 */
export function movilAula() {
  const tabList = withHrefs(tabsOf(RITMO, { done: 0 }), {})
  const scene = RITMO.scene
  const either = (a, b) => `<sc-if value="{{ uno }}" hint-placeholder-val="{{ true }}">${a}</sc-if><sc-if value="{{ dos }}" hint-placeholder-val="{{ false }}">${b}</sc-if>`
  const chalk = (px, x = '') => `margin:0;font-family:var(--head);font-size:${px}px;font-weight:600;letter-spacing:-.005em;line-height:1.15;color:var(--au-chalk);${x}`
  // --- on the wall: the scene, the clock with its tip, day / night and the room's animations
  const seg = (name, label, on, side) => `<button aria-pressed="${on}" class="press" style="${S.col(1, `align-items:center;justify-content:center;width:42px;height:48px;padding:0;border:2px solid ${on ? 'var(--primary)' : 'var(--line)'};${side === 'l' ? 'border-radius:14px 0 0 14px;' : 'border-radius:0 14px 14px 0;margin-left:-2px;'}background:${on ? 'var(--tint2)' : 'var(--surface)'};color:${on ? 'var(--ink)' : 'var(--ink2)'};font-size:10.5px;font-weight:800;${on ? 'position:relative;z-index:1;' : ''}`)}"><span style="display:grid;color:${on ? 'var(--primary-text)' : 'var(--ink3)'}">${icon(name, 17, { sw: 2.4 })}</span>${label}</button>`
  const pair = (night) => `<div style="display:flex;filter:drop-shadow(0 3px 0 var(--chunk))">${seg('sun', 'Día', !night, 'l')}${seg('moon', 'Noche', night, 'r')}</div>`
  const wall = `<div style="position:relative;${S.row(6, 'padding:22px 8px 7px')}">
<header style="${S.col(3, 'flex:1;min-width:0;text-align:left')}">
<span style="font-size:9.5px;font-weight:900;letter-spacing:.055em;line-height:1.3;white-space:nowrap;color:var(--violet)">MÓDULO 3 · MI AULA MUSICAL</span>
<h2 style="margin:0;font-family:var(--head);font-size:18.5px;font-weight:600;letter-spacing:-.01em;line-height:1.1;color:var(--au-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${scene}</h2>
</header>
${punto('Reloj', reloj(32), 'flex:none;padding:6px')}
<div role="group" aria-label="Ambiente del aula" style="${S.row(6, 'flex:none')}">
<div class="day-only">${pair(false)}</div><div class="night-only">${pair(true)}</div>
<button aria-pressed="true" aria-label="Animaciones del aula activadas. Pausar" title="Animaciones" class="press" style="display:grid;place-items:center;width:44px;height:48px;padding:0;border:2px solid var(--line);border-radius:14px;background:var(--surface);color:var(--violet);box-shadow:0 3px 0 var(--chunk)">${icon('pause', 18, { sw: 2.4 })}</button>
</div>
</div>`
  // --- on the blackboard: the video or the score, the lesson's name and the chalk tools
  const video = picture({
    caption: 'Video de la lección', radius: 10, x: 'outline:2px solid var(--au-board-line)',
    layers: banner({ title: 'RITMO BÁSICO', label: '"LA CÁSCARA"' })
      + glass(`${icon('sparkles', 15)}${icon('check', 12, { sw: 3.2 })}`, 'right:2.4%;top:4%;height:36px;max-height:none;padding:0 11px;gap:5px', 'aria-pressed="true" aria-label="Ocultar las animaciones de la lección" title="Animaciones"')
      + watermark('bottom:8.6%'),
  })
  const kidsCounts = (svg) => svg.replace(/font-family="Montserrat,system-ui,sans-serif" font-size="([\d.]+)" font-weight="(\d+)"/g, (m, fs, fw) => `font-family="Fredoka,Nunito,system-ui,sans-serif" font-size="${(+fs * 1.32).toFixed(2)}" font-weight="${+fw >= 700 ? 600 : 500}"`)
  const sheet = `<section aria-label="Partitura sincronizada" class="lmm-scroll" style="${S.col(2, 'aspect-ratio:16 / 9;padding:8px 10px 0;border:2px solid var(--line);border-radius:10px;background:var(--paper);overflow:auto')}">
<h3 style="margin:0;font-family:var(--head);font-size:15px;font-weight:600;line-height:1.2;text-align:center;color:var(--primary-text)">${SCORE}</h3>
<div style="${S.row(12, 'justify-content:space-between;align-items:baseline')}"><span style="font-size:12px;font-weight:700;color:var(--ink)">Cáscara timbal</span><span style="font-size:12px;font-weight:700;color:var(--ink3)">LMM</span></div>
<div style="${S.row(10, 'justify-content:space-between')}"><span style="font-size:12px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--ink2)">120 BPM · 4/4</span>${barChip(2, 9, 3, 'height:24px;padding:0 9px;background:var(--well);border:2px solid var(--line2);font-weight:800')}</div>
<div style="flex:none;margin-top:-14px">${kidsCounts(percStaff({ bars: SCORE_LECCION, perLine: 2, width: 288, sp: 9, now: { bar: 1, slot: 5 }, label: 'Partitura sincronizada: compás 2 de 9' }))}</div>
</section>`
  const pick = (label, aria, on) => tiza(null, aria, { text: label, on, x: 'padding:0 13px' })
  const board = pizarra(`<div style="${S.col(8, 'min-width:0')}">
<div>${either(`<div>${video}</div>`, sheet)}</div>
<div style="${S.col(2, 'padding:0 2px')}"><h3 style="${chalk(16, 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis')}">Ritmo Básico en el Son Cubano</h3><span style="font-size:12px;font-weight:700;color:var(--au-chalk2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Lección · 7:20 · ${SON.teacher}</span></div>
<div role="toolbar" aria-label="Herramientas de la pizarra" style="${S.row(8, 'justify-content:space-between')}">
<div role="group" aria-label="En la pizarra" style="${S.row(4)}">${either(pick('Video', 'En la pizarra: el video', true) + pick('Partitura', 'En la pizarra: la partitura', false), pick('Video', 'En la pizarra: el video', false) + pick('Partitura', 'En la pizarra: la partitura', true))}</div>
<div style="${S.row(6)}">${tiza('rows-2', 'Diseño del espacio, pentagrama y tamaño', { menu: true, chev: false })}${tiza('download', 'Descargar partitura', { menu: true, chev: false })}</div>
</div>
</div>`, { x: 'align-self:start' })
  // --- on the floor: one row of pupils, the guide and the caption
  const pupils = [31, 91, 151, 211, 271].map((p, i) => `<span class="au-pupil" style="position:absolute;left:${p}px;top:2px;margin-left:-30px;display:grid;animation-delay:-${((i * 1.7) % 7).toFixed(1)}s">${alumno(i, 0, 60)}</span>`).join('')
  const room = `<section class="au" data-timbal-classroom aria-label="Aula musical infantil" style="position:relative;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;min-width:0;min-height:0;overflow:hidden;background:var(--au-wall)">
<div aria-hidden="true" style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(20,50,60,.1),transparent 13%,transparent 87%,rgba(20,50,60,.1))"></div>
<div aria-hidden="true" style="position:absolute;left:0;right:0;bottom:0;height:90px;border-top:6px solid var(--au-trim);background:linear-gradient(180deg,var(--au-floor2),var(--au-floor) 14px);box-shadow:0 -2px 0 var(--au-trim-line)"><span style="position:absolute;left:4%;right:4%;top:10px;bottom:20px;border:3px solid var(--au-rug-line);border-radius:50%;background:var(--au-rug)"></span></div>
${techo(false)}
${wall}
<div style="position:relative;display:grid;min-height:0;padding:0 7px">${board}</div>
<div style="position:relative;height:82px">
${pupils}
<span style="position:absolute;right:1px;bottom:19px;display:grid">${guia(timbalito({ size: 58, pose: 'hola', label: 'Tu guía Timbalito' }), 'Timbalito')}</span>
<p style="position:absolute;left:0;right:0;bottom:2px;margin:0;font-size:12px;font-weight:800;line-height:1.3;text-align:center;color:var(--au-floor-ink)">¡Tu aula está lista para descubrir la música!</p>
</div>
</section>`
  const k = 'border-radius:14px;'
  const clips = `<button aria-haspopup="dialog" aria-label="Fragmentos guardados: 2" class="ghost" style="position:relative;${S.iconBtn('flex:none;width:42px;height:40px;border-radius:12px')}">${icon('bookmark', 18, { sw: 2.2 })}<span aria-hidden="true" style="position:absolute;top:4px;right:3px;display:grid;place-items:center;min-width:15px;height:15px;padding:0 3px;border-radius:99px;background:var(--info);color:var(--surface);font-size:9.5px;font-weight:800;line-height:1">2</span></button>`
  const cc = `<button aria-label="Subtítulos" aria-pressed="true" aria-haspopup="menu" class="ghost" style="${S.iconBtn(`flex:none;width:44px;height:44px;${k}color:var(--primary-text)`)}"><span style="display:grid;place-items:center;width:27px;height:20px;border:2px solid currentColor;border-radius:6px;font-size:10px;font-weight:800;letter-spacing:.02em">CC</span></button>`
  const bar = barShell(`
${scrub({ time: '1:23', total: '7:20', pct: 18.9, sections: RITMO_SECTIONS, aria: 'Posición del video' })}
<div style="${S.row(6, 'justify-content:space-between')}">
<div style="${S.row(4)}">${playBtn(true)}${tb('rotate-ccw', 'Reiniciar', { x: k })}${metro(120)}</div>
<a href="#" class="press" style="${S.chunky('flex:none;height:48px;padding:0 16px;gap:7px;border-radius:16px;font-size:16.5px;font-weight:600')}">Siguiente${icon('arrow-right', 17, { sw: 2.4 })}</a>
</div>
<div style="${S.row(6, 'justify-content:space-between')}">
<div role="group" aria-label="Repetir un tramo" style="${S.row(0, 'height:44px;padding:0 2px;border:2px solid var(--line2);border-radius:14px')}">${letter('A', 'Marcar inicio del loop (A)')}${letter('B', 'Marcar fin del loop (B)', true)}${tb('repeat', 'Marca A y B para repetir un fragmento', { x: 'width:40px;height:40px;border-radius:12px;', size: 18 })}<span aria-hidden="true" style="width:2px;height:20px;margin:0 2px;border-radius:2px;background:var(--line2)"></span>${clips}</div>
<div style="${S.row(0)}">${cc}${tb('volume-2', 'Volumen del video', { x: k })}${tb('maximize', 'Pantalla completa', { x: k })}</div>
</div>`, true)
  const first = 'Video', second = 'Partitura'
  return page({
    title: 'Móvil · Infantil · Son Cubano · Lección en el aula', world: 'kids', dark: false, w: W, h: HH, fixed: true, extraCss: AULA_CSS,
    props: { estado: { editor: 'enum', options: [first, second], default: first, section: 'En la pizarra' } },
    logic: `vals.dos = (this.props.estado ?? ${JSON.stringify(first)}) === ${JSON.stringify(second)}; vals.uno = !vals.dos;`,
    body: phone({
      kids: true, moduleLine: MODULE, classId: '3.2', classTitle: RITMO.title, tabList, active: 0, body: room, bar, more: 'acerca de y comentarios, ',
      nav: { prev: INTRO.title, current: 'Lección', next: 'Ejercicio', nextTail: '1', nextFull: 'Ejercicio 1 · Cascara Mano derecha', steps: tabList.length, step: 0 },
    }),
  })
}
