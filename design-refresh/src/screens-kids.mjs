// Kids world (ages 6 to 9) · the same class frame and tools, with the garden world of module 1.
import { icon, S } from './kit.mjs'
import { page, classScreen, lessonBar } from './frame.mjs'
import { traceBoard } from './notation.mjs'
import { NOTES, NOTE_COLORS, QUIZ_11 } from './data.mjs'
import { corcheita, buho, aranita, jardin, destello, cofre, MUNDOS } from './kidsart.mjs'

const T11 = [
  { label: 'Lección', kind: 'lesson', href: 'Infantil-portada.dc.html' },
  { label: 'Ejercicio 1', kind: 'exercise', href: 'Infantil-rutina.dc.html' },
  { label: 'Ejercicio 2', kind: 'exercise', href: '#' },
  { label: 'Ejercicio 3', kind: 'exercise', href: '#' },
  { label: 'Ejercicio 4', kind: 'exercise', href: '#' },
  { label: 'Quiz', kind: 'quiz', href: 'Infantil-quiz.dc.html' },
]
const T12 = [
  { label: 'Lección', kind: 'lesson', href: '#', done: true },
  { label: 'Ejercicio', kind: 'exercise', href: 'Infantil-rutina.dc.html' },
  { label: 'Quiz', kind: 'quiz', href: '#' },
]
const done = (list, n) => list.map((t, i) => (i < n ? { ...t, done: true } : t))
const CLASS = { kids: true, activeId: '1.1', classId: '1.1', classTitle: 'Origen y nombres de las notas' }

/** The lesson surface is the world itself: sky, hills, sun. Content sits on top. */
const world = (inner, bar, scene = {}) => `<section style="display:grid;grid-template-rows:minmax(0,1fr) auto;min-height:100%;max-width:1120px;margin:0 auto;border:2px solid var(--line);border-radius:var(--r3);overflow:hidden;box-shadow:var(--shadow);background:var(--sky)">
<div style="position:relative;min-height:0">
${jardin(scene)}
<div style="position:relative;overflow:auto;height:100%">${inner}</div>
</div>
${bar}
</section>`
const paper = (x = '') => `background:var(--surface);border:2px solid var(--line);border-radius:var(--r2);box-shadow:var(--shadow);${x}`
const kh = (px, x = '') => `margin:0;font-family:var(--head);font-size:${px}px;font-weight:900;letter-spacing:-.015em;line-height:1.12;color:var(--ink);${x}`
const keyebrow = (x = '') => `font-size:13px;font-weight:900;letter-spacing:.12em;text-transform:uppercase;color:var(--violet);${x}`
const kbtn = (x = '') => `display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:56px;padding:0 28px;border:0;border-radius:18px;background:var(--primary);color:var(--on-primary);font-family:var(--head);font-size:18px;font-weight:900;box-shadow:0 5px 0 var(--primary-deep);${x}`
const kbtn2 = (x = '') => `display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:56px;padding:0 22px;border:2px solid var(--line);border-radius:18px;background:var(--surface);color:var(--ink);font-family:var(--head);font-size:17px;font-weight:800;box-shadow:var(--shadow);${x}`
const face = (w = 34) => `<svg aria-hidden="true" width="${w}" height="${Math.round(w * 0.5)}" viewBox="0 0 34 17" fill="none"><circle cx="8" cy="5" r="2.600" fill="#283852"></circle><circle cx="26" cy="5" r="2.600" fill="#283852"></circle><path d="M11 10 Q17 16 23 10" stroke="#283852" stroke-width="2.400" stroke-linecap="round"></path></svg>`
const bubble = (name, big, small = '', x = '') => `<div style="position:relative;${paper(`padding:14px 20px 16px;text-align:left;${x}`)}">
<span aria-hidden="true" style="position:absolute;left:-9px;top:34px;width:16px;height:16px;transform:rotate(45deg);background:var(--surface);border-left:2px solid var(--line);border-bottom:2px solid var(--line)"></span>
<div style="${S.col(4)}"><span style="font-size:14px;font-weight:900;color:var(--violet)">${name}</span><span style="font-size:19px;font-weight:800;line-height:1.3;color:var(--ink)">${big}</span>${small ? `<span style="font-size:15.5px;font-weight:600;line-height:1.45;color:var(--ink2)">${small}</span>` : ''}</div></div>`

// ---------- K1 · kids lesson opening ----------
export function portada({ dark = false } = {}) {
  const cards = Array.from({ length: 8 }, (_, i) => {
    const c = NOTE_COLORS[i % 7]
    return `<button aria-label="Sonido misterioso ${i + 1}" class="press" style="${S.col(4, `align-items:center;justify-content:center;width:88px;height:108px;border:2.5px solid ${c.line};border-radius:20px;background:${c.fill};box-shadow:0 6px 0 ${c.line};color:#283852`)}"><svg aria-hidden="true" width="30" height="8" viewBox="0 0 30 8"><circle cx="5" cy="4" r="3" fill="#283852"></circle><circle cx="25" cy="4" r="3" fill="#283852"></circle></svg><span style="font-family:var(--head);font-size:42px;font-weight:900;line-height:1">?</span></button>`
  }).join('\n')
  const chip = (name, t) => `<span style="${S.row(8, `height:44px;padding:0 18px 0 8px;${paper('border-radius:99px')};font-size:16px;font-weight:800;color:var(--ink)`)}"><span style="display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--violet-tint);color:var(--violet)">${icon(name, 17, { sw: 2.4 })}</span>${t}</span>`
  const stage = world(`
<div style="${S.col(22, 'align-items:center;text-align:center;padding:30px 40px 26px')}">
<div style="${S.col(8, 'align-items:center;max-width:760px')}">
<span style="${keyebrow()}">Origen y nombres de las notas</span>
<h2 style="${kh(44)}">¡La música empieza contigo!</h2>
<p style="margin:0;font-size:19px;font-weight:700;line-height:1.45;color:var(--ink2);text-wrap:balance">Toca un sonido misterioso y escucha. Durante la lección descubrirás su nombre.</p>
</div>
<div role="group" aria-label="Sonidos misteriosos" style="${S.row(12, 'flex-wrap:wrap;justify-content:center')}">
${cards}
</div>
<div style="${S.row(10, 'flex-wrap:wrap;justify-content:center')}">${chip('ear', 'Escucha')}${chip('search', 'Explora')}${chip('puzzle', 'Juega')}<span style="font-size:15px;font-weight:700;color:var(--ink2);padding-left:8px">Con tu instructor · Raffy Pérez</span></div>
<div style="${S.row(14, 'align-items:flex-end;max-width:720px')}">
${corcheita({ size: 124, pose: 'hola' })}
${bubble('Corcheita', '¡Psst! Soy Corcheita. ¿Qué nota viene después de Re?', '¿Todavía no sabes cuál es? Sigue el recorrido hasta «¡Conoce a las notas!» y te enseño.', 'margin-bottom:26px')}
</div>
</div>`, lessonBar({ page: 1, total: 7, first: true, kids: true, nextLabel: 'Siguiente' }))
  return page({ title: 'Infantil · Portada de la lección', world: 'kids', dark, body: classScreen({ ...CLASS, tabList: T11, activeTab: 0, stage, nav: { prev: 'Inicio del módulo', current: 'Lección', next: 'Ejercicio 1', steps: 6, step: 0, prevHref: 'Infantil-mundo.dc.html', nextHref: 'Infantil-notas.dc.html' } }) })
}

// ---------- K2 · "¡Conoce a las notas!" ----------
export function notas({ dark = false } = {}) {
  const steps = NOTES.map((n, i) => {
    const c = NOTE_COLORS[i % 7], on = i === 2
    return `<div style="${S.col(0, 'align-items:center;flex:1 1 0;min-width:0;max-width:112px')}">
${on ? `<div style="margin-bottom:-8px">${corcheita({ size: 84, pose: 'alegre' })}</div>` : ''}
<button aria-label="${n.es}${i === 7 ? ' agudo' : ''}" aria-pressed="${on}" class="press" style="${S.col(8, `align-items:center;justify-content:flex-start;width:100%;height:${72 + i * 20}px;padding-top:14px;border:2.5px solid ${c.line};border-bottom:0;border-radius:18px 18px 0 0;background:${c.fill};color:#283852;${on ? 'box-shadow:0 0 0 4px var(--surface),0 0 0 8px var(--primary)' : ''}`)}">${face()}<span style="font-family:var(--head);font-size:23px;font-weight:900;line-height:1">${n.es}</span>${icon(on ? 'audio-lines' : 'volume-2', 18, { sw: 2.4 })}</button></div>`
  }).join('\n')
  const stage = world(`
<div style="${S.col(18, 'align-items:center;text-align:center;padding:26px 40px 0;min-height:100%')}">
<div style="${S.col(8, 'align-items:center;max-width:760px')}">
<span style="${keyebrow()}">Descubre jugando</span>
<h2 style="${kh(44)}">¡Conoce a las notas!</h2>
<p style="margin:0;font-size:19px;font-weight:700;line-height:1.45;color:var(--ink2)">Toca cada escalón. Después de Si llega otro Do, más agudo.</p>
</div>
<div style="${S.row(12, 'flex-wrap:wrap;justify-content:center')}">
<button class="press" style="${kbtn()}">${icon('play', 18, { fill: 'currentColor' })}Escuchar Do–Do y regreso</button>
<button aria-expanded="false" style="${kbtn2('padding:0 18px 0 12px;text-align:left')}">${cofre({ size: 38 })}<span style="${S.col(0)}"><span>El cofre del conocimiento</span><span style="font-size:13px;font-weight:700;color:var(--ink3)">Abre para ver la explicación completa</span></span>${icon('chevron-down', 18)}</button>
</div>
<div role="group" aria-label="Escalera de notas, de Do a Do" style="${S.row(10, 'align-items:flex-end;justify-content:center;width:100%;max-width:940px;margin-top:auto')}">
${steps}
</div>
</div>`, lessonBar({ page: 4, total: 7, kids: true, nextLabel: 'Siguiente' }))
  return page({ title: 'Infantil · Conoce a las notas', world: 'kids', dark, body: classScreen({ ...CLASS, tabList: T11, activeTab: 0, stage, nav: { prev: 'Inicio del módulo', current: 'Lección', next: 'Ejercicio 1', steps: 6, step: 0, prevHref: 'Infantil-portada.dc.html', nextHref: 'Infantil-rutina.dc.html' } }) })
}

// ---------- K3 · kids routine: Arañita traces the staff ----------
export function rutina({ dark = false } = {}) {
  const stepDot = (n, label, state) => `<li ${state === 'now' ? 'aria-current="step"' : ''} style="${S.row(12, `padding:10px 14px;border-radius:18px;${state === 'now' ? 'background:var(--tint);box-shadow:inset 0 0 0 2px var(--primary)' : ''}`)}"><span style="display:grid;place-items:center;flex:none;width:36px;height:36px;border-radius:50%;font-size:17px;font-weight:900;${state === 'now' ? 'background:var(--primary);color:var(--on-primary)' : 'background:var(--sunken);color:var(--ink3);border:2px solid var(--line)'}">${n}</span><span style="font-size:17px;font-weight:${state === 'now' ? 900 : 700};color:${state === 'now' ? 'var(--ink)' : 'var(--ink2)'}">${label}</span></li>`
  const stage = `<section style="display:grid;grid-template-rows:minmax(0,1fr) auto;min-height:100%;max-width:1120px;margin:0 auto;${paper('border-radius:var(--r3);overflow:hidden')}">
<div style="overflow:auto;display:flex;flex-wrap:wrap;align-items:stretch">
<div style="${S.col(18, 'padding:30px 24px 24px 32px;flex:1 1 290px;min-width:0;border-right:2px solid var(--line2)')}">
<div style="${S.col(8)}"><span style="${keyebrow()}">Práctica · Rutina 1 de 3</span><h2 style="${kh(32)}">Dibuja, señala y colorea</h2></div>
<ol style="${S.col(6, 'margin:0;padding:0;list-style:none')}">
${stepDot(1, 'Dibuja las cinco líneas', 'now')}
${stepDot(2, 'Señala las líneas', 'todo')}
${stepDot(3, 'Colorea los cuatro espacios', 'todo')}
</ol>
<div style="${S.row(10, 'align-items:flex-end;margin-top:auto')}">${corcheita({ size: 84, pose: 'senala' })}<div style="${paper('padding:12px 16px;margin-bottom:22px;font-size:16px;font-weight:800;line-height:1.35;color:var(--ink)')}">Empieza abajo y cuenta hasta cinco.</div></div>
</div>
<div style="${S.col(16, 'padding:30px 32px 24px 28px;flex:999 1 520px;min-width:0')}">
<div style="${S.col(6)}"><h3 style="${kh(24)}">Dibuja las cinco líneas</h3><p style="margin:0;font-size:17px;font-weight:700;line-height:1.5;color:var(--ink2);text-wrap:pretty">Traza cada línea de izquierda a derecha con el dedo o el ratón. Arañita te acompaña con su hilo.</p></div>
<div style="position:relative;display:grid;place-items:center;padding:16px 20px;border:2px solid var(--line);border-radius:var(--r2);background:var(--paper)">
<div style="position:relative;width:100%;max-width:640px">${traceBoard({ width: 640, sp: 52, drawn: 2 })}
<div style="position:absolute;left:46.600%;top:50%;transform:translate(-50%,-67%)">${aranita({ size: 66 })}</div></div>
</div>
<div style="${S.row(12, 'justify-content:space-between;flex-wrap:wrap')}">
<div style="${S.row(12)}"><div role="img" aria-label="2 de 5 líneas dibujadas" style="${S.row(6)}">${[1, 1, 0, 0, 0].map((d) => `<span style="width:28px;height:10px;border-radius:99px;background:${d ? 'var(--primary)' : 'var(--line)'}"></span>`).join('')}</div><span style="font-size:16px;font-weight:800;color:var(--ink2)">2 de 5 líneas</span></div>
<div style="${S.row(10)}"><button style="${kbtn2('min-height:52px')}">${icon('eraser', 18)}Limpiar</button><button class="press" style="${kbtn('min-height:52px;font-size:17px')}">${icon('pen-line', 18)}Dibujar línea 3</button></div>
</div>
</div>
</div>
<div style="${S.row(12, 'justify-content:space-between;flex-wrap:wrap;padding:12px 16px;border-top:2px solid var(--line2)')}">
<div role="toolbar" aria-label="Herramientas de la rutina" style="${S.row(2)}">${['metronome|Metrónomo', 'headphones|Escuchar la indicación', 'sliders-horizontal|Ajustes de sonido', 'pause|Pausar animaciones'].map((t) => { const [n, l] = t.split('|'); return `<button class="ghost" aria-label="${l}" style="${S.iconBtn('width:44px;height:44px;border-radius:14px')}">${icon(n, 20)}</button>` }).join('')}</div>
<div style="${S.row(8)}"><button disabled="true" style="${S.btn('height:48px;border-radius:14px;font-weight:800;font-size:15px;color:var(--ink3);background:transparent;cursor:default')}">${icon('chevron-left', 16)}<span class="lmm-hide-sm">Rutina anterior</span></button><span style="padding:0 8px;font-size:15px;font-weight:800;color:var(--ink)">Rutina 1 / 3</span><button style="${S.btn('height:48px;border-radius:14px;font-weight:800;font-size:15px')}">Siguiente rutina${icon('chevron-right', 16)}</button></div>
</div>
</section>`
  return page({ title: 'Infantil · Rutina de trazado', world: 'kids', dark, body: classScreen({ kids: true, activeId: '1.2', doneIds: ['1.1'], classId: '1.2', classTitle: 'Pentagrama, líneas y espacios', tabList: T12, activeTab: 1, stage, nav: { prev: 'Lección', current: 'Ejercicio', next: 'Quiz', steps: 3, step: 1, nextHref: 'Infantil-quiz.dc.html' } }) })
}

// ---------- K4 · kids quiz with the shared reactions (works: pick, check, retry) ----------
export function quiz({ dark = false } = {}) {
  const q = QUIZ_11[0]
  const stage = world(`
<div style="display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start;padding:26px 32px 22px">
<div style="flex:999 1 520px;min-width:0;${paper('border-radius:var(--r3);padding:26px 28px 24px')};${S.col(20)}">
<div style="${S.row(16, 'justify-content:space-between')}"><span style="${keyebrow()}">Quiz · Pregunta 1 de 3</span><div role="img" aria-label="Pregunta 1 de 3" style="${S.row(6)}"><span style="width:36px;height:10px;border-radius:99px;background:var(--primary)"></span><span style="width:36px;height:10px;border-radius:99px;background:var(--line)"></span><span style="width:36px;height:10px;border-radius:99px;background:var(--line)"></span></div></div>
<h2 style="${kh(30, 'text-wrap:balance')}">${q.q}</h2>
<div role="radiogroup" aria-label="Respuestas" style="${S.col(12)}">
<sc-for list="{{ options }}" as="o" hint-placeholder-count="3">
<button role="radio" aria-checked="{{ o.pressed }}" onClick="{{ o.pick }}" class="press" style="${S.row(14, 'width:100%;min-height:68px;padding:12px 16px;border-width:2.5px;border-style:solid;border-radius:20px;text-align:left;font-size:18px;font-weight:800;color:var(--ink);')}{{ o.style }}">
<span style="display:grid;place-items:center;flex:none;width:40px;height:40px;border-radius:13px;font-size:17px;font-weight:900;color:#283852;{{ o.badge }}">{{ o.letter }}</span>
<span style="flex:1">{{ o.text }}</span>
<sc-if value="{{ o.ok }}" hint-placeholder-val="{{ false }}"><span style="color:var(--success);display:grid">${icon('circle-check', 26, { sw: 2.4, label: 'Respuesta correcta' })}</span></sc-if>
</button>
</sc-for>
</div>
<div style="${S.row(12, 'justify-content:flex-end;flex-wrap:wrap')}">
<sc-if value="{{ open }}" hint-placeholder-val="{{ true }}"><button onClick="{{ check }}" class="press" style="${kbtn()}{{ checkStyle }}">${icon('check', 20, { sw: 3 })}Comprobar</button></sc-if>
<sc-if value="{{ right }}" hint-placeholder-val="{{ false }}"><a href="Infantil-mundo.dc.html" class="press" style="${kbtn()}">Siguiente${icon('arrow-right', 20, { sw: 2.6 })}</a></sc-if>
<sc-if value="{{ wrong }}" hint-placeholder-val="{{ false }}"><button onClick="{{ retry }}" class="press" style="${kbtn()}">${icon('rotate-ccw', 19, { sw: 2.6 })}Intentar otra vez</button></sc-if>
</div>
</div>
<div style="flex:1 1 280px;min-width:0;${S.col(12, 'align-items:center;padding-top:104px')}">
<sc-if value="{{ open }}" hint-placeholder-val="{{ true }}">
<div style="${S.col(10, 'align-items:center')}">
${bubble('El rincón de las preguntas', '¿Necesitas una pista?', 'Tócame y te ayudo a pensar.', 'max-width:300px')}
<button aria-label="Pedir una pista a Búho" class="press" style="border:0;background:transparent;padding:0">${buho({ size: 132 })}</button>
</div>
</sc-if>
<sc-if value="{{ right }}" hint-placeholder-val="{{ false }}">
<div role="status" style="${S.col(8, 'align-items:center')}">
<div style="position:relative;display:grid;place-items:center;width:240px;height:170px">
<div style="position:absolute;left:4px;top:8px">${destello({ size: 64, color: '#F98A0C' })}</div>
<div style="position:absolute;right:0;top:0">${destello({ size: 78, color: '#7251B1' })}</div>
<div style="position:absolute;right:26px;bottom:6px">${destello({ size: 46, color: '#2F8F86' })}</div>
${corcheita({ size: 140, pose: 'alegre' })}
</div>
<div style="${paper('padding:14px 20px;text-align:center;max-width:300px')};${S.col(4)}"><span style="font-family:var(--head);font-size:24px;font-weight:900;color:var(--success)">¡Muy bien!</span><span style="font-size:16px;font-weight:700;line-height:1.4;color:var(--ink)">${q.why}</span></div>
</div>
</sc-if>
<sc-if value="{{ wrong }}" hint-placeholder-val="{{ false }}">
<div role="status" style="${S.col(10, 'align-items:center')}">
${corcheita({ size: 128, pose: 'triste' })}
<div style="${paper('padding:14px 20px;text-align:center;max-width:300px')};${S.col(4)}"><span style="font-family:var(--head);font-size:22px;font-weight:900;color:var(--ink)">Casi, casi…</span><span style="font-size:16px;font-weight:700;line-height:1.4;color:var(--ink2)">Pista: la música se hace con sonidos… y también con silencios.</span></div>
</div>
</sc-if>
</div>
</div>`, `<div style="${S.row(12, 'justify-content:space-between;padding:12px 16px;border-top:2px solid var(--line2);background:var(--surface)')}"><div role="toolbar" aria-label="Herramientas del quiz" style="${S.row(2)}">${['headphones|Escuchar la pregunta', 'sliders-horizontal|Ajustes de sonido', 'pause|Pausar animaciones'].map((t) => { const [n, l] = t.split('|'); return `<button class="ghost" aria-label="${l}" style="${S.iconBtn('width:44px;height:44px;border-radius:14px')}">${icon(n, 20)}</button>` }).join('')}</div><span style="font-size:15px;font-weight:800;color:var(--ink2)">Pregunta 1 / 3</span></div>`, { sun: 'right', clouds: false })
  const logic = `
const start = { 'Pregunta': [2, false], 'Acierto': [2, true], 'Otra vez': [0, true] }[this.props.estado ?? 'Pregunta'] || [2, false];
const sel = this.state.touched ? this.state.sel : start[0];
const checked = this.state.touched ? !!this.state.checked : start[1];
const correct = ${q.correct};
const texts = ${JSON.stringify(q.options)};
const tones = ['#FFA3B0', '#FFCF8F', '#A9CDF8', '#BCE79C'];
vals.options = texts.map((text, i) => {
  const on = sel === i, ok = checked && on && i === correct, soft = checked && on && i !== correct;
  return {
    text, letter: 'ABCD'[i], ok, pressed: on ? 'true' : 'false',
    pick: () => { if (!checked) this.setState({ touched: true, sel: i, checked: false }); },
    style: 'border-color:' + (ok ? 'var(--success)' : soft ? 'var(--line)' : on ? 'var(--primary)' : 'var(--line)') + ';background:' + (ok ? 'var(--success-tint, #DFF3E6)' : on && !checked ? 'var(--tint)' : 'var(--surface)') + ';box-shadow:' + (on && !checked ? '0 5px 0 var(--primary-deep)' : 'var(--shadow)') + (soft ? ';opacity:.6' : ''),
    badge: 'background:' + tones[i],
  };
});
vals.open = !checked; vals.right = checked && sel === correct; vals.wrong = checked && sel !== correct;
vals.checkStyle = sel === null ? 'opacity:.45;cursor:default;box-shadow:none' : '';
vals.check = () => { if (sel !== null) this.setState({ touched: true, sel, checked: true }); };
vals.retry = () => this.setState({ touched: true, sel: null, checked: false });
`
  return page({
    title: 'Infantil · Quiz', world: 'kids', dark, logic,
    props: { estado: { editor: 'enum', options: ['Pregunta', 'Acierto', 'Otra vez'], default: 'Pregunta', section: 'Estado' } },
    extraCss: `.lmm.kids{--success:#1F7A45;--success-tint:#DFF3E6}.lmm.kids.dark{--success:#6FD79B;--success-tint:#1C3A2C}`,
    body: classScreen({ ...CLASS, tabList: done(T11, 5), activeTab: 5, stage, nav: { prev: 'Ejercicio 4', current: 'Quiz', next: '1.2 · Pentagrama, líneas y espacios', steps: 6, step: 5 } }),
  })
}

// ---------- K5 · module world welcome ----------
export function mundo({ dark = false } = {}) {
  const card = (i, t, d) => `<button class="press" style="${S.row(14, `width:100%;padding:14px 16px;text-align:left;${paper()}`)}"><span style="flex:none">${MUNDOS[i].draw(52)}</span><span style="${S.col(3)}"><span style="font-family:var(--head);font-size:18px;font-weight:900;color:var(--ink)">${t}</span><span style="font-size:15px;font-weight:700;line-height:1.4;color:var(--ink2)">${d}</span></span></button>`
  const stage = world(`
<div style="display:flex;flex-wrap:wrap;gap:28px;align-items:stretch;padding:34px 40px 28px;min-height:100%">
<div style="${S.col(16, 'flex:1 1 360px;min-width:0')}">
<span style="${keyebrow('display:flex;align-items:center;min-height:72px;padding-left:112px')}">Módulo 1 · Mi aventura musical</span>
<h2 style="${kh(52, 'text-wrap:balance')}">El jardín de las notas</h2>
<p style="margin:0;font-size:20px;font-weight:700;line-height:1.45;color:var(--ink2);max-width:26ch">Mira, escucha y descubre un signo a la vez.</p>
<div style="${S.row(12, 'flex-wrap:wrap;margin-top:6px')}"><a href="Infantil-portada.dc.html" class="press" style="${kbtn('min-height:60px;font-size:20px;padding:0 34px')}">${icon('play', 18, { fill: 'currentColor' })}Empezar</a><button style="${kbtn2('min-height:60px')}">${icon('volume-2', 20, { sw: 2.4 })}Escuchar la bienvenida</button></div>
<div style="${S.row(12, 'align-items:flex-end;margin-top:auto')}">${corcheita({ size: 124, pose: 'hola' })}${bubble('Corcheita', 'Toca una sorpresa para conocer lo que aprenderemos.', '', 'margin-bottom:30px;max-width:290px')}</div>
</div>
<div style="${S.col(12, 'flex:1 1 380px;min-width:0')}">
<h3 style="${kh(20, 'padding:6px 4px 2px')}">Nuestro camino por este módulo</h3>
${card(0, 'Las notas tienen nombre', 'Conoceremos a Do, Re, Mi, Fa, Sol, La y Si. Escucharemos sus sonidos y haremos crecer flores musicales.')}
${card(3, 'Una casita para las notas', 'Construiremos cinco líneas y descubriremos cuatro espacios. Esa casita se llama pentagrama.')}
${card(9, 'Signos que nos cuentan música', 'La clave nos ayudará a leer las notas. Después conoceremos figuras y silencios.')}
</div>
</div>`, `<div style="${S.row(12, 'justify-content:space-between;padding:12px 16px;border-top:2px solid var(--line2);background:var(--surface)')}"><div role="toolbar" aria-label="Herramientas" style="${S.row(2)}">${['headphones|Escuchar la bienvenida', 'sliders-horizontal|Ajustes de sonido', 'pause|Pausar animaciones'].map((t) => { const [n, l] = t.split('|'); return `<button class="ghost" aria-label="${l}" style="${S.iconBtn('width:44px;height:44px;border-radius:14px')}">${icon(n, 20)}</button>` }).join('')}</div><span style="font-size:15px;font-weight:800;color:var(--ink2)">7 pequeñas aventuras</span></div>`, { clouds: false })
  return page({ title: 'Infantil · Mundo del módulo', world: 'kids', dark, body: classScreen({ kids: true, activeId: '', classId: 'Módulo 1', classTitle: 'El jardín de las notas', tabList: null, stage, nav: { prev: 'Solfeo Infantil Aplicado', current: 'Bienvenida', next: '1.1 · Origen y nombres de las notas', nextHref: 'Infantil-portada.dc.html' } }) })
}
