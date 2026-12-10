// Classic world · class screens for Solfeo Aplicado (classes 1.1 and 1.2).
import { icon, S } from './kit.mjs'
import { page, classScreen, lessonBar } from './frame.mjs'
import { staff, linesAndSpaces, traceBoard } from './notation.mjs'
import { NOTES, QUIZ_11 } from './data.mjs'

const T11 = (pre) => [
  { label: 'Lección', kind: 'lesson', href: `${pre}Main.dc.html` },
  { label: 'Ejercicio 1', kind: 'exercise', href: '#' },
  { label: 'Ejercicio 2', kind: 'exercise', href: '#' },
  { label: 'Ejercicio 3', kind: 'exercise', href: '#' },
  { label: 'Ejercicio 4', kind: 'exercise', href: '#' },
  { label: 'Quiz', kind: 'quiz', href: `${pre}Quiz-pregunta.dc.html` },
]
const T12 = [
  { label: 'Lección', kind: 'lesson', href: 'Leccion-manual.dc.html' },
  { label: 'Ejercicio', kind: 'exercise', href: 'Ejercicio-rutina.dc.html' },
  { label: 'Quiz', kind: 'quiz', href: '#' },
]
const done = (list, n) => list.map((t, i) => (i < n ? { ...t, done: true } : t))

const surface = (inner, x = '') => `<section style="display:grid;grid-template-rows:minmax(0,1fr) auto;min-height:100%;max-width:1120px;margin:0 auto;background:var(--surface);border:1px solid var(--line);border-radius:var(--r3);overflow:hidden;box-shadow:var(--shadow);${x}">${inner}</section>`
const pill = (t) => `<span style="height:28px;padding:0 12px;display:inline-flex;align-items:center;border-radius:99px;background:var(--sunken);border:1px solid var(--line2);font-size:13px;font-weight:600;color:var(--ink2)">${t}</span>`
const voz = `<label style="${S.row(8, 'font-size:13px;color:var(--ink3)')}"><input type="checkbox" disabled="true" style="width:16px;height:16px;margin:0"><span>Voz humana <span style="font-weight:500">· pendiente de nuevas grabaciones</span></span></label>`

// ---------- C1 · lesson cover ----------
export function leccionPortada({ dark = false } = {}) {
  const scale = [-2, -1, 0, 1, 2, 3, 4, 5].map((step, i) => ({ step, label: NOTES[i].es, bold: i === 0 || i === 7, labelColor: i === 0 || i === 7 ? 'var(--primary-text)' : undefined }))
  const stage = surface(`
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(380px,100%),1fr));min-height:0">
<div style="${S.col(0, 'justify-content:center;padding:48px 56px')}">
<span style="${S.eyebrow()}">Solfeo Aplicado · Clase 1.1</span>
<h2 style="${S.h(44, 800, 'margin-top:14px;letter-spacing:-.03em;text-wrap:balance')}">Origen y nombres de las notas</h2>
<p style="margin:18px 0 0;font-size:17px;line-height:1.6;color:var(--ink2);max-width:44ch">Lee, escucha y comprende. Avanza una página a la vez, a tu ritmo.</p>
<div style="${S.row(8, 'margin-top:20px;flex-wrap:wrap')}">${pill('Escucha')}${pill('Lectura')}${pill('Precisión')}</div>
<div style="${S.row(20, 'margin-top:32px;flex-wrap:wrap')}">
<button class="press" style="${S.chunky()}">${icon('play', 16, { fill: 'currentColor' })}Empezar lección</button>
<span style="${S.row(8, 'font-size:14px;color:var(--ink2)')}"><span style="display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--sunken);font-size:10px;font-weight:700;color:var(--ink2)">RP</span>Instructor · <strong style="color:var(--ink);font-weight:600">Raffy Pérez</strong></span>
</div>
<div style="${S.row(18, 'margin-top:36px;padding-top:20px;border-top:1px solid var(--line2);font-size:13.5px;font-weight:500;color:var(--ink2);flex-wrap:wrap')}">
<span style="${S.row(7)}">${icon('book-open', 16)}7 páginas</span>
<span style="${S.row(7)}">${icon('music', 16)}4 ejercicios</span>
<span style="${S.row(7)}">${icon('list-checks', 16)}Quiz</span>
</div>
</div>
<div style="${S.col(0, 'position:relative;justify-content:center;align-items:center;padding:40px;background:var(--sunken);border-left:1px solid var(--line2);overflow:hidden')}">
<span aria-hidden="true" class="sm" style="position:absolute;right:-30px;top:50%;font-size:560px;color:var(--line2);transform:translateY(8%)">\uE050</span>
<figure style="position:relative;margin:0;width:100%;max-width:500px;padding:30px 30px 20px;border-radius:var(--r2);background:var(--paper);border:1px solid var(--line);box-shadow:var(--shadow)">
${staff({ width: 440, sp: 13, notes: scale, top: 3, bottom: 4.6, label: 'Escala de Do a Do en clave de Sol' })}
<figcaption style="margin-top:12px;padding-top:14px;border-top:1px solid var(--line2);font-size:13px;line-height:1.5;color:var(--ink3)">De Do a Do: siete nombres y un regreso, una octava más agudo.</figcaption>
</figure>
</div>
</div>
${lessonBar({ page: 1, total: 7, pageTitle: 'Portada', first: true })}`)
  return page({
    title: 'Lección · Portada', dark,
    body: classScreen({ activeId: '1.1', doneIds: [], classId: '1.1', classTitle: 'Origen y nombres de las notas', tabList: T11(''), activeTab: 0, stage, nav: { prev: 'Inicio del módulo', current: 'Lección', next: 'Ejercicio 1', steps: 6, step: 0, nextHref: 'Leccion-pagina.dc.html' } }),
  })
}

// ---------- C2 · lesson page 5 / 7 ----------
export function leccionPagina({ dark = false } = {}) {
  const tiles = NOTES.map((n, i) => {
    const on = i === 4
    return `<button aria-pressed="${on}" class="${on ? '' : 'opt'}" style="${S.col(2, `align-items:center;justify-content:center;height:76px;border:${on ? 2 : 1}px solid ${on ? 'var(--primary)' : 'var(--line)'};border-radius:var(--r2);background:${on ? 'var(--tint)' : 'var(--surface)'};position:relative`)}">
<span style="font-family:var(--head);font-size:20px;font-weight:800;color:var(--ink)">${n.es}</span><span style="font-size:13px;font-weight:600;color:${on ? 'var(--primary-text)' : 'var(--ink3)'}">${n.en}</span>
${on ? `<span style="position:absolute;top:7px;right:8px;color:var(--primary-text);display:grid">${icon('volume-2', 14)}</span>` : ''}</button>`
  }).join('\n')
  const stage = surface(`
<div style="overflow:auto;padding:40px 56px 32px">
<div style="${S.col(24, 'max-width:860px;margin:0 auto')}">
<div style="${S.col(12)}">
<h2 style="${S.h(32, 800)}">Un sonido, dos nombres</h2>
<p style="margin:0;font-size:17px;line-height:1.65;color:var(--ink);max-width:68ch;text-wrap:pretty">En la notación alfabética internacional, las letras C, D, E, F, G, A y B corresponden a Do, Re, Mi, Fa, Sol, La y Si. Pulsa una pareja: ambos nombres señalan la misma altura.</p>
</div>
<div role="group" aria-label="Parejas de nombres de notas" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(84px,1fr));gap:10px">
${tiles}
</div>
<div style="${S.row(16, 'align-items:flex-start;padding:20px 22px;border-radius:var(--r2);background:var(--sunken)')}">
<span style="display:grid;place-items:center;flex:none;width:36px;height:36px;border-radius:10px;background:var(--surface);border:1px solid var(--line);color:var(--ink2)">${icon('info', 18)}</span>
<div style="${S.col(4)}"><h3 style="${S.h(16, 700, 'letter-spacing:-.01em')}">Una nota no es un acorde</h3>
<p style="margin:0;font-size:15.5px;line-height:1.6;color:var(--ink2);text-wrap:pretty">La letra C puede nombrar la nota Do. En un cifrado de acordes, C indica Do mayor y Cm, Do menor. El contexto cambia lo que representa el símbolo.</p></div>
</div>
<div style="${S.row(16, 'align-items:flex-start;padding:20px 22px;border-radius:var(--r2);border:1px solid var(--tint2);background:var(--tint)')}">
<span style="display:grid;place-items:center;flex:none;width:36px;height:36px;border-radius:10px;background:var(--primary);color:var(--on-primary)">${icon('ear', 18)}</span>
<div style="${S.col(4)}"><span style="${S.eyebrow()}">Escucha · Comprende</span>
<h3 style="${S.h(18, 800, 'letter-spacing:-.01em')}">Dos nombres, una altura.</h3>
<p style="margin:0;font-size:15.5px;line-height:1.6;color:var(--ink2)">Do corresponde a C. El contexto distingue notas y acordes.</p></div>
</div>
</div>
</div>
${lessonBar({ page: 5, total: 7, pageTitle: 'Un sonido, dos nombres' })}`)
  return page({
    title: 'Lección · Página interactiva', dark,
    body: classScreen({ activeId: '1.1', doneIds: [], classId: '1.1', classTitle: 'Origen y nombres de las notas', tabList: T11(''), activeTab: 0, stage, nav: { prev: 'Inicio del módulo', current: 'Lección', next: 'Ejercicio 1', steps: 6, step: 0, prevHref: 'Main.dc.html', nextHref: 'Quiz-pregunta.dc.html' } }),
  })
}

// ---------- C3 · manual page with notation (class 1.2) ----------
export function leccionManual({ dark = false } = {}) {
  const stage = surface(`
<div style="overflow:auto;padding:36px 56px 28px">
<div style="${S.col(22, 'max-width:860px;margin:0 auto')}">
<div style="${S.col(10)}">
<span style="${S.eyebrow()}">Solfeo Aplicado · Página 17 del manual</span>
<h2 style="${S.h(32, 800)}">Pentagrama, líneas y espacios</h2>
<p style="margin:4px 0 0;font-size:17px;line-height:1.65;color:var(--ink);max-width:70ch;text-wrap:pretty">El <strong>pentagrama</strong> está formado por <strong>cinco líneas y cuatro espacios</strong>. Se cuentan de abajo hacia arriba. Una cabeza de nota se coloca sobre una línea o dentro de un espacio; su posición representa una altura cuando la clave establece la referencia.</p>
</div>
<figure style="margin:0;border:1px solid var(--line);border-radius:var(--r2);background:var(--paper);overflow:hidden">
<div style="display:grid;place-items:center;padding:28px 24px 20px">${linesAndSpaces({ width: 720, sp: 34 })}</div>
<figcaption style="${S.row(16, 'justify-content:space-between;flex-wrap:wrap;padding:14px 20px;border-top:1px solid var(--line2);background:var(--surface)')}">
<span style="font-size:14px;line-height:1.5;color:var(--ink2);flex:1 1 360px;text-wrap:pretty">Las líneas están señaladas con trazos naranjas; los espacios, con guías verdes discontinuas. Cada número queda a la misma altura que la línea o el espacio al que corresponde.</span>
${voz}
</figcaption>
</figure>
</div>
</div>
${lessonBar({ page: 2, total: 4, pageTitle: 'Pentagrama, líneas y espacios' })}`)
  return page({
    title: 'Lección · Manual con pentagrama', dark,
    body: classScreen({ activeId: '1.2', doneIds: ['1.1'], classId: '1.2', classTitle: 'Pentagrama, líneas y espacios', tabList: T12, activeTab: 0, stage, nav: { prev: '1.1 · Origen y nombres de las notas', current: 'Lección', next: 'Ejercicio', steps: 3, step: 0, nextHref: 'Ejercicio-rutina.dc.html' } }),
  })
}

// ---------- C4 · practice routine (class 1.2) ----------
export function ejercicioRutina({ dark = false } = {}) {
  const step = (n, label, state) => {
    const on = state === 'now'
    return `<li style="${S.row(12, `padding:12px 14px;border-radius:var(--r2);${on ? 'background:var(--tint);' : ''}`)}" ${on ? 'aria-current="step"' : ''}>
<span style="display:grid;place-items:center;flex:none;width:28px;height:28px;border-radius:50%;font-size:13px;font-weight:700;${state === 'done' ? 'background:var(--success);color:var(--surface)' : on ? 'background:var(--primary);color:var(--on-primary)' : 'border:2px solid var(--line);color:var(--ink3)'}">${state === 'done' ? icon('check', 14, { sw: 3 }) : n}</span>
<span style="font-size:15px;font-weight:${on ? 700 : 500};color:${on ? 'var(--ink)' : 'var(--ink2)'}">${label}</span></li>`
  }
  const stage = surface(`
<div style="overflow:auto;display:flex;flex-wrap:wrap;align-items:stretch">
<div style="${S.col(20, 'padding:36px 28px 28px 40px;flex:1 1 300px;min-width:0;border-right:1px solid var(--line2)')}">
<div style="${S.col(10)}">
<span style="${S.eyebrow()}">Práctica · Rutina 1 de 3</span>
<h2 style="${S.h(28, 800)}">Dibuja, señala y colorea</h2>
<p style="margin:0;font-size:15px;line-height:1.6;color:var(--ink2)">Sigue el modelo, practica a tu ritmo y repite antes de continuar.</p>
</div>
<ol style="${S.col(4, 'margin:0;padding:0;list-style:none')}">
${step(1, 'Dibuja las cinco líneas', 'now')}
${step(2, 'Señala las líneas', 'todo')}
${step(3, 'Colorea los cuatro espacios', 'todo')}
</ol>
<div style="margin-top:auto">${voz}</div>
</div>
<div style="${S.col(16, 'padding:36px 40px 28px 32px;flex:999 1 520px;min-width:0')}">
<div style="${S.col(6)}">
<h3 style="${S.h(20, 800)}">Dibuja las cinco líneas</h3>
<p style="margin:0;font-size:15.5px;line-height:1.6;color:var(--ink2);text-wrap:pretty">Traza cada línea de izquierda a derecha con el dedo o el ratón. También puedes pulsar «Dibujar línea». Empieza abajo y cuenta hasta cinco.</p>
</div>
<div style="display:grid;place-items:center;padding:18px 20px;border:1px solid var(--line);border-radius:var(--r2);background:var(--paper)">${traceBoard({ width: 640, sp: 56, drawn: 2 })}</div>
<div style="${S.row(12, 'justify-content:space-between;flex-wrap:wrap')}">
<div style="${S.row(12)}">
<div role="img" aria-label="2 de 5 líneas dibujadas" style="${S.row(4)}">${[1, 1, 0, 0, 0].map((d) => `<span style="width:22px;height:6px;border-radius:99px;background:${d ? 'var(--primary)' : 'var(--line)'}"></span>`).join('')}</div>
<span style="font-size:14px;font-weight:600;color:var(--ink2)">2 de 5 líneas dibujadas</span>
</div>
<div style="${S.row(8)}">
<button class="ghost" aria-label="Deshacer el último trazo" style="${S.iconBtn('width:40px;height:40px;border:1px solid var(--line)')}">${icon('undo-2', 18)}</button>
<button style="${S.btn()}">${icon('eraser', 16)}Limpiar dibujos</button>
<button style="${S.primary()}">${icon('pen-line', 16)}Dibujar línea 3</button>
</div>
</div>
</div>
</div>
<div style="${S.row(12, 'justify-content:space-between;flex-wrap:wrap;padding:10px 14px;border-top:1px solid var(--line2)')}">
<div role="toolbar" aria-label="Herramientas de la rutina" style="${S.row(2)}">
<button class="ghost" aria-label="Metrónomo" style="${S.iconBtn()}">${icon('metronome', 18)}</button><button class="ghost" aria-label="Escuchar la indicación" style="${S.iconBtn()}">${icon('headphones', 18)}</button><button class="ghost" aria-label="Ajustes de sonido" style="${S.iconBtn()}">${icon('sliders-horizontal', 18)}</button>
</div>
<div style="${S.row(8)}">
<button disabled="true" style="${S.btn('color:var(--ink3);background:transparent;cursor:default')}">${icon('chevron-left', 16)}<span class="lmm-hide-sm">Rutina anterior</span></button>
<span style="padding:0 8px;font-size:14px;font-weight:600;color:var(--ink);font-variant-numeric:tabular-nums">Rutina 1 / 3</span>
<button style="${S.btn()}">Siguiente rutina${icon('chevron-right', 16)}</button>
</div>
</div>`)
  return page({
    title: 'Ejercicio · Rutina de trazado', dark,
    body: classScreen({ activeId: '1.2', doneIds: ['1.1'], classId: '1.2', classTitle: 'Pentagrama, líneas y espacios', tabList: done(T12, 1), activeTab: 1, stage, nav: { prev: 'Lección', current: 'Ejercicio', next: 'Quiz', steps: 3, step: 1, prevHref: 'Leccion-manual.dc.html' } }),
  })
}

// ---------- C5 · quiz question (works: pick, check, retry) ----------
export function quizPregunta({ dark = false } = {}) {
  const q = QUIZ_11[0]
  const aside = `<aside aria-label="Preguntas del quiz" style="${S.col(4, 'padding:20px 16px;border:1px solid var(--line);border-radius:var(--r3);background:var(--surface);flex:1 1 260px;min-width:0')}">
<span style="${S.eyebrow('padding:0 8px 8px;color:var(--ink3)')}">Preguntas · 3</span>
${QUIZ_11.map((x, i) => `<a href="#" ${i === 0 ? 'aria-current="true"' : ''} class="${i === 0 ? '' : 'row'}" style="${S.row(10, `align-items:flex-start;padding:10px 8px;border-radius:8px;${i === 0 ? 'background:var(--tint)' : ''}`)}">
<span style="display:grid;place-items:center;flex:none;width:22px;height:22px;border-radius:50%;font-size:11px;font-weight:700;${i === 0 ? 'background:var(--primary);color:var(--on-primary)' : 'border:1.5px solid var(--line);color:var(--ink3)'}">${i + 1}</span>
<span style="font-size:13.5px;line-height:1.4;font-weight:${i === 0 ? 600 : 500};color:${i === 0 ? 'var(--ink)' : 'var(--ink2)'}">${x.audio ? `<span style="${S.row(5, 'display:inline-flex;vertical-align:-2px;margin-right:4px;color:var(--ink3)')}">${icon('headphones', 13)}</span>` : ''}${x.q}</span></a>`).join('\n')}
</aside>`
  const stage = `<div style="display:flex;flex-wrap:wrap;gap:24px;max-width:1120px;margin:0 auto;align-items:flex-start">
<section style="flex:999 1 560px;min-width:0;${S.col(0, 'background:var(--surface);border:1px solid var(--line);border-radius:var(--r3);box-shadow:var(--shadow);overflow:hidden')}">
<div style="${S.col(28, 'padding:32px 40px 28px')}">
<div style="${S.row(16, 'justify-content:space-between')}">
<span style="${S.eyebrow()}">Quiz · Pregunta 1 de 3</span>
<div role="img" aria-label="Pregunta 1 de 3" style="${S.row(5)}"><span style="width:40px;height:6px;border-radius:99px;background:var(--primary)"></span><span style="width:40px;height:6px;border-radius:99px;background:var(--line)"></span><span style="width:40px;height:6px;border-radius:99px;background:var(--line)"></span></div>
</div>
<h2 style="${S.h(28, 800, 'text-wrap:balance;max-width:26ch')}">${q.q}</h2>
<div role="radiogroup" aria-label="Respuestas" style="${S.col(10)}">
<sc-for list="{{ options }}" as="o" hint-placeholder-count="3">
<button role="radio" aria-checked="{{ o.pressed }}" onClick="{{ o.pick }}" class="opt" style="${S.row(14, 'width:100%;min-height:60px;padding:12px 16px;border-width:1.5px;border-style:solid;border-radius:var(--r2);text-align:left;font-size:16px;font-weight:500;color:var(--ink);')}{{ o.style }}">
<span style="display:grid;place-items:center;flex:none;width:32px;height:32px;border-radius:8px;font-size:13px;font-weight:700;{{ o.badge }}">{{ o.letter }}</span>
<span style="flex:1">{{ o.text }}</span>
<sc-if value="{{ o.ok }}" hint-placeholder-val="{{ false }}"><span style="color:var(--success);display:grid">${icon('circle-check', 22, { label: 'Respuesta correcta' })}</span></sc-if>
<sc-if value="{{ o.bad }}" hint-placeholder-val="{{ false }}"><span style="color:var(--danger);display:grid">${icon('circle-x', 22, { label: 'Respuesta incorrecta' })}</span></sc-if>
</button>
</sc-for>
</div>
</div>
<sc-if value="{{ open }}" hint-placeholder-val="{{ true }}">
<div style="${S.row(16, 'justify-content:space-between;flex-wrap:wrap;padding:14px 20px 14px 40px;border-top:1px solid var(--line2);background:var(--surface)')}">
<span class="lmm-hide-sm" style="${S.row(6, 'font-size:13px;color:var(--ink3)')}"><kbd style="padding:2px 6px;border:1px solid var(--line);border-radius:5px;font:600 11px var(--body);color:var(--ink2)">1</kbd>–<kbd style="padding:2px 6px;border:1px solid var(--line);border-radius:5px;font:600 11px var(--body);color:var(--ink2)">3</kbd> elegir · <kbd style="padding:2px 6px;border:1px solid var(--line);border-radius:5px;font:600 11px var(--body);color:var(--ink2)">↵</kbd> comprobar</span>
<button onClick="{{ check }}" disabled="{{ noPick }}" class="press" style="${S.chunky('height:44px;font-size:14.5px;')}{{ checkStyle }}">${icon('check', 17, { sw: 2.6 })}Comprobar respuesta</button>
</div>
</sc-if>
<sc-if value="{{ right }}" hint-placeholder-val="{{ false }}">
<div role="status" style="${S.row(16, 'justify-content:space-between;flex-wrap:wrap;padding:18px 20px 18px 40px;border-top:1px solid var(--line2);background:var(--success-tint)')}">
<div style="${S.col(3, 'flex:1 1 320px')}"><strong style="font-family:var(--head);font-size:16px;font-weight:800;color:var(--success)">Correcto</strong><span style="font-size:15px;line-height:1.5;color:var(--ink)">${q.why}</span></div>
<a href="Quiz-resultados.dc.html" class="press" style="${S.chunky('height:44px;font-size:14.5px')}">Siguiente pregunta${icon('arrow-right', 17)}</a>
</div>
</sc-if>
<sc-if value="{{ wrong }}" hint-placeholder-val="{{ false }}">
<div role="status" style="${S.row(16, 'justify-content:space-between;flex-wrap:wrap;padding:18px 20px 18px 40px;border-top:1px solid var(--line2);background:var(--danger-tint)')}">
<div style="${S.col(3, 'flex:1 1 320px')}"><strong style="font-family:var(--head);font-size:16px;font-weight:800;color:var(--danger)">Todavía no</strong><span style="font-size:15px;line-height:1.5;color:var(--ink)">${q.why}</span></div>
<div style="${S.row(8)}"><button onClick="{{ retry }}" style="${S.btn('height:44px')}">${icon('rotate-ccw', 16)}Reintentar</button><a href="Quiz-resultados.dc.html" class="press" style="${S.chunky('height:44px;font-size:14.5px')}">Siguiente pregunta${icon('arrow-right', 17)}</a></div>
</div>
</sc-if>
</section>
${aside}
</div>`
  const logic = `
const start = { 'Sin responder': [null, false], 'Respuesta elegida': [2, false], 'Correcta': [2, true], 'Incorrecta': [0, true] }[this.props.estado ?? 'Respuesta elegida'] || [2, false];
const sel = this.state.touched ? this.state.sel : start[0];
const checked = this.state.touched ? !!this.state.checked : start[1];
const correct = ${q.correct};
const texts = ${JSON.stringify(q.options)};
vals.options = texts.map((text, i) => {
  const on = sel === i, ok = checked && i === correct, bad = checked && on && i !== correct;
  return {
    text, letter: 'ABCD'[i], ok, bad, pressed: on ? 'true' : 'false',
    pick: () => { if (!checked) this.setState({ touched: true, sel: i, checked: false }); },
    style: 'border-color:' + (ok ? 'var(--success)' : bad ? 'var(--danger)' : on ? 'var(--primary)' : 'var(--line)') + ';background:' + (ok ? 'var(--success-tint)' : bad ? 'var(--danger-tint)' : on ? 'var(--tint)' : 'var(--surface)'),
    badge: ok ? 'background:var(--success);color:var(--surface)' : bad ? 'background:var(--danger);color:var(--surface)' : on ? 'background:var(--primary);color:var(--on-primary)' : 'background:var(--sunken);color:var(--ink2);border:1px solid var(--line)',
  };
});
vals.open = !checked; vals.right = checked && sel === correct; vals.wrong = checked && sel !== correct;
vals.noPick = sel === null;
vals.checkStyle = sel === null ? 'opacity:.45;cursor:default;box-shadow:none' : '';
vals.check = () => { if (sel !== null) this.setState({ touched: true, sel, checked: true }); };
vals.retry = () => this.setState({ touched: true, sel: null, checked: false });
`
  return page({
    title: 'Quiz · Pregunta', dark, logic,
    props: { estado: { editor: 'enum', options: ['Sin responder', 'Respuesta elegida', 'Correcta', 'Incorrecta'], default: 'Respuesta elegida', section: 'Estado' } },
    body: classScreen({ activeId: '1.1', doneIds: [], classId: '1.1', classTitle: 'Origen y nombres de las notas', tabList: done(T11(''), 5), activeTab: 5, stage, nav: { prev: 'Ejercicio 4', current: 'Quiz', next: '1.2 · Pentagrama, líneas y espacios', steps: 6, step: 5, nextHref: 'Leccion-manual.dc.html' } }),
  })
}

// ---------- C6 · quiz results ----------
export function quizResultados({ dark = false } = {}) {
  const answers = [2, 1, 1] // the student's picks: right, wrong, right
  const R = 54, C = 2 * Math.PI * R
  const review = QUIZ_11.map((x, i) => {
    const ok = answers[i] === x.correct
    return `<li style="${S.row(14, 'align-items:flex-start;padding:16px 0;border-top:1px solid var(--line2)')}">
<span style="display:grid;flex:none;margin-top:1px;color:${ok ? 'var(--success)' : 'var(--danger)'}">${icon(ok ? 'circle-check' : 'circle-x', 22, { label: ok ? 'Correcta' : 'Incorrecta' })}</span>
<div style="${S.col(6, 'min-width:0')}">
<span style="font-size:15.5px;font-weight:600;line-height:1.4;color:var(--ink)">${i + 1}. ${x.q}</span>
${ok ? `<span style="font-size:14.5px;line-height:1.5;color:var(--ink2)">Tu respuesta: ${x.options[answers[i]]}</span>` : `<span style="font-size:14.5px;line-height:1.5;color:var(--ink2)">Tu respuesta: <span style="color:var(--danger);text-decoration:line-through">${x.options[answers[i]]}</span></span>
<span style="font-size:14.5px;line-height:1.5;color:var(--ink)">Respuesta correcta: <strong style="color:var(--success);font-weight:600">${x.options[x.correct]}</strong></span>
<span style="font-size:14px;line-height:1.55;color:var(--ink2);text-wrap:pretty">${x.why}</span>`}
</div></li>`
  }).join('\n')
  const stage = `<div style="display:flex;flex-wrap:wrap;gap:24px;max-width:1120px;margin:0 auto;align-items:flex-start">
<section style="flex:1 1 300px;min-width:0;${S.col(20, 'align-items:center;text-align:center;padding:36px 28px 28px;background:var(--surface);border:1px solid var(--line);border-radius:var(--r3);box-shadow:var(--shadow)')}">
<span style="${S.eyebrow()}">Quiz completado</span>
<div style="position:relative;width:148px;height:148px">
<svg role="img" aria-label="Puntuación: 67 por ciento" width="148" height="148" viewBox="0 0 148 148"><circle cx="74" cy="74" r="${R}" fill="none" stroke="var(--line2)" stroke-width="12"></circle><circle cx="74" cy="74" r="${R}" fill="none" stroke="var(--primary)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(C * 2) / 3} ${C}" transform="rotate(-90 74 74)"></circle></svg>
<div style="position:absolute;inset:0;display:grid;place-items:center"><span style="font-family:var(--head);font-size:38px;font-weight:800;letter-spacing:-.03em;color:var(--ink)">67<span style="font-size:20px">%</span></span></div>
</div>
<div style="${S.col(6)}"><h2 style="${S.h(22, 800)}">2 de 3 respuestas correctas</h2><p style="margin:0;font-size:15px;line-height:1.55;color:var(--ink2);max-width:30ch">Repasa la pregunta 2 y vuelve a intentarlo cuando quieras.</p></div>
<div style="${S.col(10, 'width:100%;margin-top:4px')}">
<a href="Leccion-manual.dc.html" class="press" style="${S.chunky('width:100%')}">Siguiente clase${icon('arrow-right', 17)}</a>
<a href="Quiz-pregunta.dc.html" style="${S.btn('height:44px;width:100%')}">${icon('rotate-ccw', 16)}Reintentar el quiz</a>
</div>
<span style="font-size:13px;color:var(--ink3)">Siguiente: 1.2 · Pentagrama, líneas y espacios</span>
</section>
<section style="flex:999 1 480px;min-width:0;padding:28px 32px 12px;background:var(--surface);border:1px solid var(--line);border-radius:var(--r3);box-shadow:var(--shadow)">
<h2 style="${S.h(20, 800, 'margin-bottom:16px')}">Revisión de respuestas</h2>
<ol style="margin:0;padding:0;list-style:none">
${review}
</ol>
</section>
</div>`
  return page({
    title: 'Quiz · Resultados', dark,
    body: classScreen({ activeId: '1.1', doneIds: [], classId: '1.1', classTitle: 'Origen y nombres de las notas', tabList: done(T11(''), 5), activeTab: 5, stage, nav: { prev: 'Ejercicio 4', current: 'Quiz', next: '1.2 · Pentagrama, líneas y espacios', steps: 6, step: 5, prevHref: 'Quiz-pregunta.dc.html', nextHref: 'Leccion-manual.dc.html' } }),
  })
}

// ---------- C7 · video exercise (Watch) with the shared TransportBar ----------
export function videoWatch({ dark = true } = {}) {
  const tb = (name, label, x = '', on = false) => `<button class="${on ? '' : 'ghost'}" aria-label="${label}" aria-pressed="${on}" style="${S.iconBtn(`width:40px;height:40px;${on ? 'background:var(--tint);color:var(--primary-text);' : ''}${x}`)}">${icon(name, 19)}</button>`
  const read = (k, v) => `<span style="${S.col(1, 'align-items:flex-start')}"><span style="font-size:10.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--ink3)">${k}</span><span style="font-size:14px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--ink)">${v}</span></span>`
  const stage = `<section style="${S.col(0, 'max-width:1180px;margin:0 auto;background:var(--surface);border:1px solid var(--line);border-radius:var(--r3);overflow:hidden;box-shadow:var(--shadow)')}">
<div style="position:relative;background:#0B0A09">
<div data-picture-slot style="width:100%;aspect-ratio:16 / 8.2;display:grid;place-items:center;background:#16120F;color:#8C8279;font-size:14px;font-weight:600">Video de la clase</div>
<div style="position:absolute;left:24px;bottom:24px;${S.row(14, 'padding:14px 20px 14px 16px;border-radius:14px;background:rgba(15,13,12,.82);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(8px)')}">
<span style="display:grid;place-items:center;width:40px;height:40px;border-radius:10px;background:#F0902C;color:#1F1206">${icon('ear', 20)}</span>
<span style="${S.col(3)}"><span style="font-family:var(--head);font-size:19px;font-weight:800;color:#fff;letter-spacing:-.01em">Mantén el pulso</span><span style="font-size:11px;font-weight:700;letter-spacing:.14em;color:#F5A452">SON CUBANO · MANO DERECHA</span></span>
</div>
<img src="${'/_blob/8a54413b9e675d3ee91deee1ae24baf8'}" alt="Latin Music Mastery" style="position:absolute;right:24px;bottom:22px;width:168px;height:auto;opacity:.82;pointer-events:none">
<div style="position:absolute;right:16px;top:16px;${S.row(6)}">
<button aria-label="Ocultar las anotaciones de técnica" aria-pressed="true" style="${S.row(8, 'height:36px;padding:0 12px;border:1px solid rgba(255,255,255,.14);border-radius:99px;background:rgba(15,13,12,.72);color:#F1EEEA;font-size:13px;font-weight:600')}">${icon('eye', 16)}Anotaciones</button>
</div>
</div>
<div style="${S.col(10, 'padding:12px 18px 14px')}">
<div style="${S.row(12)}">
<span style="font-size:13px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--ink2)">0:14</span>
<div style="position:relative;flex:1;display:grid;align-items:center">
<input type="range" min="0" max="42" step="1" value="14" aria-label="Posición del video" aria-valuetext="0:14 de 0:42">
<span aria-hidden="true" title="Tramo en loop A–B" style="position:absolute;left:20%;right:52%;top:0;height:3px;border-radius:2px;background:var(--info);pointer-events:none"></span>
</div>
<span style="font-size:13px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--ink3)">0:42</span>
</div>
<div style="${S.row(12, 'justify-content:space-between;flex-wrap:wrap')}">
<div style="${S.row(6)}">
<button aria-label="Pausar" class="press" style="display:grid;place-items:center;width:44px;height:44px;border:0;border-radius:50%;background:var(--primary);color:var(--on-primary)">${icon('pause', 19, { fill: 'currentColor' })}</button>
${tb('skip-back', 'Reiniciar')}
<span style="width:1px;height:24px;background:var(--line);margin:0 6px"></span>
<div style="${S.row(18)}">${read('Compás', '3 / 8')}${read('Tiempo', '2')}${read('Tempo', '90 BPM')}</div>
</div>
<div style="${S.row(8)}">
<div role="group" aria-label="Metrónomo" style="${S.row(2, 'height:44px;padding:0 4px;border:1px solid var(--line);border-radius:var(--r2)')}">
${tb('metronome', 'Apagar el metrónomo', 'width:36px;height:36px;', true)}${tb('volume-2', 'Volumen del metrónomo', 'width:36px;height:36px;')}
</div>
<a href="#" class="press" style="${S.chunky('height:44px;font-size:14.500px;padding:0 20px')}">Tu turno${icon('arrow-right', 17)}</a>
</div>
<div style="${S.row(2)}">
<button aria-label="Repetir un tramo: marcar inicio y fin del loop" class="ghost" style="${S.row(6, 'height:40px;padding:0 10px;border:0;border-radius:var(--r1);background:transparent;color:var(--info);font-size:13px;font-weight:700')}">${icon('repeat', 17)}A–B</button>
<button aria-label="Velocidad de reproducción: 1×" class="ghost" style="${S.row(6, 'height:40px;padding:0 10px;border:0;border-radius:var(--r1);background:transparent;color:var(--ink2);font-size:13px;font-weight:700')}">${icon('gauge', 17)}1×</button>
${tb('captions', 'Subtítulos')}${tb('volume-2', 'Volumen del video')}${tb('maximize', 'Pantalla completa')}
</div>
</div>
</div>
</section>`
  return page({
    title: 'Ejercicio · Video con barra de reproducción', dark,
    body: classScreen({
      noMenu: true, course: 'Timbal', moduleLabel: 'Cáscara', classId: '2', classTitle: 'Ritmo básico de la cáscara (mano derecha)',
      tabList: [{ label: 'Lección', kind: 'lesson', done: true }, { label: 'Ejercicio 1', kind: 'exercise' }, { label: 'Ejercicio 2', kind: 'exercise' }, { label: 'Quiz', kind: 'quiz' }, { label: 'Jam', kind: 'jam' }], activeTab: 1, stage,
      nav: { prev: 'Lección', current: 'Ejercicio 1', next: 'Ejercicio 2', steps: 5, step: 1 },
    }),
  })
}
