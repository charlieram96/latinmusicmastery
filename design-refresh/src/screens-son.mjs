// Son Cubano Timbal exactly as it exists today (5 modules, 14 classes): one board per kind of
// activity and per state a student can meet. Every title, tab and text comes from the course data;
// bar counts, tempos and video windows come from the stored scores of class 3.2.
import { icon, S, ring, chunkyTone } from './kit.mjs'
import { SON, GUIDANCE, TRACKS_120, RITMO_SECTIONS, SCORE_LECCION, SCORE_WATCH, SCORE_GRADED } from './courses.mjs'
import { dbScreen, actionBar, sideBtn, H } from './coursekit.mjs'
import { picture, watermark, glass, banner, percStaff, scoreHeading, scorePane, transport, startCard, coachCard, demoBanner } from './player.mjs'

const F = (dark) => (dark
  ? { leccion: 'Son-leccion', inicio: 'Son-ejercicio-inicio', ver: 'Son-ejercicio-ver', revision: 'Son-ejercicio-revision', turno: 'Son-ejercicio-turno', resultados: 'Son-ejercicio-resultados' }
  : { leccion: 'Dia-son-leccion', inicio: 'Son-ejercicio-inicio', ver: 'Son-ejercicio-ver', revision: 'Son-ejercicio-revision', turno: 'Dia-son-turno', resultados: 'Son-ejercicio-resultados' })

const grip = `<button aria-label="Cambiar tamaño de video y música" title="Arrastra para cambiar el tamaño · flechas para ajustar · doble clic para restablecer" class="ghost" style="display:grid;place-items:center;width:14px;height:100%;padding:0;border:0;border-radius:8px;background:transparent;cursor:col-resize"><span style="width:4px;height:44px;border-radius:99px;background:var(--line)"></span></button>`
const gripRow = `<button aria-label="Cambiar tamaño de video y partitura" title="Arrastra para cambiar el tamaño" class="ghost" style="display:grid;place-items:center;width:100%;height:12px;padding:0;border:0;border-radius:8px;background:transparent;cursor:row-resize"><span style="width:44px;height:4px;border-radius:99px;background:var(--line)"></span></button>`
const RITMO = { m: 2, c: 1 }
const SCORE = 'Ritmo Basico de la Cascara en el Son'
const EJ1 = 'Cascara Mano derecha'
const DESC_EJ1 = 'En este ejercicio se enseña la mano derecha de la cáscara en el Son, enfocándose en el patrón básico, los acentos y la correcta distribución de los golpes para lograr el fraseo tradicional del género.'
const teacherRow = `<span style="${S.row(9)}"><span style="display:grid;place-items:center;flex:none;width:30px;height:30px;border-radius:50%;background:var(--sunken);border:1px solid var(--line);font-size:10.5px;font-weight:700;color:var(--ink2)">PD</span><span style="font-size:13.5px;font-weight:600;color:var(--ink)">${SON.teacher}</span><span style="font-size:13px;color:var(--ink3)">· Instructor</span></span>`
/** Everything the boards of class 3.2 share: the course, the class and where each tab leads. */
const klass = (f, dark) => ({
  course: SON, ...RITMO, dark, doneClasses: ['3.1'], comments: 3,
  hrefs: { 0: H(f.leccion), 1: H(f.ver), 3: H(f.inicio), 5: H('Son-quiz-resultados'), 6: H('Son-jam') },
})
/** Two states of one board: the canvas shows the one its "estado" tweak selects. */
const either = (a, b) => `<sc-if value="{{ uno }}" hint-placeholder-val="{{ true }}">${a}</sc-if><sc-if value="{{ dos }}" hint-placeholder-val="{{ false }}">${b}</sc-if>`
const twoStates = (first, second) => ({
  props: { estado: { editor: 'enum', options: [first, second], default: first, section: 'Estado' } },
  logic: `vals.dos = (this.props.estado ?? ${JSON.stringify(first)}) === ${JSON.stringify(second)}; vals.uno = !vals.dos;`,
})
const tick = icon('check', 12, { sw: 3.2, style: 'display:inline-block;vertical-align:-1.5px' })

// ---------- the path of an exercise that is graded: watch, check, play, results ----------
const PATH = [['Demostración', 'ver'], ['Revisión', 'revision'], ['Tu turno', 'turno'], ['Resultados', 'resultados']]
const passNote = `<span class="lmm-hide-md" style="${S.row(7, 'font-size:12.5px;color:var(--ink3);white-space:nowrap')}">${icon('target', 14)}Se aprueba con 75 % y el ejercicio completo</span>`
function pathRow(at, f, { done = at, right = passNote } = {}) {
  const cells = PATH.map(([label, key], k) => {
    const on = k === at, ok = !on && k < done
    const dot = ok
      ? `<span style="display:grid;place-items:center;flex:none;width:22px;height:22px;border-radius:50%;background:var(--success-tint);color:var(--success)">${icon('check', 12, { sw: 3.2 })}</span>`
      : `<span style="display:grid;place-items:center;flex:none;width:22px;height:22px;border-radius:50%;font-family:var(--head);font-size:11.5px;font-weight:800;font-variant-numeric:tabular-nums;${on ? 'background:var(--primary);color:var(--on-primary)' : 'border:1.5px solid var(--line);color:var(--ink3)'}">${k + 1}</span>`
    const line = k < PATH.length - 1 ? `<span aria-hidden="true" style="flex:none;width:22px;height:2px;border-radius:2px;background:${k < done ? 'var(--success)' : 'var(--line)'};opacity:${k < done ? 0.5 : 1}"></span>` : ''
    return `<li style="${S.row(8)}"><a href="${H(f[key])}" ${on ? 'aria-current="step"' : ''} class="${on ? '' : 'ghost'}" style="${S.row(8, `height:32px;padding:0 12px 0 5px;border-radius:99px;font-size:13px;font-weight:${on ? 700 : 600};white-space:nowrap;${on ? 'background:var(--tint);color:var(--ink)' : `color:${ok ? 'var(--ink2)' : 'var(--ink3)'}`}`)}" ${on ? '' : `title="${label}"`}>${dot}${on ? label : `<span class="tk-mid">${label}</span>`}</a>${line}</li>`
  }).join('')
  return `<nav aria-label="Pasos del ejercicio" style="${S.row(14, 'justify-content:space-between;flex-wrap:wrap;row-gap:6px;min-height:46px;padding:6px 14px 6px 12px;border-bottom:1px solid var(--line2)')}">
<ol style="${S.row(8, 'margin:0;padding:0;list-style:none')}">${cells}</ol>
${right}
</nav>`
}
const withPath = (row, inner) => `<div style="display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);min-height:0">${row}${inner}</div>`

// ---------- S1 · video lesson with synchronized score (class 3.2, Lección) ----------
export function sonLeccion({ dark = true } = {}) {
  const f = F(dark)
  const video = `<section aria-label="Video de la lección" style="${S.col(14, 'min-width:0;min-height:0')}">
${picture({
    caption: 'Video de la lección',
    layers: banner({ title: 'RITMO BÁSICO', label: '"LA CÁSCARA"' })
      + glass(`${icon('check', 13, { sw: 3 })}Animaciones`, 'right:2.4%;top:3.6%', 'aria-pressed="true" aria-label="Ocultar las animaciones de la lección"')
      + watermark('bottom:8.6%'),
  })}
<div style="${S.col(10, 'flex:1;min-height:0;padding:0 6px 0 4px;overflow:hidden')}">
<span style="${S.eyebrow('font-size:10.5px')}">Lección · 7:20 · Subtítulos en 8 idiomas</span>
<h2 style="${S.h(20, 800, 'letter-spacing:-.02em;line-height:1.2')}">Ritmo Básico en el Son Cubano</h2>
${teacherRow}
<p style="${S.p(14, 'line-height:1.6;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden')}">Esta lección presenta el ritmo básico del timbal en el Son cubano y su importancia para sostener el groove, mantener la estabilidad rítmica y conectar la percusión con el conjunto.</p>
<div style="${S.row(8, 'margin-top:2px;flex-wrap:wrap')}">
<a href="${H('Son-notas')}" class="lift" style="${S.btn('height:34px;padding:0 12px;font-size:13px')}">${icon('book-open', 14)}Notas y explicación${icon('chevron-down', 14)}</a>
<a href="${H('Son-notas')}" class="ghost" style="${S.ghost('height:34px;font-size:13px')}">${icon('message-circle', 14)}Discusión · 3</a>
</div>
</div>
</section>`
  const score = scorePane({
    title: 'Partitura · Cáscara timbal', meta: '9 compases · 4/4 · 120 BPM',
    heading: scoreHeading({ title: SCORE, instrument: 'Cáscara timbal' }),
    staff: percStaff({ bars: SCORE_LECCION, perLine: 3, width: 452, sp: 11, now: { bar: 2, slot: 5 }, label: 'Partitura sincronizada: ritmo básico de la cáscara, compás 3 de 9' }),
  })
  const body = `<div style="display:grid;grid-template-columns:minmax(0,1fr) 14px minmax(0,1fr);gap:0;min-height:0;padding:12px">
${video}
${grip}
${score}
</div>`
  return dbScreen({
    ...klass(f, dark), i: 0, title: 'Son Cubano Timbal · Lección con partitura sincronizada', doneItems: 0,
    body,
    bar: transport({ time: '1:25', total: '7:20', pct: 19.3, playing: true, sections: RITMO_SECTIONS, reads: [['Compás', '3 / 9'], ['Tiempo', '3']], bpm: 120, action: { label: 'Siguiente', icon: 'arrow-right', href: H(f.ver) }, clips: 2 }),
    navHrefs: { nextHref: H(f.ver) },
  })
}

// ---------- S2 · a filmed exercise without a graded part: the shared start card (class 3.2, Ejercicio 3) ----------
export function sonInicio({ dark = true } = {}) {
  const f = F(dark)
  const g = GUIDANCE['Cascara Paso a Paso']
  const body = `<div style="container-type:size;display:grid;place-items:center;min-height:0;padding:14px">
${picture({ caption: 'Video del ejercicio', x: 'width:min(100cqw,calc(100cqh * 16 / 9));outline:1px solid var(--line2);outline-offset:-1px', layers: startCard({ title: g.title, label: 'Son cubano · Prepárate', detail: g.intro }) })}
</div>`
  return dbScreen({
    ...klass(f, dark), i: 3, title: 'Son Cubano Timbal · Ejercicio en video: presentación inicial',
    body,
    // Until the student presses Comenzar the card owns the primary action; Siguiente waits beside the metronome.
    bar: transport({ time: '0:00', total: '2:46', pct: 0, bpm: 120, cc: false, second: { label: 'Siguiente', icon: 'arrow-right', trail: true } }),
  })
}

// ---------- S3 · the demonstration of a graded exercise (class 3.2, Ejercicio 1, Watch) ----------
export function sonVer({ dark = true } = {}) {
  const f = F(dark)
  const video = `<section aria-label="Demostración del profesor" style="${S.col(12, 'min-width:0;min-height:0')}">
${picture({
    caption: 'Video de la demostración',
    // the banner (seconds 3 to 8) has the picture to itself; the first tip follows once it leaves
    layers: demoBanner()
      + glass(`${icon('check', 13, { sw: 3 })}Consejos`, 'right:2.4%;top:3.6%', 'aria-pressed="true" aria-label="Ocultar los consejos"')
      + watermark(),
  })}
<div style="${S.col(9, 'flex:1;min-height:0;padding:0 6px 0 4px;overflow:hidden')}">
<span style="${S.eyebrow('font-size:10.5px')}">Ejercicio 1 · Demostración · 0:22</span>
<h2 style="${S.h(20, 800, 'letter-spacing:-.02em;line-height:1.2')}">${EJ1}</h2>
<span style="${S.row(8, 'font-size:13.5px;font-weight:600;color:var(--ink)')}"><span style="display:grid;color:var(--primary-text)">${icon('video', 15)}</span>Mira a ${SON.teacher} tocarlo una vez</span>
<p style="${S.p(14, 'line-height:1.6;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden')}">${DESC_EJ1}</p>
<span style="${S.row(8, 'margin-top:1px;font-size:12.5px;line-height:1.45;color:var(--ink3)')}">${icon('repeat', 14)}Toca una sección para repetirla. Arrastra el divisor o elige un diseño.</span>
</div>
</section>`
  const score = scorePane({
    title: 'Partitura · Cáscara timbal', meta: '10 compases · 4/4 · 120 BPM', fade: true,
    heading: scoreHeading({ title: SCORE, instrument: 'Cáscara timbal' }),
    staff: percStaff({ bars: SCORE_WATCH, perLine: 3, width: 452, sp: 9, now: { bar: 3, slot: 4 }, loop: [3, 4], label: 'Partitura sincronizada de la demostración, compás 4 de 10; los compases 4 y 5 se repiten en bucle' }),
  })
  const body = withPath(pathRow(0, f), `<div style="display:grid;grid-template-columns:minmax(0,1fr) 14px minmax(0,1fr);gap:0;min-height:0;padding:12px">
${video}
${grip}
${score}
</div>`)
  return dbScreen({
    ...klass(f, dark), i: 1, title: 'Son Cubano Timbal · Ejercicio: la demostración del profesor',
    body,
    bar: transport({ time: '0:07', total: '0:22', pct: 31.8, playing: true, sections: [[1.6, 85.8]], loop: [26.8, 43.7], loopOn: true, reads: [['Compás', '4 / 10'], ['Tiempo', '3']], bpm: 120, cc: false, action: { label: 'Tu turno', icon: 'arrow-right', href: H(f.revision) }, clips: 1 }),
    navHrefs: { prevHref: H(f.leccion) },
  })
}

// ---------- S4 · the ready check before the first take (microphone path) ----------
export function sonRevision({ dark = true } = {}) {
  const f = F(dark)
  const badge = (state) => state === 'done'
    ? `<span role="img" aria-label="Listo" style="display:grid;place-items:center;flex:none;width:22px;height:22px;border-radius:50%;background:var(--success);color:var(--surface)">${icon('check', 12, { sw: 3.4 })}</span>`
    : state === 'on' ? `<span role="img" aria-label="Midiendo" style="display:grid;place-items:center;flex:none;width:22px;height:22px;border-radius:50%;background:var(--tint2);color:var(--primary-text)"><span style="display:grid;animation:lmm-spin 1.4s linear infinite">${icon('loader', 13, { sw: 2.6 })}</span></span>` : ''
  const card = ({ title, state = 'todo', art, body }) => `<article aria-label="${title}" style="${S.col(9, `min-width:0;padding:10px 12px 12px;border:1px solid ${state === 'on' ? 'var(--primary)' : 'var(--line2)'};border-radius:16px;background:var(--sunken);${state === 'on' ? 'box-shadow:0 0 0 3px var(--tint),0 16px 30px -18px var(--glow);' : ''}`)}">
<div style="position:relative;display:grid;place-items:center;height:92px;border-radius:11px;background:radial-gradient(70% 100% at 50% 35%,var(--tint2),transparent 72%),var(--well);color:var(--primary-text);overflow:hidden">${art}</div>
<div style="${S.row(8, 'justify-content:space-between;min-height:22px')}"><h3 style="${S.h(15.5, 800, 'letter-spacing:-.01em')}">${title}</h3>${badge(state)}</div>
${body}
</article>`
  const note = (t, x = '') => `<p style="${S.p(12.5, `line-height:1.45;${x}`)}">${t}</p>`
  const choice = (label, name, on = false) => `<button role="radio" aria-checked="${on}" class="${on ? '' : 'ghost'}" style="${S.col(4, `align-items:center;justify-content:center;min-width:0;height:54px;padding:0 2px;border:1px solid ${on ? 'var(--primary)' : 'var(--line)'};border-radius:11px;background:${on ? 'var(--tint)' : 'transparent'};font-size:11px;font-weight:${on ? 700 : 600};color:${on ? 'var(--primary-text)' : 'var(--ink2)'};white-space:nowrap`)}">${icon(name, 16)}${label}</button>`
  const select = (value, aria) => `<button aria-haspopup="listbox" aria-label="${aria}: ${value}" class="ghost" style="${S.row(6, 'justify-content:space-between;width:100%;min-width:0;height:34px;padding:0 8px 0 10px;border:1px solid var(--line);border-radius:9px;background:var(--raised);font-size:12.5px;font-weight:600;color:var(--ink)')}"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${value}</span>${icon('chevron-down', 14)}</button>`
  const field = (label, control) => `<div style="${S.col(4, 'min-width:0')}"><span style="font-size:11.5px;font-weight:600;color:var(--ink3)">${label}</span>${control}</div>`
  const mini = (name, label, x = '') => `<button aria-label="${label}" title="${label}" class="ghost" style="${S.iconBtn(`flex:none;width:32px;height:32px;border:1px solid var(--line);border-radius:9px;background:var(--raised);${x}`)}">${icon(name, 15)}</button>`
  const small = (label, name, x = '') => `<button class="lift" style="${S.btn(`height:32px;padding:0 11px;border-radius:9px;font-size:12.5px;${x}`)}">${icon(name, 14)}${label}</button>`
  const confirmed = `<span style="${S.row(6, 'margin-top:auto;font-size:12px;font-weight:700;color:var(--success)')}">${icon('check', 13, { sw: 3 })}Confirmado</span>`

  const sonido = card({
    title: 'Sonido', state: 'done', art: icon('headphones', 30, { sw: 1.7 }),
    body: `${note('Con audífonos la pista no se mete en tu micrófono.')}
<div role="radiogroup" aria-label="Cómo vas a escuchar" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">${choice('Audífonos', 'headphones', true)}${choice('Altavoces', 'volume-2')}${choice('PlaySense', 'bluetooth')}</div>
${confirmed}`,
  })
  const meter = `<div style="${S.col(5, 'width:100%;padding:0 12px')}">
<div style="${S.row(6, 'justify-content:space-between;font-size:10.5px;font-weight:700;white-space:nowrap')}"><span style="${S.row(5, 'min-width:0;overflow:hidden;color:var(--success)')}"><span aria-hidden="true" style="flex:none;width:7px;height:7px;border-radius:50%;background:var(--success)"></span>Escuchando<span style="overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums;color:var(--ink)">· -12.3 dBFS</span></span><span style="font-variant-numeric:tabular-nums;color:var(--danger)">−1 dBFS</span></div>
<div role="img" aria-label="Nivel del micrófono: -12.3 dBFS. Límite: −1 dBFS" style="position:relative;height:12px;border-radius:99px;background:var(--line)">
<span style="position:absolute;left:0;top:0;bottom:0;width:71%;border-radius:99px;background:linear-gradient(90deg,var(--success),#C9D45A 82%,#E3B455)"></span>
<span style="position:absolute;left:79.5%;top:-2px;bottom:-2px;width:2px;border-radius:2px;background:var(--ink)"></span>
<span style="position:absolute;left:98.3%;top:-4px;bottom:-4px;border-left:2px dashed var(--danger)"></span>
</div>
<div aria-hidden="true" style="position:relative;height:11px;font-size:9.5px;line-height:11px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--ink3)"><span style="position:absolute;left:0">-60</span><span style="position:absolute;left:50%;transform:translateX(-50%)">-30</span><span style="position:absolute;left:80%;transform:translateX(-50%)">-12</span><span style="position:absolute;right:0">0</span></div>
</div>`
  const micro = card({
    title: 'Micrófono', state: 'done', art: meter,
    body: `${field('Entrada de audio', select('Predeterminado del sistema', 'Seleccionar micrófono'))}
<div style="${S.row(8, 'margin-top:auto')}">${mini('mic', 'Silenciar micrófono', 'color:var(--success)')}<span style="flex:1;min-width:0;font-size:12px;line-height:1.35;color:var(--ink2)">Micrófono integrado · te escucha bien</span>${mini('rotate-cw', 'Repetir prueba de micrófono')}</div>`,
  })
  const dots = (lit) => `<div role="img" aria-label="${lit} de 16 clics" style="display:grid;grid-template-columns:repeat(8,10px);gap:7px 9px">${Array.from({ length: 16 }, (_, i) => `<span style="width:10px;height:10px;border-radius:50%;background:${i < lit ? (lit === 16 ? 'var(--success)' : 'var(--primary)') : 'transparent'};border:1.5px solid ${i < lit ? (lit === 16 ? 'var(--success)' : 'var(--primary)') : 'var(--line)'};${i === lit - 1 && lit < 16 ? 'box-shadow:0 0 0 4px var(--tint2)' : ''}"></span>`).join('')}</div>`
  const lane = `<button aria-label="Comprobar sincronización 3D" title="Comprobar sincronización 3D" class="ghost" style="position:absolute;right:6px;top:6px;${S.iconBtn('width:28px;height:28px;border-radius:8px;color:var(--ink2)')}">${icon('axis-3d', 15)}</button>`
  const tiempo = (done) => card({
    title: 'Tiempo', state: done ? 'done' : 'on',
    art: `${dots(done ? 16 : 7)}${lane}`,
    body: done
      ? `${note('Desfase observado: 12 ms', 'color:var(--ink);font-weight:600')}
<div style="${S.row(6, 'flex-wrap:wrap;margin-top:auto')}">${small('Medir de nuevo', 'timer')}<button class="ghost" style="${S.ghost('height:32px;padding:0 8px;font-size:12px')}">Prueba automática</button></div>`
      : `${note('Toca junto a los clics: 7 de 16', 'color:var(--ink);font-weight:600;font-variant-numeric:tabular-nums')}
<div role="img" aria-label="Avance de la medición" style="height:6px;border-radius:99px;background:var(--line)"><div style="width:44%;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--primary-hi),var(--primary))"></div></div>
<div style="${S.row(6, 'flex-wrap:wrap;margin-top:auto')}">${small('Medir', 'timer', 'opacity:.5;cursor:default')}<button class="ghost" style="${S.ghost('height:32px;padding:0 8px;font-size:12px')}">Prueba automática</button></div>`,
  })
  const instrumento = (done) => card({
    title: 'Instrumento', state: done ? 'done' : 'todo', art: icon('hand', 30, { sw: 1.7 }),
    body: `${field('¿Qué vas a tocar?', select('Palmadas', 'Seleccionar instrumento'))}
${note('3 suaves · 3 medianas · 3 fuertes')}
${done ? confirmed : `<div style="margin-top:auto">${small('Preparar instrumento', 'sliders-horizontal')}</div>`}`,
  })
  const guide = (done) => (done
    ? `<div role="status" style="${S.row(12, 'flex-wrap:wrap;padding:10px 12px 10px 14px;border:1px solid var(--success);border-radius:14px;background:var(--success-tint)')}">
<span style="display:grid;place-items:center;flex:none;width:30px;height:30px;border-radius:50%;background:var(--success);color:var(--surface)">${icon('check', 15, { sw: 3.2 })}</span>
<div style="${S.col(1, 'flex:1 1 260px;min-width:0')}"><strong style="font-family:var(--head);font-size:14.5px;font-weight:800;color:var(--ink)">Preparación completa</strong><span style="font-size:13px;color:var(--ink2)">Calibración guardada en este navegador.</span></div>
${small('Volver a calibrar', 'rotate-ccw')}
</div>`
    : `<div style="position:relative;${S.row(12, 'flex-wrap:wrap;padding:10px 8px 10px 12px;border:1px solid var(--tint2);border-radius:14px;background:var(--tint)')}">
<span aria-hidden="true" style="position:absolute;left:62.6%;top:-7px;width:12px;height:12px;transform:translateX(-50%) rotate(45deg);background:var(--tint);border-left:1px solid var(--tint2);border-top:1px solid var(--tint2)"></span>
<span style="display:grid;place-items:center;flex:none;height:26px;padding:0 10px;border-radius:99px;background:var(--primary);color:var(--on-primary);font-family:var(--head);font-size:12px;font-weight:800;font-variant-numeric:tabular-nums">3 / 4</span>
<div style="${S.col(1, 'flex:1 1 300px;min-width:0')}"><strong style="font-family:var(--head);font-size:14.5px;font-weight:800;color:var(--ink)">Sigue el reloj del metrónomo</strong><span style="font-size:13px;line-height:1.4;color:var(--ink2)">Escucha 4 clics; después aplaude con cada pulso. Medimos desfase y variación, sin corregir tu ritmo.</span></div>
<span role="status" style="${S.row(7, 'flex:none;font-size:13px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--primary-text);white-space:nowrap')}">${icon('audio-lines', 15)}Ahora aplaude con cada clic · 7 / 16</span>
<button class="ghost" style="${S.ghost('flex:none;height:32px;font-size:12.5px')}">${icon('arrow-left', 14)}Atrás</button>
<button aria-label="Cerrar guía" title="Cerrar guía" class="ghost" style="${S.iconBtn('flex:none;width:30px;height:30px')}">${icon('x', 15)}</button>
</div>`)
  const preview = `<div style="display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:20px;padding:6px 14px 4px 16px;border:1px solid var(--line2);border-radius:14px;background:var(--sunken)">
<div style="${S.col(3)}"><span style="${S.eyebrow('font-size:10.5px')}">Lo que vas a tocar</span><span style="font-size:13.5px;font-weight:700;color:var(--ink);max-width:22ch;line-height:1.3">${SCORE}</span><span style="font-size:12px;color:var(--ink3);font-variant-numeric:tabular-nums">21 compases · 120 BPM</span></div>
<div style="min-width:0;overflow:hidden">${percStaff({ bars: SCORE_GRADED.slice(0, 4), perLine: 4, width: 660, sp: 9, counts: false, end: false, label: 'Primeros cuatro compases de la partitura del ejercicio' })}</div>
</div>`
  const content = (done) => `<div class="lmm-scroll" style="position:absolute;inset:0;overflow:auto;padding:18px 22px 16px;${S.col(14)}">
<div style="${S.row(16, 'align-items:flex-end;flex-wrap:wrap;row-gap:4px')}">
<div style="${S.col(4)}"><span style="${S.eyebrow()}">Antes de tocar</span><h2 style="${S.h(25, 800)}">Revisión</h2></div>
<p style="${S.p(14, 'padding-bottom:2px')}">Sigue el asistente: sonido, micrófono, tiempo e instrumento.</p>
</div>
<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px">
${sonido}
${micro}
${tiempo(done)}
${instrumento(done)}
</div>
${guide(done)}
${preview}
</div>`
  const start = (on) => (on
    ? `<a href="${H(f.turno)}" class="press" style="${chunkyTone('ok', 'height:46px;font-size:14.5px')}">${icon('play', 16, { fill: 'currentColor' })}Tu turno · Comenzar</a>`
    : `<button disabled="true" style="${chunkyTone('ok', 'height:46px;font-size:14.5px;opacity:.42;cursor:default;box-shadow:none')}">${icon('play', 16, { fill: 'currentColor' })}Tu turno · Comenzar</button>`)
  const again = sideBtn('Volver a ver la demostración', 'eye', { href: H(f.ver) })
  const bar = `<div>${either(
    actionBar({ badge: 'headphones', title: 'Midiendo tu tiempo…', detail: `Audífonos · Micrófono ${tick}`, buttons: again + start(false) }),
    actionBar({ badge: 'check', tone: 'ok', title: 'Todo suena bien', detail: `Audífonos · Micrófono ${tick} · 12 ms`, buttons: again + start(true), x: 'background:var(--surface)' }),
  )}</div>`
  return dbScreen({
    ...klass(f, dark), i: 1, title: 'Son Cubano Timbal · Ejercicio: revisión antes de tocar',
    ...twoStates('Midiendo el tiempo', 'Preparación completa'),
    extraCss: '@keyframes lmm-spin{to{transform:rotate(360deg)}}',
    body: withPath(pathRow(1, f), `<div style="position:relative;min-height:0">${either(content(false), content(true))}</div>`),
    bar,
  })
}

// ---------- S5 · your turn: the graded take ----------
/** The 3D stage of PlaySense, drawn flat: the city at dusk, the pier the notes travel on and the
 *  instrument at its end. A stand-in for the app's existing scene, which this design keeps as it is. */
function stageScene() {
  let seed = 11
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  let city = ''
  for (let x = 70; x < 660;) {
    const w = 14 + Math.round(rnd() * 20)
    const h = Math.round(26 + rnd() * 34 + 78 * Math.max(0, 1 - Math.abs(x - 352) / 250) * (0.55 + rnd() * 0.45))
    city += `<rect x="${x}" y="${252 - h}" width="${w}" height="${h}" fill="#170D29"></rect><rect x="${x + 2}" y="${256 - h}" width="${w - 4}" height="${h - 8}" fill="url(#st-win${rnd() > 0.5 ? 'a' : 'b'})"></rect>`
    x += w + 1 + Math.round(rnd() * 4)
  }
  let glints = ''
  for (let i = 0; i < 34; i++) {
    const y = 262 + rnd() * 250, x = rnd() * 720, w = 10 + rnd() * 46
    glints += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="1.6" rx=".8" fill="${rnd() > 0.5 ? '#FF9EC4' : '#FFC27A'}" opacity="${(0.1 + rnd() * 0.22).toFixed(2)}"></rect>`
  }
  // the pier: from the far end (y 268) to the hit line near the instrument (y 470)
  const L = (t) => 330 - 232 * t, R = (t) => 390 + 232 * t, Y = (t) => 268 + 260 * t
  let planks = ''
  for (let k = 1; k < 13; k++) { const t = (k / 13) ** 1.8; planks += `<line x1="${L(t)}" x2="${R(t)}" y1="${Y(t)}" y2="${Y(t)}" stroke="#FFFFFF" stroke-opacity=".05" stroke-width="${1 + t * 1.5}"></line>` }
  const lamp = (t, side) => {
    const x = side < 0 ? L(t) - 6 - 16 * t : R(t) + 6 + 16 * t, y = Y(t), h = 26 + 80 * t
    return `<line x1="${x}" x2="${x}" y1="${y}" y2="${y - h}" stroke="#0E0916" stroke-width="${1.5 + 3 * t}"></line><circle cx="${x}" cy="${y - h}" r="${9 + 16 * t}" fill="url(#st-bulb)"></circle><circle cx="${x}" cy="${y - h}" r="${2 + 4.5 * t}" fill="#FFF2D6"></circle>`
  }
  // a frond is a blade that arches upward and tapers to its tip
  const frond = (x, y, dx, dy, bend) => {
    const len = Math.hypot(dx, dy), nx = dy / len, ny = -dx / len, up = ny < 0 ? 1 : -1
    const at = (k) => `${(x + dx / 2 + nx * up * k).toFixed(1)} ${(y + dy / 2 + ny * up * k).toFixed(1)}`
    return `<path d="M${x} ${y}Q${at(bend)} ${x + dx} ${y + dy}Q${at(bend * 0.42)} ${x} ${y}Z" fill="#0B0713"></path>`
  }
  const palm = (x, top, lean) => {
    const tx = x + lean * 2.2, my = (580 + top) / 2
    return `<path d="M${x - 10} 590Q${x + lean - 8} ${my} ${tx - 5} ${top}L${tx + 5} ${top}Q${x + lean + 9} ${my} ${x + 11} 590Z" fill="#0B0713"></path><circle cx="${tx}" cy="${top + 2}" r="9" fill="#0B0713"></circle>${[[-132, 46, 58], [-104, -14, 44], [-52, -66, 30], [30, -74, 28], [96, -34, 40], [128, 34, 56], [-78, 98, 34], [86, 96, 36]].map(([dx, dy, b]) => frond(tx, top, dx, dy, b)).join('')}`
  }
  return `<svg aria-hidden="true" viewBox="0 0 720 580" preserveAspectRatio="xMidYMax slice" style="position:absolute;inset:0;width:100%;height:100%">
<defs>
<linearGradient id="st-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140A29"></stop><stop offset=".45" stop-color="#3E1756"></stop><stop offset=".78" stop-color="#9C2F68"></stop><stop offset="1" stop-color="#F08A52"></stop></linearGradient>
<linearGradient id="st-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6B2A69"></stop><stop offset=".5" stop-color="#3A1850"></stop><stop offset="1" stop-color="#160B26"></stop></linearGradient>
<linearGradient id="st-pier" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A2040"></stop><stop offset="1" stop-color="#140C1B"></stop></linearGradient>
<radialGradient id="st-sun" cx=".5" cy="1" r="1"><stop offset="0" stop-color="#FFC27A" stop-opacity=".85"></stop><stop offset=".5" stop-color="#F0638A" stop-opacity=".25"></stop><stop offset="1" stop-color="#F0638A" stop-opacity="0"></stop></radialGradient>
<radialGradient id="st-bulb"><stop offset="0" stop-color="#FFE6B8" stop-opacity=".9"></stop><stop offset="1" stop-color="#FFB45C" stop-opacity="0"></stop></radialGradient>
<linearGradient id="st-shell" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6E5220"></stop><stop offset=".35" stop-color="#E7C97A"></stop><stop offset=".6" stop-color="#B8923C"></stop><stop offset="1" stop-color="#5A4318"></stop></linearGradient>
<pattern id="st-wina" width="6" height="8" patternUnits="userSpaceOnUse"><rect x="1" y="1" width="2" height="3" fill="#FFD9A0" opacity=".75"></rect><rect x="4" y="5" width="1.6" height="2" fill="#FFB7D5" opacity=".5"></rect></pattern>
<pattern id="st-winb" width="7" height="9" patternUnits="userSpaceOnUse"><rect x="3" y="2" width="2" height="2.6" fill="#FFE8C2" opacity=".6"></rect><rect x="0" y="6" width="1.6" height="2" fill="#FFD9A0" opacity=".45"></rect></pattern>
</defs>
<rect width="720" height="256" fill="url(#st-sky)"></rect>
<ellipse cx="360" cy="254" rx="330" ry="120" fill="url(#st-sun)"></ellipse>
${city}
<rect y="252" width="720" height="328" fill="url(#st-sea)"></rect>
<rect y="252" width="720" height="5" fill="#FFB98A" opacity=".35"></rect>
${glints}
<path d="M0 300 h150 M10 300 v-12 M40 300 v-12 M70 300 v-12 M100 300 v-12 M130 300 v-12 M0 288 h150" stroke="#C9B6D8" stroke-opacity=".28" stroke-width="2" fill="none"></path>
<polygon points="${L(0)},${Y(0)} ${R(0)},${Y(0)} ${R(1.24)},${Y(1.24)} ${L(1.24)},${Y(1.24)}" fill="url(#st-pier)"></polygon>
${planks}
<line x1="360" x2="360" y1="${Y(0)}" y2="${Y(1.24)}" stroke="#FFFFFF" stroke-opacity=".09" stroke-width="1.5"></line>
<line x1="${L(0)}" y1="${Y(0)}" x2="${L(1.24)}" y2="${Y(1.24)}" stroke="#F7A552" stroke-opacity=".7" stroke-width="2"></line>
<line x1="${R(0)}" y1="${Y(0)}" x2="${R(1.24)}" y2="${Y(1.24)}" stroke="#F7A552" stroke-opacity=".7" stroke-width="2"></line>
${[0.1, 0.34, 0.66].map((t) => lamp(t, -1) + lamp(t, 1)).join('')}
<line x1="${L(0.78)}" x2="${R(0.78)}" y1="${Y(0.78)}" y2="${Y(0.78)}" stroke="#FFD9A0" stroke-opacity=".28" stroke-width="12" stroke-linecap="round"></line>
<line x1="${L(0.78)}" x2="${R(0.78)}" y1="${Y(0.78)}" y2="${Y(0.78)}" stroke="#FFE9C4" stroke-width="3" stroke-linecap="round"></line>
${palm(34, 120, 22)}${palm(700, 150, -20)}
<g>
<rect x="352" y="520" width="16" height="70" fill="#C9CED2"></rect>
<path d="M148 540 v50 h196 v-50z" fill="url(#st-shell)"></path><ellipse cx="246" cy="540" rx="98" ry="27" fill="#D8D4C8" stroke="#E6EAED" stroke-width="5"></ellipse><ellipse cx="246" cy="540" rx="98" ry="27" fill="none" stroke="#7E848A" stroke-width="1.2"></ellipse>
<path d="M384 536 v54 h172 v-54z" fill="url(#st-shell)"></path><ellipse cx="470" cy="536" rx="86" ry="24" fill="#D8D4C8" stroke="#E6EAED" stroke-width="5"></ellipse><ellipse cx="470" cy="536" rx="86" ry="24" fill="none" stroke="#7E848A" stroke-width="1.2"></ellipse>
</g>
</svg>`
}
/** The notes on the pier: + heads travelling down the lane of the high paila (the cáscara is played on its shell). */
function stageGems(playing) {
  const R = (t) => 390 + 232 * t, Y = (t) => 268 + 260 * t
  const gem = (t, hit = false) => {
    const cx = (360 + R(t)) / 2, cy = Y(t), s = 5 + 20 * t
    return `${hit ? `<ellipse cx="${cx}" cy="${cy}" rx="${s * 2.1}" ry="${s * 0.95}" fill="none" stroke="#FFE2B0" stroke-width="2.5" opacity=".8"></ellipse>` : ''}<ellipse cx="${cx}" cy="${cy}" rx="${s * 1.25}" ry="${s * 0.56}" fill="${hit ? '#FFD08A' : '#F28C28'}" stroke="#FFE2B0" stroke-width="${0.6 + t}"></ellipse><path d="M${cx - s * 0.5} ${cy}h${s}M${cx} ${cy - s * 0.24}v${s * 0.48}" stroke="#2A1505" stroke-width="${0.8 + 1.6 * t}" stroke-linecap="round"></path>`
  }
  const far = playing ? [0.06, 0.2, 0.29, 0.47] : [0.05, 0.12, 0.17, 0.26, 0.32]
  // the judgment of the last stroke, just above the hit line (the app's word, here in Spanish)
  const word = playing ? `<text x="448" y="441" text-anchor="middle" fill="#FFE2B0" stroke="#3A1608" stroke-width="5" stroke-linejoin="round" paint-order="stroke" style="font-family:var(--head);font-size:25px;font-weight:900;letter-spacing:.14em;filter:drop-shadow(0 0 9px rgba(242,140,40,.9))">PERFECTO</text>` : ''
  return `<svg aria-hidden="true" viewBox="0 0 720 580" preserveAspectRatio="xMidYMax slice" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none">${far.map((t) => gem(t)).join('')}${playing ? gem(0.78, true) : ''}${word}</svg>`
}
const hud = ({ live, score, combo, acc }) => `<div style="position:absolute;left:12px;top:12px;${S.col(9, 'padding:11px 14px 12px;border:1px solid rgba(255,255,255,.14);border-radius:14px;background:rgba(13,9,20,.72);backdrop-filter:blur(12px);color:#F4EFE9')}">
<div style="${S.row(8, 'font-size:10px;font-weight:800;letter-spacing:.14em')}"><span style="color:#B9AFC4">TU SESIÓN</span><span style="${S.row(5, `font-size:10.5px;letter-spacing:.04em;font-weight:700;color:${live ? '#7CE0A3' : '#D8CFC6'}`)}"><span aria-hidden="true" style="width:7px;height:7px;border-radius:50%;background:${live ? '#5CC98A' : '#8A8077'};${live ? 'box-shadow:0 0 0 3px rgba(92,201,138,.25)' : ''}"></span>${live ? 'En curso' : 'Listo'}</span></div>
<div style="${S.row(16, 'align-items:flex-start')}">
<div style="${S.col(3)}"><span style="font-size:10.5px;font-weight:600;color:#B9AFC4">Puntuación</span><span style="font-family:var(--head);font-size:24px;line-height:1;font-weight:800;font-variant-numeric:tabular-nums">${score}<span style="font-size:11px;font-weight:600;color:#B9AFC4"> / 100</span></span></div>
<span aria-hidden="true" style="align-self:stretch;width:1px;background:rgba(255,255,255,.14)"></span>
<div style="${S.col(3)}"><span style="font-size:10.5px;font-weight:600;color:#B9AFC4">Combo</span><span style="font-family:var(--head);font-size:24px;line-height:1;font-weight:800;font-variant-numeric:tabular-nums;color:#FFA94F">${combo}<span style="font-family:var(--body);font-size:11px;font-weight:600;color:#B9AFC4"> seguidas</span></span><span role="img" aria-label="${Math.min(10, combo)} de 10 luces" style="${S.row(3)}">${Array.from({ length: 10 }, (_, i) => `<span style="width:7px;height:4px;border-radius:2px;background:${i < combo ? '#F28C28' : 'rgba(255,255,255,.16)'}"></span>`).join('')}</span></div>
<span aria-hidden="true" style="align-self:stretch;width:1px;background:rgba(255,255,255,.14)"></span>
<div style="${S.col(3, 'min-width:64px')}"><span style="font-size:10.5px;font-weight:600;color:#B9AFC4">Precisión</span><span style="font-family:var(--head);font-size:24px;line-height:1;font-weight:800;font-variant-numeric:tabular-nums">${acc === null ? '—' : `${acc}%`}</span><span aria-hidden="true" style="height:4px;border-radius:2px;background:rgba(255,255,255,.16)"><span style="display:block;width:${acc ?? 0}%;height:100%;border-radius:2px;background:#5CC98A"></span></span></div>
</div></div>`
const stageTools = `<div style="position:absolute;right:12px;top:12px;${S.row(8)}">
<span style="${S.row(7, 'height:34px;padding:0 4px 0 12px;border:1px solid rgba(255,255,255,.14);border-radius:10px;background:rgba(13,9,20,.72);backdrop-filter:blur(12px);font-size:12.5px;font-weight:600;color:#B9AFC4')}">Ciudad<button aria-haspopup="listbox" aria-label="Ciudad del escenario: Miami" style="${S.row(5, 'height:26px;padding:0 6px 0 8px;border:0;border-radius:7px;background:rgba(255,255,255,.1);font-size:12.5px;font-weight:700;color:#F4EFE9')}">Miami${icon('chevron-down', 13)}</button></span>
<button aria-haspopup="dialog" style="${S.row(7, 'height:34px;padding:0 12px 0 10px;border:1px solid rgba(255,255,255,.14);border-radius:10px;background:rgba(13,9,20,.72);backdrop-filter:blur(12px);font-size:12.5px;font-weight:700;color:#F4EFE9;white-space:nowrap')}">${icon('move', 14)}Colocar instrumentos</button>
</div>`
const laneTags = `<div aria-hidden="true" style="position:absolute;left:0;right:0;bottom:10px;display:grid;grid-template-columns:1fr 1fr;justify-items:center;padding:0 20%;pointer-events:none"><span style="height:22px;padding:0 9px;border-radius:99px;background:rgba(13,9,20,.72);font-size:11px;line-height:22px;font-weight:700;color:#D8CFC6">Paila grave</span><span style="height:22px;padding:0 9px;border-radius:99px;background:rgba(242,140,40,.92);font-size:11px;line-height:22px;font-weight:800;color:#1E1105">Paila aguda</span></div>`
const stagePane = (inner) => `<section aria-label="PlaySense" style="position:relative;min-width:0;min-height:0;border:1px solid var(--line2);border-radius:14px;overflow:hidden;background:#140A29">${stageScene()}${inner}${laneTags}</section>`

/** The score pane of the take: Partitura, the bar counter with its beat lights, and the notation
 *  view tools (staff layout, follow, size) on one row. The staff keeps its engraved size and follows the take. */
function takeScore({ bar, beat, staff, playing }) {
  const tool = (name, label, on = false) => `<button aria-label="${label}" title="${label}" aria-pressed="${on}" class="${on ? '' : 'ghost'}" style="${S.iconBtn(`width:28px;height:24px;border-radius:7px;${on ? 'background:var(--raised);color:var(--primary-text);box-shadow:var(--shadow-sm)' : 'color:var(--ink3)'}`)}">${icon(name, 14)}</button>`
  const fade = playing ? 'linear-gradient(to bottom,transparent,#000 14px,#000 calc(100% - 64px),transparent calc(100% - 18px))' : 'none'
  // the platform score heading, at the size of this small pane
  const heading = `<div style="${S.col(2, 'flex:none')}">
<h3 style="margin:0;font-family:var(--head);font-size:15.5px;font-weight:800;letter-spacing:-.01em;line-height:1.2;text-align:center;color:var(--primary-text)">${SCORE}</h3>
<div style="${S.row(12, 'justify-content:space-between;align-items:baseline')}"><span style="font-size:12px;font-weight:600;color:var(--ink)">Cáscara timbal</span><span style="font-size:12px;color:var(--ink3)">LMM</span></div>
<span style="font-size:12px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--ink2)">120 BPM · 4/4</span>
</div>`
  return `<section aria-label="Partitura desplazable" style="position:relative;${S.col(0, 'min-width:0;min-height:0;border:1px solid var(--line2);border-radius:12px;background:var(--sunken);overflow:hidden')}">
<header style="${S.row(8, 'flex:none;flex-wrap:wrap;row-gap:6px;padding:7px 8px 7px 12px;border-bottom:1px solid var(--line2);background:var(--surface)')}">
<span style="${S.row(7, 'font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap')}"><span style="display:grid;color:var(--primary-text)">${icon('music', 15)}</span>Partitura</span>
<span style="${S.row(8, 'height:26px;padding:0 9px;border-radius:99px;background:var(--well);font-size:12px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--ink);white-space:nowrap')}">Compás ${String(bar).padStart(2, '0')} / 21<span role="img" aria-label="${beat ? `Tiempo ${beat} de 4` : 'Sin empezar'}" style="${S.row(3)}">${[1, 2, 3, 4].map((n) => `<span style="width:6px;height:6px;border-radius:50%;background:${n === beat ? 'var(--primary)' : 'var(--line)'}"></span>`).join('')}</span></span>
<span style="flex:1"></span>
<div role="group" aria-label="Vista de la notación" style="${S.row(2, 'height:30px;padding:2px;border-radius:9px;background:var(--well);border:1px solid var(--line2)')}">${tool('rows-2', 'Apilado', true)}${tool('scan-line', 'Horizontal')}<span aria-hidden="true" style="width:1px;height:14px;margin:0 2px;background:var(--line)"></span>${tool('locate-fixed', 'Seguir: la partitura acompaña la reproducción. Desactívalo para explorarla.', true)}</div>
<div role="group" aria-label="Tamaño de la notación" class="tk-wide" style="${S.row(0, 'height:30px;padding:0 2px;border:1px solid var(--line2);border-radius:9px')}"><button aria-label="Notación más pequeña" class="ghost" style="${S.iconBtn('width:26px;height:26px')}">${icon('minus', 13)}</button><span style="min-width:36px;text-align:center;font-size:12px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--ink2)">100%</span><button aria-label="Notación más grande" class="ghost" style="${S.iconBtn('width:26px;height:26px')}">${icon('plus', 13)}</button></div>
</header>
<div class="lmm-scroll" style="flex:1;min-height:0;overflow:hidden;padding:${playing ? '8px' : '9px'} 16px 0;${S.col(6)};-webkit-mask-image:${fade};mask-image:${fade}">
${playing ? '' : heading}
${staff}
</div>
${playing ? `<span style="position:absolute;left:12px;bottom:7px;${S.row(7, 'font-size:11.5px;font-weight:600;color:var(--ink2)')}"><span aria-hidden="true" style="width:6px;height:6px;border-radius:50%;background:var(--primary)"></span>Siguiendo tu música<span style="color:var(--ink3);font-weight:500">· Desplázate para leer adelante</span></span>` : ''}
</section>`
}

export function sonTurno({ dark = true } = {}) {
  const f = F(dark)
  // --- what differs between "playing bar 7" and "before the first take"
  const judgment = `<span role="status" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">Perfecto</span>`
  const nowTitle = `<span style="position:absolute;left:14px;bottom:17%;${S.col(1, 'color:#F4EFE9;text-shadow:0 1px 6px rgba(0,0,0,.7)')}"><strong style="font-family:var(--head);font-size:14.5px;font-weight:800">${EJ1}</strong><span style="font-size:12px;font-weight:600;color:#D8CFC6;font-variant-numeric:tabular-nums">120 BPM · 4/4</span></span>`
  const ready = `<span role="status" style="position:absolute;left:14px;bottom:17%;${S.row(7, 'height:26px;padding:0 11px 0 9px;border-radius:99px;background:rgba(13,9,20,.72);font-size:12px;font-weight:700;color:#F4EFE9')}"><span aria-hidden="true" style="width:7px;height:7px;border-radius:50%;background:#5CC98A"></span>Escenario listo</span>`
  const stage = `<div style="position:relative;min-width:0;min-height:0">${stagePane(either(
    stageGems(true) + hud({ live: true, score: 88, combo: 14, acc: 92 }) + stageTools + judgment + nowTitle,
    stageGems(false) + hud({ live: false, score: '—', combo: 0, acc: null }) + stageTools + ready,
  )).replace('<section ', '<section data-stage ').replace('style="position:relative;min-width:0;min-height:0;', 'style="position:absolute;inset:0;')}</div>`
  const full = `<button aria-label="Pantalla completa" title="Pantalla completa" style="position:absolute;right:2.2%;top:3.4%;display:grid;place-items:center;width:max(26px,5.4cqw);max-width:34px;aspect-ratio:1;border:1px solid rgba(255,255,255,.16);border-radius:9px;background:rgba(13,11,10,.72);color:#F4EFE9;backdrop-filter:blur(10px)">${icon('maximize', 15)}</button>`
  const sound = `<div role="group" aria-label="Audio del video" style="position:absolute;left:2.2%;bottom:4%;${S.row(7, 'height:30px;padding:0 10px 0 4px;border:1px solid rgba(255,255,255,.16);border-radius:99px;background:rgba(13,11,10,.72);backdrop-filter:blur(10px);color:#F4EFE9')}"><button aria-label="Audio del video" aria-pressed="false" title="El video acompaña en silencio; actívalo para oírlo" style="display:grid;place-items:center;width:24px;height:24px;border:0;border-radius:50%;background:transparent;color:#F4EFE9">${icon('volume-x', 14)}</button><input type="range" min="0" max="100" value="100" aria-label="Volumen del video" style="width:70px;--p:100%;opacity:.55"><span style="font-size:11px;font-weight:700;font-variant-numeric:tabular-nums">100%</span></div>`
  const video = (playing) => picture({
    caption: 'Video para tocar junto al profesor', radius: 12, x: 'width:min(100cqw,calc(100cqh * 16 / 9))',
    layers: playing
      ? coachCard({ eyebrow: 'Son cubano · Mano derecha', title: 'Mantén el pulso' })
        + glass(`${icon('check', 13, { sw: 3 })}Consejos`, 'right:calc(2.2% + 42px);top:3.4%', 'aria-pressed="true" aria-label="Ocultar los consejos del video"')
        + full + sound + watermark()
      // before the take and during its first three seconds: the title card of the exercise
      : coachCard({ eyebrow: 'Son cubano · Mano derecha', title: 'Ritmo básico de la cáscara' }) + full + sound + watermark(),
  })
  const staff = (playing) => (playing
    ? percStaff({ bars: SCORE_GRADED.slice(6, 12), perLine: 3, width: 470, sp: 10, offset: 6, end: false, now: { bar: 0, slot: 2 }, label: 'Partitura del ejercicio, compás 7 de 21' })
    : percStaff({ bars: SCORE_GRADED.slice(0, 6), perLine: 3, width: 470, sp: 10, end: false, label: 'Partitura del ejercicio, primeros compases' }))
  const side = (playing) => `<div style="position:absolute;inset:0;display:grid;grid-template-rows:minmax(0,1.3fr) 12px minmax(0,1fr);min-height:0">
<div style="container-type:size;display:grid;place-items:center;min-width:0;min-height:0">${video(playing)}</div>
${gripRow}
${takeScore({ bar: playing ? 7 : 1, beat: playing ? 2 : 0, staff: staff(playing), playing })}
</div>`
  // --- the screens and their arrangement (one control instead of two rows of selects)
  const shown = (label, on = true) => `<button aria-pressed="${on}" style="${S.row(6, `height:30px;padding:0 11px 0 8px;border:1px solid ${on ? 'var(--tint2)' : 'var(--line)'};border-radius:99px;background:${on ? 'var(--tint)' : 'transparent'};font-size:12.5px;font-weight:700;color:${on ? 'var(--primary-text)' : 'var(--ink3)'};white-space:nowrap`)}">${icon('check', 13, { sw: 3 })}${label}</button>`
  const lay = (name, label, on = false) => `<button aria-label="${label}" title="${label}" aria-pressed="${on}" class="${on ? '' : 'ghost'}" style="${S.iconBtn(`width:30px;height:26px;border-radius:7px;${on ? 'background:var(--raised);color:var(--primary-text);box-shadow:var(--shadow-sm)' : 'color:var(--ink3)'}`)}">${icon(name, 15)}</button>`
  const view = `<div style="${S.row(10, 'flex-wrap:wrap;row-gap:6px')}">
<div role="group" aria-label="Pantallas visibles" style="${S.row(6)}">${shown('PlaySense')}${shown('Video')}${shown('Partitura')}</div>
<span aria-hidden="true" style="width:1px;height:20px;background:var(--line)"></span>
<span style="${S.row(8, 'font-size:12.5px;font-weight:600;color:var(--ink3)')}"><span class="tk-wide">Distribución</span><span role="group" aria-label="Distribución" style="${S.row(2, 'height:32px;padding:2px;border-radius:10px;background:var(--well);border:1px solid var(--line2)')}">${lay('columns-2', 'Lado a lado', true)}${lay('rows-2', 'Arriba y abajo')}<span aria-hidden="true" style="width:1px;height:16px;margin:0 2px;background:var(--line)"></span>${lay('arrow-left-right', 'Invertir lados')}</span></span>
<button aria-haspopup="dialog" aria-label="Orden de los paneles: 1 PlaySense, 2 Video, 3 Partitura" title="Elige qué pantalla va en cada panel" class="ghost" style="${S.row(6, 'height:32px;padding:0 8px 0 10px;border:1px solid var(--line);border-radius:10px;background:transparent;font-size:12.5px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--ink2);white-space:nowrap')}">${icon('layout-panel-left', 15)}<span class="tk-wide">Paneles 1 · 2 · 3</span>${icon('chevron-down', 14)}</button>
</div>`
  const body = withPath(pathRow(2, f, { right: view }), `<div style="display:grid;grid-template-columns:minmax(0,1.4fr) 14px minmax(0,1fr);min-height:0;padding:12px">
${stage}
${grip}
<div style="position:relative;min-width:0;min-height:0">${either(side(true), side(false))}</div>
</div>`)
  // --- the bar of a take: the same anatomy as the video transport
  const tb = (name, label, { off = false, on = false, x = '' } = {}) => `<button class="${on || off ? '' : 'ghost'}" aria-label="${label}" title="${label}" ${off ? 'disabled="true"' : ''} ${on ? 'aria-pressed="true"' : ''} style="${S.iconBtn(`width:38px;height:38px;border-radius:10px;${on ? 'background:var(--tint);color:var(--primary-text);' : ''}${off ? 'opacity:.38;cursor:default;' : ''}${x}`)}">${icon(name, 18)}</button>`
  const pill = (inner, attrs = '', x = '') => `<button ${attrs} class="ghost" style="${S.row(7, `height:38px;padding:0 10px;border:1px solid var(--line);border-radius:10px;background:transparent;font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;${x}`)}">${inner}</button>`
  const takeBar = (playing) => `<div data-transport style="${S.col(8, 'padding:12px 16px;border-top:1px solid var(--line2);background:var(--surface)')}">
<div style="${S.row(12)}">
<span style="font-size:12.5px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--ink2);white-space:nowrap">${playing ? '0:12' : '0:00'}<span style="color:var(--ink3)"> / 0:42</span></span>
<div style="flex:1;display:grid;align-items:center"><input type="range" min="0" max="100" step="0.1" value="${playing ? 29.8 : 0}" aria-label="Posición en la toma" aria-valuetext="${playing ? 'Compás 7 de 21' : 'Inicio'}" style="--p:${playing ? 29.8 : 0}%"></div>
${playing ? `<span role="status" class="lmm-hide-sm" style="${S.row(6, 'font-size:12.5px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--ink2);white-space:nowrap')}">${icon('mic', 14)}Golpes recibidos: 32</span>` : ''}
</div>
<div style="display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:12px">
<div role="group" aria-label="Reproducción" style="${S.row(8, 'justify-self:start;min-width:0')}">
<button aria-label="${playing ? 'Pausa' : 'Reproducir'}" class="press" style="display:grid;place-items:center;flex:none;width:48px;height:48px;border:0;border-radius:50%;background:linear-gradient(180deg,var(--primary-hi),var(--primary));color:var(--on-primary);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 10px 22px -8px var(--glow)">${icon(playing ? 'pause' : 'play', 20, { fill: 'currentColor', style: playing ? '' : 'margin-left:2px' })}</button>
${tb('square', 'Stop', { off: !playing })}${tb('rotate-ccw', 'Empezar de nuevo', { off: !playing })}
</div>
<div style="${S.row(10)}">
<div role="group" aria-label="Metrónomo" style="${S.row(2, 'height:48px;padding:0 5px;border:1px solid var(--line);border-radius:12px')}">${tb('metronome', 'Metrónomo', { on: true })}<button aria-haspopup="dialog" aria-label="Ajustes del metrónomo" title="Ajustes del metrónomo: tempo y volumen" class="ghost" style="${S.row(6, 'height:38px;padding:0 8px 0 10px;border:0;border-radius:10px;background:transparent;font-family:var(--head);font-size:14px;font-weight:800;font-variant-numeric:tabular-nums;color:var(--ink);white-space:nowrap')}">120<span style="font-family:var(--body);font-size:11px;font-weight:700;letter-spacing:.06em;color:var(--ink3)">BPM</span>${icon('chevron-up', 14)}</button></div>
<button aria-haspopup="dialog" aria-label="Tocar junto con: 6 de 6 pistas activas" title="Tocar junto con" class="ghost" style="${S.row(8, 'height:48px;padding:0 12px 0 14px;border:1px solid var(--line);border-radius:12px;background:transparent;font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap')}">${icon('sliders-horizontal', 16)}<span class="tk-mid">Pistas</span><span style="display:grid;place-items:center;height:22px;padding:0 8px;border-radius:99px;background:var(--tint);font-size:12px;font-weight:800;font-variant-numeric:tabular-nums;color:var(--primary-text)">${TRACKS_120.length}/${TRACKS_120.length}</span>${icon('chevron-up', 14)}</button>
${playing ? `<button class="lift" style="${S.btn('height:48px;padding:0 18px;font-family:var(--head);font-weight:700')}">${icon('check', 16, { sw: 2.6 })}Terminar toma</button>` : `<a href="#" class="press" style="${chunkyTone('ok', 'height:48px;font-size:15px;padding:0 24px')}">${icon('play', 16, { fill: 'currentColor' })}Empezar a tocar</a>`}
</div>
<div style="${S.row(6, 'justify-self:end')}">
${playing
    ? pill(`<span style="display:grid;color:var(--success)">${icon('check', 14, { sw: 3 })}</span><span class="tk-wide">Mic sincronizado · </span>12.3 ms`, 'disabled="true" aria-label="Micrófono sincronizado: 12.3 ms"', 'cursor:default;color:var(--ink2);font-weight:600;font-variant-numeric:tabular-nums')
    : pill(`${icon('mic', 15)}<span class="tk-wide">Sincronizar micrófono</span>`, 'aria-haspopup="dialog" aria-label="Sincronizar micrófono" title="Sincronizar micrófono"')}
${playing ? '' : `<a href="${H(f.ver)}" aria-label="Ver la demostración" title="Ver la demostración" class="ghost" style="${S.iconBtn('width:38px;height:38px;border-radius:10px')}">${icon('eye', 18)}</a>`}
<a href="${H(f.revision)}" aria-label="Recalibrar" title="Recalibrar" class="ghost" style="${S.iconBtn('width:38px;height:38px;border-radius:10px')}">${icon('settings', 18)}</a>
</div>
</div>
</div>`
  return dbScreen({
    ...klass(f, dark), i: 1, mini: true, title: 'Son Cubano Timbal · Ejercicio: tu turno con PlaySense',
    ...twoStates('Tocando', 'Antes de empezar'),
    extraCss: '@container stage (max-width:1200px){.tk-wide{display:none!important}}@container stage (max-width:1010px){.tk-mid{display:none!important}}',
    body,
    bar: `<div>${either(takeBar(true), takeBar(false))}</div>`,
  })
}

// ---------- S6 · results of a take ----------
export function sonResultados({ dark = true } = {}) {
  const f = F(dark)
  const tones = { ok: ['success', 'Limpio'], near: ['gold', 'Adelantado o atrasado'], miss: ['danger', 'Notas perdidas'], none: ['ink3', 'Sin tocar'] }
  const result = ({ pct, title, compare, pass, clean, combo, time, marks, played = 21 }) => {
    const state = (n) => (n > played ? 'none' : marks[n] ?? 'ok')
    const tile = (n) => {
      const st = state(n), [tone, name] = tones[st]
      const inner = `<span style="font-family:var(--head);font-size:13px;font-weight:800;font-variant-numeric:tabular-nums;color:${st === 'none' ? 'var(--ink3)' : 'var(--ink)'}">${n}</span>${st === 'near' || st === 'miss' ? `<span style="${S.row(4, `font-size:10.5px;font-weight:700;color:var(--${tone})`)}">${icon('repeat', 11, { sw: 2.4 })}Practicar</span>` : ''}<span aria-hidden="true" style="position:absolute;left:8px;right:8px;bottom:6px;height:5px;border-radius:99px;${st === 'none' ? 'border:1.5px dashed var(--line)' : `background:var(--${tone})`}"></span>`
      const box = `position:relative;${S.col(2, `align-items:center;height:62px;padding:9px 4px 0;border:1px solid ${st === 'ok' || st === 'none' ? 'var(--line2)' : `var(--${tone})`};border-radius:11px;background:${st === 'near' ? 'var(--gold-tint)' : st === 'miss' ? 'var(--danger-tint)' : 'var(--sunken)'}`)}`
      return st === 'near' || st === 'miss'
        ? `<li><button aria-label="Practicar compás ${n} en bucle: ${name.toLowerCase()}" class="lift" style="${box};width:100%">${inner}</button></li>`
        : `<li role="img" aria-label="Compás ${n}: ${name.toLowerCase()}" style="${box}">${inner}</li>`
    }
    const stat = (tone, name, label, value) => `<div style="${S.col(0, 'min-width:0;border:1px solid var(--line2);border-radius:14px;background:var(--sunken);overflow:hidden')}"><span aria-hidden="true" style="height:4px;background:var(--${tone})"></span><div style="${S.row(11, 'padding:11px 14px 12px')}"><span style="display:grid;place-items:center;flex:none;width:34px;height:34px;border-radius:10px;background:var(--${tone}-tint);color:var(--${tone})">${icon(name, 17)}</span><div style="${S.col(1, 'min-width:0')}"><span style="font-size:12px;font-weight:600;color:var(--ink3);white-space:nowrap">${label}</span><span style="font-family:var(--head);font-size:21px;line-height:1.1;font-weight:800;font-variant-numeric:tabular-nums;color:var(--ink)">${value}</span></div></div></div>`
    const bad = Object.keys(marks).map(Number).filter((n) => n <= played)
    const list = bad.length > 1 ? `${bad.slice(0, -1).join(', ')} y ${bad.at(-1)}` : String(bad[0])
    const legend = (st) => `<span style="${S.row(6, 'font-size:12px;color:var(--ink2);white-space:nowrap')}"><span aria-hidden="true" style="width:14px;height:5px;border-radius:99px;${st === 'none' ? 'border:1.5px dashed var(--line)' : `background:var(--${tones[st][0]})`}"></span>${tones[st][1]}</span>`
    return `<div class="lmm-scroll" style="position:absolute;inset:0;overflow:auto;padding:22px 26px 22px;${S.col(22, 'justify-content:safe center')}">
<div style="display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:26px;align-items:center">
<div style="${S.row(24)}">
<span role="img" aria-label="${pct}% de precisión" style="position:relative;display:grid;place-items:center;flex:none;width:176px;height:176px">${ring({ size: 176, pct: pct / 100, sw: 12, label: '', color: pass ? 'var(--primary)' : 'var(--gold)', track: 'var(--line)' })}<span style="position:absolute;${S.col(0, 'align-items:center')}"><span style="font-family:var(--head);font-size:48px;line-height:1;font-weight:800;letter-spacing:-.03em;font-variant-numeric:tabular-nums;color:var(--ink)">${pct}<span style="font-size:23px">%</span></span><span style="margin-top:3px;font-size:12px;font-weight:600;color:var(--ink3)">precisión</span></span></span>
<div style="${S.col(8, 'min-width:0')}">
<span style="${S.eyebrow()}">Práctica completada</span>
<h2 style="${S.h(30, 800, 'letter-spacing:-.03em;text-wrap:balance')}">${title}</h2>
<p style="${S.p(15)}">${compare}</p>
<span style="${S.row(7, `align-self:flex-start;height:30px;padding:0 13px 0 10px;border-radius:99px;background:var(--${pass ? 'success' : 'danger'}-tint);font-size:13px;font-weight:700;color:var(--${pass ? 'success' : 'danger'})`)}">${icon(pass ? 'circle-check' : 'circle-alert', 15)}${pass ? 'Aprobado · mínimo 75 %' : 'No aprobado · mínimo 75 % y ejercicio completo'}</span>
<span style="font-size:12px;color:var(--ink3)">Compensación de latencia: 12 ms</span>
</div>
</div>
<div style="${S.col(10)}">
${stat('success', 'check', 'Compases limpios', clean)}
${stat('primary', 'flame', 'Mejor combo', combo).replace('var(--primary-tint)', 'var(--tint)').replace('color:var(--primary)">', 'color:var(--primary-text)">')}
${stat('info', 'clock', 'Tiempo', time)}
</div>
</div>
<section aria-label="Compás por compás" style="${S.col(12, 'flex:none;padding:16px 18px 16px;border:1px solid var(--line2);border-radius:16px')}">
<div style="${S.row(12, 'justify-content:space-between;flex-wrap:wrap;row-gap:4px')}"><span style="${S.row(10)}"><span style="${S.eyebrow()}">Compás por compás</span><span style="font-size:12.5px;color:var(--ink3)">Cada casilla es un compás del ejercicio</span></span><span style="${S.row(14, 'flex-wrap:wrap')}">${legend('ok')}${legend('near')}${legend('miss')}${played < 21 ? legend('none') : ''}</span></div>
<ol style="display:grid;grid-template-columns:repeat(11,minmax(0,1fr));gap:8px;margin:0;padding:0;list-style:none">${Array.from({ length: 21 }, (_, i) => tile(i + 1)).join('')}</ol>
<p style="${S.row(8, 'margin:0;font-size:13px;color:var(--ink2)')}"><span style="display:grid;color:var(--primary-text)">${icon('lightbulb', 15)}</span>Practica los compases ${list} despacio y vuelve a tocar.</p>
</section>
</div>`
  }
  const good = result({ pct: 86, title: 'Encontraste el groove.', compare: 'Tu toma más limpia hasta ahora, desde 78%.', pass: true, clean: '17/21', combo: 38, time: '0:42', marks: { 6: 'near', 13: 'near', 14: 'miss', 18: 'near' } })
  const low = result({ pct: 68, title: 'El groove va tomando forma.', compare: 'Tu mejor marca es 78%. Sigue así.', pass: false, clean: '12/21', combo: 16, time: '0:42', marks: { 3: 'near', 6: 'miss', 7: 'near', 10: 'near', 13: 'miss', 14: 'miss', 15: 'near', 18: 'near', 20: 'miss' } })
  const demo = `<a href="${H(f.ver)}" class="ghost lmm-hide-sm" style="${S.ghost('height:46px;padding:0 12px;font-size:13.5px')}">${icon('eye', 16)}<span class="lmm-tool-label">Ver la demostración otra vez</span></a>`
  const gear = `<a href="${H(f.revision)}" aria-label="Recalibrar" title="Recalibrar" class="ghost" style="${S.iconBtn('width:42px;height:46px;border-radius:11px')}">${icon('settings', 18)}</a>`
  // Passed: Continuar is the way forward. Not passed: repeating is, and continuing anyway stays one click away.
  const passed = `${demo}<a href="${H(f.turno)}" class="lift" style="${S.btn('height:46px;padding:0 16px;font-family:var(--head);font-weight:700')}">${icon('rotate-ccw', 16)}Otra vez</a>${gear}<a href="#" class="press" style="${S.chunky('height:46px;font-size:14.5px')}">Continuar${icon('arrow-right', 17)}</a>`
  const failed = `<a href="${H(f.ver)}" aria-label="Ver la demostración otra vez" title="Ver la demostración otra vez" class="ghost" style="${S.iconBtn('width:42px;height:46px;border-radius:11px')}">${icon('eye', 18)}</a>${gear}<a href="#" title="Ir al siguiente ejercicio conservando esta calificación" class="lift" style="${S.btn('height:46px;padding:0 14px;font-size:13.5px')}">Continuar de todos modos</a><a href="${H(f.turno)}" class="press" style="${S.chunky('height:46px;font-size:14.5px')}">${icon('rotate-ccw', 17)}Otra vez</a>`
  const saved = (on) => actionBar({ badge: 'trophy', tone: 'gold', title: 'Guardado en tu progreso', detail: 'Repítelo cuando quieras desde la lista de lecciones.', buttons: on ? passed : failed })
  return dbScreen({
    ...klass(f, dark), i: 1, doneItems: 1, title: 'Son Cubano Timbal · Ejercicio: resultados de la toma',
    ...twoStates('Aprobado', 'No aprobado'),
    body: withPath(pathRow(3, f, { done: 3 }), `<div style="position:relative;min-height:0">${either(good, low)}</div>`),
    bar: `<div>${either(saved(true), saved(false))}</div>`,
  })
}

// ---------- the rows of this course on the canvas ----------
export const rows = ({ live, sheet }) => [
  { key: 'son-a', title: 'Son Cubano Timbal · the course as it is today: lesson and exercise', boards: [
    ['Son-leccion', 'Lesson · Video with synchronized score', sonLeccion()],
    ['Son-ejercicio-inicio', 'Exercise · Start card of a filmed exercise', sonInicio()],
    ['Son-ejercicio-ver', 'Exercise · The teacher demonstrates', sonVer()],
    ['Son-ejercicio-revision', 'Exercise · Ready check', sonRevision()],
    ['Son-ejercicio-turno', 'Exercise · Your turn with PlaySense', sonTurno()],
    ['Son-ejercicio-resultados', 'Exercise · Results of the take', sonResultados()],
  ] },
]
