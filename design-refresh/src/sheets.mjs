// Reference sheets for the courses as they exist: what every class holds and the board that draws
// it. Notes on the sheets are in English (for the people building the app); course content and the
// interface stay in Spanish, as authored.
import { icon, S } from './kit.mjs'
import { page, tabs } from './frame.mjs'
import { SON, TIMBA, BOMBA, CONGA, COURSES, tabsOf } from './courses.mjs'
import { H, cid, courseTile } from './coursekit.mjs'
import { MODULES } from './data.mjs'

const KIND = { lesson: 'book-open', exercise: 'music', quiz: 'list-checks', jam: 'drum' }
const h2 = (t, x = '') => `<h2 style="margin:0;font-size:11.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--ink3);${x}">${t}</h2>`
/** A board of the canvas, as a link to it. Kids boards carry the mint of the kids world. */
const chip = (name) => {
  const kids = name.startsWith('Infantil')
  return `<a href="${H(name)}" class="lift" style="display:inline-flex;align-items:center;gap:5px;height:22px;padding:0 8px;border-radius:7px;border:1px solid ${kids ? '#B9DFCF' : 'var(--line)'};background:${kids ? '#E6F6EE' : 'var(--raised)'};font-size:11.5px;font-weight:600;color:${kids ? '#1F4D40' : 'var(--ink)'};white-space:nowrap">${name}</a>`
}
const chips = (list) => list.map(chip).join('')
const note = (t) => `<span style="font-size:12px;line-height:1.4;color:var(--ink3)">${t}</span>`

/** One activity of a class: its tab label, its title as authored, what it holds, the boards. */
const item = (t, what, boards) => `<li style="display:grid;grid-template-columns:18px minmax(0,1fr);column-gap:9px;padding:7px 0 8px;border-top:1px solid var(--line2)">
<span style="display:grid;margin-top:2px;color:var(--ink3)">${icon(KIND[t.kind], 15)}</span>
<div style="${S.col(5, 'min-width:0')}">
<span style="font-size:13px;line-height:1.35;color:var(--ink2)"><strong style="font-weight:700;color:var(--ink)">${t.label}</strong> · ${t.title}</span>
<span style="${S.row(5, 'flex-wrap:wrap;row-gap:4px')}">${note(what)}${chips(boards)}</span>
</div></li>`
const klass = (id, title, inner, x = '') => `<div style="${S.col(0, x)}">
<div style="${S.row(9, 'padding:9px 0 7px')}"><span style="display:grid;place-items:center;flex:none;min-width:34px;height:22px;padding:0 6px;border-radius:7px;background:var(--tint);font-family:var(--head);font-size:11.5px;font-weight:800;font-variant-numeric:tabular-nums;color:var(--primary-text)">${id}</span><strong style="font-family:var(--head);font-size:14px;font-weight:800;letter-spacing:-.01em;line-height:1.25;color:var(--ink)">${title}</strong></div>
<ul style="margin:0;padding:0;list-style:none">${inner}</ul>
</div>`
const moduleHead = (n, title, count) => `<div style="${S.row(10, 'justify-content:space-between;margin-top:14px;padding:8px 12px;border-radius:10px;background:var(--well)')}"><span style="font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--ink2)">Módulo ${n}${title ? ` · <span style="letter-spacing:0;text-transform:none;font-size:12.5px;color:var(--ink)">${title}</span>` : ''}</span><span style="flex:none;font-size:12px;font-weight:600;color:var(--ink3);white-space:nowrap">${count}</span></div>`
/** Classes that hold nothing yet: named together, with the one board that shows that state. */
const empties = (ids, titles, boards) => `<div style="${S.col(6, 'padding:9px 0 4px')}">
<span style="${S.row(8, 'flex-wrap:wrap;row-gap:4px')}"><span style="display:grid;place-items:center;flex:none;height:22px;padding:0 7px;border-radius:7px;border:1px dashed var(--line);font-family:var(--head);font-size:11.5px;font-weight:800;font-variant-numeric:tabular-nums;color:var(--ink3)">${ids}</span>${note('Sin actividades todavía')}${chips(boards)}</span>
<span style="font-size:12.5px;line-height:1.5;color:var(--ink2);text-wrap:pretty">${titles.join(' · ')}</span>
</div>`
const census = (course) => {
  const classes = course.modules.flatMap((m) => m.classes)
  const acts = classes.reduce((n, c) => n + c.items.length, 0)
  return { modules: course.modules.length, classes: classes.length, ready: classes.filter((c) => c.items.length).length, acts }
}
const card = (course, inner, x = '') => {
  const c = census(course)
  return `<section style="${S.col(0, `min-width:0;padding:20px 22px 18px;border:1px solid var(--line);border-radius:22px;background:var(--surface);box-shadow:var(--shadow-sm);${x}`)}">
<header style="${S.row(13)}">${courseTile(false, 44)}<div style="${S.col(2, 'min-width:0')}"><strong style="font-family:var(--head);font-size:18px;font-weight:800;letter-spacing:-.02em;color:var(--ink)">${course.title}</strong><span style="font-size:12.5px;color:var(--ink2)">${course.teacher} · ${c.modules} ${c.modules === 1 ? 'módulo' : 'módulos'} · ${c.classes} ${c.classes === 1 ? 'clase' : 'clases'} · ${c.acts} actividades</span></div></header>
${inner}
</section>`
}
/** Every class of a module, drawn from the course data; `map` gives what each activity holds and its boards. */
const tree = (course, map) => course.modules.map((mod, m) => {
  const generic = /^Módulo \d+$/.test(mod.title)
  const ready = mod.classes.filter((c) => c.items.length)
  const head = moduleHead(m + 1, generic ? (mod.desc ?? '') : mod.title, mod.classes.length ? `${mod.classes.length} ${mod.classes.length === 1 ? 'clase' : 'clases'}${ready.length < mod.classes.length ? ` · ${ready.length} con contenido` : ''}` : 'Sin clases todavía')
  const blank = mod.classes.map((c, k) => [c, k]).filter(([c]) => !c.items.length)
  const filled = mod.classes.map((cls, c) => {
    if (!cls.items.length) return ''
    const t = tabsOf(cls)
    return klass(cid(m, c), cls.title, t.map((tab, k) => { const [what, boards] = map[`${cid(m, c)}:${k}`] ?? ['', []]; return item(tab, what, boards) }).join(''))
  }).join('')
  const gone = blank.length ? empties(blank.length === 1 ? cid(m, blank[0][1]) : `${cid(m, blank[0][1])} – ${cid(m, blank[blank.length - 1][1])}`, blank.map(([c]) => c.title), map.empty ?? ['Son-clase-vacia']) : ''
  const none = mod.classes.length ? '' : `<div style="${S.row(6, 'flex-wrap:wrap;row-gap:4px;padding:9px 0 2px')}">${note('El menú lo muestra como «Muy pronto»')}${chips(['Menu-cursos'])}</div>`
  return head + filled + gone + none
}).join('')

const GRADED = ['Son-ejercicio-ver', 'Son-ejercicio-revision', 'Son-ejercicio-turno', 'Son-ejercicio-resultados']
const MAP = {
  son: {
    empty: ['Son-clase-vacia', 'Infantil-son-espera'],
    '1.1:0': ['Sin video ni texto todavía', ['Son-leccion-vacia']],
    '3.1:0': ['Video con capas de presentación · subtítulos en 9 idiomas', ['Son-leccion-video']],
    '3.1:1': ['3 preguntas de opción múltiple', ['Quiz-pregunta', 'Son-quiz-resultados']],
    '3.1:2': ['4 preguntas: opción múltiple y verdadero o falso', ['Quiz-pregunta', 'Son-quiz-resultados']],
    '3.1:3': ['10 preguntas con audio', ['Son-quiz-audio', 'Infantil-son-quiz']],
    '3.1:4': ['1 pregunta: colocar las piezas', ['Son-quiz-piezas']],
    '3.2:0': ['Video con partitura sincronizada (11 secciones) · notas', ['Son-leccion', 'Son-notas', 'Infantil-son-leccion']],
    '3.2:1': ['Demostración, revisión, toma evaluada (21 compases) y resultados', GRADED],
    '3.2:2': ['Toma evaluada sin demostración (2 compases)', ['Son-ejercicio-revision', 'Son-ejercicio-turno', 'Son-ejercicio-resultados']],
    '3.2:3': ['Solo video, con la presentación inicial', ['Son-ejercicio-inicio', 'Infantil-son-inicio']],
    '3.2:4': ['Demostración, revisión, toma evaluada (4 compases) y resultados', GRADED],
    '3.2:5': ['4 preguntas: opción múltiple, verdadero o falso y audio', ['Quiz-pregunta', 'Son-quiz-audio', 'Son-quiz-resultados']],
    '3.2:6': ['Sin pista todavía · al terminar la clase, la celebración', ['Son-jam', 'Son-clase-completada']],
    '3.3:0': ['Video con capas de presentación', ['Son-leccion-video']],
    '3.3:1': ['Video con efectos: cuenta, vueltas, consejos y técnica', ['Video-ejercicio', 'Dia-video']],
  },
  timba: {
    '1.1:0': ['Reproductor de Soundslice, sin descripción', ['Timba-leccion']],
    '1.1:1': ['Sin video ni partitura', ['Timba-ejercicio']],
    '1.1:2': ['Sin video ni partitura', ['Timba-ejercicio']],
    '1.1:3': ['Sin preguntas', ['Timba-cuestionario']],
    '1.2:0': ['Reproductor de Soundslice', ['Timba-leccion']],
    '1.3:0': ['Reproductor de Soundslice', ['Timba-leccion']],
    '1.4:0': ['Reproductor de Soundslice', ['Timba-leccion']],
  },
  bomba: Object.fromEntries(BOMBA.modules[0].classes[0].items.map((it, k) => [`1.1:${k}`, [`Descripción y duración (${it.minutes} min), sin video`, k === 0 ? ['Bomba-leccion'] : []]])),
  conga: {
    '1.1:0': ['Video con partitura (borrador de autor)', ['Conga-leccion', 'Infantil-conga-leccion']],
    '1.1:1': ['Texto para leer o escuchar, sin video', ['Conga-lectura']],
    '1.1:2': ['Video con partitura', ['Conga-leccion']],
  },
}

// ---------- what a student can meet, kind by kind ----------
const kindCard = (name, title, rows) => `<div style="${S.col(0, 'min-width:0;padding:16px 18px 10px;border:1px solid var(--line);border-radius:18px;background:var(--surface)')}">
<div style="${S.row(10, 'padding-bottom:10px')}"><span style="display:grid;place-items:center;width:32px;height:32px;border-radius:10px;background:var(--tint);color:var(--primary-text)">${icon(name, 16)}</span><strong style="font-family:var(--head);font-size:15.5px;font-weight:800;letter-spacing:-.01em;color:var(--ink)">${title}</strong></div>
${rows.map(([what, boards]) => `<div style="${S.col(5, 'padding:8px 0 9px;border-top:1px solid var(--line2)')}"><span style="font-size:13px;line-height:1.35;font-weight:600;color:var(--ink)">${what}</span><span style="${S.row(5, 'flex-wrap:wrap;row-gap:4px')}">${chips(boards)}</span></div>`).join('')}
</div>`

// ---------- the widest classes: eight activities on one strip ----------
const SOLFEO_8 = [{ label: 'Lección', kind: 'lesson', done: true }, ...[1, 2, 3, 4, 5, 6].map((n) => ({ label: `Ejercicio ${n}`, kind: 'exercise', done: n < 3 })), { label: 'Quiz', kind: 'quiz' }]
const BOMBA_8 = tabsOf(BOMBA.modules[0].classes[0])
const SON_7 = tabsOf(SON.modules[2].classes[1], { done: 2 })
const strip = (cls, list, at, w, kids = false) => `<div class="lmm ${cls}" style="flex:none;width:${w}px;border:${kids ? 2 : 1}px solid var(--line);border-radius:18px;background:var(--surface);overflow:hidden;container:stage / inline-size;box-shadow:var(--shadow-sm)">${tabs(list, at, { kids }).replace(/border-bottom:\dpx solid var\(--line2\);/, '')}</div>`
const stripRow = (label, cls, list, at, kids = false) => `<div style="${S.col(8)}">
<span style="font-size:12.5px;font-weight:600;color:var(--ink2)">${label}</span>
<div style="display:flex;gap:40px;align-items:flex-start">${strip(cls, list, at, 1018, kids)}${strip(cls, list, at, 860, kids)}</div>
</div>`

export const COBERTURA = { w: 2046, h: 2994 }
export function cobertura() {
  const { w: W, h: Hh } = COBERTURA
  const all = COURSES.map(census)
  const classes = 156 + all.reduce((n, c) => n + c.classes, 0)
  const acts = 515 + all.reduce((n, c) => n + c.acts, 0)
  const waiting = all.reduce((n, c) => n + c.classes - c.ready, 0)
  const fact = (n, t) => `<div style="${S.col(3)}"><strong style="font-family:var(--head);font-size:30px;font-weight:800;letter-spacing:-.03em;line-height:1;color:var(--ink);font-variant-numeric:tabular-nums">${n}</strong><span style="font-size:12.5px;line-height:1.4;color:var(--ink2)">${t}</span></div>`
  const solfeoRow = (what, boards) => `<div style="${S.col(5, 'padding:8px 0 9px;border-top:1px solid var(--line2)')}"><span style="font-size:13px;line-height:1.4;color:var(--ink2)">${what}</span><span style="${S.row(5, 'flex-wrap:wrap;row-gap:4px')}">${chips(boards)}</span></div>`
  // The module list is a plain table, so its rows and columns can be edited by hand on the canvas.
  const cell = 'padding-top:5px;padding-bottom:5px;border-top:1px solid var(--line2);font-size:12.5px;line-height:1.35;vertical-align:baseline;'
  const solfeo = `<section style="${S.col(0, 'min-width:0;padding:20px 22px 18px;border:1px solid var(--line);border-radius:22px;background:var(--surface);box-shadow:var(--shadow-sm)')}">
<header style="${S.row(13)}"><span style="display:grid;place-items:center;flex:none;width:44px;height:44px;border-radius:12px;background:linear-gradient(180deg,var(--primary-hi),var(--primary));color:var(--on-primary);box-shadow:0 8px 18px -8px var(--glow)">${icon('music', 22)}</span><div style="${S.col(2, 'min-width:0')}"><strong style="font-family:var(--head);font-size:18px;font-weight:800;letter-spacing:-.02em;color:var(--ink)">Solfeo Aplicado</strong><span style="font-size:12.5px;color:var(--ink2)">Clásico e Infantil · 12 módulos · 156 clases · 515 actividades</span></div></header>
<table class="t-mod" style="width:100%;margin:14px 0 4px">
<tbody>
${MODULES.map((m, k) => `<tr><td style="${k ? '' : 'width:6.5%;'}${cell}padding-right:8px;font-family:var(--head);font-weight:800;font-variant-numeric:tabular-nums;color:var(--ink3)">${m.n}</td><th scope="row" style="${k ? '' : 'width:77.5%;'}${cell}padding-right:8px;font-weight:400;text-align:left;color:var(--ink)">${m.title}</th><td style="${k ? '' : 'width:16%;'}${cell}text-align:right;font-variant-numeric:tabular-nums;color:var(--ink3);white-space:nowrap">${m.count} clases</td></tr>`).join('\n')}
</tbody>
</table>
${h2('How its classes are built', 'margin:14px 0 8px')}
${solfeoRow('<strong style="color:var(--ink)">127 clases</strong> · Lección, Ejercicio y Quiz', ['Leccion-pagina', 'Leccion-manual', 'Ejercicio-rutina', 'Quiz-pregunta', 'Quiz-resultados'])}
${solfeoRow('<strong style="color:var(--ink)">15 clases del módulo 4</strong> · Lección, seis Ejercicios y Quiz: ocho pestañas', ['Ejercicio-rutina', 'Dia-rutina'])}
${solfeoRow('<strong style="color:var(--ink)">2 clases</strong> · solo Lección (3.3 y 3.5)', ['Leccion-pagina'])}
${solfeoRow('<strong style="color:var(--ink)">12 exámenes</strong> · la última clase de cada módulo', ['Quiz-pregunta', 'Quiz-resultados', 'Infantil-evaluacion'])}
${solfeoRow('<strong style="color:var(--ink)">12 portadas de módulo</strong>', ['Main', 'Dia-portada', 'Infantil-bienvenida'])}
${solfeoRow('<strong style="color:var(--ink)">Mundo Infantil</strong> · las mismas 156 clases', ['Infantil-portada', 'Infantil-notas', 'Infantil-rutina', 'Infantil-quiz', 'Infantil-noche-notas'])}
</section>`
  const body = `<div style="${S.col(30, `width:${W}px;height:${Hh}px;padding:44px 44px 0;background:var(--bg)`)}">
<header style="display:grid;grid-template-columns:minmax(0,620px) minmax(0,1fr);gap:64px;align-items:start">
<div style="${S.col(10)}"><span style="${S.eyebrow()}">Coverage · the courses as they are today</span><h1 style="${S.h(36, 800, 'letter-spacing:-.03em')}">Every class, and the board that draws it</h1><p style="${S.p(15.5, 'line-height:1.55')}">Five courses hold classes today. Each activity is listed as it is stored, title included, next to the artboard that shows that kind of activity in that state. Press a board name to open it.</p></div>
<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px 34px;padding-top:8px">
${fact(5, 'courses with classes: Solfeo Aplicado and four instrument courses')}
${fact(classes, `classes, ${waiting} of them still without an activity`)}
${fact(acts, 'activities a student can open')}
${fact(76, 'more courses are cards without modules. They never reach this screen.')}
</div>
</header>
<section style="${S.col(12)}">
${h2('What a student can meet, and where it is drawn')}
<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;align-items:stretch">
${kindCard('book-open', 'Lección', [
    ['Video con partitura sincronizada', ['Son-leccion', 'Dia-son-leccion', 'Conga-leccion']],
    ['Video con capas de presentación', ['Son-leccion-video']],
    ['Reproductor de Soundslice', ['Timba-leccion']],
    ['Sin video: para leer o escuchar', ['Bomba-leccion', 'Conga-lectura']],
    ['Sin video ni texto todavía', ['Son-leccion-vacia']],
    ['Páginas interactivas de Solfeo', ['Leccion-pagina', 'Leccion-manual', 'Infantil-notas']],
    ['Descripción, notas y discusión', ['Son-notas']],
    ['En un teléfono', ['Movil-son-leccion', 'Movil-leccion', 'Movil-infantil', 'Movil-aula']],
  ])}
${kindCard('music', 'Ejercicio', [
    ['Evaluado con PlaySense: demostración, revisión, toma y resultados', GRADED.concat('Dia-son-turno')],
    ['Solo video, con presentación inicial', ['Son-ejercicio-inicio', 'Infantil-son-inicio']],
    ['Video con efectos y vueltas', ['Video-ejercicio', 'Dia-video']],
    ['Rutina de Solfeo', ['Ejercicio-rutina', 'Infantil-rutina']],
    ['Sin video ni partitura todavía', ['Timba-ejercicio']],
    ['En un teléfono', ['Movil-son-turno']],
  ])}
${kindCard('list-checks', 'Cuestionario', [
    ['Opción múltiple y verdadero o falso', ['Quiz-pregunta', 'Dia-quiz', 'Infantil-quiz']],
    ['Pregunta con audio', ['Son-quiz-audio', 'Infantil-son-quiz']],
    ['Colocar las piezas', ['Son-quiz-piezas']],
    ['Resultados y repaso', ['Quiz-resultados', 'Son-quiz-resultados', 'Infantil-evaluacion']],
    ['Sin preguntas todavía', ['Timba-cuestionario']],
    ['En un teléfono', ['Movil-son-quiz']],
  ])}
${kindCard('layers', 'Jam Session y estados de una clase', [
    ['Jam Session, con y sin pista', ['Son-jam']],
    ['Clase completada: la celebración', ['Son-clase-completada']],
    ['Clase sin actividades', ['Son-clase-vacia', 'Infantil-son-espera']],
    ['Clase con suscripción, para un visitante', ['Son-clase-bloqueada']],
    ['Menú de clases de cada curso', ['Menu-cursos', 'Menu-clases']],
    ['Menú de clases en un teléfono', ['Movil-menu']],
  ])}
</div>
</section>
<section style="${S.col(12)}">
${h2('Course by course')}
<div style="display:grid;grid-template-columns:540px minmax(0,1fr) 570px;gap:20px;align-items:start">
<div style="${S.col(20, 'min-width:0')}">
${solfeo}
${card(CONGA, tree(CONGA, MAP.conga))}
</div>
${card(SON, tree(SON, MAP.son))}
<div style="${S.col(20, 'min-width:0')}">
${card(TIMBA, tree(TIMBA, MAP.timba))}
${card(BOMBA, tree(BOMBA, MAP.bomba))}
</div>
</div>
</section>
<section style="${S.col(14)}">
<div style="${S.row(14, 'justify-content:space-between;align-items:baseline')}">${h2('The widest classes · seven and eight activities on one strip')}<span style="font-size:12.5px;color:var(--ink2)">Left: the stage of a 1440 px window. Right: the stage of a 1280 px laptop, where the kind icon gives way so no number is cut.</span></div>
${stripRow('Solfeo Aplicado · any class of module 4 · Lección, six Ejercicios and Quiz', 'dark', SOLFEO_8, 3)}
${stripRow('Solfeo Aplicado · the same class in the kids world', 'kids', SOLFEO_8, 3, true)}
${stripRow('Bomba Timbal · class 1.1 · eight lessons, each named on its second line', 'dark', BOMBA_8, 0)}
${stripRow('Son Cubano Timbal · class 3.2 · seven activities of four kinds', '', SON_7, 2)}
</section>
</div>`
  return page({ title: 'Cobertura · Cada clase y su pantalla', dark: false, body, w: W, h: Hh, fixed: true, extraCss: '.t-mod{border-collapse:separate;border-spacing:0;overflow:clip}\n' })
}
