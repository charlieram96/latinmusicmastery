// The kids world on the instrument courses. In Son Cubano Timbal the class happens in "Mi aula
// musical": the room is the stage and the blackboard holds the real content of the class
// (video and synchronized score, the start card of an exercise, a quiz, the waiting board).
// A course without a classroom (Timba Conga) keeps the same kids frame, guide and transport.
// Scene names, tips and what the guide says come from the app (TimbalTheater, Timbalito, KidsQuiz);
// class, tab and question texts come from the course data.
import { icon, S, fluidCss } from './kit.mjs'
import { NOTE_COLORS } from './data.mjs'
import { toolBtn } from './frame.mjs'
import { SON, CONGA, GUIDANCE, RITMO_SECTIONS, QUIZ_SONIDOS, SCORE_LECCION } from './courses.mjs'
import { dbScreen, actionBar, nextBtn, sideBtn, H } from './coursekit.mjs'
import { picture, watermark, glass, banner, percStaff, scoreHeading, transport, startCard } from './player.mjs'
import { paper, kh, kbtn, kbtn2, round, bubble, kbar, TAILS } from './kidskit.mjs'
import { timbalito, corcheita, lechuza, destello, estrella, cara } from './kidsart.mjs'
import { AULA_CSS, aulaCorta, aula, pizarra, tiza, consejo, aplique, techo, timbalesTiza, garabatos } from './aula.mjs'

const F = (dark) => ({ leccion: dark ? 'Infantil-noche-son-leccion' : 'Infantil-son-leccion', inicio: 'Infantil-son-inicio', quiz: 'Infantil-son-quiz', espera: 'Infantil-son-espera', conga: 'Infantil-conga-leccion' })
const sceneOf = (m, c) => { const cls = SON.modules[m].classes[c]; return { modulo: m + 1, titulo: cls.scene, sub: cls.sub } }

// ---------- score tools, one set for every kids score: large targets, two skins ----------
/** On paper (the stage of a course without a classroom). */
const papel = (name, label, { text = '', on = false, menu = false, chev = menu, x = '' } = {}) => `<button aria-label="${label}" title="${label}" ${menu ? 'aria-haspopup="menu"' : `aria-pressed="${on}"`} class="press" style="${S.row(7, `justify-content:center;flex:none;min-width:44px;height:44px;padding:0 ${text ? 12 : 0}px;border:2px solid ${on ? 'var(--primary)' : 'var(--line)'};border-radius:14px;background:${on ? 'var(--tint)' : 'var(--raised)'};color:${on ? 'var(--primary-text)' : 'var(--ink)'};font-family:var(--head);font-size:14px;font-weight:600;white-space:nowrap;box-shadow:0 3px 0 var(--chunk);${x}`)}">${name ? icon(name, 19, { sw: 2.2 }) : ''}${text}${chev ? icon('chevron-down', 15, { sw: 2.4 }) : ''}</button>`
/** The same tools in two rows or one: layout (five layouts in a menu, and swap sides), staff
 *  arrangement, size, download. `b` is the skin: chalk on the slate, or paper. */
function scoreTools(b, { layout = ['columns-2', 'Lado a lado'], x = '', tail = '' } = {}) {
  const group = (label, inner) => `<span role="group" aria-label="${label}" style="${S.row(4, 'flex:none')}">${inner}</span>`
  return `<div role="toolbar" aria-label="Herramientas de la partitura" style="${S.row(8, `flex-wrap:wrap;row-gap:8px;${x}`)}">
${b(layout[0], `Diseño del espacio: ${layout[1]}`, { text: layout[1], menu: true })}${b('arrow-left-right', 'Intercambiar lados')}
${group('Disposición del pentagrama', b('rows-2', 'Pentagrama apilado', { on: true }) + b('scan-line', 'Pentagrama horizontal'))}
${group('Tamaño de la partitura', b('minus', 'Reducir partitura') + b(null, 'Restablecer tamaño', { text: '50%', x: 'min-width:54px;padding:0 6px;font-variant-numeric:tabular-nums' }) + b('plus', 'Ampliar partitura'))}
${b('download', 'Descargar partitura', { text: 'Descargar', menu: true, chev: false, x: tail })}
</div>`
}
/** The shared staff with its counts in the kids face and a third larger (the counts are what a child reads aloud). */
const kidsCounts = (svg) => svg.replace(/font-family="Montserrat,system-ui,sans-serif" font-size="([\d.]+)" font-weight="(\d+)"/g, (m, fs, fw) => `font-family="Fredoka,Nunito,system-ui,sans-serif" font-size="${(+fs * 1.32).toFixed(2)}" font-weight="${+fw >= 700 ? 600 : 500}"`)
/** The shared start card with its smallest sizes raised for a child (labels, pills and the button keep their proportions). */
const kidsStart = (card) => card.replace(/max\((\d+\.?\d*)px,/g, (m, n) => `max(${(+n * 1.26).toFixed(1)}px,`)
const chalk = (px, x = '') => `margin:0;font-family:var(--head);font-size:${px}px;font-weight:600;letter-spacing:-.005em;line-height:1.15;color:var(--au-chalk);${x}`
/** A sheet of music pinned on the slate: paper by day, dark paper at night, so the notation keeps its contrast. */
const sheet = (inner, x = '') => `<section aria-label="Partitura sincronizada" style="position:relative;${S.col(4, `min-width:0;min-height:0;padding:9px 12px 2px;border:2px solid var(--line);border-radius:12px;background:var(--paper);overflow:hidden;${x}`)}">${inner}</section>`

// ---------- A1 / A6 · the lesson in the classroom: video and synchronized score on the blackboard ----------
export function aulaLeccion({ dark = false } = {}) {
  const f = F(dark)
  const video = picture({
    caption: 'Video de la lección', radius: 10, x: 'flex:none;outline:2px solid var(--au-board-line)',
    layers: banner({ title: 'RITMO BÁSICO', label: '"LA CÁSCARA"' })
      + glass(`${icon('check', 13, { sw: 3 })}Animaciones`, 'right:2.4%;top:3.6%', 'aria-pressed="true" aria-label="Ocultar las animaciones de la lección"')
      + watermark('bottom:8.6%'),
  })
  const board = pizarra(`<div data-lesson-video data-kids-watch-workspace style="display:grid;grid-template-columns:376px minmax(0,1fr);gap:12px;min-height:0">
<div style="${S.col(9, 'min-width:0;min-height:0')}">
${video}
<div style="${S.col(2, 'flex:none;padding:0 2px')}"><h3 style="${chalk(17.5)}">Ritmo Básico en el Son Cubano</h3><span style="font-size:12.5px;font-weight:700;color:var(--au-chalk2)">Lección · 7:20 · ${SON.teacher}</span></div>
${scoreTools(tiza, { x: 'margin-top:auto' })}
</div>
${sheet(`${scoreHeading({ title: 'Ritmo Basico de la Cascara en el Son', instrument: 'Cáscara timbal', kids: true })}
${kidsCounts(percStaff({ bars: SCORE_LECCION, perLine: 3, width: 396, sp: 9.3, now: { bar: 2, slot: 5 }, label: 'Partitura sincronizada: compás 3 de 9' }))}`)}
</div>`, { w: 814, h: 408 })
  return dbScreen({
    course: SON, m: 2, c: 1, i: 0, kids: true, dark, mini: true, doneClasses: ['3.1'], comments: 3, title: `Infantil${dark ? ' noche' : ''} · Son Cubano Timbal · Lección en el aula`,
    hrefs: { 0: H(f.leccion), 3: H(f.inicio) }, fit: { w: 1270, h: 592, min: 0.6 }, extraCss: AULA_CSS + aulaCorta({ w: 1270, h: 592, ratio: '235/100' }),
    body: aula({ ...sceneOf(2, 1), board, wall: 172, figure: timbalito({ size: 90, pose: 'hola', label: 'Tu guía Timbalito' }) }),
    bar: transport({ kids: true, time: '1:25', total: '7:20', pct: 19.3, playing: true, sections: RITMO_SECTIONS, reads: [['Compás', '3 / 9'], ['Tiempo', '3']], bpm: 120, action: { label: 'Siguiente', icon: 'arrow-right' }, clips: 2 }),
  })
}

// ---------- A2 · a video-only exercise: the shared start card on the blackboard, the guide speaking ----------
export function aulaInicio() {
  const f = F(false)
  const g = GUIDANCE['Cascara Paso a Paso']
  const board = pizarra(`<div style="${S.col(8, 'min-width:0')}">
${picture({ caption: 'Video del ejercicio', radius: 10, x: 'flex:none;width:552px;outline:2px solid var(--au-board-line)', layers: kidsStart(startCard({ kids: true, title: g.title, label: 'Son cubano · Prepárate', detail: g.intro })) })}
<div style="${S.row(12, 'justify-content:space-between;padding:0 4px 1px')}"><strong style="${chalk(16)}">Cascara Paso a Paso</strong><span style="font-size:12.5px;font-weight:700;color:var(--au-chalk2);white-space:nowrap">Ejercicio 3 · Video · 2:46</span></div>
</div>`)
  const says = bubble({ name: '¡Hola! Soy Timbalito.', text: 'Mira al maestro, escucha y practica a tu ritmo. ¡Vamos paso a paso!', tail: 'down', x: 'z-index:3;align-self:stretch;padding:10px 13px 12px;border-color:#E5AC55' })
    .replace('font-size:17px;font-weight:800;line-height:1.35', 'font-size:14px;font-weight:800;line-height:1.36').replace(TAILS.down, 'left:34px;bottom:-10px;border-right:2px solid #E5AC55;border-bottom:2px solid #E5AC55')
  return dbScreen({
    course: SON, m: 2, c: 1, i: 3, kids: true, doneClasses: ['3.1'], comments: 3, title: 'Infantil · Son Cubano Timbal · Ejercicio de video en el aula',
    hrefs: { 0: H(f.leccion), 3: H(f.inicio) }, fit: { w: 1014, h: 592, min: 0.6 }, extraCss: AULA_CSS + aulaCorta({ w: 1014, h: 592, ratio: '22/10' }),
    body: aula({ ...sceneOf(2, 1), board, wall: 166, windowW: 124, right: `<div role="status" style="display:grid;align-self:stretch">${says}</div>`, guideOpen: true, figure: timbalito({ size: 84, pose: 'hola', label: 'Tu guía Timbalito' }) }),
    bar: transport({ kids: true, time: '0:00', total: '2:46', pct: 0, cc: false, bpm: 120, second: { label: 'Siguiente', icon: 'arrow-right', trail: true } }),
  })
}

// ---------- A3 · the kids quiz inside the classroom (the app draws it outside the room) ----------
export function aulaQuiz() {
  const tones = [0, 2, 4].map((i) => ({ fill: NOTE_COLORS[i].fill, line: NOTE_COLORS[i].line }))
  const bars = [5, 9, 14, 8, 12, 16, 10, 6, 13, 17, 9, 12].map((h) => `<span style="width:4px;height:${h}px;border-radius:2px;background:var(--gold-line)"></span>`).join('')
  const clip = `<div role="group" aria-label="Sonido de la pregunta" style="${S.row(12, 'padding:7px 14px 7px 7px;border:2px solid var(--line2);border-radius:18px;background:var(--sunken)')}">
<button aria-label="Reproducir clip" class="press" style="display:grid;place-items:center;flex:none;width:48px;height:48px;border:0;border-radius:50%;background:linear-gradient(180deg,var(--primary-hi),var(--primary));color:var(--on-primary);box-shadow:inset 0 2px 0 rgba(255,255,255,.35),0 4px 0 var(--primary-deep)">${icon('play', 20, { fill: 'currentColor', style: 'margin-left:2px' })}</button>
<span aria-hidden="true" style="${S.row(3, 'flex:none;height:20px')}">${bars}</span>
<span style="flex:none;font-family:var(--head);font-size:14px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--ink2)">0:04</span>
<span aria-hidden="true" style="flex:none;width:2px;height:26px;border-radius:2px;background:var(--line)"></span>
<button aria-pressed="true" aria-label="Metrónomo activado" class="press" style="${S.row(7, 'flex:none;height:44px;padding:0 12px 0 10px;border:2px solid var(--primary);border-radius:14px;background:var(--tint);color:var(--primary-text);font-family:var(--head);font-size:14px;font-weight:600;white-space:nowrap')}">${icon('metronome', 18, { sw: 2.3 })}Metrónomo</button>
<button aria-label="Tempo del metrónomo: 90 BPM" class="press" style="${S.row(5, 'flex:none;height:44px;padding:0 11px;border:2px solid var(--line);border-radius:14px;background:var(--raised);color:var(--ink);font-family:var(--head);font-size:14px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap')}">90<span style="font-family:var(--body);font-size:11px;font-weight:800;letter-spacing:.06em;color:var(--ink3)">BPM</span></button>
<span style="${S.row(7, 'flex:1;min-width:0;font-size:12.5px;font-weight:700;line-height:1.3;color:var(--ink2)')}"><span aria-hidden="true" style="${S.row(3, 'flex:none')}">${[0, 1, 2, 3].map(() => '<span style="width:7px;height:7px;border-radius:50%;background:var(--violet)"></span>').join('')}</span>Cuenta previa: 4 tiempos antes de escuchar.</span>
</div>`
  const board = pizarra(`<div style="position:relative;${S.col(10, 'justify-content:space-between;min-width:0;min-height:0;padding:4px 0 2px')}">
<div style="${S.row(14, 'position:relative;z-index:4;justify-content:space-between')}">
<div role="group" aria-label="{{ reto }}" style="${S.row(14, 'min-width:0')}">
<span style="${S.col(0, 'flex:none')}"><span style="font-size:10.5px;font-weight:900;letter-spacing:.1em;color:var(--au-chalk2)">MI CAMINO</span><strong style="${chalk(19, 'white-space:nowrap')}">{{ reto }}</strong></span>
<div aria-hidden="true" style="${S.row(7)}"><sc-for list="{{ path }}" as="p" hint-placeholder-count="10"><span style="display:grid;place-items:center;flex:none;width:28px;height:28px;border-radius:50%;font-family:var(--head);font-size:14px;font-weight:600;{{ p.num }}">{{ p.n }}</span></sc-for></div>
</div>
<div style="position:relative;flex:none">
<button aria-expanded="{{ mapAria }}" aria-controls="mapa" onClick="{{ toggleMap }}" class="press au-chalk" style="${S.row(8, 'height:44px;padding:0 14px 0 11px;border:2px solid rgba(246,239,214,.42);border-radius:14px;background:transparent;color:var(--au-chalk);font-family:var(--head);font-size:14.5px;font-weight:600;white-space:nowrap')}">${icon('map', 19, { sw: 2.2 })}Mi mapa de preguntas</button>
<sc-if value="{{ mapOpen }}" hint-placeholder-val="{{ false }}">
<nav id="mapa" aria-label="Preguntas del cuestionario" style="position:absolute;right:0;top:52px;width:600px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px 6px;padding:8px;${paper('border-radius:20px;box-shadow:0 5px 0 var(--chunk),0 22px 40px -18px rgba(10,30,26,.7)')}">
<sc-for list="{{ map }}" as="b" hint-placeholder-count="10">
<button aria-current="{{ b.here }}" onClick="{{ b.go }}" class="row" style="display:grid;grid-template-columns:26px minmax(0,1fr);column-gap:8px;align-items:center;min-height:44px;padding:4px 10px;border:0;border-radius:12px;background:transparent;text-align:left;{{ b.style }}">
<strong style="display:grid;place-items:center;width:26px;height:26px;border-radius:50%;font-family:var(--head);font-size:13.5px;font-weight:600;{{ b.num }}">{{ b.n }}</strong>
<span style="font-size:13.5px;font-weight:800;line-height:1.25;color:var(--ink)">{{ b.text }}</span>
</button>
</sc-for>
</nav>
</sc-if>
</div>
</div>
<section aria-label="Juego de preguntas" style="${S.col(9, `flex:none;padding:11px 12px 11px 14px;${paper('border-radius:20px;box-shadow:var(--shadow-sm)')}`)}">
<div style="${S.row(12)}">
<span aria-hidden="true" style="display:grid;place-items:center;flex:none;width:48px;height:48px;border-radius:50%;background:var(--violet-tint);border:2px solid var(--line);color:var(--violet)">${icon('ear', 24, { sw: 2.3 })}</span>
<div style="${S.col(2, 'flex:1;min-width:0')}"><span style="font-size:11px;font-weight:900;letter-spacing:.11em;color:var(--violet)">ESCUCHA · TOCA · DESCUBRE</span><h3 style="${kh(24, 'text-wrap:balance')}">{{ q }}</h3></div>
<button aria-label="Escuchar la pregunta" class="press" style="${kbtn2('min-height:46px;padding:0 16px 0 11px;font-size:15px;border-radius:16px;box-shadow:0 4px 0 var(--chunk)')}"><span style="color:var(--violet);display:grid">${icon('volume-2', 19, { sw: 2.4 })}</span>Escuchar</button>
</div>
${clip}
</section>
<div role="radiogroup" aria-label="{{ q }}" style="flex:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;padding-bottom:6px">
<sc-for list="{{ options }}" as="o" hint-placeholder-count="3">
<button role="radio" aria-checked="{{ o.pressed }}" onClick="{{ o.pick }}" class="press" style="position:relative;${S.row(11, 'min-height:94px;padding:10px 34px 10px 12px;border-width:3px;border-style:solid;border-radius:24px;color:var(--ink);text-align:left;')}{{ o.style }}">
<span style="display:grid;place-items:center;flex:none;width:52px;height:52px;border-radius:50%;border-width:2.500px;border-style:solid;{{ o.blob }}">${cara(31)}</span>
<strong style="flex:1;min-width:0;font-family:var(--head);font-size:19.5px;font-weight:600;line-height:1.14;text-wrap:balance">{{ o.text }}</strong>
<sc-if value="{{ o.idle }}" hint-placeholder-val="{{ true }}"><span aria-hidden="true" style="position:absolute;right:9px;top:9px;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--well);color:var(--ink3)">${icon('music-2', 13, { sw: 2.6 })}</span></sc-if>
<sc-if value="{{ o.picked }}" hint-placeholder-val="{{ false }}"><span aria-hidden="true" style="position:absolute;right:9px;top:9px;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--primary);color:var(--on-primary)">${icon('check', 14, { sw: 3.4 })}</span></sc-if>
<sc-if value="{{ o.ok }}" hint-placeholder-val="{{ false }}"><span aria-hidden="true" style="position:absolute;right:6px;top:6px">${estrella({ size: 32 })}</span></sc-if>
</button>
</sc-for>
</div>
<div style="position:relative;flex:none;height:68px">
<sc-if value="{{ calmBoard }}" hint-placeholder-val="{{ true }}"><div aria-hidden="true" style="position:absolute;inset:0;display:grid;place-items:center">${garabatos(330)}</div></sc-if>
<sc-if value="{{ retry }}" hint-placeholder-val="{{ false }}">
<aside role="status" style="position:absolute;left:0;right:0;top:0;${S.row(10, `padding:4px 12px 4px 6px;${paper('border-radius:20px;box-shadow:var(--shadow-sm)')}`)}">
<span style="flex:none">${lechuza({ size: 58 })}</span>
<div style="${S.row(12, 'flex:1;min-width:0;flex-wrap:wrap;row-gap:2px')}"><strong style="font-family:var(--head);font-size:16.5px;font-weight:600;line-height:1.15;color:var(--ink)">La lechuza tiene una pista</strong><span style="display:grid;place-items:center;min-height:30px;padding:0 12px;border-radius:99px;background:var(--success-tint);border:2px solid var(--success);color:var(--success);font-family:var(--head);font-size:15.5px;font-weight:600">{{ answer }}</span></div>
${round('volume-2', 'Escuchar a la lechuza', 'width:44px;height:44px')}
</aside>
</sc-if>
</div>
</div>`, { w: 700, h: 408 })
  const coach = `<div role="status" style="position:relative;z-index:3;align-self:stretch;${paper('border-radius:20px;box-shadow:var(--shadow-sm);padding:9px 9px 10px 13px')}">
<span aria-hidden="true" style="position:absolute;width:17px;height:17px;transform:rotate(45deg);background:var(--surface);left:38px;bottom:-10px;border-right:2px solid var(--line);border-bottom:2px solid var(--line)"></span>
<div style="position:relative;${S.row(8, 'align-items:flex-start')}"><div style="${S.col(2, 'flex:1;min-width:0')}"><strong style="font-family:var(--head);font-size:13.5px;font-weight:600;color:var(--violet)">Timbalito te acompaña</strong><span style="font-size:14.5px;font-weight:800;line-height:1.32;color:var(--ink);text-wrap:pretty">{{ message }}</span></div>${round('volume-2', 'Escuchar la pista', 'width:44px;height:44px')}</div>
</div>`
  const figure = `<span style="display:block;width:98px;height:106px">
<sc-if value="{{ open }}" hint-placeholder-val="{{ true }}">${timbalito({ size: 98, pose: 'hola', label: 'Tu guía Timbalito' })}</sc-if>
<sc-if value="{{ retry }}" hint-placeholder-val="{{ false }}">${timbalito({ size: 98, pose: 'triste', label: 'Timbalito, un poco triste' })}</sc-if>
<sc-if value="{{ done }}" hint-placeholder-val="{{ false }}"><span style="display:block;animation:au-jump .5s ease-in-out 4">${timbalito({ size: 98, pose: 'alegre', label: 'Timbalito salta de alegría' })}</span></sc-if>
</span>`
  const either = (a, b) => `<sc-if value="{{ done }}" hint-placeholder-val="{{ false }}">${a}</sc-if><sc-if value="{{ calm }}" hint-placeholder-val="{{ true }}">${b}</sc-if>`
  const burst = (x, size, color, delay) => `<div style="position:absolute;${x};animation:au-twinkle 1.4s ease-in-out ${delay}s infinite">${destello({ size, color })}</div>`
  const over = `<sc-if value="{{ done }}" hint-placeholder-val="{{ false }}"><div aria-hidden="true" style="position:absolute;inset:0;z-index:5;pointer-events:none;overflow:hidden">
${burst('left:216px;top:100px', 40, '#2F8F86', 0.4)}${burst('left:20px;top:268px', 56, '#F98A0C', 0)}${burst('left:240px;top:226px', 34, '#7251B1', 0.7)}
${burst('right:192px;top:32px', 38, '#7251B1', 0.2)}${burst('right:240px;top:226px', 34, '#2F8F86', 0.5)}${burst('right:16px;top:346px', 50, '#F98A0C', 0.9)}
</div></sc-if>`
  const bar = kbar(
    toolBtn('volume-2', 'Sonido de celebración activado', { kids: true, on: true, short: 'Celebración' }),
    `<sc-if value="{{ open }}" hint-placeholder-val="{{ true }}"><button onClick="{{ check }}" disabled="{{ noPick }}" class="press" style="${kbtn()}{{ checkStyle }}">${icon('sparkles', 20, { sw: 2.3 })}¡Esta es mi respuesta!</button></sc-if>
<sc-if value="{{ retry }}" hint-placeholder-val="{{ false }}"><sc-if value="{{ canSkip }}" hint-placeholder-val="{{ true }}"><button onClick="{{ skip }}" class="press" style="${kbtn2()}">Continuar a la siguiente pregunta${icon('arrow-right', 19, { sw: 2.6 })}</button></sc-if><button onClick="{{ check }}" class="press" style="${kbtn()}">${icon('sparkles', 20, { sw: 2.3 })}Probar otra vez</button></sc-if>
<sc-if value="{{ doneMore }}" hint-placeholder-val="{{ false }}"><button onClick="{{ next }}" class="press" style="${kbtn()}">Siguiente pregunta${icon('arrow-right', 20, { sw: 2.6 })}</button></sc-if>
<sc-if value="{{ doneAll }}" hint-placeholder-val="{{ false }}"><button class="press" style="${kbtn()}">Ver mi evaluación final${icon('arrow-right', 20, { sw: 2.6 })}</button></sc-if>`,
  )
  const logic = `
const QS = ${JSON.stringify(QUIZ_SONIDOS)};
const tones = ${JSON.stringify(tones)};
const preset = { 'Sin responder': [null, 'open'], 'Respuesta elegida': [0, 'open'], 'Acierto': [0, 'done'], 'Otra vez': [1, 'retry'] }[this.props.estado ?? 'Respuesta elegida'] || [0, 'open'];
const st = this.state.touched ? this.state : { idx: 2, sel: preset[0], phase: preset[1], solved: [true, true], map: false };
const idx = st.idx || 0, q = QS[idx], sel = st.sel === undefined ? null : st.sel, phase = st.phase || 'open';
const solved = (st.solved || []).slice(); if (phase === 'done') solved[idx] = true;
const set = (o) => this.setState(Object.assign({ touched: true, idx: idx, sel: sel, phase: phase, solved: solved, map: false }, o));
vals.q = q.q; vals.reto = 'Reto ' + (idx + 1) + ' de ' + QS.length;
vals.open = phase === 'open'; vals.retry = phase === 'retry'; vals.done = phase === 'done'; vals.calm = phase !== 'done'; vals.calmBoard = phase !== 'retry';
vals.options = q.options.map((text, i) => {
  const on = sel === i, ok = phase === 'done' && on, t = tones[i % tones.length];
  return {
    text: text, ok: ok, idle: !on, picked: on && !ok, pressed: on ? 'true' : 'false',
    pick: () => { if (phase !== 'done') set({ sel: i, phase: 'open' }); },
    style: 'border-color:' + (ok ? 'var(--success)' : on ? 'var(--primary)' : t.line) + ';background:' + (ok ? 'var(--success-tint)' : on ? 'var(--tint)' : 'var(--raised)') + ';box-shadow:0 5px 0 ' + (ok ? 'var(--success)' : on ? 'var(--primary-deep)' : t.line) + (phase === 'done' && !on ? ';opacity:.55' : ''),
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
const dot = (i) => i === idx ? 'background:var(--primary);color:var(--on-primary)' : solved[i] ? 'background:#8FDDAE;color:#103A25' : '';
vals.path = QS.map((x, i) => ({ n: i + 1, num: dot(i) ? dot(i) + (i === idx ? ';box-shadow:0 0 0 3px rgba(246,239,214,.55)' : '') : 'color:var(--au-chalk);box-shadow:inset 0 0 0 2px rgba(246,239,214,.5)' }));
vals.answer = q.options[q.correct];
vals.message = phase === 'done' ? '¡Lo descubriste! Vamos al siguiente reto.' : phase === 'retry' ? 'La lechuza nos ayuda. ¡Prueba con su pista!' : 'Escucha, mira y elige. ¡Yo te acompaño!';
vals.mapOpen = !!st.map; vals.mapAria = st.map ? 'true' : 'false';
vals.toggleMap = () => set({ map: !st.map });
vals.map = QS.map((x, i) => ({
  n: i + 1, text: x.q, here: i === idx ? 'step' : 'false',
  style: i === idx ? 'background:var(--tint)' : '',
  num: dot(i) || 'background:var(--well);color:var(--ink2)',
  go: () => set(solved[i] ? { idx: i, sel: x.correct, phase: 'done' } : { idx: i, sel: null, phase: 'open' }),
}));
`
  return dbScreen({
    course: SON, m: 2, c: 0, i: 3, kids: true, mini: true, doneItems: 3, comments: 0, title: 'Infantil · Son Cubano Timbal · Cuestionario en el aula',
    fit: { w: 1270, h: 614, min: 0.6 }, extraCss: AULA_CSS + aulaCorta({ w: 1270, h: 614, ratio: '235/100' }), logic: fluidCss(logic),
    props: { estado: { editor: 'enum', options: ['Sin responder', 'Respuesta elegida', 'Acierto', 'Otra vez'], default: 'Respuesta elegida', section: 'Estado' } },
    body: aula({
      ...sceneOf(2, 0), board, wall: 206, windowW: 136, figure, right: coach, over,
      lamps: `<div>${either(aplique(26, true), aplique(26, 'auto'))}</div>`, lights: either(techo(true), techo(false)),
    }),
    bar,
  })
}

// ---------- A4 · a class without content: the waiting board, and a tip open on the wall ----------
export function aulaEspera() {
  const sc = sceneOf(1, 2)
  const board = pizarra(`<div style="${S.col(8, 'align-items:center;justify-content:center;text-align:center')}">
${timbalesTiza(250)}
<strong style="${chalk(25, 'margin-top:4px')}">${sc.titulo}</strong>
<span style="max-width:30ch;font-size:15.5px;font-weight:700;line-height:1.4;color:var(--au-chalk);text-wrap:balance">El escenario está listo para el video de esta clase.</span>
</div>`, { w: 520, h: 336, pad: 16 })
  const tip = consejo({ title: 'Reloj', text: '¡Un poquito cada día! Practica de 15 a 30 minutos diarios para acercarte a tocar como un máster de la música latina.', arrow: 'left:34px', x: 'align-self:stretch' })
  return dbScreen({
    course: SON, m: 1, c: 2, kids: true, title: 'Infantil · Son Cubano Timbal · Clase sin contenido, el aula en espera',
    fit: { w: 1014, h: 686, min: 0.6 }, extraCss: AULA_CSS + aulaCorta({ w: 1014, h: 686, ratio: '19/10' }),
    body: aula({ ...sc, board, wall: 186, left: tip, leftTip: 'Reloj', boardAlign: 'center', figure: timbalito({ size: 96, pose: 'hola', label: 'Tu guía Timbalito' }) }),
    bar: actionBar({ kids: true, badge: 'clock', title: 'Aún sin contenido', detail: 'Clase 2.3 · Afinación del Timbal', buttons: sideBtn('Volver al curso', 'arrow-left', { kids: true }) + nextBtn('Siguiente lección', { kids: true }) }),
  })
}

// ---------- A5 · Timba Conga in the kids world: no classroom, the same frame, guide and transport ----------
const PUA = (cp) => String.fromCodePoint(cp)
const GLYPH = { four: PUA(0xE084), rest8: PUA(0xE4E6), head: PUA(0xE0A4), xhead: PUA(0xE0A9) }
/** The conga staff of the classic board "Conga-leccion" (a stand-in for the stored score), for the kids pane:
 *  slap = cross head, open tones, the low drum one space lower. bars: [[eighthSlot, 's' | 'o' | 'l' | 'r'], …] */
function congaStaff({ bars, perLine = 5, width = 950, sp = 11, now = null, label = 'Partitura' }) {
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
      out += `<text x="${mx + 4}" y="${y0 - sp * 0.95}" font-family="Nunito,system-ui,sans-serif" font-size="${sp * 0.9}" font-weight="800" fill="${isNow ? 'var(--primary-text)' : 'var(--ink3)'}">${n + 1}</text>`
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
        out += `<text x="${sx(k)}" y="${cy}" text-anchor="middle" font-family="Fredoka,Nunito,system-ui,sans-serif" font-size="${hot ? sp * 1.3 : k % 2 ? sp * 0.92 : sp * 1.05}" font-weight="${hot ? 700 : k % 2 ? 500 : 600}" fill="${hot ? 'var(--primary)' : k % 2 ? 'var(--ink3)' : 'var(--ink2)'}">${k % 2 === 0 ? k / 2 + 1 : 'y'}</text>`
      }
      if (isNow) {
        const px = sx(now.slot)
        out += `<line x1="${px}" x2="${px}" y1="${y0 - sp * 2.4}" y2="${y0 + sp * 4.6}" stroke="var(--primary)" stroke-width="2" stroke-linecap="round"></line><path d="M${px} ${y0 - sp * 3.1}l${sp * 0.45} ${sp * 0.5}l-${sp * 0.45} ${sp * 0.5}l-${sp * 0.45} -${sp * 0.5}z" fill="var(--primary)"></path>`
      }
    })
  })
  const h = (systems.length - 1) * sysH + top + sp * 7.1
  return `<svg role="img" aria-label="${label}" viewBox="0 ${sp * 0.2} ${width} ${h}" width="${width}" height="${Math.round(h)}" style="display:block;flex:none;max-width:100%;height:auto;color:var(--note)">${out}</svg>`
}
const TUMBAO = [[0, 's'], [1, 'r'], [2, 'o'], [3, 'o'], [4, 'l'], [5, 'r'], [6, 'o'], [7, 'o']]

export function congaLeccion() {
  const teacher = `<span style="${S.row(9)}"><span style="display:grid;place-items:center;flex:none;width:32px;height:32px;border-radius:50%;background:var(--sunken);border:2px solid var(--line);font-size:11px;font-weight:800;color:var(--ink2)">${CONGA.initials}</span><span style="font-size:14.5px;font-weight:800;color:var(--ink);white-space:nowrap">${CONGA.teacher}</span><span style="font-size:14px;font-weight:700;color:var(--ink3);white-space:nowrap">· Instructor</span></span>`
  const top = `<section aria-label="Video de la lección" style="display:grid;grid-template-columns:auto minmax(0,1fr);gap:18px;align-items:stretch;min-width:0">
${picture({ caption: 'Video de la lección', radius: 18, x: 'width:468px;align-self:start;border:2px solid var(--line)', layers: watermark() })}
<div style="${S.col(8, 'min-width:0;justify-content:space-between')}">
<div style="${S.col(7, 'min-width:0')}">
<span style="font-size:12px;font-weight:900;letter-spacing:.11em;color:var(--violet)">LECCIÓN 1 DE 3</span>
<h2 style="${kh(26, 'text-wrap:balance')}">Partes de la Tumbadora y Afinación</h2>
<div style="${S.row(12, 'flex-wrap:wrap;row-gap:6px')}">${teacher}<a href="#" class="ghost" style="${S.ghost('height:36px;padding:0 10px;font-size:14px;font-weight:800;border-radius:12px')}">${icon('message-circle', 16)}Discusión</a></div>
</div>
<div style="${S.row(12, 'align-items:flex-end')}">
<button aria-label="Corcheita: mostrar u ocultar mi consejo" aria-expanded="true" class="lift" style="display:grid;flex:none;padding:0;border:0;background:transparent;cursor:pointer">${corcheita({ size: 104, pose: 'hola', label: 'Tu guía Corcheita' })}</button>
<div role="status" style="flex:1;min-width:0;margin-bottom:14px">${bubble({ name: '¡Hola! Soy Corcheita.', text: 'Mira al maestro, escucha y practica a tu ritmo. ¡Vamos paso a paso!', tail: 'left', x: 'padding:10px 16px 12px' }).replace('font-size:17px;font-weight:800;line-height:1.35', 'font-size:15.5px;font-weight:800;line-height:1.36')}</div>
</div>
</div>
</section>`
  const score = `<section aria-label="Partitura sincronizada" style="${S.col(6, `flex:1;min-width:0;min-height:0;justify-content:space-between;padding:12px 16px 12px;${paper('background:var(--paper)')}`)}">
${scoreHeading({ title: 'Partes de la Tumbadora y Afinacion', instrument: 'Conga', tempo: '120 BPM · 4/4', kids: true })}
<div style="display:grid;justify-items:center">${congaStaff({ bars: [TUMBAO, TUMBAO, TUMBAO, TUMBAO, TUMBAO], now: { bar: 1, slot: 2 }, width: 946, sp: 12, label: 'Partitura sincronizada: compás 2 de 5' })}</div>
${scoreTools(papel, { layout: ['rows-2', 'Apilado'], x: 'padding-top:8px;border-top:2px solid var(--line2)', tail: 'margin-left:auto' })}
</section>`
  return dbScreen({
    course: CONGA, m: 0, c: 0, i: 0, kids: true, doneItems: 0, title: 'Infantil · Timba Conga · Lección con video y partitura',
    fit: { w: 1014, h: 592, min: 0.6 },
    extraCss: AULA_CSS,
    body: `<div class="au-fit" style="${S.col(12, 'min-height:0;padding:14px;background:radial-gradient(60% 70% at 0% 0%,var(--tint),transparent 62%),radial-gradient(50% 60% at 100% 20%,var(--violet-tint),transparent 64%),var(--sunken)')}">${top}${score}</div>`,
    bar: transport({ kids: true, time: '1:12', total: '5:40', pct: 21.2, playing: true, reads: [['Compás', '2 / 5'], ['Tiempo', '2']], bpm: 120, cc: false, action: { label: 'Siguiente', icon: 'arrow-right' } }),
  })
}

export const rows = ({ live }) => [{
  key: 'aula', title: 'Kids world on the instrument courses · the classroom and its guide',
  boards: [
    ['Infantil-son-leccion', 'Kids · Son · Lesson in the classroom, video and score on the blackboard', aulaLeccion()],
    ['Infantil-son-inicio', 'Kids · Son · Video exercise, start card and Timbalito speaking', aulaInicio()],
    ['Infantil-son-quiz', 'Kids · Son · Quiz in the classroom (proposed: the app draws it outside the room)', aulaQuiz(), live],
    ['Infantil-son-espera', 'Kids · Son · Class without content, the waiting board and a wall tip', aulaEspera()],
    ['Infantil-conga-leccion', 'Kids · Timba Conga · Lesson without a classroom, Corcheita as guide', congaLeccion()],
    ['Infantil-noche-son-leccion', 'Kids night · Son · Lesson in the classroom', aulaLeccion({ dark: true })],
  ],
}]
