// Kids world (ages 6 to 9) · the same class frame, tabs, tools and navigation as the classic world,
// set in the garden of module 1. Copy and controls follow components/solfeo-kids and the kids quiz.
import { icon, mark, S, fluidCss } from './kit.mjs'
import { page, classScreen, lessonBar, toolBtn } from './frame.mjs'
import { traceBoard } from './notation.mjs'
import { NOTES, NOTE_COLORS, KIDS_QUIZ_11 } from './data.mjs'
import { corcheita, lechuza, aranita, mariposa, brote, girasol, pajarito, jardin, destello, estrella, cofre, cara, nube, MUNDOS } from './kidsart.mjs'
import { paper, kh, kp, tag, kbtn, kbtn2, round, TAILS, bubble, scene, kbar, spark, rays } from './kidskit.mjs'

const INK = '#283852'
const H = (dark, name) => `${dark ? 'Infantil-noche-' : 'Infantil-'}${name}.dc.html`

const T11 = (d) => [
  { label: 'Lección', kind: 'lesson', href: H(d, 'portada') },
  { label: 'Ejercicio 1', kind: 'exercise', href: '#' },
  { label: 'Ejercicio 2', kind: 'exercise', href: '#' },
  { label: 'Ejercicio 3', kind: 'exercise', href: '#' },
  { label: 'Ejercicio 4', kind: 'exercise', href: '#' },
  { label: 'Quiz', kind: 'quiz', href: H(d, 'quiz') },
]
const T12 = (d) => [
  { label: 'Lección', kind: 'lesson', href: '#' },
  { label: 'Ejercicio', kind: 'exercise', href: H(d, 'rutina') },
  { label: 'Quiz', kind: 'quiz', href: '#' },
]
const done = (list, n) => list.map((t, i) => (i < n ? { ...t, done: true } : t))
const C11 = { kids: true, activeId: '1.1', doneIds: [], classId: '1.1', classTitle: 'Origen y nombres de las notas' }
const C12 = { kids: true, activeId: '1.2', doneIds: ['1.1'], classId: '1.2', classTitle: 'Pentagrama, líneas y espacios' }

// ---------- K0 · module 1 welcome cover (WelcomeCover) ----------
export function bienvenida({ dark = false } = {}) {
  const tones = [1, 5, 6, 4, 0]
  const arc = (x) => { const t = (x - 20) / 860; return -72 * t * (1 - t) }
  const noteFriend = (i) => {
    const c = NOTE_COLORS[tones[i]], x = 170 + i * 142, y = 176 - i * 13 + arc(x)
    return `<g transform="translate(${x} ${y.toFixed(1)})"><path d="M17 -3 V-66" stroke="${c.line}" stroke-width="5.5" stroke-linecap="round"></path><ellipse rx="20" ry="15" transform="rotate(-18)" fill="${c.fill}" stroke="${c.line}" stroke-width="3.2"></ellipse><circle cx="-7" cy="-2" r="2.6" fill="${INK}"></circle><circle cx="5" cy="-5" r="2.6" fill="${INK}"></circle><path d="M-5 4 Q1 9 8 2" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"></path></g>`
  }
  const staffArt = `<svg aria-hidden="true" viewBox="0 0 900 250" style="display:block;width:100%;height:auto;overflow:visible">
${[72, 98, 124, 150, 176].map((y) => `<path d="M20 ${y} Q450 ${y - 36} 880 ${y}" fill="none" stroke="var(--staff)" stroke-width="2.6" stroke-linecap="round" opacity=".75"></path>`).join('')}
${[0, 1, 2, 3, 4].map(noteFriend).join('')}
</svg>`
  const detail = (k, v, small = '') => `<div style="${S.col(2, `padding:12px 18px;border-radius:20px;background:var(--surface);border:2px solid var(--line)`)}"><span style="font-size:11.5px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:var(--violet)">${k}</span><span style="font-size:16.5px;font-weight:800;color:var(--ink)">${v}</span>${small ? `<span style="font-size:13px;font-weight:700;color:var(--ink3)">${small}</span>` : ''}</div>`
  const body = scene(`
<div style="position:relative;display:grid;grid-template-rows:auto minmax(0,1fr) auto;min-height:100%;padding:26px 36px 20px">
<div style="${S.col(8, 'align-items:center;text-align:center')}">
${tag(`${mark(18, 'lgw')}Latin Music Mastery`)}
<h2 style="${kh(68, 'margin-top:4px;letter-spacing:-.02em')}">Solfeo Aplicado</h2>
<p style="${kp(21, 'color:var(--ink)')}">Lectura y comprensión del lenguaje musical</p>
<span style="${S.row(8, 'margin-top:8px;height:38px;padding:0 20px;border-radius:99px;background:linear-gradient(180deg,#FFD45C,#FFC233);border:2px solid #E0A21A;box-shadow:0 4px 0 #C98F14;color:#4A3200;font-family:var(--head);font-size:15px;font-weight:600;letter-spacing:.09em;text-transform:uppercase')}">${icon('sparkles', 17, { sw: 2.2 })}Mi primera aventura musical</span>
</div>
<div style="position:relative;min-height:190px;display:grid;align-items:end">
<div style="position:relative;width:100%;max-width:880px;margin:0 auto;padding:0 0 26px 120px">${staffArt}
${spark(30, '#FFD45C', 'left:23%;top:2%')}${spark(20, '#FFF1B8', 'right:8%;top:6%')}${spark(16, '#FFD45C', 'right:30%;top:-4%')}
</div>
<div style="position:absolute;left:1%;bottom:-4px">${corcheita({ size: 196, pose: 'hola' })}</div>
</div>
<div style="${S.row(14, 'justify-content:space-between;align-items:flex-end;flex-wrap:wrap')}">
<div style="${S.row(12, 'flex-wrap:wrap;margin-left:206px')}">
${detail('Manual de estudio', 'Teoría · lectura · escritura · entonación')}
${detail('Dirección pedagógica', 'Raffy Pérez', 'Edición de trabajo 0.3 · Octubre 2026')}
</div>
<span aria-hidden="true" style="opacity:.85;padding:0 4px 6px">${mark(40, 'lgw2')}</span>
</div>
</div>`, { flowers: false, bushes: false, hills: 34, stars: [[20, 40, 2], [24, 110, 2.4], [18, 215, 2], [11, 250, 1.8], [26, 285, 2.2], [6, 330, 2], [22, 165, 7], [78, 150, 2.2], [88, 175, 2], [96, 140, 2.4], [74, 240, 1.8], [92, 265, 2.2], [83, 215, 6]] })
  const bar = kbar(
    toolBtn('pause', 'Pausar animaciones', { kids: true }),
    `<span style="${S.row(10, 'margin-right:6px')}"><span style="display:grid">${MUNDOS[0].draw(44)}</span><span style="${S.col(0)}"><span style="font-size:11.5px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:var(--violet)">Módulo 1</span><span style="font-family:var(--head);font-size:18px;font-weight:600;color:var(--ink)">El jardín de las notas</span></span></span>
<a href="${H(dark, 'portada')}" class="press" style="${kbtn('min-height:58px;font-size:21px;padding:0 36px')}">${icon('play', 18, { fill: 'currentColor' })}Comenzar</a>`,
  )
  return page({
    title: 'Infantil · Bienvenida al curso', world: 'kids', dark,
    body: classScreen({ fit: { w: 1014, h: 675.2 },  kids: true, activeId: '', doneIds: [], classId: 'Módulo 1', classTitle: 'Elementos de la notación musical', tabList: null, body, bar, nav: { prev: 'Solfeo Infantil Aplicado', current: 'Bienvenida', next: '1.1 · Origen y nombres de las notas', nextHref: H(dark, 'portada') } }),
  })
}

// ---------- K1 · lesson opening (GardenCover) ----------
export function portada({ dark = false } = {}) {
  const lift = [12, 2, 0, 10, 16, 6, 0, 8]
  const friends = Array.from({ length: 8 }, (_, i) => {
    const c = NOTE_COLORS[i % 7], on = i === 2
    return `<button aria-label="Escuchar sonido misterioso ${i + 1}" aria-pressed="${on}" class="press lift" style="position:relative;${S.col(2, `align-items:center;justify-content:center;flex:none;width:92px;height:112px;margin-top:${lift[i]}px;border:3px solid ${c.line};border-radius:28px;background:${c.fill};color:${INK};box-shadow:0 6px 0 ${c.line}${on ? ',0 0 0 5px var(--surface),0 0 0 9px var(--primary)' : ''}`)}">
<svg aria-hidden="true" width="40" height="14" viewBox="0 0 40 14"><circle cx="9" cy="7" r="4.4" fill="${INK}"></circle><circle cx="31" cy="7" r="4.4" fill="${INK}"></circle><circle cx="10.500" cy="5.400" r="1.500" fill="#fff"></circle><circle cx="32.500" cy="5.400" r="1.500" fill="#fff"></circle></svg>
<span style="font-family:var(--head);font-size:46px;font-weight:700;line-height:1">?</span>
${on ? `<span aria-hidden="true" style="position:absolute;left:50%;top:-40px;transform:translateX(-50%);display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--surface);border:2px solid var(--primary);color:var(--primary-text)">${icon('audio-lines', 17, { sw: 2.6 })}</span>` : ''}</button>`
  }).join('\n')
  const chip = (art, t) => `<span style="${S.row(8, 'height:42px;padding:0 18px 0 7px;border-radius:99px;background:var(--surface);border:2px solid var(--line);font-size:16px;font-weight:800;color:var(--ink)')}"><span style="display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--violet-tint);color:var(--violet)">${art}</span>${t}</span>`
  const body = scene(`
<div style="position:relative;${S.col(0, 'align-items:center;min-height:100%;padding:22px 36px 0')}">
<div style="${S.col(8, 'align-items:center;text-align:center;max-width:800px')}">
${tag('Origen y nombres de las notas')}
<h2 style="${kh(48, 'margin-top:2px')}">¡La música empieza contigo!</h2>
<p style="${kp(19)}">Toca un sonido misterioso y escucha. Durante la lección descubrirás su nombre.</p>
</div>
<div role="group" aria-label="Sonidos misteriosos" style="${S.row(12, 'flex-wrap:wrap;justify-content:center;align-items:flex-start;margin-top:40px')}">
${friends}
</div>
<div style="${S.row(10, 'flex-wrap:wrap;justify-content:center;margin-top:22px')}">${chip(icon('ear', 16, { sw: 2.4 }), 'Escucha')}${chip(icon('flower-2', 16, { sw: 2.4 }), 'Explora')}${chip(icon('puzzle', 16, { sw: 2.4 }), 'Juega')}</div>
<div style="flex:1;min-height:14px"></div>
<div style="${S.row(16, 'align-self:stretch;justify-content:space-between;align-items:flex-end;flex-wrap:wrap')}">
<div style="${S.row(6, 'align-items:flex-end;min-width:0')}">
<button aria-label="Corcheita: otra pista" class="lift" style="flex:none;padding:0;border:0;background:transparent;margin:0 0 2px -6px">${corcheita({ size: 150, pose: 'hola', label: '' })}</button>
${bubble({ text: '¡Psst! Soy Corcheita. ¿Qué nota viene después de Re?', foot: '¿Todavía no sabes cuál es? Sigue el recorrido hasta «¡Conoce a las notas!» y te enseño.', x: 'max-width:440px;margin-bottom:46px' })}
</div>
<div style="${S.row(10, 'margin-bottom:92px;padding:8px 18px 8px 8px;border-radius:99px;background:var(--surface);border:2px solid var(--line)')}"><span style="display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:var(--tint);color:var(--primary-text);font-size:12px;font-weight:900">RP</span><span style="${S.col(0)}"><span style="font-size:12.5px;font-weight:800;color:var(--ink3)">Con tu instructor</span><span style="font-size:15.5px;font-weight:800;color:var(--ink)">Raffy Pérez</span></span></div>
</div>
</div>`, { bushes: false, flowers: 'right', stars: [[22, 30, 2], [30, 16, 1.8], [66, 14, 2], [97, 150, 2.2], [95, 215, 2], [97, 300, 2.4], [93, 355, 2], [80, 352, 2.2], [74, 374, 1.8], [89, 162, 6], [3, 215, 2.2], [6, 292, 2], [4, 352, 2.4], [14, 354, 1.8], [24, 370, 2.2], [5, 248, 6]] })
  return page({
    title: 'Infantil · Portada de la lección', world: 'kids', dark,
    body: classScreen({ fit: { w: 1014, h: 629.2 },  ...C11, act: { done: 0, at: 0, total: 6 }, tabList: T11(dark), activeTab: 0, body, bar: lessonBar({ page: 1, total: 7, pageTitle: 'Portada', first: true, kids: true, nextLabel: 'Siguiente' }), nav: { prev: 'Bienvenida', current: 'Lección', next: 'Ejercicio 1', steps: 6, step: 0, prevHref: H(dark, 'bienvenida'), nextHref: H(dark, 'notas') } }),
  })
}

// ---------- K2 · "¡Conoce a las notas!" (GardenPage + NoteNameStaircase + knowledge chest) ----------
export function notas({ dark = false } = {}) {
  const steps = NOTES.map((n, i) => {
    const c = NOTE_COLORS[i % 7], on = i === 2, h = 98 + i * 20
    return `<div style="position:relative;flex:1 1 0;min-width:0;max-width:112px;${S.col(0, 'align-items:center')}">
${on ? `<div style="margin-bottom:-10px">${corcheita({ size: 92, pose: 'alegre', label: 'Corcheita' })}</div>
<div style="position:absolute;right:calc(100% - 14px);bottom:${h + 16}px;width:226px">${bubble({ text: 'Mi viene después de Re. ¡Toca Mi y escúchala!', tail: 'right', x: 'padding:11px 15px 13px' })}</div>` : ''}
<button aria-label="Escuchar ${n.es}${i === 7 ? ', más agudo' : ''}" aria-pressed="${on}" class="press" style="${S.col(6, `align-items:center;justify-content:flex-start;width:100%;height:${h}px;padding-top:13px;border:3px solid ${c.line};border-bottom:0;border-radius:24px 24px 0 0;background:linear-gradient(180deg,${c.fill} 0 62%,${c.fill}CC);color:${INK};${on ? 'box-shadow:0 0 0 5px var(--surface),0 0 0 9px var(--primary)' : ''}`)}">
${cara(36)}
<span style="${S.row(3, 'font-family:var(--head);font-size:25px;font-weight:600;line-height:1')}">${n.es}${i === 7 ? icon('arrow-up', 15, { sw: 3 }) : ''}</span>
<span style="display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:rgba(255,255,255,.7);color:${INK}">${icon(on ? 'audio-lines' : 'volume-2', 15, { sw: 2.6 })}</span>
</button></div>`
  }).join('\n')
  const body = scene(`
<div style="position:relative;${S.col(0, 'min-height:100%;padding:22px 36px 0')}">
<div style="display:flex;flex-wrap:wrap;gap:20px;justify-content:space-between;align-items:flex-start">
<div style="${S.col(7, 'align-items:flex-start;flex:1 1 440px;min-width:0;max-width:560px')}">
${tag('Descubre jugando')}
<h2 style="${kh(46, 'margin-top:2px')}">¡Conoce a las notas!</h2>
<p style="${kp(19, 'color:var(--ink)')}">Toca cada escalón. Después de Si llega otro Do, más agudo.</p>
<p style="${kp(15.5, 'max-width:56ch')}">Toca cada nota para escucharla. Sube de Do a Do y después regresa. El último Do repite el nombre, pero suena más agudo.</p>
<div style="${S.row(14, 'flex-wrap:wrap;row-gap:10px;margin-top:8px')}">
<button class="press" style="${kbtn('min-height:54px')}">${icon('play', 17, { fill: 'currentColor' })}Escuchar Do–Do y regreso</button>
<span role="status" style="font-size:14.5px;font-weight:800;line-height:1.3;color:var(--ink2);max-width:26ch">Tómate tu tiempo. ¡Puedes explorar otra vez!</span>
</div>
</div>
<button aria-expanded="false" class="press" style="${S.row(12, `flex:0 1 372px;min-width:0;margin-top:128px;padding:10px 14px 10px 12px;text-align:left;${paper('border-radius:22px')}`)}">
<span style="flex:none">${cofre({ size: 46 })}</span>
<span style="${S.col(2, 'min-width:0')}"><span style="font-family:var(--head);font-size:17px;font-weight:600;color:var(--ink)">El cofre del conocimiento</span><span style="font-size:13px;font-weight:700;line-height:1.35;color:var(--ink3)">Abre para explorar la explicación completa, imágenes y ejemplos de esta página.</span></span>
<span style="display:grid;place-items:center;flex:none;width:30px;height:30px;border-radius:50%;background:var(--violet-tint);color:var(--violet)">${icon('plus', 17, { sw: 2.8 })}</span>
</button>
</div>
<div style="flex:1;min-height:14px"></div>
<div role="region" aria-label="Escalera de nombres de notas" style="${S.row(10, 'align-items:flex-end;justify-content:center;width:100%')}">
${steps}
</div>
</div>`, { sun: 'right', cloudSide: 'right', flowers: false, bushes: false, hills: 30, stars: [[48, 36, 2], [53, 86, 2.2], [56, 20, 1.8], [50, 62, 6], [8, 305, 2], [22, 290, 1.8], [38, 300, 2.4], [47, 335, 2], [58, 292, 2.2], [68, 322, 1.8], [74, 300, 6], [88, 302, 2], [96, 290, 2.2], [93, 346, 1.8]] })
  return page({
    title: 'Infantil · Conoce a las notas', world: 'kids', dark,
    body: classScreen({ fit: { w: 1014, h: 629.2 },  ...C11, act: { done: 0, at: 0, total: 6 }, tabList: T11(dark), activeTab: 0, body, bar: lessonBar({ page: 4, total: 7, pageTitle: '¡Conoce a las notas!', kids: true, nextLabel: 'Siguiente' }), nav: { prev: 'Bienvenida', current: 'Lección', next: 'Ejercicio 1', steps: 6, step: 0, prevHref: H(dark, 'portada'), nextHref: H(dark, 'quiz') } }),
  })
}

// ---------- K3 · tracing routine, "El taller de las líneas" (StaffPractice in the garden frame) ----------
export function rutina({ dark = false } = {}) {
  const stepBtn = (n, label, now) => `<li><button aria-current="${now ? 'step' : 'false'}" class="press" style="${S.row(12, `width:100%;min-height:56px;padding:8px 14px 8px 9px;border:2px solid ${now ? 'var(--primary)' : 'var(--line)'};border-radius:20px;background:${now ? 'var(--tint)' : 'var(--surface)'};box-shadow:0 4px 0 ${now ? 'var(--primary-deep)' : 'var(--chunk)'};text-align:left`)}">
<span style="display:grid;place-items:center;flex:none;width:36px;height:36px;border-radius:50%;font-family:var(--head);font-size:18px;font-weight:600;${now ? 'background:var(--primary);color:var(--on-primary)' : 'background:var(--well);color:var(--ink2)'}">${n}</span>
<span style="font-size:16px;line-height:1.25;font-weight:${now ? 900 : 800};color:${now ? 'var(--ink)' : 'var(--ink2)'}">${label}</span></button></li>`
  const W = 600, SP = 46, HB = 34 + 4 * SP + 34
  const sx = ((78 + (W - 34 - 78) * 0.42) / W) * 100, sy = ((34 + 2 * SP) / HB) * 100
  const body = scene(`
<div style="position:relative;display:flex;flex-wrap:wrap;gap:20px;align-items:stretch;min-height:100%;padding:20px 22px 18px 26px">
<div style="${S.col(12, 'flex:1 1 300px;min-width:0;max-width:340px')}">
<div style="${S.col(7, 'align-items:flex-start')}">
${tag('Descubre jugando')}
<h2 style="${kh(28, 'margin-top:2px;white-space:nowrap')}">El taller de las líneas</h2>
<p style="${kp(17)}">Dibuja, señala y colorea conmigo.</p>
</div>
<ol aria-label="Rutinas de práctica" style="${S.col(10, 'margin:2px 0 0;padding:0;list-style:none')}">
${stepBtn(1, 'Dibuja las cinco líneas', true)}
${stepBtn(2, 'Señala las líneas', false)}
${stepBtn(3, 'Colorea los cuatro espacios', false)}
</ol>
<div style="flex:1;min-height:6px"></div>
<div style="${S.col(8, 'align-items:flex-start')}">
${bubble({ text: 'Las líneas y los espacios se cuentan desde abajo.', foot: '¡Explora y practica todas las veces que quieras!', tail: 'down', x: 'padding:11px 15px 13px' })}
<div style="margin:0 0 -10px 8px">${corcheita({ size: 100, pose: 'senala' })}</div>
</div>
</div>
<div style="${S.col(13, `flex:999 1 500px;min-width:0;padding:20px 24px 18px;${paper()}`)}">
<div style="${S.row(14, 'justify-content:space-between;flex-wrap:wrap')}">
<h3 style="${kh(26)}">Dibuja las cinco líneas</h3>
<div role="status" style="${S.row(10)}"><span aria-hidden="true" style="${S.row(5)}">${[1, 1, 0, 0, 0].map((d) => `<span style="width:26px;height:10px;border-radius:99px;background:${d ? 'var(--primary)' : 'var(--well)'}"></span>`).join('')}</span><span style="font-size:15px;font-weight:800;color:var(--ink2);white-space:nowrap">2 de 5 líneas dibujadas</span></div>
</div>
<p style="${kp(16.5)}">Traza cada línea de izquierda a derecha con el dedo o el ratón. También puedes pulsar «Dibujar línea». Empieza abajo y cuenta hasta cinco.</p>
<div aria-label="Pentagrama de práctica" style="flex:1;display:grid;place-items:center;min-height:230px;padding:10px 16px;border:2px solid var(--line2);border-radius:22px;background:var(--sunken)">
<div style="position:relative;width:100%;max-width:${W}px">${traceBoard({ width: W, sp: SP, drawn: 2, kids: true })}
<div style="position:absolute;left:${sx.toFixed(2)}%;top:${sy.toFixed(2)}%;width:58px;transform:translate(-50%,-63.300%)">${aranita({ size: 58, thread: false })}</div>
</div>
</div>
<div style="${S.row(10, 'flex-wrap:wrap;justify-content:space-between')}">
<button class="press" style="${kbtn2('min-height:52px;font-size:16px')}">${icon('eraser', 18, { sw: 2.3 })}Limpiar dibujos</button>
<button class="press" style="${kbtn('min-height:52px;font-size:18px')}">${icon('pen-line', 18, { sw: 2.4 })}Dibujar línea 3</button>
</div>
<p style="${kp(14, 'color:var(--ink3);margin-top:-2px')}">Practica a tu ritmo. Puedes volver a dibujar y colorear las veces que quieras.</p>
</div>
</div>`, { sun: false, clouds: false, flowers: false, bushes: false, hills: 30, stars: [[24, 30, 2], [30, 46, 1.8], [27, 16, 6]] })
  const bar = kbar(
    `${toolBtn('metronome', 'Metrónomo', { kids: true })}${toolBtn('headphones', 'Escuchar la indicación', { kids: true, short: 'Indicación' })}${toolBtn('sliders-horizontal', 'Ajustes de sonido', { kids: true, short: 'Sonido' })}${toolBtn('pause', 'Pausar animaciones', { kids: true, short: 'Pausar' })}`,
    `<button disabled="true" style="${S.btn('height:48px;border-radius:16px;font-weight:800;font-size:15px;color:var(--ink3);background:transparent;box-shadow:none;border-color:var(--line2);cursor:default')}">${icon('chevron-left', 16)}<span class="lmm-hide-sm">Rutina anterior</span></button>
<span style="padding:0 6px;font-size:15px;font-weight:800;color:var(--ink);font-variant-numeric:tabular-nums;white-space:nowrap">Rutina 1 / 3</span>
<button class="press" style="${S.btn('height:48px;border-radius:16px;font-weight:800;font-size:15px;box-shadow:0 4px 0 var(--chunk)')}">Siguiente rutina${icon('chevron-right', 16)}</button>`,
  )
  return page({
    title: 'Infantil · Rutina de trazado', world: 'kids', dark,
    body: classScreen({ fit: { w: 1014, h: 629.2 },  ...C12, act: { done: 1, at: 1, total: 3 }, tabList: done(T12(dark), 1), activeTab: 1, body, bar, nav: { prev: 'Lección', current: 'Ejercicio', next: 'Quiz', steps: 3, step: 1, nextHref: H(dark, 'quiz') } }),
  })
}

// ---------- K4 · kids quiz, "El reto de la mariposa" (works: six real questions, clue, celebration) ----------
export function quiz({ dark = false } = {}) {
  const tones = [0, 2, 4].map((i) => ({ fill: NOTE_COLORS[i].fill, line: NOTE_COLORS[i].line }))
  const tile = (inner, c, x = '') => `<span style="display:grid;place-items:center;width:86px;height:70px;border:3px solid ${c.line};border-radius:22px;background:${c.fill};color:${INK};font-family:var(--head);font-size:30px;font-weight:600;box-shadow:0 5px 0 ${c.line};${x}">${inner}</span>`
  const drops = `<svg aria-hidden="true" width="70" height="26" viewBox="0 0 70 26"><g fill="#9DBBE8"><path d="M12 2 q-5 9 0 12 q5 -3 0 -12z"></path><path d="M35 8 q-5 9 0 12 q5 -3 0 -12z"></path><path d="M58 2 q-5 9 0 12 q5 -3 0 -12z"></path></g></svg>`
  const body = scene(`
<div style="position:relative;${S.col(10, 'min-height:100%;padding:16px 22px 14px')}">
<sc-if value="{{ done }}" hint-placeholder-val="{{ false }}">
<div aria-hidden="true" style="position:absolute;inset:0;pointer-events:none;overflow:hidden">
${rays()}
<div style="position:absolute;left:58%;top:0">${destello({ size: 40, color: '#F98A0C' })}</div>
<div style="position:absolute;right:17%;top:238px">${destello({ size: 44, color: '#7251B1' })}</div>
<div style="position:absolute;right:3%;top:182px">${destello({ size: 66, color: '#2F8F86' })}</div>
</div>
</sc-if>
<div style="${S.row(14, 'position:relative;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;margin-left:118px;min-height:58px')}">
<div style="${S.col(3, 'min-width:0')}">
<h2 style="${kh(30)}">El reto de la mariposa</h2>
<p style="${kp(16)}">¡Ayuda a la mariposa a visitar seis flores! Escucha y elige a tu amigo.</p>
</div>
<div style="position:relative;${S.row(8)}">
<button aria-expanded="{{ treeAria }}" aria-controls="arbol" onClick="{{ toggleTree }}" class="press" style="${kbtn2('min-height:46px;padding:0 16px 0 12px;font-size:15.5px;border-radius:16px;box-shadow:0 4px 0 var(--chunk)')}"><span style="color:var(--success);display:grid">${icon('tree-deciduous', 20, { sw: 2.3 })}</span>Mi árbol de preguntas</button>
<sc-if value="{{ treeOpen }}" hint-placeholder-val="{{ false }}">
<nav id="arbol" aria-label="Ramas de preguntas" style="position:absolute;z-index:5;right:0;top:56px;width:400px;padding:8px;${paper('border-radius:22px;box-shadow:0 5px 0 var(--chunk),0 22px 40px -18px rgba(36,49,78,.45)')}">
<sc-for list="{{ tree }}" as="b" hint-placeholder-count="6">
<button aria-current="{{ b.here }}" onClick="{{ b.go }}" class="row" style="display:grid;grid-template-columns:30px 26px minmax(0,1fr);column-gap:8px;align-items:center;width:100%;padding:8px 10px;border:0;border-radius:14px;background:transparent;text-align:left;{{ b.style }}">
<span style="display:grid;place-items:center"><sc-if value="{{ b.solved }}" hint-placeholder-val="{{ false }}">${girasol({ size: 24 })}</sc-if><sc-if value="{{ b.pending }}" hint-placeholder-val="{{ true }}">${brote({ size: 22 })}</sc-if></span>
<strong style="font-family:var(--head);font-size:16px;font-weight:600;color:var(--violet)">{{ b.n }}</strong>
<span style="font-size:15px;font-weight:800;line-height:1.3;color:var(--ink)">{{ b.text }}</span>
</button>
</sc-for>
</nav>
</sc-if>
</div>
</div>
<div aria-label="{{ reto }}" role="group" style="${S.row(18, `position:relative;margin-left:118px;padding:6px 22px 8px 18px;${paper('border-radius:22px;box-shadow:var(--shadow-sm)')}`)}">
<span style="${S.col(0, 'flex:none')}"><span style="font-size:11px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:var(--violet)">Mi camino</span><span style="font-family:var(--head);font-size:19px;font-weight:600;color:var(--ink);white-space:nowrap">{{ reto }}</span></span>
<div style="position:relative;flex:1;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));align-items:end">
<span aria-hidden="true" style="position:absolute;left:8.300%;right:8.300%;bottom:11px;height:6px;background:radial-gradient(circle at 3px 3px,var(--line) 2.600px,transparent 3px) 0 0/12px 6px repeat-x"></span>
<sc-for list="{{ path }}" as="p" hint-placeholder-count="6">
<span style="position:relative;${S.col(1, 'align-items:center;justify-content:flex-end;height:66px')}">
<sc-if value="{{ p.current }}" hint-placeholder-val="{{ false }}"><span style="display:grid;animation:lmm-float 2.400s ease-in-out infinite">${mariposa({ size: 44 })}</span></sc-if>
<sc-if value="{{ p.grown }}" hint-placeholder-val="{{ false }}">${girasol({ size: 34 })}</sc-if>
<sc-if value="{{ p.pending }}" hint-placeholder-val="{{ true }}">${brote({ size: 26 })}</sc-if>
<span style="display:grid;place-items:center;width:26px;height:26px;border-radius:50%;font-family:var(--head);font-size:14px;font-weight:600;{{ p.num }}">{{ p.n }}</span>
</span>
</sc-for>
</div>
</div>
<div style="position:relative;flex:1;display:flex;flex-wrap:wrap;gap:14px;align-items:stretch;min-height:0">
<section aria-label="Juego de preguntas" style="${S.col(14, `flex:999 1 460px;min-width:0;justify-content:center;padding:18px 22px 20px;${paper()}`)}">
<div style="${S.row(14)}">
<span aria-hidden="true" style="display:grid;place-items:center;flex:none;width:60px;height:60px;border-radius:50%;background:var(--sky-a);border:2px solid var(--line)">${pajarito({ size: 42 })}</span>
<div style="${S.col(3, 'flex:1;min-width:0')}"><span style="font-size:12px;font-weight:900;letter-spacing:.11em;color:var(--violet)">ESCUCHA · TOCA · DESCUBRE</span><h3 style="${kh(31, 'text-wrap:balance')}">{{ q }}</h3></div>
<button aria-label="Escuchar la pregunta" class="press" style="${kbtn2('min-height:50px;padding:0 18px 0 12px;font-size:16px;border-radius:18px;box-shadow:0 4px 0 var(--chunk)')}"><span style="color:var(--violet);display:grid">${icon('volume-2', 20, { sw: 2.4 })}</span>Escuchar</button>
</div>
<sc-if value="{{ bridge }}" hint-placeholder-val="{{ true }}">
<div aria-hidden="true" style="${S.row(16, 'justify-content:center;align-items:flex-end;padding:30px 0 2px')}">
<span style="position:relative;display:grid">${tile('Re', NOTE_COLORS[1])}<sc-if value="{{ calm }}" hint-placeholder-val="{{ true }}"><span style="position:absolute;left:50%;top:-33px;transform:translateX(-50%)">${pajarito({ size: 40 })}</span></sc-if></span>
<svg width="108" height="40" viewBox="0 0 108 40" style="margin-bottom:14px"><path d="M6 30 Q54 -8 98 24" fill="none" stroke="var(--ink3)" stroke-width="3.500" stroke-linecap="round" stroke-dasharray="1 9"></path><path d="M88 15 L100 25 L86 30" fill="none" stroke="var(--ink3)" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"></path></svg>
<sc-if value="{{ calm }}" hint-placeholder-val="{{ true }}">${tile('?', { fill: 'transparent', line: 'var(--ink3)' }, 'border-style:dashed;box-shadow:none;color:var(--ink3)')}</sc-if>
<sc-if value="{{ done }}" hint-placeholder-val="{{ false }}"><span style="position:relative;display:grid">${tile('Mi', NOTE_COLORS[2])}<span style="position:absolute;left:50%;top:-33px;transform:translateX(-50%)">${pajarito({ size: 40 })}</span></span></sc-if>
</div>
</sc-if>
<div role="radiogroup" aria-label="{{ q }}" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:6px">
<sc-for list="{{ options }}" as="o" hint-placeholder-count="3">
<button role="radio" aria-checked="{{ o.pressed }}" onClick="{{ o.pick }}" class="press" style="position:relative;${S.col(8, 'align-items:center;justify-content:center;min-height:138px;padding:14px 10px 12px;border-width:3px;border-style:solid;border-radius:26px;color:var(--ink);')}{{ o.style }}">
<span style="display:grid;place-items:center;width:58px;height:58px;border-radius:50%;border-width:2.500px;border-style:solid;{{ o.blob }}">${cara(34)}</span>
<strong style="font-family:var(--head);font-size:23px;font-weight:600;line-height:1.12;text-align:center;text-wrap:balance">{{ o.text }}</strong>
<sc-if value="{{ o.idle }}" hint-placeholder-val="{{ true }}"><span aria-hidden="true" style="position:absolute;right:10px;top:10px;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--well);color:var(--ink3)">${icon('music-2', 14, { sw: 2.6 })}</span></sc-if>
<sc-if value="{{ o.picked }}" hint-placeholder-val="{{ false }}"><span aria-hidden="true" style="position:absolute;right:10px;top:10px;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--primary);color:var(--on-primary)">${icon('check', 15, { sw: 3.4 })}</span></sc-if>
<sc-if value="{{ o.ok }}" hint-placeholder-val="{{ false }}"><span aria-hidden="true" style="position:absolute;right:8px;top:8px">${estrella({ size: 34 })}</span></sc-if>
</button>
</sc-for>
</div>
</section>
<div style="${S.col(10, 'flex:1 1 270px;min-width:0;max-width:330px;justify-content:flex-end')}">
<sc-if value="{{ retry }}" hint-placeholder-val="{{ false }}">
<aside role="status" style="${S.row(10, `align-items:flex-start;padding:12px 14px 14px 8px;${paper('border-radius:22px')}`)}">
<span style="flex:none;margin-top:-2px">${lechuza({ size: 78 })}</span>
<div style="${S.col(6, 'min-width:0;flex:1')}">
<strong style="font-family:var(--head);font-size:16.5px;font-weight:600;line-height:1.15;color:var(--ink)">La lechuza tiene una pista</strong>
<span style="${S.row(8, 'align-items:flex-start')}"><span style="flex:none;display:grid;place-items:center;min-width:42px;height:30px;padding:0 10px;border-radius:99px;background:var(--success-tint);border:2px solid var(--success);color:var(--success);font-family:var(--head);font-size:16px;font-weight:600">{{ answer }}</span><span style="font-size:15px;font-weight:700;line-height:1.38;color:var(--ink2);text-wrap:pretty">{{ why }}</span></span>
<span>${round('volume-2', 'Escuchar a la lechuza', 'width:38px;height:38px')}</span>
</div>
</aside>
</sc-if>
<div role="status" style="${S.col(4, 'align-items:flex-start')}">
<div style="position:relative;${paper('border-radius:22px;box-shadow:var(--shadow-sm);padding:11px 12px 12px 16px;align-self:stretch')}">
<span aria-hidden="true" style="position:absolute;width:17px;height:17px;transform:rotate(45deg);background:var(--surface);${TAILS.down}"></span>
<div style="position:relative;${S.row(10, 'align-items:flex-start')}"><div style="${S.col(3, 'flex:1;min-width:0')}"><strong style="font-family:var(--head);font-size:14.5px;font-weight:600;color:var(--violet)">Corcheita te acompaña</strong><span style="font-size:16.5px;font-weight:800;line-height:1.35;color:var(--ink);text-wrap:pretty">{{ message }}</span></div>${round('volume-2', 'Escuchar la pista', 'width:40px;height:40px')}</div>
</div>
<sc-if value="{{ open }}" hint-placeholder-val="{{ true }}"><div style="margin:2px 0 -6px 10px">${corcheita({ size: 150, pose: 'hola' })}</div></sc-if>
<sc-if value="{{ retry }}" hint-placeholder-val="{{ false }}"><div style="position:relative;margin:2px 0 -6px 10px"><div style="position:absolute;left:104px;top:2px">${nube({ size: 70 })}<div style="margin:-4px 0 0 0">${drops}</div></div>${corcheita({ size: 112, pose: 'triste', label: 'Corcheita, un poco triste' })}</div></sc-if>
<sc-if value="{{ done }}" hint-placeholder-val="{{ false }}"><div style="position:relative;margin:2px 0 -6px 10px"><div style="position:absolute;left:150px;top:-4px">${destello({ size: 60, color: '#F98A0C' })}</div><div style="position:absolute;left:196px;top:70px">${destello({ size: 40, color: '#7251B1' })}</div>${corcheita({ size: 170, pose: 'alegre', label: 'Corcheita salta de alegría' })}</div></sc-if>
</div>
</div>
</div>
</div>`, { clouds: false, flowers: false, bushes: false, hills: 26, stars: [[48, 26, 2], [58, 38, 1.8], [68, 30, 2.2], [73, 62, 1.8], [74, 192, 2], [84, 204, 1.8], [93, 186, 2.4], [88, 198, 6], [76, 250, 2], [90, 270, 2.2], [83, 308, 1.8], [95, 318, 2]] })
  const bar = kbar(
    `${toolBtn('pause', 'Pausar animaciones', { kids: true })}${toolBtn('volume-2', 'Sonido de celebración activado', { kids: true, on: true, short: 'Celebración' })}`,
    `<sc-if value="{{ open }}" hint-placeholder-val="{{ true }}"><button onClick="{{ check }}" disabled="{{ noPick }}" class="press" style="${kbtn()}{{ checkStyle }}">${icon('sparkles', 20, { sw: 2.3 })}¡Esta es mi respuesta!</button></sc-if>
<sc-if value="{{ retry }}" hint-placeholder-val="{{ false }}"><sc-if value="{{ canSkip }}" hint-placeholder-val="{{ true }}"><button onClick="{{ skip }}" class="press" style="${kbtn2()}">Continuar a la siguiente pregunta${icon('arrow-right', 19, { sw: 2.6 })}</button></sc-if><button onClick="{{ check }}" class="press" style="${kbtn()}">${icon('sparkles', 20, { sw: 2.3 })}Probar otra vez</button></sc-if>
<sc-if value="{{ doneMore }}" hint-placeholder-val="{{ false }}"><button onClick="{{ next }}" class="press" style="${kbtn()}">Siguiente pregunta${icon('arrow-right', 20, { sw: 2.6 })}</button></sc-if>
<sc-if value="{{ doneAll }}" hint-placeholder-val="{{ false }}"><a href="${H(dark, 'evaluacion')}" class="press" style="${kbtn()}">Ver mi evaluación final${icon('arrow-right', 20, { sw: 2.6 })}</a></sc-if>`,
  )
  const logic = `
const QS = ${JSON.stringify(KIDS_QUIZ_11)};
const tones = ${JSON.stringify(tones)};
const preset = { 'Sin responder': [null, 'open'], 'Respuesta elegida': [0, 'open'], 'Acierto': [0, 'done'], 'Otra vez': [1, 'retry'] }[this.props.estado ?? 'Respuesta elegida'] || [0, 'open'];
const st = this.state.touched ? this.state : { idx: 0, sel: preset[0], phase: preset[1], solved: [], tree: false };
const idx = st.idx || 0, q = QS[idx], sel = st.sel === undefined ? null : st.sel, phase = st.phase || 'open';
const solved = (st.solved || []).slice(); if (phase === 'done') solved[idx] = true;
const set = (o) => this.setState(Object.assign({ touched: true, idx: idx, sel: sel, phase: phase, solved: solved, tree: false }, o));
vals.q = q.q; vals.bridge = !!q.bridge; vals.reto = 'Reto ' + (idx + 1) + ' de ' + QS.length;
vals.open = phase === 'open'; vals.retry = phase === 'retry'; vals.done = phase === 'done'; vals.calm = phase !== 'done';
vals.options = q.options.map((text, i) => {
  const on = sel === i, ok = phase === 'done' && on, t = tones[i % tones.length];
  return {
    text: text, ok: ok, idle: !on, picked: on && !ok, pressed: on ? 'true' : 'false',
    pick: () => { if (phase !== 'done') set({ sel: i, phase: 'open' }); },
    style: 'border-color:' + (ok ? 'var(--success)' : on ? 'var(--primary)' : t.line) + ';background:' + (ok ? 'var(--success-tint)' : on ? 'var(--tint)' : 'var(--raised)') + ';box-shadow:0 6px 0 ' + (ok ? 'var(--success)' : on ? 'var(--primary-deep)' : t.line) + (phase === 'done' && !on ? ';opacity:.5' : ''),
    blob: 'background:' + t.fill + ';border-color:' + t.line,
  };
});
vals.noPick = sel === null;
vals.checkStyle = sel === null ? 'opacity:.5;cursor:default;box-shadow:none' : '';
vals.check = () => { if (sel === null || phase === 'done') return; set({ phase: sel === q.correct ? 'done' : 'retry' }); };
const left = (from) => QS.findIndex((x, i) => i > from && !solved[i]);
const nextIdx = left(idx) >= 0 ? left(idx) : left(-1);
vals.doneMore = phase === 'done' && nextIdx >= 0; vals.doneAll = phase === 'done' && nextIdx < 0;
vals.next = () => { if (nextIdx >= 0) set({ idx: nextIdx, sel: null, phase: 'open' }); };
const other = QS.findIndex((x, i) => i > idx && !solved[i]) >= 0 ? QS.findIndex((x, i) => i > idx && !solved[i]) : QS.findIndex((x, i) => i !== idx && !solved[i]);
vals.canSkip = other >= 0;
vals.skip = () => { if (other >= 0) set({ idx: other, sel: null, phase: 'open' }); };
vals.path = QS.map((x, i) => ({
  n: i + 1, current: i === idx, grown: i !== idx && !!solved[i], pending: i !== idx && !solved[i],
  num: i === idx ? 'background:var(--primary);color:var(--on-primary);box-shadow:0 0 0 3px var(--surface)' : solved[i] ? 'background:var(--success);color:var(--surface);box-shadow:0 0 0 3px var(--surface)' : 'background:var(--well);color:var(--ink2);box-shadow:0 0 0 3px var(--surface)',
}));
vals.answer = q.options[q.correct]; vals.why = q.why;
vals.message = phase === 'done' ? '¡Lo descubriste! Vamos al siguiente reto.' : phase === 'retry' ? 'La lechuza nos ayuda. ¡Prueba con su pista!' : 'Escucha, mira y elige. ¡Yo te acompaño!';
vals.treeOpen = !!st.tree; vals.treeAria = st.tree ? 'true' : 'false';
vals.toggleTree = () => set({ tree: !st.tree });
vals.tree = QS.map((x, i) => ({
  n: i + 1, text: x.q, solved: !!solved[i], pending: !solved[i], here: i === idx ? 'step' : 'false',
  style: i === idx ? 'background:var(--tint)' : '',
  go: () => set(solved[i] ? { idx: i, sel: x.correct, phase: 'done' } : { idx: i, sel: null, phase: 'open' }),
}));
`
  return page({
    title: 'Infantil · Quiz', world: 'kids', dark, logic: fluidCss(logic),
    props: { estado: { editor: 'enum', options: ['Sin responder', 'Respuesta elegida', 'Acierto', 'Otra vez'], default: 'Respuesta elegida', section: 'Estado' } },
    body: classScreen({ fit: { w: 1014, h: 621.2 },  ...C11, act: { done: 5, at: 5, total: 6 }, tabList: done(T11(dark), 5), activeTab: 5, body, bar, nav: { prev: 'Ejercicio 4', current: 'Quiz', next: '1.2 · Pentagrama, líneas y espacios', steps: 6, step: 5, prevHref: H(dark, 'notas'), nextHref: H(dark, 'rutina') } }),
  })
}

// ---------- K5 · kids final evaluation (the finished state of the kids quiz) ----------
export function evaluacion({ dark = false } = {}) {
  const R = 62, C = 2 * Math.PI * R
  const ringSvg = (pct, color) => `<svg aria-hidden="true" width="164" height="164" viewBox="0 0 164 164"><circle cx="82" cy="82" r="${R}" fill="var(--raised)" stroke="var(--well)" stroke-width="14"></circle><circle cx="82" cy="82" r="${R}" fill="none" stroke="${color}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${(C * pct).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 82 82)"></circle></svg>`
  const score = (n, pct, color) => `<div role="img" aria-label="${n} de 100" style="position:relative;flex:none;width:164px;height:164px">${ringSvg(pct, color)}<div style="position:absolute;inset:0;${S.col(0, 'align-items:center;justify-content:center')}"><span style="font-family:var(--head);font-size:54px;font-weight:700;line-height:1;color:var(--ink)">${n}</span><span style="font-family:var(--head);font-size:17px;font-weight:600;color:var(--ink3)">/ 100</span></div></div>`
  const stars = (n) => `<span role="img" aria-label="${n} de 6" style="${S.row(4)}">${Array.from({ length: 6 }, (_, i) => (i < n ? estrella({ size: 28 }) : estrella({ size: 28, fill: 'transparent', line: 'var(--line)' }))).join('')}</span>`
  const flowers = `<div aria-hidden="true" style="${S.row(16, 'align-items:flex-end')}">${[46, 58, 50, 62, 52, 60].map((s) => girasol({ size: s })).join('')}</div>`
  const card = (pass) => `<section aria-label="Mi evaluación final" style="${S.col(14, `flex:999 1 460px;min-width:0;max-width:600px;padding:22px 26px 22px;${paper()}`)}">
<div style="${S.row(22, 'flex-wrap:wrap')}">
${pass ? score(83, 0.83, 'var(--success)') : score(50, 0.5, 'var(--primary)')}
<div style="${S.col(10, 'flex:1 1 220px;min-width:0;align-items:flex-start')}">
<h3 style="font-size:12.500px;font-weight:900;letter-spacing:.11em;text-transform:uppercase;color:var(--violet);margin:0">Mi evaluación final</h3>
${pass
    ? `<span style="${S.row(8, 'height:44px;padding:0 20px 0 12px;border-radius:99px;background:var(--success-tint);border:2px solid var(--success);color:var(--success);font-family:var(--head);font-size:23px;font-weight:600')}">${estrella({ size: 26 })}¡Aprobado!</span>`
    : `<span style="${S.row(8, 'padding:8px 18px 8px 12px;border-radius:22px;background:var(--tint);border:2px solid var(--primary);color:var(--primary-text);font-family:var(--head);font-size:19px;font-weight:600;line-height:1.2')}">${brote({ size: 28 })}Aún no aprobado. ¡Podemos practicar otra vez!</span>`}
${stars(pass ? 5 : 3)}
<p style="${kp(17, 'color:var(--ink)')}">${pass ? 5 : 3} de 6 respuestas completamente correctas al primer intento.</p>
</div>
</div>
<p style="${kp(14, 'font-weight:700;color:var(--ink3);padding-top:12px;border-top:2px dashed var(--line)')}">Cada pregunta vale lo mismo. Se incluyen los puntos parciales. Para aprobar: 70 / 100. Las pistas y correcciones son para practicar.</p>
<div style="${S.row(12, 'justify-content:space-between;flex-wrap:wrap')}">
<span style="${S.row(8, 'font-size:15.5px;font-weight:800;color:var(--ink)')}">${estrella({ size: 22 })}Tu mejor nota cuenta en Logros.</span>
<a href="#" class="link" style="${S.row(6, 'font-size:15.5px;font-weight:900;color:var(--primary-text)')}">Ver mis logros${icon('arrow-right', 17, { sw: 2.6 })}</a>
</div>
</section>`
  const body = scene(`
<div style="position:relative;${S.col(16, 'min-height:100%;padding:22px 30px 0')}">
<sc-if value="{{ pass }}" hint-placeholder-val="{{ true }}">
<div aria-hidden="true" style="position:absolute;inset:0;pointer-events:none;overflow:hidden">
${rays()}
<div style="position:absolute;left:36%;top:150px">${destello({ size: 50, color: '#7251B1' })}</div>
<div style="position:absolute;right:5%;top:12px">${destello({ size: 74, color: '#F98A0C' })}</div>
<div style="position:absolute;right:20%;top:96px">${destello({ size: 40, color: '#2F8F86' })}</div>
<div style="position:absolute;left:4%;top:236px">${destello({ size: 46, color: '#C9566A' })}</div>
</div>
</sc-if>
<div style="position:relative;${S.col(6, 'margin-left:118px;min-height:92px;justify-content:center')}">
<h2 style="${kh(44)}">¡Hiciste florecer el camino!</h2>
<p style="${kp(19)}">Escuchaste, probaste y descubriste. ¡Cada paso cuenta!</p>
</div>
<div style="position:relative;flex:1;display:flex;flex-wrap:wrap;gap:22px;align-items:flex-end;justify-content:space-between">
<div style="${S.col(0, 'flex:1 1 300px;min-width:0;align-items:flex-start')}">
<sc-if value="{{ pass }}" hint-placeholder-val="{{ true }}"><div style="position:relative;margin-left:36px"><span style="position:absolute;left:176px;top:10px;animation:lmm-float 2.400s ease-in-out infinite">${mariposa({ size: 56 })}</span>${corcheita({ size: 214, pose: 'alegre', label: 'Corcheita salta de alegría' })}</div></sc-if>
<sc-if value="{{ again }}" hint-placeholder-val="{{ false }}"><div style="${S.row(4, 'align-items:flex-end;margin-left:20px')}">${corcheita({ size: 180, pose: 'hola' })}<span style="margin-bottom:14px;animation:lmm-float 2.400s ease-in-out infinite">${mariposa({ size: 50 })}</span></div></sc-if>
<div style="margin:-6px 0 0 8px">${flowers}</div>
</div>
<div style="display:flex;flex:999 1 460px;min-width:0;justify-content:flex-end;align-self:center;padding-bottom:20px">
<sc-if value="{{ pass }}" hint-placeholder-val="{{ true }}">${card(true)}</sc-if>
<sc-if value="{{ again }}" hint-placeholder-val="{{ false }}">${card(false)}</sc-if>
</div>
</div>
</div>`, { clouds: false, flowers: false, bushes: false, hills: 30, stars: [[70, 40, 2], [82, 60, 1.8], [97, 120, 2.2], [68, 130, 2], [86, 165, 2.4], [58, 150, 1.8], [48, 130, 2], [92, 182, 6], [12, 215, 2], [22, 180, 2.2], [30, 260, 1.8], [18, 300, 2], [3, 330, 2.2], [34, 320, 2], [26, 140, 6]] })
  const bar = kbar(
    toolBtn('pause', 'Pausar animaciones', { kids: true }),
    `<a href="${H(dark, 'quiz')}" class="press" style="${kbtn2()}">${icon('rotate-cw', 19, { sw: 2.5 })}Volver a jugar</a>
<a href="${H(dark, 'rutina')}" class="press" style="${kbtn()}">Siguiente: Pentagrama, líneas y espacios${icon('arrow-right', 20, { sw: 2.6 })}</a>`,
  )
  const logic = `
vals.pass = (this.props.resultado ?? 'Aprobado') === 'Aprobado';
vals.again = !vals.pass;
`
  return page({
    title: 'Infantil · Mi evaluación final', world: 'kids', dark, logic: fluidCss(logic),
    props: { resultado: { editor: 'enum', options: ['Aprobado', 'Aún no aprobado'], default: 'Aprobado', section: 'Estado' } },
    body: classScreen({ fit: { w: 1014, h: 621.2 },  ...C11, act: { done: 6, at: 5, total: 6 }, tabList: done(T11(dark), 6), activeTab: 5, body, bar, nav: { prev: 'Ejercicio 4', current: 'Quiz', next: '1.2 · Pentagrama, líneas y espacios', steps: 6, step: 5, prevHref: H(dark, 'quiz'), nextHref: H(dark, 'rutina') } }),
  })
}
