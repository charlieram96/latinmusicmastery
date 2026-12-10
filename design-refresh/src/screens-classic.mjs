// Classic world · class screens for Solfeo Aplicado (classes 1.1 and 1.2) and a timbal video exercise.
import { icon, S, chunkyTone } from './kit.mjs'
import { page, classScreen, lessonBar, toolBtn } from './frame.mjs'
import { scaleArt, linesAndSpaces, traceBoard } from './notation.mjs'
import { NOTES, QUIZ_11, TIMBAL } from './data.mjs'

// Night is the app default, so the unprefixed files are the night boards.
const F = (dark) => dark
  ? { cover: 'Main', page: 'Leccion-pagina', manual: 'Leccion-manual', routine: 'Ejercicio-rutina', quiz: 'Quiz-pregunta', results: 'Quiz-resultados', video: 'Video-ejercicio' }
  : { cover: 'Dia-portada', page: 'Dia-pagina', manual: 'Dia-manual', routine: 'Dia-rutina', quiz: 'Dia-quiz', results: 'Dia-resultados', video: 'Dia-video' }
const H = (name) => `${name}.dc.html`

const T11 = (f) => [
  { label: 'Lección', kind: 'lesson', href: H(f.cover) },
  { label: 'Ejercicio 1', kind: 'exercise', href: '#' },
  { label: 'Ejercicio 2', kind: 'exercise', href: '#' },
  { label: 'Ejercicio 3', kind: 'exercise', href: '#' },
  { label: 'Ejercicio 4', kind: 'exercise', href: '#' },
  { label: 'Quiz', kind: 'quiz', href: H(f.quiz) },
]
const T12 = (f) => [
  { label: 'Lección', kind: 'lesson', href: H(f.manual) },
  { label: 'Ejercicio', kind: 'exercise', href: H(f.routine) },
  { label: 'Quiz', kind: 'quiz', href: '#' },
]
const done = (list, n) => list.map((t, i) => (i < n ? { ...t, done: true } : t))
const C11 = { activeId: '1.1', doneIds: [], classId: '1.1', classTitle: 'Origen y nombres de las notas' }
const C12 = { activeId: '1.2', doneIds: ['1.1'], classId: '1.2', classTitle: 'Pentagrama, líneas y espacios' }

const voz = `<label style="${S.row(8, 'font-size:13px;color:var(--ink3);white-space:nowrap')}"><input type="checkbox" disabled="true" style="width:16px;height:16px;margin:0"><span>Voz humana <span class="lmm-hide-md">· pendiente de nuevas grabaciones</span></span></label>`
const vozCompact = `<label style="${S.row(10, 'align-items:flex-start;font-size:13px;line-height:1.35;color:var(--ink3)')}"><input type="checkbox" disabled="true" style="flex:none;width:16px;height:16px;margin:1px 0 0"><span><span style="font-weight:600;color:var(--ink2)">Voz humana</span><br>Pendiente de nuevas grabaciones</span></label>`
const typeChip = (name, t) => `<span style="${S.row(6, 'height:24px;padding:0 10px;border-radius:99px;background:var(--tint);font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--primary-text);white-space:nowrap')}">${icon(name, 12, { sw: 2.4 })}${t}</span>`
const eyebrowLine = (t) => `<span style="${S.row(10, S.eyebrow())}"><span aria-hidden="true" style="width:22px;height:2px;border-radius:2px;background:var(--primary)"></span>${t}</span>`
const eq = `<span aria-hidden="true" style="position:absolute;top:10px;right:11px;${S.row(2.5, 'align-items:flex-end;height:14px;color:var(--primary-text)')}">${[0, 0.25, 0.5].map((d) => `<span style="width:3px;height:14px;border-radius:2px;background:currentColor;transform-origin:bottom;animation:lmm-bars .9s ${d}s ease-in-out infinite"></span>`).join('')}</span>`

// ---------- C1 · lesson cover ----------
export function leccionPortada({ dark = true } = {}) {
  const f = F(dark)
  const fact = (n, label) => `<div style="${S.col(5)}"><span style="font-family:var(--head);font-size:26px;font-weight:800;letter-spacing:-.02em;line-height:1;color:var(--ink);font-variant-numeric:tabular-nums">${n}</span><span style="font-size:13px;font-weight:500;color:var(--ink3)">${label}</span></div>`
  const sep = `<span aria-hidden="true" style="width:1px;align-self:stretch;background:var(--line)"></span>`
  const chip = (name, t) => `<span style="${S.row(6, 'height:30px;padding:0 12px 0 10px;border-radius:99px;background:var(--sunken);border:1px solid var(--line2);font-size:13px;font-weight:600;color:var(--ink2)')}">${icon(name, 14)}${t}</span>`
  const rings = `<svg aria-hidden="true" viewBox="0 0 400 400" style="position:absolute;right:-150px;top:-170px;width:440px;height:440px">${[60, 104, 148, 192].map((r, i) => `<circle cx="200" cy="200" r="${r}" fill="none" stroke="var(--primary)" stroke-opacity="${0.2 - i * 0.04}" stroke-width="1.2"></circle>`).join('')}</svg>`
  const body = `<div class="lmm-scroll" style="display:flex;flex-wrap:wrap;align-items:stretch;min-height:0;overflow:auto">
<div style="${S.col(0, 'flex:1 1 400px;min-width:0;justify-content:center;padding:40px 40px 36px 52px')}">
${eyebrowLine('Clase 1.1 · Lección')}
<h2 style="${S.h(52, 800, 'margin-top:18px;letter-spacing:-.035em;line-height:1.02;text-wrap:balance')}">Origen y nombres de las notas</h2>
<p style="${S.p(17.5, 'margin-top:20px;max-width:40ch')}">Lee, escucha y comprende. Avanza una página a la vez, a tu ritmo.</p>
<div style="${S.row(8, 'margin-top:22px;flex-wrap:wrap')}">${chip('ear', 'Escucha')}${chip('book-open', 'Lectura')}${chip('target', 'Precisión')}</div>
<div style="${S.row(22, 'margin-top:34px;flex-wrap:wrap')}">
<a href="${H(f.page)}" class="press" style="${S.chunky()}">${icon('play', 16, { fill: 'currentColor' })}Empezar lección</a>
<span style="${S.row(10)}"><span style="display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:var(--sunken);border:1px solid var(--line);font-size:11px;font-weight:700;color:var(--ink2)">RP</span><span style="${S.col(1)}"><span style="font-size:11.5px;color:var(--ink3)">Instructor</span><strong style="font-size:14px;color:var(--ink);font-weight:600">Raffy Pérez</strong></span></span>
</div>
<div style="${S.row(26, 'margin-top:38px;padding-top:24px;border-top:1px solid var(--line2)')}">${fact(7, 'páginas')}${sep}${fact(4, 'ejercicios')}${sep}${fact(1, 'quiz')}</div>
</div>
<figure style="position:relative;flex:1.22 1 440px;min-width:0;margin:14px 14px 14px 0;${S.col(22, 'justify-content:center;border-radius:18px;border:1px solid var(--line2);background:radial-gradient(70% 55% at 86% 0%,var(--art-glow),transparent 72%),linear-gradient(165deg,var(--art-a),var(--art-b));overflow:hidden')}">
${rings}
<div style="position:relative">${scaleArt({})}</div>
<figcaption style="position:relative;align-self:center;padding:0 32px;font-size:14px;line-height:1.55;color:var(--ink2);text-align:center;text-wrap:balance;max-width:46ch">De Do a Do: siete nombres y un regreso, una octava más agudo.</figcaption>
</figure>
</div>`
  return page({
    title: 'Lección · Portada', dark,
    body: classScreen({ fit: { w: 1016, h: 652.4, min: 0.8 }, ...C11, act: { done: 0, at: 0, total: 6 }, tabList: T11(f), activeTab: 0, body, bar: lessonBar({ page: 1, total: 7, pageTitle: 'Portada', first: true }), nav: { prev: 'Inicio del módulo', current: 'Lección', next: 'Ejercicio 1', steps: 6, step: 0, nextHref: H(f.page) } }),
  })
}

// ---------- C2 · lesson page 5 / 7 ----------
export function leccionPagina({ dark = true } = {}) {
  const f = F(dark)
  const tiles = NOTES.map((n, i) => {
    const on = i === 4
    return `<button aria-pressed="${on}" aria-label="${n.es}, ${n.en}${i === 7 ? ' agudo' : ''}" class="${on ? '' : 'opt lift'}" style="position:relative;${S.col(9, `align-items:center;justify-content:center;height:104px;border:${on ? 2 : 1}px solid ${on ? 'var(--primary)' : 'var(--line)'};border-radius:16px;background:${on ? 'var(--tint)' : 'var(--raised)'};box-shadow:${on ? '0 16px 28px -16px var(--glow)' : 'var(--shadow-sm)'}`)}">
<span style="font-family:var(--head);font-size:26px;font-weight:800;letter-spacing:-.02em;line-height:1;color:var(--ink)">${n.es}</span>
<span style="display:grid;place-items:center;min-width:34px;height:24px;padding:0 9px;border-radius:99px;background:${on ? 'var(--primary)' : 'var(--sunken)'};color:${on ? 'var(--on-primary)' : 'var(--ink2)'};font-size:13px;font-weight:700">${n.en}</span>
${on ? eq : ''}</button>`
  }).join('\n')
  const body = `<div class="lmm-scroll" style="display:flex;flex-wrap:wrap;align-items:stretch;min-height:0;overflow:auto">
<div style="${S.col(20, 'flex:1 1 360px;min-width:0;justify-content:center;padding:40px 36px 36px 52px')}">
${eyebrowLine('Página 5 de 7')}
<h2 style="${S.h(38, 800, 'letter-spacing:-.03em;text-wrap:balance')}">Un sonido, dos nombres</h2>
<p style="${S.p(17, 'color:var(--ink);max-width:46ch')}">En la notación alfabética internacional, las letras C, D, E, F, G, A y B corresponden a Do, Re, Mi, Fa, Sol, La y Si. Pulsa una pareja: ambos nombres señalan la misma altura.</p>
<div style="${S.row(14, 'align-items:flex-start;margin-top:6px;padding:18px 20px;border-radius:14px;background:var(--sunken);border:1px solid var(--line2)')}">
<span style="display:grid;place-items:center;flex:none;width:34px;height:34px;border-radius:10px;background:var(--raised);border:1px solid var(--line);color:var(--ink2)">${icon('info', 17)}</span>
<div style="${S.col(4)}"><h3 style="${S.h(15.5, 700, 'letter-spacing:-.01em;line-height:1.3')}">Una nota no es un acorde</h3>
<p style="${S.p(14.5, 'line-height:1.58')}">La letra C puede nombrar la nota Do. En un cifrado de acordes, C indica Do mayor y Cm, Do menor. El contexto cambia lo que representa el símbolo.</p></div>
</div>
</div>
<div style="${S.col(18, 'flex:1.3 1 460px;min-width:0;justify-content:center;margin:14px 14px 14px 0;padding:28px 28px 26px;border-radius:18px;border:1px solid var(--line2);background:radial-gradient(70% 60% at 85% 0%,var(--art-glow),transparent 70%),linear-gradient(165deg,var(--art-a),var(--art-b))')}">
<div style="${S.row(10, 'justify-content:space-between')}"><span style="${S.eyebrow()}">Pulsa una pareja</span><span style="${S.row(6, 'font-size:12.5px;font-weight:600;color:var(--ink2)')}">${icon('volume-2', 14)}Sonido digital</span></div>
<div role="group" aria-label="Parejas de nombres de notas" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px">
${tiles}
</div>
<div style="${S.row(16, 'align-items:center;margin-top:4px;padding:18px 20px;border-radius:16px;background:var(--raised);border:1px solid var(--line);box-shadow:var(--shadow)')}">
<span style="display:grid;place-items:center;flex:none;width:44px;height:44px;border-radius:13px;background:linear-gradient(180deg,var(--primary-hi),var(--primary));color:var(--on-primary);box-shadow:0 10px 20px -10px var(--glow)">${icon('ear', 21)}</span>
<div style="${S.col(3, 'min-width:0')}"><span style="${S.eyebrow('font-size:10.5px')}">Escucha · Comprende</span>
<h3 style="${S.h(18, 800, 'letter-spacing:-.015em')}">Dos nombres, una altura.</h3>
<p style="${S.p(14.5, 'line-height:1.5')}">Do corresponde a C. El contexto distingue notas y acordes.</p></div>
</div>
</div>
</div>`
  return page({
    title: 'Lección · Página interactiva', dark,
    body: classScreen({ ...C11, act: { done: 0, at: 0, total: 6 }, tabList: T11(f), activeTab: 0, body, bar: lessonBar({ page: 5, total: 7, pageTitle: 'Un sonido, dos nombres' }), nav: { prev: 'Inicio del módulo', current: 'Lección', next: 'Ejercicio 1', steps: 6, step: 0, prevHref: H(f.cover), nextHref: H(f.quiz) } }),
  })
}

// ---------- C3 · manual page with notation (class 1.2) ----------
export function leccionManual({ dark = true } = {}) {
  const f = F(dark)
  const key = (n, t, color, tint) => `<div style="${S.row(12, `flex:1 1 0;min-width:0;padding:12px 16px;border-radius:14px;background:${tint}`)}"><span style="font-family:var(--head);font-size:30px;font-weight:800;line-height:1;color:${color}">${n}</span><span style="font-size:14px;font-weight:600;line-height:1.3;color:var(--ink)">${t}</span></div>`
  const body = `<div class="lmm-scroll" style="display:flex;flex-wrap:wrap;align-items:stretch;min-height:0;overflow:auto">
<div style="${S.col(18, 'flex:1 1 340px;min-width:0;justify-content:center;padding:40px 32px 36px 52px')}">
${eyebrowLine('Manual · Página 17')}
<h2 style="${S.h(38, 800, 'letter-spacing:-.03em;text-wrap:balance')}">Pentagrama, líneas y espacios</h2>
<p style="${S.p(17, 'color:var(--ink);max-width:44ch')}">El <strong style="font-weight:700">pentagrama</strong> está formado por <strong style="font-weight:700">cinco líneas y cuatro espacios</strong>. Se cuentan de abajo hacia arriba. Una cabeza de nota se coloca sobre una línea o dentro de un espacio; su posición representa una altura cuando la clave establece la referencia.</p>
<div style="${S.row(10, 'margin-top:4px')}">${key(5, 'líneas', 'var(--primary-text)', 'var(--tint)')}${key(4, 'espacios', 'var(--guide)', 'color-mix(in srgb, var(--guide) 12%, transparent)')}</div>
</div>
<figure style="flex:1.35 1 460px;min-width:0;margin:14px 14px 14px 0;${S.col(0, 'border-radius:18px;border:1px solid var(--line2);background:var(--sunken);overflow:hidden')}">
<div style="flex:1;display:grid;place-items:center;padding:28px 20px 20px">${linesAndSpaces({ width: 560, sp: 60 })}</div>
<figcaption style="${S.row(16, 'justify-content:space-between;flex-wrap:wrap;padding:16px 22px;border-top:1px solid var(--line2);background:var(--surface)')}">
<span style="font-size:13.5px;line-height:1.55;color:var(--ink2);flex:1 1 320px;text-wrap:pretty">Las líneas están señaladas con trazos naranjas; los espacios, con guías verdes discontinuas. Cada número queda a la misma altura que la línea o el espacio al que corresponde.</span>
${voz}
</figcaption>
</figure>
</div>`
  return page({
    title: 'Lección · Manual con pentagrama', dark,
    body: classScreen({ ...C12, act: { done: 0, at: 0, total: 3 }, tabList: T12(f), activeTab: 0, body, bar: lessonBar({ page: 2, total: 4, pageTitle: 'Pentagrama, líneas y espacios' }), nav: { prev: '1.1 · Origen y nombres de las notas', current: 'Lección', next: 'Ejercicio', steps: 3, step: 0, prevHref: H(f.results), nextHref: H(f.routine) } }),
  })
}

// ---------- C4 · practice routine (class 1.2) ----------
export function ejercicioRutina({ dark = true } = {}) {
  const f = F(dark)
  const step = (n, label, state, last) => {
    const on = state === 'now'
    return `<li style="position:relative;${S.row(12, `padding:11px 12px;border-radius:12px;${on ? 'background:var(--tint);' : ''}`)}" ${on ? 'aria-current="step"' : ''}>
${last ? '' : `<span aria-hidden="true" style="position:absolute;left:25px;top:42px;bottom:-9px;width:2px;background:var(--line)"></span>`}
<span style="position:relative;display:grid;place-items:center;flex:none;width:28px;height:28px;border-radius:50%;font-size:13px;font-weight:700;${state === 'done' ? 'background:var(--success);color:var(--surface)' : on ? 'background:var(--primary);color:var(--on-primary)' : 'background:var(--surface);border:2px solid var(--line);color:var(--ink3)'}">${state === 'done' ? icon('check', 14, { sw: 3 }) : n}</span>
<span style="font-size:15px;line-height:1.3;font-weight:${on ? 700 : 500};color:${on ? 'var(--ink)' : 'var(--ink2)'}">${label}</span></li>`
  }
  const body = `<div class="lmm-scroll" style="display:flex;flex-wrap:wrap;align-items:stretch;min-height:0;overflow:auto">
<div style="${S.col(22, 'flex:1 1 312px;min-width:0;padding:38px 26px 26px 44px;border-right:1px solid var(--line2)')}">
<div style="${S.col(12)}">
${eyebrowLine('Práctica · Pentagrama, líneas y espacios')}
<h2 style="${S.h(30, 800, 'letter-spacing:-.03em;text-wrap:balance')}">Dibuja, señala y colorea</h2>
<p style="${S.p(15)}">Practica a tu ritmo. Puedes volver a dibujar y colorear las veces que quieras.</p>
</div>
<ol style="${S.col(6, 'margin:0;padding:0;list-style:none')}">
${step(1, 'Dibuja las cinco líneas', 'now')}
${step(2, 'Señala las líneas', 'todo')}
${step(3, 'Colorea los cuatro espacios', 'todo', true)}
</ol>
<div style="margin-top:auto">${vozCompact}</div>
</div>
<div style="${S.col(16, 'flex:999 1 500px;min-width:0;padding:34px 32px 24px 32px')}">
<div style="${S.col(8)}">
<div style="${S.row(16, 'justify-content:space-between;flex-wrap:wrap')}">
<h3 style="${S.h(22, 800)}">Dibuja las cinco líneas</h3>
<div style="${S.row(10)}"><div role="img" aria-label="2 de 5 líneas dibujadas" style="${S.row(4)}">${[1, 1, 0, 0, 0].map((d) => `<span style="width:24px;height:6px;border-radius:99px;background:${d ? 'var(--primary)' : 'var(--line)'}"></span>`).join('')}</div><span style="font-size:13.5px;font-weight:600;color:var(--ink2);white-space:nowrap">2 de 5 líneas dibujadas</span></div>
</div>
<p style="${S.p(15.5, 'max-width:60ch')}">Traza cada línea de izquierda a derecha con el dedo o el ratón. También puedes pulsar «Dibujar línea». Empieza abajo y cuenta hasta cinco.</p>
</div>
<div style="flex:1;display:grid;place-items:center;min-height:240px;padding:14px 20px;border:1px solid var(--line2);border-radius:18px;background:var(--sunken)">${traceBoard({ width: 620, sp: 52, drawn: 2 })}</div>
<div style="${S.row(8, 'flex-wrap:wrap')}">
<button class="lift" style="${S.btn()}">${icon('eraser', 16)}Limpiar dibujos</button>
<span style="flex:1"></span>
<button class="press" style="${S.primary('height:44px;padding:0 20px;font-size:14.5px')}">${icon('pen-line', 16)}Dibujar línea 3</button>
</div>
</div>
</div>`
  const bar = `<div style="${S.row(12, 'justify-content:space-between;flex-wrap:wrap;padding:10px 12px 10px 10px;border-top:1px solid var(--line2)')}">
<div role="toolbar" aria-label="Herramientas de la rutina" style="${S.row(2)}">
${toolBtn('metronome', 'Metrónomo')}${toolBtn('headphones', 'Escuchar la indicación', { short: 'Indicación' })}${toolBtn('sliders-horizontal', 'Ajustes de sonido', { short: 'Sonido' })}
</div>
<div style="${S.row(8)}">
<button disabled="true" style="${S.btn('color:var(--ink3);background:transparent;box-shadow:none;border-color:var(--line2);cursor:default')}">${icon('chevron-left', 16)}<span class="lmm-hide-sm">Rutina anterior</span></button>
<span style="padding:0 10px;font-size:14px;font-weight:600;color:var(--ink);font-variant-numeric:tabular-nums">Rutina 1 / 3</span>
<button class="lift" style="${S.btn()}">Siguiente rutina${icon('chevron-right', 16)}</button>
</div>
</div>`
  return page({
    title: 'Ejercicio · Rutina de trazado', dark,
    body: classScreen({ ...C12, act: { done: 1, at: 1, total: 3 }, tabList: done(T12(f), 1), activeTab: 1, body, bar, nav: { prev: 'Lección', current: 'Ejercicio', next: 'Quiz', steps: 3, step: 1, prevHref: H(f.manual) } }),
  })
}

// ---------- C5 · quiz question (works: pick, check, continue) ----------
// Every part of the app's QuizRunner is here: question map, type chip, progress, sound toggle,
// keyboard hints, the feedback bar and the outcome-coloured Continue.
export function quizPregunta({ dark = true } = {}) {
  const f = F(dark)
  const q = QUIZ_11[0]
  const kbd = (t) => `<kbd style="display:inline-grid;place-items:center;min-width:22px;height:22px;padding:0 6px;border:1px solid var(--line);border-bottom-width:2px;border-radius:6px;background:var(--raised);font:600 11px var(--body);color:var(--ink2)">${t}</kbd>`
  const mapRow = (x, i) => `<li><a href="#" ${i === 0 ? 'aria-current="step"' : ''} aria-label="Pregunta ${i + 1}: ${x.q}" class="${i === 0 ? '' : 'row'}" style="display:grid;grid-template-columns:26px minmax(0,1fr) 14px;column-gap:11px;align-items:start;padding:10px;border-radius:12px;${i === 0 ? 'background:var(--raised);box-shadow:var(--shadow-sm);border:1px solid var(--line)' : 'border:1px solid transparent'}">
${i === 0 ? `<span style="display:grid;place-items:center;width:26px;height:26px;border-radius:8px;font-family:var(--head);font-size:11.5px;font-weight:800;{{ mapBox }}"><sc-if value="{{ open }}" hint-placeholder-val="{{ true }}"><span>1</span></sc-if><sc-if value="{{ right }}" hint-placeholder-val="{{ false }}">${icon('check', 13, { sw: 3 })}</sc-if><sc-if value="{{ wrong }}" hint-placeholder-val="{{ false }}">${icon('x', 13, { sw: 3 })}</sc-if></span>` : `<span style="display:grid;place-items:center;width:26px;height:26px;border-radius:8px;border:1.5px solid var(--line);font-family:var(--head);font-size:11.5px;font-weight:800;color:var(--ink3)">${i + 1}</span>`}
<span style="font-size:13.5px;line-height:1.42;font-weight:${i === 0 ? 600 : 500};color:${i === 0 ? 'var(--ink)' : 'var(--ink2)'}">${x.q}</span>
<span style="display:grid;margin-top:3px;color:var(--ink3)">${icon(x.audio ? 'ear' : 'list', 13)}</span></a></li>`
  const aside = `<nav aria-label="Mapa de preguntas" style="${S.col(0, 'flex:1 1 260px;min-width:0;margin:14px 14px 14px 0;padding:20px 12px 0;border:1px solid var(--line2);border-radius:18px;background:var(--sunken)')}">
<span style="${S.eyebrow('padding:0 10px')}">Preguntas · 3</span>
<p style="margin:6px 0 12px;padding:0 10px;font-size:12.5px;line-height:1.45;color:var(--ink3)">Elige una pregunta para ir directamente a ella.</p>
<ol style="${S.col(2, 'margin:0;padding:0;list-style:none')}">
${QUIZ_11.map(mapRow).join('\n')}
</ol>
<div style="${S.row(8, 'justify-content:space-between;margin-top:auto;padding:14px 10px 16px;border-top:1px solid var(--line2);font-size:12.5px;color:var(--ink3)')}"><span>Revisadas</span><strong style="font-weight:700;color:var(--ink);font-variant-numeric:tabular-nums">{{ checkedN }} / 3</strong></div>
</nav>`
  const body = `<div class="lmm-scroll" style="display:flex;flex-wrap:wrap;align-items:stretch;min-height:0;overflow:auto">
<div style="${S.col(0, 'flex:999 1 520px;min-width:0;justify-content:center;align-items:center;padding:32px 44px 30px 52px')}">
<div style="${S.col(24, 'width:100%;max-width:880px')}">
<div style="${S.row(12, 'flex-wrap:wrap')}">
${eyebrowLine('Quiz · Pregunta 1 de 3')}
${typeChip('list', 'Opción múltiple')}
<span style="flex:1"></span>
<div role="img" aria-label="Pregunta 1 de 3" style="${S.row(5)}"><span style="width:40px;height:6px;border-radius:99px;{{ seg1 }}"></span><span style="width:40px;height:6px;border-radius:99px;background:var(--line)"></span><span style="width:40px;height:6px;border-radius:99px;background:var(--line)"></span></div>
<button aria-pressed="true" aria-label="Sonido activado" class="ghost" style="${S.iconBtn('width:32px;height:32px;border:1px solid var(--line);border-radius:9px;background:var(--raised)')}">${icon('volume-2', 16)}</button>
</div>
<h2 style="${S.h(32, 800, 'letter-spacing:-.03em;text-wrap:balance;max-width:24ch')}">${q.q}</h2>
<div role="radiogroup" aria-label="${q.q}" style="${S.col(10)}">
<sc-for list="{{ options }}" as="o" hint-placeholder-count="3">
<button role="radio" aria-checked="{{ o.pressed }}" onClick="{{ o.pick }}" class="opt" style="${S.row(14, 'width:100%;min-height:62px;padding:12px 16px 12px 14px;border-width:1.5px;border-style:solid;border-radius:16px;text-align:left;font-size:16px;font-weight:500;color:var(--ink);')}{{ o.style }}">
<span style="display:grid;place-items:center;flex:none;width:34px;height:34px;border-radius:10px;font-family:var(--head);font-size:13px;font-weight:800;{{ o.badge }}">{{ o.letter }}</span>
<span style="flex:1">{{ o.text }}</span>
<sc-if value="{{ o.tagged }}" hint-placeholder-val="{{ false }}"><span style="${S.row(6, 'font-size:12px;font-weight:700;white-space:nowrap;')}{{ o.tagStyle }}">{{ o.tag }}</span></sc-if>
<sc-if value="{{ o.ok }}" hint-placeholder-val="{{ false }}"><span style="color:var(--success);display:grid">${icon('circle-check', 22)}</span></sc-if>
<sc-if value="{{ o.bad }}" hint-placeholder-val="{{ false }}"><span style="color:var(--danger);display:grid">${icon('circle-x', 22)}</span></sc-if>
</button>
</sc-for>
</div>
</div>
</div>
${aside}
</div>`
  const msg = (tone, name, title, detail) => `<div style="${S.row(14, 'flex:1 1 340px;min-width:0;align-items:flex-start')}"><span style="display:grid;place-items:center;flex:none;width:36px;height:36px;border-radius:50%;background:var(--${tone});color:var(--surface)">${icon(name, 18, { sw: 3 })}</span><div style="${S.col(2, 'min-width:0')}"><strong style="font-family:var(--head);font-size:16px;font-weight:800;color:var(--${tone})">${title}</strong><span style="font-size:14.5px;line-height:1.5;color:var(--ink);text-wrap:pretty">${detail}</span></div></div>`
  const bar = `<div>
<sc-if value="{{ open }}" hint-placeholder-val="{{ true }}">
<div style="${S.row(16, 'flex-wrap:wrap;padding:12px 14px 12px 12px;border-top:1px solid var(--line2)')}">
<button disabled="true" style="${S.ghost('height:40px;padding:0 12px;color:var(--ink3);cursor:default;opacity:.6')}">${icon('arrow-left', 16)}Anterior</button>
<span class="lmm-hide-sm" style="${S.row(7, 'flex:1;font-size:13px;color:var(--ink3)')}">${kbd('1')}–${kbd('3')}<span>elegir</span><span style="width:8px"></span>${kbd('↵')}<span>comprobar</span></span>
<button onClick="{{ check }}" disabled="{{ noPick }}" class="press" style="${S.chunky('height:46px;font-size:14.5px;')}{{ checkStyle }}">Comprobar respuesta</button>
</div>
</sc-if>
<sc-if value="{{ right }}" hint-placeholder-val="{{ false }}">
<div role="status" style="${S.row(16, 'flex-wrap:wrap;padding:14px 14px 14px 22px;border-top:1px solid var(--line2);background:var(--success-tint)')}">
${msg('success', 'check', '¡Correcto!', q.why)}
<a href="${H(f.results)}" class="press" style="${chunkyTone('ok', 'height:46px;font-size:14.5px')}">Continuar${icon('arrow-right', 17)}</a>
</div>
</sc-if>
<sc-if value="{{ wrong }}" hint-placeholder-val="{{ false }}">
<div role="status" style="${S.row(16, 'flex-wrap:wrap;padding:14px 14px 14px 22px;border-top:1px solid var(--line2);background:var(--danger-tint)')}">
${msg('danger', 'x', 'No es correcto', `<strong style="font-weight:600">Respuesta correcta:</strong> ${q.options[q.correct]} · ${q.why}`)}
<a href="${H(f.results)}" class="press" style="${chunkyTone('bad', 'height:46px;font-size:14.5px')}">Continuar${icon('arrow-right', 17)}</a>
</div>
</sc-if>
</div>`
  const logic = `
const start = { 'Sin responder': [null, false], 'Respuesta elegida': [2, false], 'Correcta': [2, true], 'Incorrecta': [0, true] }[this.props.estado ?? 'Respuesta elegida'] || [2, false];
const sel = this.state.touched ? this.state.sel : start[0];
const checked = this.state.touched ? !!this.state.checked : start[1];
const correct = ${q.correct};
const texts = ${JSON.stringify(q.options)};
const good = checked && sel === correct;
vals.options = texts.map((text, i) => {
  const on = sel === i, ok = checked && i === correct, bad = checked && on && i !== correct;
  return {
    text, letter: 'ABCD'[i], ok, bad, pressed: on ? 'true' : 'false',
    tagged: ok || bad, tag: bad ? 'Tu elección' : good ? 'Correcta' : 'Respuesta', tagStyle: 'color:var(--' + (bad ? 'danger' : 'success') + ')',
    pick: () => { if (!checked) this.setState({ touched: true, sel: i, checked: false }); },
    style: 'border-color:' + (ok ? 'var(--success)' : bad ? 'var(--danger)' : on ? 'var(--primary)' : 'var(--line)') + ';background:' + (ok ? 'var(--success-tint)' : bad ? 'var(--danger-tint)' : on ? 'var(--tint)' : 'var(--raised)') + ';box-shadow:' + (on && !checked ? '0 14px 26px -16px var(--glow)' : 'var(--shadow-sm)'),
    badge: ok ? 'background:var(--success);color:var(--surface)' : bad ? 'background:var(--danger);color:var(--surface)' : on ? 'background:var(--primary);color:var(--on-primary)' : 'background:var(--sunken);color:var(--ink2);border:1px solid var(--line)',
  };
});
vals.open = !checked; vals.right = good; vals.wrong = checked && !good;
vals.noPick = sel === null;
vals.checkedN = checked ? 1 : 0;
vals.seg1 = 'background:var(--' + (!checked ? 'primary' : good ? 'success' : 'danger') + ')';
vals.mapBox = !checked ? 'border:1.5px solid var(--primary);color:var(--primary-text)' : 'background:var(--' + (good ? 'success' : 'danger') + ');color:var(--surface)';
vals.checkStyle = sel === null ? 'opacity:.45;cursor:default;box-shadow:none' : '';
vals.check = () => { if (sel !== null) this.setState({ touched: true, sel, checked: true }); };
`
  return page({
    title: 'Quiz · Pregunta', dark, logic,
    props: { estado: { editor: 'enum', options: ['Sin responder', 'Respuesta elegida', 'Correcta', 'Incorrecta'], default: 'Respuesta elegida', section: 'Estado' } },
    body: classScreen({ ...C11, act: { done: 5, at: 5, total: 6 }, tabList: done(T11(f), 5), activeTab: 5, body, bar, nav: { prev: 'Ejercicio 4', current: 'Quiz', next: '1.2 · Pentagrama, líneas y espacios', steps: 6, step: 5, nextHref: H(f.manual) } }),
  })
}

// ---------- C6 · quiz results ----------
export function quizResultados({ dark = true } = {}) {
  const f = F(dark)
  const answers = [2, 1, 1] // the student's picks: right, wrong, right
  const R = 58, C = 2 * Math.PI * R
  const field = (k, v) => `<div style="display:grid;grid-template-columns:96px minmax(0,1fr);column-gap:10px;align-items:baseline"><span style="font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--ink3)">${k}</span>${v}</div>`
  const review = QUIZ_11.map((x, i) => {
    const ok = answers[i] === x.correct
    return `<li style="padding:16px 18px 16px 16px;border:1px solid var(--line);border-radius:14px;background:var(--raised);box-shadow:var(--shadow-sm)">
<div style="display:grid;grid-template-columns:28px minmax(0,1fr);column-gap:14px;align-items:start">
<span style="display:grid;place-items:center;width:28px;height:28px;border-radius:9px;background:var(--${ok ? 'success' : 'danger'});color:var(--surface)">${icon(ok ? 'check' : 'x', 15, { sw: 3, label: ok ? 'Correcta' : 'Fallada' })}</span>
<div style="${S.col(8, 'min-width:0')}">
<div style="${S.row(10, 'flex-wrap:wrap;row-gap:6px')}"><span style="font-size:15px;font-weight:600;line-height:1.4;color:var(--ink)">${i + 1}. ${x.q}</span>${typeChip(x.audio ? 'ear' : 'list', x.audio ? 'Escucha y elige' : 'Opción múltiple')}</div>
${ok ? '' : field('Respondiste', `<span style="font-size:14px;font-weight:600;color:var(--danger);text-decoration:line-through">${x.options[answers[i]]}</span>`)}
${field('Respuesta', `<span style="font-size:14px;font-weight:600;color:var(--success)">${x.options[x.correct]}</span>`)}
<p style="${S.p(13.5, 'line-height:1.55')}">${x.why}</p>
</div></div></li>`
  }).join('\n')
  const stat = (n, t, color) => `<div style="${S.col(3, 'flex:1;align-items:center;padding:11px 6px;border-radius:12px;background:var(--raised);border:1px solid var(--line)')}"><span style="font-family:var(--head);font-size:20px;font-weight:800;line-height:1;font-variant-numeric:tabular-nums;color:${color}">${n}</span><span style="font-size:11.5px;font-weight:500;color:var(--ink2)">${t}</span></div>`
  const chip = (t, on) => `<button aria-pressed="${on}" class="${on ? '' : 'ghost'}" style="height:30px;padding:0 12px;border:1px solid ${on ? 'var(--ink)' : 'var(--line)'};border-radius:99px;background:transparent;font-size:12.5px;font-weight:600;color:${on ? 'var(--ink)' : 'var(--ink2)'};white-space:nowrap">${t}</button>`
  const body = `<div class="lmm-scroll" style="display:flex;flex-wrap:wrap;align-items:stretch;min-height:0;overflow:auto">
<section style="${S.col(14, 'flex:1 1 300px;min-width:0;align-items:center;justify-content:center;text-align:center;margin:14px 0 14px 14px;padding:28px 26px;border-radius:18px;border:1px solid var(--line2);background:radial-gradient(80% 55% at 50% 0%,var(--art-glow),transparent 72%),linear-gradient(170deg,var(--art-a),var(--art-b))')}">
<span style="${S.eyebrow('color:var(--gold)')}">Quiz completado</span>
<div style="position:relative;width:156px;height:156px;margin:4px 0">
<svg role="img" aria-label="Puntuación: 67 por ciento" width="156" height="156" viewBox="0 0 156 156" style="filter:drop-shadow(0 10px 18px var(--glow))"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--primary-hi)"></stop><stop offset="1" stop-color="var(--primary)"></stop></linearGradient></defs><circle cx="78" cy="78" r="${R}" fill="none" stroke="var(--seg)" stroke-width="13"></circle><circle cx="78" cy="78" r="${R}" fill="none" stroke="url(#rg)" stroke-width="13" stroke-linecap="round" stroke-dasharray="${((C * 2) / 3).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 78 78)"></circle></svg>
<div style="position:absolute;inset:0;${S.col(0, 'align-items:center;justify-content:center')}"><span style="font-family:var(--head);font-size:42px;font-weight:800;letter-spacing:-.04em;line-height:1;color:var(--ink)">67<span style="font-size:20px;letter-spacing:0">%</span></span><span style="margin-top:4px;font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--ink3)">puntaje</span></div>
</div>
<div style="${S.col(6, 'align-items:center')}"><h2 style="${S.h(28, 800)}">¡Buen intento!</h2><p style="${S.p(14.5, 'max-width:30ch;line-height:1.5')}">Revisa las respuestas de abajo e inténtalo de nuevo.</p></div>
<p style="margin:0;font-size:14.5px;font-weight:600;color:var(--ink2)"><span style="color:var(--primary-text)">2</span> / 3 correctas</p>
<div style="${S.row(8, 'width:100%;max-width:320px')}">${stat(2, 'correctas', 'var(--success)')}${stat(0, 'casi', 'var(--primary-text)')}${stat(1, 'falladas', 'var(--danger)')}</div>
<a href="#" class="link" style="${S.row(6, 'font-size:13.5px;font-weight:600;color:var(--primary-text)')}">${icon('award', 15)}Ver mis logros${icon('arrow-right', 14)}</a>
</section>
<section style="flex:999 1 480px;min-width:0;padding:26px 30px 16px 28px">
<div style="${S.row(8, 'margin-bottom:14px;flex-wrap:wrap')}"><h2 style="${S.eyebrow('margin:0 auto 0 0;color:var(--gold)')}">Todas las preguntas, con su respuesta</h2>${chip('Todas', true)}${chip('Falladas · 1', false)}</div>
<ol style="${S.col(10, 'margin:0;padding:0;list-style:none')}">
${review}
</ol>
</section>
</div>`
  const bar = `<div role="status" style="${S.row(16, 'flex-wrap:wrap;padding:12px 14px 12px 22px;border-top:1px solid var(--line2)')}">
<div style="${S.row(14, 'flex:1 1 260px;min-width:0')}"><span style="display:grid;place-items:center;flex:none;width:38px;height:38px;border-radius:50%;background:var(--gold-tint);border:1px solid var(--gold-line);color:var(--gold)">${icon('trophy', 18)}</span><div style="${S.col(1)}"><strong style="font-family:var(--head);font-size:15.5px;font-weight:800;color:var(--ink)">¡Buen intento!</strong><span style="font-size:13.5px;color:var(--ink2)">2 / 3 correctas</span></div></div>
<a href="${H(f.quiz)}" class="lift" style="${S.btn('height:46px;padding:0 18px;font-family:var(--head);font-weight:700')}">${icon('rotate-ccw', 16)}Intentar de nuevo</a>
<a href="${H(f.manual)}" class="press" style="${S.chunky('height:46px;font-size:14.5px')}">Continuar a la siguiente parte${icon('arrow-right', 17)}</a>
</div>`
  return page({
    title: 'Quiz · Resultados', dark,
    body: classScreen({ ...C11, act: { done: 6, at: 5, total: 6 }, tabList: done(T11(f), 6), activeTab: 5, body, bar, nav: { prev: 'Ejercicio 4', current: 'Quiz', next: '1.2 · Pentagrama, líneas y espacios', steps: 6, step: 5, prevHref: H(f.quiz), nextHref: H(f.manual) } }),
  })
}

// ---------- C7 · video exercise (Watch) with the shared TransportBar ----------
export function videoWatch({ dark = true } = {}) {
  const tb = (name, label, x = '', on = false) => `<button class="${on ? '' : 'ghost'}" aria-label="${label}" aria-pressed="${on}" style="${S.iconBtn(`width:38px;height:38px;border-radius:10px;${on ? 'background:var(--tint);color:var(--primary-text);' : ''}${x}`)}">${icon(name, 18)}</button>`
  const letter = (t, label) => `<button class="ghost" aria-label="${label}" style="${S.iconBtn('width:32px;height:38px;border-radius:9px;font-family:var(--head);font-size:13px;font-weight:800;color:var(--info)')}">${t}</button>`
  const read = (k, v) => `<span style="${S.col(2, 'align-items:flex-start;min-width:48px')}"><span style="font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--ink3)">${k}</span><span style="font-family:var(--head);font-size:15px;font-weight:800;font-variant-numeric:tabular-nums;color:var(--ink)">${v}</span></span>`
  const mark = (t, pct) => `<span aria-hidden="true" style="position:absolute;left:${pct}%;top:-3px;transform:translateX(-50%);${S.col(0, 'align-items:center;pointer-events:none')}"><span style="font-size:9.5px;line-height:1;font-weight:800;color:var(--info)">${t}</span><span style="width:2px;height:15px;margin-top:1px;border-radius:2px;background:var(--info)"></span></span>`
  const body = `<div style="position:relative;min-height:0;display:grid;place-items:center;background:#060504;overflow:hidden">
<div style="position:relative;height:100%;max-width:100%;aspect-ratio:16 / 9">
<div data-picture-slot style="width:100%;height:100%;display:grid;place-items:center;background:radial-gradient(60% 70% at 50% 38%,#2A1D12,#0D0A08 78%);color:#8C8279;font-size:14px;font-weight:600"><span style="${S.col(12, 'align-items:center')}"><span style="display:grid;place-items:center;width:64px;height:64px;border-radius:50%;border:1.5px solid rgba(255,255,255,.14);color:#B9AFA5">${icon('video', 26, { sw: 1.6 })}</span>Video de la clase</span></div>
<div style="position:absolute;left:3%;bottom:6%;${S.row(14, 'padding:14px 22px 14px 14px;border-radius:16px;background:rgba(13,11,10,.78);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(10px);box-shadow:0 20px 40px -20px rgba(0,0,0,.8)')}">
<span style="display:grid;place-items:center;width:44px;height:44px;border-radius:12px;background:linear-gradient(180deg,#FFA94F,#F28C28);color:#1E1105">${icon('ear', 21)}</span>
<span style="${S.col(4)}"><span style="font-family:var(--head);font-size:20px;font-weight:800;color:#fff;letter-spacing:-.015em;line-height:1">Mantén el pulso</span><span style="font-size:10.5px;font-weight:700;letter-spacing:.16em;color:#F7A552">SON CUBANO · MANO DERECHA</span></span>
</div>
<span style="position:absolute;left:3%;top:4.2%;${S.row(8, 'height:34px;padding:0 14px;border-radius:99px;background:rgba(13,11,10,.72);border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(10px);font-size:13px;font-weight:600;color:#F4EFE9')}"><span style="color:#F7A552;font-family:var(--head);font-weight:800">Vuelta 2</span><span style="color:#B9AFA5">de 5</span></span>
<img src="/_blob/8a54413b9e675d3ee91deee1ae24baf8" alt="Latin Music Mastery" style="position:absolute;right:3%;bottom:5.5%;width:15%;height:auto;opacity:.8;pointer-events:none;filter:drop-shadow(0 0 14px rgba(242,140,40,.35))">
<button aria-label="Ocultar las anotaciones de técnica" aria-pressed="true" style="position:absolute;right:2.2%;top:3.6%;${S.row(8, 'height:36px;padding:0 14px 0 12px;border:1px solid rgba(255,255,255,.16);border-radius:99px;background:rgba(13,11,10,.72);color:#F4EFE9;font-size:13px;font-weight:600;backdrop-filter:blur(10px)')}">${icon('eye', 16)}Anotaciones</button>
</div>
</div>`
  const bar = `<div style="${S.col(8, 'padding:12px 16px 12px;border-top:1px solid var(--line2)')}">
<div style="${S.row(12)}">
<span style="font-size:12.5px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--ink2)">0:14<span style="color:var(--ink3)"> / 0:42</span></span>
<div style="position:relative;flex:1;display:grid;align-items:center">
<input type="range" min="0" max="42" step="1" value="14" aria-label="Posición del video" aria-valuetext="0:14 de 0:42">
<span aria-hidden="true" title="Tramo en loop A–B" style="position:absolute;left:20%;right:48%;top:7px;height:6px;background:var(--info);opacity:.38;pointer-events:none"></span>
${mark('A', 20)}${mark('B', 52)}
</div>
</div>
<div style="display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:12px">
<div style="${S.row(8, 'justify-self:start')}">
<button aria-label="Pausar" class="press" style="display:grid;place-items:center;width:48px;height:48px;border:0;border-radius:50%;background:linear-gradient(180deg,var(--primary-hi),var(--primary));color:var(--on-primary);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 10px 22px -8px var(--glow)">${icon('pause', 20, { fill: 'currentColor' })}</button>
${tb('rotate-ccw', 'Reiniciar')}
<div class="lmm-hide-md" style="${S.row(18, 'height:48px;margin-left:6px;padding:0 18px;border-radius:12px;background:var(--well);border:1px solid var(--line2)')}">${read('Compás', '3 / 8')}${read('Tiempo', '2')}${read('Tempo', '90 BPM')}</div>
</div>
<div style="${S.row(10)}">
<div role="group" aria-label="Metrónomo" style="${S.row(4, 'height:48px;padding:0 10px 0 5px;border:1px solid var(--line);border-radius:12px')}">
${tb('metronome', 'Apagar el metrónomo', '', true)}
<input type="range" min="0" max="1" step="0.05" value="0.33" aria-label="Volumen del metrónomo" style="width:64px">
</div>
<a href="#" class="press" style="${S.chunky('height:48px;font-size:15px;padding:0 24px')}">Tu turno${icon('arrow-right', 17)}</a>
</div>
<div style="${S.row(2, 'justify-self:end')}">
<div role="group" aria-label="Repetir un tramo" style="${S.row(0, 'height:38px;padding:0 2px;margin-right:4px;border:1px solid var(--line2);border-radius:11px')}">${letter('A', 'Marcar inicio del loop (A)')}${letter('B', 'Marcar fin del loop (B)')}${tb('repeat', 'Loop activado', 'width:34px;color:var(--info);background:var(--info-tint)', true)}${tb('x', 'Quitar el loop', 'width:32px')}</div>
<button aria-label="Velocidad de reproducción: 1×" class="ghost" style="${S.ghost('height:38px;border-radius:10px;font-weight:700')}">${icon('gauge', 17)}1×</button>
<button aria-label="Subtítulos" aria-pressed="false" class="ghost" style="${S.iconBtn('width:38px;height:38px;border-radius:10px')}"><span style="display:grid;place-items:center;width:26px;height:19px;border:1.5px solid currentColor;border-radius:5px;font-size:10px;font-weight:800;letter-spacing:.02em">CC</span></button>
${tb('volume-2', 'Volumen del video')}${tb('maximize', 'Pantalla completa')}
</div>
</div>
</div>`
  return page({
    title: 'Ejercicio · Video con barra de reproducción', dark,
    body: classScreen({
      mini: true, classes: TIMBAL, miniDone: ['1'], activeId: '2', course: 'Timbal', moduleLabel: 'Módulo 1 · Cáscara', classId: '2', classTitle: 'Ritmo básico de la cáscara (mano derecha)',
      tabList: [{ label: 'Lección', kind: 'lesson', done: true }, { label: 'Ejercicio 1', kind: 'exercise' }, { label: 'Ejercicio 2', kind: 'exercise' }, { label: 'Quiz', kind: 'quiz' }, { label: 'Jam', kind: 'jam' }], activeTab: 1, body, bar,
      nav: { prev: 'Lección', current: 'Ejercicio 1', next: 'Ejercicio 2', steps: 5, step: 1 },
    }),
  })
}
