// Son Cubano Timbal, second row: the quizzes of classes 3.1 and 3.2, the jam session and the
// states a class can be in (reading below the stage, no content yet, locked for a visitor).
// Questions, answers, descriptions and notes are the authored ones, spelling included.
import { icon, S, chunkyTone } from './kit.mjs'
import { SON, QUIZ_SONIDOS, QUIZ_PIEZAS, RITMO_SECTIONS, CASCARA } from './courses.mjs'
import { dbScreen, actionBar, emptyState, nextBtn, sideBtn, written, discussion, H, cid } from './coursekit.mjs'
import { picture, watermark, banner, percStaff, scoreHeading, scorePane, transport } from './player.mjs'

const INTRO = { m: 2, c: 0 } // class 3.1 · Introducción: El Timbal en el Son
const RITMO = { m: 2, c: 1 } // class 3.2 · Ritmo Básico del Timbal en el Son
const T31 = { 3: H('Son-quiz-audio'), 4: H('Son-quiz-piezas') }
const T32 = { 0: H('Son-leccion'), 1: H('Son-ejercicio-ver'), 3: H('Son-ejercicio-inicio'), 5: H('Son-quiz-resultados'), 6: H('Son-jam') }

// Quiz "New Quiz" of class 3.2: its four questions with the authored answers (course database).
const QUIZ_RITMO = [
  { q: 'En un compás de 4/4, ¿de cuántos compases se compone el ritmo básico de la cáscara?', type: ['list', 'Opción múltiple'], answer: '2 Compases', said: '4 Compases', why: 'El ritmo básico de la cáscara en el Son se ejecuta a lo largo de dos compases de 4/4.' },
  { q: 'El patrón básico de la cáscara puede tocarse utilizando solamente la mano derecha.', type: ['toggle-left', 'Verdadero o falso'], answer: 'Verdadero' },
  { q: '¿Este fragmento rítmico corresponde al primer o al segundo compás de la cáscara?', type: ['ear', 'Escucha y elige'], answer: 'Primer Compas' },
  { q: '¿Este fragmento rítmico corresponde al primer o al segundo compás de la cáscara?', type: ['ear', 'Escucha y elige'], answer: 'Segundo compas' },
]
const JAM_TEXT = 'Familiarizarse con el Son ayuda a los estudiantes a comprender uno de los géneros fundamentales de la música cubana y latina. Desarrolla un mayor sentido del ritmo, la clave, el fraseo y el estilo musical, al mismo tiempo que les permite reconocer patrones y tradiciones que más adelante influyeron en géneros como la salsa y otras formas de música popular latina.'
const RITMO_TEXT = {
  description: 'Esta lección presenta el ritmo básico del timbal en el Son cubano y su importancia para sostener el groove, mantener la estabilidad rítmica y conectar la percusión con el conjunto.',
  notes: [
    'En esta lección, los estudiantes aprenderán el papel fundamental del timbal en el son cubano. Aunque el timbal no formaba parte del son tradicional en sus orígenes, posteriormente se incorporó para brindar apoyo rítmico, acompañar al conjunto y crear llamadas musicales que facilitan la transición entre las distintas secciones de una canción.',
    'También conocerán el ritmo básico de cáscara en el timbal, su conexión con el catá afrocubano de la tradición de la rumba y cómo se adapta este patrón a los costados de las pailas. La lección también aborda variaciones básicas y el relleno de la mano izquierda que aporta al ritmo su carácter tradicional de son.',
  ],
}

// ---------- small shared pieces of the quiz screens ----------
const typeChip = (name, t) => `<span style="${S.row(6, 'height:24px;padding:0 10px;border-radius:99px;background:var(--tint);font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--primary-text);white-space:nowrap')}">${icon(name, 12, { sw: 2.4 })}${t}</span>`
const eyebrowLine = (t, x = '') => `<span style="${S.row(10, S.eyebrow(`white-space:nowrap;${x}`))}"><span aria-hidden="true" style="width:22px;height:2px;border-radius:2px;background:var(--primary)"></span>${t}</span>`
const kbd = (t) => `<kbd style="display:inline-grid;place-items:center;min-width:22px;height:22px;padding:0 6px;border:1px solid var(--line);border-bottom-width:2px;border-radius:6px;background:var(--raised);font:600 11px var(--body);color:var(--ink2);white-space:nowrap">${t}</kbd>`
const soundToggle = `<button aria-pressed="true" aria-label="Sonido activado" title="Sonido activado" class="ghost" style="${S.iconBtn('flex:none;width:34px;height:34px;border:1px solid var(--line);border-radius:9px;background:var(--raised)')}">${icon('volume-2', 16)}</button>`

const BOX = 'display:grid;place-items:center;width:30px;height:30px;border-radius:9px;font-family:var(--head);font-size:12px;font-weight:800;font-variant-numeric:tabular-nums;'
const BOX_STATE = {
  ok: 'background:var(--success);color:var(--surface)',
  bad: 'background:var(--danger);color:var(--surface)',
  now: 'border:1.5px solid var(--primary);background:var(--tint);color:var(--primary-text)',
  todo: 'border:1.5px solid var(--line);color:var(--ink3)',
}
/** One box of the question map: its number, or the outcome once the question was checked. */
const mapBox = (n, state, q) => `<li><a href="#" ${state === 'now' ? 'aria-current="step"' : ''} aria-label="Pregunta ${n}: ${q}" title="${n}. ${q}" class="${state === 'todo' ? 'opt' : ''}" style="${BOX}${BOX_STATE[state]}">${state === 'ok' ? icon('check', 14, { sw: 3 }) : state === 'bad' ? icon('x', 14, { sw: 3 }) : n}</a></li>`
/**
 * The question map, folded: the disclosure that opens the full list, one numbered box per
 * question (so any question is one press away) and the count of checked questions.
 */
const mapStrip = ({ total, boxes, checked, extra = '', cls = '' }) => `<nav aria-label="Mapa de preguntas" ${cls ? `class="${cls}" ` : ''}style="${S.row(12, 'flex:none;flex-wrap:wrap;row-gap:8px;min-height:50px;padding:8px 8px 8px 8px;border:1px solid var(--line2);border-radius:14px;background:var(--sunken)')}">
<button aria-expanded="false" title="Elige una pregunta para ir directamente a ella." class="ghost" style="${S.row(8, 'height:34px;padding:0 8px 0 10px;border:0;border-radius:9px;background:transparent;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--primary-text);white-space:nowrap')}">${icon('list', 14, { sw: 2.4 })}Preguntas · ${total}${icon('chevron-down', 14)}</button>
<ol style="${S.row(6, 'margin:0;padding:0;list-style:none;flex-wrap:wrap')}">${boxes}</ol>
${extra}
<span style="flex:1"></span>
<span style="${S.row(8, 'font-size:12.5px;color:var(--ink3);white-space:nowrap')}">Revisadas<strong style="font-weight:700;color:var(--ink);font-variant-numeric:tabular-nums">${checked}</strong></span>
<span aria-hidden="true" style="width:1px;height:20px;background:var(--line)"></span>
${soundToggle}
</nav>`

/** The shared clip player of the listening questions: play, level, length, metronome and count-in. */
function clipPlayer({ length = '0:03', bpm = 90 } = {}) {
  // The level meter at rest, drawn across the whole row (the app shows 16 bars that follow the sound).
  const levels = Array.from({ length: 34 }, (_, i) => Math.round(22 + Math.min(1, Math.abs(Math.sin(i * 0.83) * 0.55 + Math.sin(i * 0.27 + 0.9) * 0.3 + Math.sin(i * 2.1) * 0.15)) * 78))
  return `<div role="group" aria-label="Clip de la pregunta" class="sq-clip" style="${S.col(12, 'padding:16px 18px 14px 16px;border:1px solid var(--line2);border-radius:18px;background:var(--sunken)')}">
<div style="${S.row(14)}">
<button aria-label="Reproducir clip" title="Reproducir clip" class="press" style="display:grid;place-items:center;flex:none;width:48px;height:48px;border:0;border-radius:50%;background:linear-gradient(180deg,var(--primary-hi),var(--primary));color:var(--on-primary);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 10px 22px -8px var(--glow)">${icon('play', 20, { fill: 'currentColor', style: 'margin-left:2px' })}</button>
<div aria-hidden="true" style="${S.row(0, 'flex:1;min-width:0;height:40px;justify-content:space-between;overflow:hidden')}">${levels.map((h) => `<span style="flex:none;width:4px;height:${h}%;border-radius:99px;background:var(--gold);opacity:.62"></span>`).join('')}</div>
<span style="flex:none;font-size:13px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--ink2)">${length}</span>
</div>
<div style="${S.row(20, 'flex-wrap:wrap;row-gap:8px')}">
<label style="${S.row(8, 'font-size:13.5px;font-weight:600;color:var(--ink);white-space:nowrap')}"><input type="checkbox" checked="true" style="width:17px;height:17px;margin:0;accent-color:var(--primary)">Metrónomo</label>
<label style="${S.row(8, 'font-size:12px;font-weight:700;letter-spacing:.06em;color:var(--ink3);white-space:nowrap')}">BPM<input type="number" min="20" max="300" value="${bpm}" aria-label="Tempo del metrónomo" style="width:66px;height:32px;padding:0 8px;border:1px solid var(--line);border-radius:9px;background:var(--raised);font:700 13.5px var(--body);font-variant-numeric:tabular-nums;color:var(--ink)"></label>
</div>
<p style="${S.row(7, 'margin:0;font-size:12.5px;line-height:1.4;color:var(--ink3)')}">${icon('timer', 14)}Cuenta previa: 4 tiempos antes de escuchar.</p>
</div>`
}

/** How a "listen and choose" question works: pick, check, and what each state shows (shared with the phone board). */
export const LISTEN_STATES = ['Sin responder', 'Respuesta elegida', 'Correcta', 'Incorrecta']
export const listenLogic = (q, at) => `
const start = { 'Sin responder': [null, false], 'Respuesta elegida': [0, false], 'Correcta': [0, true], 'Incorrecta': [1, true] }[this.props.estado ?? 'Respuesta elegida'] || [0, false];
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
vals.checkedN = checked ? ${at + 1} : ${at};
vals.streak = !checked || good;
vals.streakText = good ? '${at + 1} seguidas' : '${at} seguidas';
vals.segNow = 'background:var(--' + (!checked ? 'primary' : good ? 'success' : 'danger') + ')';
vals.mapBox = !checked ? '${BOX_STATE.now}' : 'background:var(--' + (good ? 'success' : 'danger') + ');color:var(--surface)';
vals.checkStyle = sel === null ? 'opacity:.45;cursor:default;box-shadow:none' : '';
vals.check = () => { if (sel !== null) this.setState({ touched: true, sel, checked: true }); };
`

// ---------- B1 · quiz question "listen and choose" (class 3.1, Cuestionario 3; works: pick, check, continue) ----------
export function sonQuizAudio() {
  const at = 2, q = QUIZ_SONIDOS[at], total = QUIZ_SONIDOS.length
  const boxes = QUIZ_SONIDOS.map((x, i) => {
    if (i < at) return mapBox(i + 1, 'ok', x.q)
    if (i > at) return mapBox(i + 1, 'todo', x.q)
    return `<li><a href="#" aria-current="step" aria-label="Pregunta ${i + 1}: ${x.q}" title="${i + 1}. ${x.q}" style="${BOX}{{ mapBox }}"><sc-if value="{{ open }}" hint-placeholder-val="{{ true }}"><span>${i + 1}</span></sc-if><sc-if value="{{ right }}" hint-placeholder-val="{{ false }}">${icon('check', 14, { sw: 3 })}</sc-if><sc-if value="{{ wrong }}" hint-placeholder-val="{{ false }}">${icon('x', 14, { sw: 3 })}</sc-if></a></li>`
  }).join('')
  const segs = QUIZ_SONIDOS.map((_, i) => `<span style="flex:1;height:6px;border-radius:99px;${i < at ? 'background:var(--success)' : i === at ? '{{ segNow }}' : 'background:var(--line)'}"></span>`).join('')
  const question = `<div style="${S.col(22, 'flex:1.05 1 300px;min-width:0')}">
<div style="${S.row(12, 'flex-wrap:wrap;row-gap:8px')}">${eyebrowLine(`Cuestionario · Pregunta ${at + 1} de ${total}`)}${typeChip('ear', 'Escucha y elige')}</div>
<h2 style="${S.h(34, 800, 'font-size:clamp(25px,3.45cqw,34px);letter-spacing:-.03em;line-height:1.12;text-wrap:balance')}">${q.q}</h2>
<div style="${S.row(12, 'flex-wrap:wrap;row-gap:10px')}">
<div role="img" aria-label="Pregunta ${at + 1} de ${total}" style="${S.row(4, 'flex:1 1 150px;max-width:256px;min-width:0')}">${segs}</div>
<span style="font-size:13px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--ink2);white-space:nowrap">${at + 1} / ${total}</span>
<sc-if value="{{ streak }}" hint-placeholder-val="{{ true }}"><span style="${S.row(5, 'height:26px;padding:0 11px 0 8px;border-radius:99px;background:var(--tint);font-size:12px;font-weight:700;color:var(--primary-text);white-space:nowrap')}">${icon('flame', 14, { fill: 'currentColor', sw: 1.6 })}{{ streakText }}</span></sc-if>
</div>
</div>`
  const answers = `<div class="sq-col" style="${S.col(14, 'flex:1 1 340px;min-width:0')}">
${clipPlayer()}
<div role="radiogroup" aria-label="${q.q}" class="sq-tiles" style="${S.col(10)}">
<sc-for list="{{ options }}" as="o" hint-placeholder-count="3">
<button role="radio" aria-checked="{{ o.pressed }}" onClick="{{ o.pick }}" class="opt sq-tile" style="${S.row(14, 'width:100%;min-height:62px;padding:12px 16px 12px 14px;border-width:1.5px;border-style:solid;border-radius:16px;text-align:left;font-size:16px;font-weight:500;color:var(--ink);')}{{ o.style }}">
<span style="display:grid;place-items:center;flex:none;width:34px;height:34px;border-radius:10px;font-family:var(--head);font-size:13px;font-weight:800;{{ o.badge }}">{{ o.letter }}</span>
<span style="flex:1">{{ o.text }}</span>
<sc-if value="{{ o.tagged }}" hint-placeholder-val="{{ false }}"><span style="${S.row(6, 'font-size:12px;font-weight:700;white-space:nowrap;')}{{ o.tagStyle }}">{{ o.tag }}</span></sc-if>
<sc-if value="{{ o.ok }}" hint-placeholder-val="{{ false }}"><span style="color:var(--success);display:grid">${icon('circle-check', 22)}</span></sc-if>
<sc-if value="{{ o.bad }}" hint-placeholder-val="{{ false }}"><span style="color:var(--danger);display:grid">${icon('circle-x', 22)}</span></sc-if>
</button>
</sc-for>
</div>
</div>`
  const body = `<div class="lmm-scroll" style="${S.col(0, 'min-height:0;overflow:auto;padding:14px 14px 0')}">
${mapStrip({ total, boxes, checked: `{{ checkedN }} / ${total}` })}
<div class="sq-wrap" style="flex:1;min-height:0;display:flex">
<div class="sq-pad" style="flex:1;min-width:0;display:flex;flex-wrap:wrap;align-items:center;gap:26px 44px;padding:24px 28px 24px 36px">
${question}
${answers}
</div>
</div>
</div>`
  // On a short stage the clip and the three answers tighten so that no answer falls below the bar.
  const extraCss = `.sq-wrap{container:sqwrap / size}
@container sqwrap (max-height:430px){.sq-pad{padding-top:10px!important;padding-bottom:12px!important}.sq-col{gap:10px!important}.sq-clip{gap:8px!important;padding:11px 16px 10px 14px!important}.sq-tiles{gap:8px!important}.sq-tile{min-height:52px!important;padding-top:8px!important;padding-bottom:8px!important}}
`
  const msg = (tone, name, title, detail = '') => `<div style="${S.row(14, `flex:1 1 340px;min-width:0;${detail ? 'align-items:flex-start' : ''}`)}"><span style="display:grid;place-items:center;flex:none;width:36px;height:36px;border-radius:50%;background:var(--${tone});color:var(--surface)">${icon(name, 18, { sw: 3 })}</span><div style="${S.col(2, 'min-width:0')}"><strong style="font-family:var(--head);font-size:16px;font-weight:800;color:var(--${tone})">${title}</strong>${detail ? `<span style="font-size:14.5px;line-height:1.5;color:var(--ink);text-wrap:pretty">${detail}</span>` : ''}</div></div>`
  const bar = `<div>
<sc-if value="{{ open }}" hint-placeholder-val="{{ true }}">
<div style="${S.row(16, 'flex-wrap:wrap;padding:14px 14px 14px 12px;border-top:1px solid var(--line2)')}">
<a href="#" class="ghost" style="${S.ghost('height:40px;padding:0 12px')}">${icon('arrow-left', 16)}Anterior</a>
<span class="lmm-hide-sm" style="${S.row(7, 'flex:1;font-size:13px;color:var(--ink3)')}">${kbd('1')}–${kbd('3')}<span>elegir</span><span style="width:8px"></span>${kbd('↵')}<span>comprobar</span></span>
<button onClick="{{ check }}" disabled="{{ noPick }}" class="press" style="${S.chunky('height:46px;font-size:14.5px;')}{{ checkStyle }}">Comprobar respuesta</button>
</div>
</sc-if>
<sc-if value="{{ right }}" hint-placeholder-val="{{ false }}">
<div role="status" style="${S.row(16, 'flex-wrap:wrap;padding:14px 14px 14px 22px;border-top:1px solid var(--line2);background:var(--success-tint)')}">
${msg('success', 'check', '¡Correcto!')}
<a href="#" class="press" style="${chunkyTone('ok', 'height:46px;font-size:14.5px')}">Continuar${icon('arrow-right', 17)}</a>
</div>
</sc-if>
<sc-if value="{{ wrong }}" hint-placeholder-val="{{ false }}">
<div role="status" style="${S.row(16, 'flex-wrap:wrap;padding:14px 14px 14px 22px;border-top:1px solid var(--line2);background:var(--danger-tint)')}">
${msg('danger', 'x', 'No es correcto', `<strong style="font-weight:600">Respuesta correcta:</strong> ${q.options[q.correct]}`)}
<a href="#" class="press" style="${chunkyTone('bad', 'height:46px;font-size:14.5px')}">Continuar${icon('arrow-right', 17)}</a>
</div>
</sc-if>
</div>`
  const logic = listenLogic(q, at)
  return dbScreen({
    course: SON, ...INTRO, i: 3, title: 'Son Cubano Timbal · Cuestionario de escucha', hrefs: T31, body, bar, logic, extraCss,
    props: { estado: { editor: 'enum', options: ['Sin responder', 'Respuesta elegida', 'Correcta', 'Incorrecta'], default: 'Respuesta elegida', section: 'Estado' } },
    navHrefs: { nextHref: H('Son-quiz-piezas') },
  })
}

// ---------- B2 · quiz question "place the pieces" (class 3.1, Cuestionario 4) ----------
// The authored stage is a photo of the stand with a photo per piece. The canvas has no access to
// those files, so the stand and the parts are neutral vector stand-ins on the authored white stage.
const PAPER = '#F4F1EC'
const METAL = { line: '#2F343B', dark: '#565D67' }
const PZ_DEFS = `<defs>
<linearGradient id="pz-shell" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8B939D"></stop><stop offset=".2" stop-color="#E7EAEE"></stop><stop offset=".55" stop-color="#B7BEC7"></stop><stop offset="1" stop-color="#7C848E"></stop></linearGradient>
<linearGradient id="pz-tube" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6A717B"></stop><stop offset=".45" stop-color="#CDD2D8"></stop><stop offset="1" stop-color="#6A717B"></stop></linearGradient>
<linearGradient id="pz-brass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#B38D38"></stop><stop offset=".42" stop-color="#EDCF82"></stop><stop offset="1" stop-color="#A47E2C"></stop></linearGradient>
</defs>`
/** A cowbell seen from the side on a 64 x 52 grid: closed end at the left, mouth at the right. */
const bell = ({ x0, x1, h0, h1, clamp = false }) => {
  const c = 26
  return `${clamp ? `<rect x="${x0 - 8}" y="${c - 3.6}" width="9" height="7.2" rx="2" fill="url(#pz-tube)" stroke="${METAL.dark}" stroke-width="1"></rect>` : ''}<path d="M${x0} ${c - h0} L${x1} ${c - h1} Q${x1 + 3.4} ${c} ${x1} ${c + h1} L${x0} ${c + h0} Q${x0 - 2.6} ${c} ${x0} ${c - h0}Z" fill="#3B3F46" stroke="#1E2125" stroke-width="1.4" stroke-linejoin="round"></path><path d="M${x0 + 3} ${c - h0 + 2.4} L${x1 - 4} ${c - h1 + 3.6}" stroke="#fff" stroke-opacity=".3" stroke-width="2" stroke-linecap="round"></path><ellipse cx="${x1 + 0.4}" cy="${c}" rx="${Math.max(1.8, h1 * 0.19)}" ry="${h1 - 0.6}" fill="#1E2125"></ellipse>`
}
const PIECE_ART = {
  Jamblock: `<rect x="29" y="33" width="6" height="13" rx="2" fill="url(#pz-tube)"></rect><rect x="11" y="11" width="42" height="25" rx="6.5" fill="#C8563F" stroke="#7E3324" stroke-width="1.4"></rect><rect x="16.5" y="27" width="31" height="3.4" rx="1.7" fill="#7E3324"></rect><rect x="15.5" y="14.5" width="24" height="3.2" rx="1.6" fill="#fff" opacity=".24"></rect>`,
  'Campana de Cha-Cha': bell({ x0: 21, x1: 44, h0: 5.6, h1: 10.4, clamp: true }),
  Platillo: `<rect x="30.5" y="24" width="3" height="24" rx="1.5" fill="url(#pz-tube)"></rect><ellipse cx="32" cy="24" rx="26" ry="6.6" fill="url(#pz-brass)" stroke="#7D6122" stroke-width="1.2"></ellipse><ellipse cx="32" cy="22.4" rx="17" ry="3.7" fill="none" stroke="#7D6122" stroke-opacity=".45" stroke-width=".9"></ellipse><ellipse cx="32" cy="20.6" rx="6.6" ry="3" fill="#F4DFA0" stroke="#7D6122" stroke-width="1"></ellipse><circle cx="32" cy="18.3" r="1.8" fill="${METAL.dark}"></circle>`,
  'Campana de Mano': bell({ x0: 12, x1: 50, h0: 8.6, h1: 16.4 }),
  'Contra Campana': bell({ x0: 14, x1: 54, h0: 5.2, h1: 11.6, clamp: true }),
}
const thumb = (name, w = 60) => `<span style="display:grid;place-items:center;flex:none;width:${w}px;height:${Math.round(w * 0.82)}px;border-radius:10px;background:${PAPER}"><svg aria-hidden="true" width="${w - 6}" height="${Math.round((w - 6) * 52 / 64)}" viewBox="0 0 64 52" fill="none">${PIECE_ART[name]}</svg></span>`

/** The stage: the stand layer and the three pieces already placed (hembra, macho, bell post). */
const timbalStage = `<svg aria-hidden="true" viewBox="0 0 400 400" width="100%" height="100%" fill="none" style="display:block">${PZ_DEFS}
<g transform="translate(200 198) scale(.95) translate(-200 -235)">
<ellipse cx="200" cy="375" rx="98" ry="7" fill="#000" opacity=".07"></ellipse>
<path d="M200 300 L200 366" stroke="#454B54" stroke-width="6" stroke-linecap="round"></path>
<path d="M200 296 L140 370 M200 296 L260 370" stroke="${METAL.dark}" stroke-width="7" stroke-linecap="round"></path>
<path d="M170 334 L200 320 L230 334" stroke="#8A929D" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"></path>
<rect x="129" y="366" width="22" height="8" rx="4" fill="${METAL.line}"></rect><rect x="249" y="366" width="22" height="8" rx="4" fill="${METAL.line}"></rect><rect x="192" y="362" width="16" height="7" rx="3.5" fill="${METAL.line}"></rect>
<rect x="194" y="232" width="12" height="70" rx="3" fill="url(#pz-tube)"></rect>
<rect x="189" y="284" width="22" height="15" rx="4" fill="${METAL.dark}"></rect><circle cx="215" cy="291.500" r="4.200" fill="#8A929D" stroke="${METAL.line}" stroke-width="1"></circle>
<rect x="116" y="229" width="168" height="10" rx="5" fill="${METAL.dark}"></rect>
<rect x="197.500" y="96" width="5" height="138" rx="2.500" fill="url(#pz-tube)" stroke="#59606A" stroke-width=".8"></rect>
<rect x="190" y="218" width="20" height="14" rx="3.500" fill="${METAL.dark}"></rect>
<rect x="168" y="110" width="74" height="5.400" rx="2.700" fill="url(#pz-tube)" stroke="#59606A" stroke-width=".8"></rect>
<circle cx="174" cy="112.700" r="4.600" fill="${METAL.dark}"></circle><circle cx="236" cy="112.700" r="4.600" fill="${METAL.dark}"></circle>
<rect x="200" y="150" width="30" height="5" rx="2.500" fill="url(#pz-tube)" stroke="#59606A" stroke-width=".8"></rect><circle cx="227" cy="152.500" r="4.200" fill="${METAL.dark}"></circle>
<circle cx="200" cy="96" r="4" fill="${METAL.dark}"></circle>
<path d="M97 172 V226 A48 7.500 0 0 0 193 226 V172 Z" fill="url(#pz-shell)" stroke="${METAL.line}" stroke-width="1.600" stroke-linejoin="round"></path>
<ellipse cx="145" cy="172" rx="48" ry="8.200" fill="#EFE8D8" stroke="${METAL.line}" stroke-width="1.600"></ellipse>
<ellipse cx="145" cy="172" rx="42.500" ry="6.300" fill="none" stroke="#B9AE96" stroke-width="1"></ellipse>
<path d="M105 182 V202 M124 185 V205 M166 185 V205 M185 182 V202" stroke="${METAL.dark}" stroke-width="4.400" stroke-linecap="round"></path>
<path d="M207 176 V226 A43 7 0 0 0 293 226 V176 Z" fill="url(#pz-shell)" stroke="${METAL.line}" stroke-width="1.600" stroke-linejoin="round"></path>
<ellipse cx="250" cy="176" rx="43" ry="7.400" fill="#EFE8D8" stroke="${METAL.line}" stroke-width="1.600"></ellipse>
<ellipse cx="250" cy="176" rx="38" ry="5.700" fill="none" stroke="#B9AE96" stroke-width="1"></ellipse>
<path d="M214 186 V205 M232 189 V208 M268 189 V208 M286 186 V205" stroke="${METAL.dark}" stroke-width="4.400" stroke-linecap="round"></path>
</g>
</svg>`

export function sonQuizPiezas() {
  const placed = 3, total = QUIZ_PIEZAS.pieces.length
  const rest = ['Jamblock', 'Campana de Cha-Cha', 'Platillo', 'Campana de Mano', 'Contra Campana']
  const picked = 'Campana de Cha-Cha'
  const card = (name) => {
    const on = name === picked
    return `<li><button aria-pressed="${on}" class="${on ? '' : 'opt'}" style="${S.row(12, `width:100%;padding:7px 10px 7px 7px;border:1.5px solid ${on ? 'var(--gold)' : 'var(--line)'};border-radius:14px;background:var(--raised);text-align:left;box-shadow:${on ? '0 0 0 3px var(--gold-tint),0 14px 22px -14px rgba(0,0,0,.55)' : 'var(--shadow-sm)'};${on ? 'transform:translateY(-3px);' : ''}`)}">${thumb(name)}<span style="flex:1;min-width:0;font-size:13.5px;font-weight:${on ? 700 : 600};line-height:1.25;color:var(--ink)">${name.replace(/(\S+-\S+)/g, '<span style="white-space:nowrap">$1</span>')}</span><span class="pz-grip" style="display:grid;color:var(--ink3)">${icon('grip-vertical', 15)}</span></button></li>`
  }
  const tray = `<section aria-label="Piezas" style="${S.col(10, 'flex:1 1 200px;max-width:280px;min-width:0;min-height:0;padding:14px 12px 12px;border:1px solid var(--line2);border-radius:16px;background:var(--sunken)')}">
<div style="${S.col(8, 'flex:none;padding:0 4px')}">
<div style="${S.row(8, 'justify-content:space-between')}"><h3 style="${S.eyebrow('margin:0;color:var(--gold)')}">Piezas</h3><span style="font-size:12.5px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--ink2);white-space:nowrap">${placed} de ${total} colocadas</span></div>
<div role="img" aria-label="${placed} de ${total} piezas colocadas" style="${S.row(4)}">${Array.from({ length: total }, (_, i) => `<span style="flex:1;height:5px;border-radius:99px;background:${i < placed ? 'var(--gold)' : 'var(--line)'}"></span>`).join('')}</div>
</div>
<ul class="lmm-scroll" style="${S.col(7, 'flex:1;min-height:0;margin:0;padding:5px 2px 14px;list-style:none;overflow:auto;-webkit-mask-image:linear-gradient(to bottom,#000 calc(100% - 18px),transparent);mask-image:linear-gradient(to bottom,#000 calc(100% - 18px),transparent)')}">
${rest.map(card).join('\n')}
</ul>
</section>`
  const stage = `<div aria-label="Fondo del rompecabezas" role="group" style="position:relative;flex:none;width:min(100cqh,calc(100cqw - 452px));height:min(100cqh,calc(100cqw - 452px));border-radius:16px;background:${PAPER};box-shadow:inset 0 0 0 1px rgba(0,0,0,.08),var(--shadow);overflow:hidden">
${timbalStage}
<span role="status" style="position:absolute;left:50%;top:12px;transform:translateX(-50%);${S.row(7, 'height:32px;padding:0 14px 0 11px;border-radius:99px;background:rgba(20,17,14,.84);color:#fff;font-size:12.5px;font-weight:600;white-space:nowrap;box-shadow:0 10px 20px -10px rgba(0,0,0,.6)')}">${icon('hand', 14)}Toca donde va: ${picked}</span>
<button aria-pressed="false" title="Toca las piezas colocadas. Desactiva para seguir armando." class="lift" style="position:absolute;left:50%;bottom:12px;transform:translateX(-50%);${S.row(8, 'height:36px;padding:0 15px 0 12px;border:1px solid var(--line);border-radius:99px;background:var(--raised);color:var(--ink);font-size:13px;font-weight:700;white-space:nowrap;box-shadow:0 12px 22px -12px rgba(0,0,0,.6)')}">${icon('volume-x', 15)}Probar sonido · Desactivado</button>
</div>`
  const KEYS = [['A', 'Timbal grave · cáscara'], ['S', 'Timbal grave · abierto'], ['D', 'Contra campana'], ['F', 'Campana de mano'], ['G', 'Campana cha'], ['H', 'Jamblock'], ['J', 'Platillo'], ['K', 'Timbal agudo · abierto'], ['L', 'Timbal agudo · cáscara']]
  const KEYS_NOTE = 'Activa Probar sonido. Las piezas colocadas se pueden tocar con varias teclas a la vez.'
  const legend = `<aside aria-label="Teclas para tocar" style="${S.col(10, 'flex:1 1 200px;max-width:280px;min-width:0;min-height:0;padding:14px 14px 12px;border:1px solid var(--line2);border-radius:16px;background:var(--sunken)')}">
<h3 title="${KEYS_NOTE}" style="${S.row(8, 'flex:none;margin:0;font-family:var(--head);font-size:13.5px;font-weight:800;letter-spacing:-.005em;color:var(--ink)')}"><span style="display:grid;color:var(--primary-text)">${icon('keyboard', 16)}</span>Toca con el teclado</h3>
<ul class="lmm-scroll" style="${S.col(4, 'flex:1;min-height:0;max-height:330px;margin:0;padding:0;list-style:none;justify-content:space-between;overflow:auto')}">
${KEYS.map(([k, t]) => `<li style="${S.row(10, 'min-height:24px;font-size:13px;line-height:1.25;color:var(--ink2)')}">${kbd(k)}<span>${t}</span></li>`).join('\n')}
</ul>
<p class="pz-note" style="flex:none;margin:0;padding-top:10px;border-top:1px solid var(--line2);font-size:12px;line-height:1.45;color:var(--ink3)">${KEYS_NOTE}</p>
</aside>`
  const chip = typeChip('hand', 'Coloca las piezas')
  const body = `<div class="lmm-scroll pz-body" style="min-height:0;overflow:auto">
<div class="pz-in" style="${S.col(12, 'min-height:100%;padding:14px')}">
${mapStrip({ total: 1, boxes: mapBox(1, 'now', QUIZ_PIEZAS.q), checked: '0 / 1', cls: 'pz-strip', extra: `<span class="pz-short">${chip}</span>` })}
<div style="${S.col(9, 'flex:none;padding:2px 4px 0 8px')}">
<div class="pz-kicker" style="${S.row(12, 'flex-wrap:wrap;row-gap:8px')}">${eyebrowLine('Cuestionario · Pregunta 1 de 1')}${chip}<span style="flex:1"></span><div role="img" aria-label="Pregunta 1 de 1" style="${S.row(4)}"><span style="width:40px;height:6px;border-radius:99px;background:var(--primary)"></span></div><span style="font-size:13px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--ink2);white-space:nowrap;padding-right:6px">1 / 1</span></div>
<h2 style="${S.h(21, 800, 'font-size:clamp(18px,2.25cqw,21px);letter-spacing:-.02em;line-height:1.25;text-wrap:balance')}">${QUIZ_PIEZAS.q}</h2>
</div>
<div class="pz-row" style="flex:1 0 330px;min-height:0;display:flex;justify-content:center;gap:14px">
${tray}
${stage}
${legend}
</div>
</div>
</div>`
  // The stage keeps the app's minimum (320px). When the row is short the legend drops its note (it
  // stays on the heading's tooltip); on a short stage the kicker folds into the question map. A narrow
  // row drops the grip marks so the piece names keep to two lines.
  const extraCss = `.pz-body{container:pzbody / size}.pz-row{container:pzrow / size}.pz-short{display:none}
@container pzrow (max-height:400px){.pz-note{display:none!important}}
@container pzrow (max-width:860px){.pz-grip{display:none!important}}
@container pzbody (max-height:480px){.pz-kicker{display:none!important}.pz-short{display:inline-flex}.pz-in{padding:10px 14px!important;gap:8px!important}.pz-strip{min-height:44px!important;padding-top:5px!important;padding-bottom:5px!important}.pz-row{flex-basis:316px!important}}
`
  const bar = `<div style="${S.row(16, 'flex-wrap:wrap;padding:12px 14px 12px 20px;border-top:1px solid var(--line2)')}">
<span class="lmm-hide-sm" style="${S.row(7, 'flex:1;flex-wrap:wrap;row-gap:6px;font-size:13px;color:var(--ink3)')}">${kbd('Flechas')}<span>mover la pieza</span><span style="width:8px"></span>${kbd('Retroceso')}<span>devolverla a la lista</span><span style="width:8px"></span>${kbd('↵')}<span>comprobar</span></span>
<button class="press" style="${S.chunky('height:46px;font-size:14.5px')}">Comprobar respuesta</button>
</div>`
  return dbScreen({
    course: SON, ...INTRO, i: 4, title: 'Son Cubano Timbal · Cuestionario de colocar las piezas', hrefs: T31, body, bar, extraCss,
    navHrefs: { prevHref: H('Son-quiz-audio') },
  })
}

// ---------- B3 · quiz results (class 3.2, Cuestionario "New Quiz": 3 of 4) ----------
export function sonQuizResultados() {
  const right = QUIZ_RITMO.filter((x) => !x.said).length, total = QUIZ_RITMO.length
  const pct = Math.round((right / total) * 100)
  const R = 58, C = 2 * Math.PI * R
  const field = (k, v) => `<span style="${S.row(8, 'align-items:baseline')}"><span style="font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--ink2)">${k}</span>${v}</span>`
  const review = QUIZ_RITMO.map((x, i) => {
    const ok = !x.said
    return `<li style="padding:14px 18px 14px 16px;border:1px solid var(--line);border-radius:14px;background:var(--raised);box-shadow:var(--shadow-sm)">
<div style="display:grid;grid-template-columns:28px minmax(0,1fr);column-gap:14px;align-items:start">
<span style="display:grid;place-items:center;width:28px;height:28px;border-radius:9px;background:var(--${ok ? 'success' : 'danger'});color:var(--surface)">${icon(ok ? 'check' : 'x', 15, { sw: 3, label: ok ? 'Correcta' : 'Fallada' })}</span>
<div style="${S.col(8, 'min-width:0')}">
<span style="font-size:15px;font-weight:600;line-height:1.4;color:var(--ink);text-wrap:pretty">${i + 1}. ${x.q}</span>
<div style="${S.row(18, 'flex-wrap:wrap;row-gap:6px')}">${typeChip(...x.type)}${ok ? '' : field('Respondiste', `<span style="font-size:14px;font-weight:600;color:var(--danger);text-decoration:line-through">${x.said}</span>`)}${field('Respuesta', `<span style="font-size:14px;font-weight:600;color:var(--success)">${x.answer}</span>`)}</div>
${x.why ? `<p style="${S.p(13.5, 'line-height:1.55')}">${x.why}</p>` : ''}
</div></div></li>`
  }).join('\n')
  const stat = (n, t, color) => `<div style="${S.col(3, 'flex:1;align-items:center;padding:clamp(7px,2cqh,11px) 6px;border-radius:12px;background:var(--raised);border:1px solid var(--line)')}"><span style="font-family:var(--head);font-size:20px;font-weight:800;line-height:1;font-variant-numeric:tabular-nums;color:${color}">${n}</span><span style="font-size:11.5px;font-weight:500;color:var(--ink2)">${t}</span></div>`
  const chip = (t, on) => `<button aria-pressed="${on}" class="${on ? '' : 'ghost'}" style="height:30px;padding:0 12px;border:1px solid ${on ? 'var(--ink)' : 'var(--line)'};border-radius:99px;background:transparent;font-size:12.5px;font-weight:600;color:${on ? 'var(--ink)' : 'var(--ink2)'};white-space:nowrap">${t}</button>`
  // The summary stays in view while the review scrolls; on a short stage its ring and spacing shrink.
  // The review ends in a soft fade whenever more questions wait below the bar.
  const body = `<div class="lmm-scroll rs-body" style="display:flex;flex-wrap:wrap;align-items:stretch;min-height:0;overflow:auto">
<section class="rs-sum" style="${S.col(14, '--ring:clamp(104px,25cqh,156px);flex:1 1 300px;min-width:0;gap:clamp(8px,2.6cqh,14px);align-items:center;justify-content:center;text-align:center;margin:14px 0 14px 14px;padding:clamp(16px,5cqh,28px) 26px;border-radius:18px;border:1px solid var(--line2);background:radial-gradient(80% 55% at 50% 0%,var(--art-glow),transparent 72%),linear-gradient(170deg,var(--art-a),var(--art-b))')}">
<span style="${S.eyebrow('color:var(--gold)')}">Cuestionario completado</span>
<div style="position:relative;flex:none;width:var(--ring);height:var(--ring);margin:4px 0">
<svg role="img" aria-label="Puntaje: ${pct} por ciento" viewBox="0 0 156 156" style="display:block;width:100%;height:100%;filter:drop-shadow(0 10px 18px var(--glow))"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--primary-hi)"></stop><stop offset="1" stop-color="var(--primary)"></stop></linearGradient></defs><circle cx="78" cy="78" r="${R}" fill="none" stroke="var(--seg)" stroke-width="13"></circle><circle cx="78" cy="78" r="${R}" fill="none" stroke="url(#rg)" stroke-width="13" stroke-linecap="round" stroke-dasharray="${((C * right) / total).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 78 78)"></circle></svg>
<div style="position:absolute;inset:0;${S.col(0, 'align-items:center;justify-content:center')}"><span style="font-family:var(--head);font-size:calc(var(--ring) * .27);font-weight:800;letter-spacing:-.04em;line-height:1;color:var(--ink)">${pct}<span style="font-size:.48em;letter-spacing:0">%</span></span><span style="margin-top:4px;font-size:clamp(9.5px,calc(var(--ring) * .07),11px);font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--ink3)">puntaje</span></div>
</div>
<div style="${S.col(6, 'align-items:center')}"><h2 style="${S.h(28, 800, 'font-size:clamp(22px,6cqh,28px)')}">¡Buen trabajo!</h2><p style="${S.p(14.5, 'max-width:30ch;line-height:1.5')}">Le estás agarrando el ritmo.</p></div>
<p style="margin:0;font-size:14.5px;font-weight:600;color:var(--ink2)"><span style="color:var(--primary-text)">${right}</span> / ${total} correctas</p>
<div style="${S.row(8, 'width:100%;max-width:320px')}">${stat(right, 'correctas', 'var(--success)')}${stat(0, 'casi', 'var(--primary-text)')}${stat(total - right, 'falladas', 'var(--danger)')}</div>
<a href="#" class="link" style="${S.row(6, 'font-size:13.5px;font-weight:600;color:var(--primary-text)')}">${icon('award', 15)}Ver mis logros${icon('arrow-right', 14)}</a>
</section>
<section style="flex:999 1 480px;min-width:0;padding:24px 28px 0 26px">
<div style="${S.row(8, 'margin-bottom:12px;flex-wrap:wrap')}"><h2 style="${S.eyebrow('margin:0 auto 0 0;color:var(--gold)')}">Todas las preguntas, con su respuesta</h2>${chip('Todas', true)}${chip(`Falladas · ${total - right}`, false)}</div>
<ol style="${S.col(10, 'margin:0;padding:0;list-style:none')}">
${review}
</ol>
<div aria-hidden="true" style="position:sticky;bottom:0;height:32px;background:linear-gradient(to bottom,transparent,var(--surface));pointer-events:none"></div>
</section>
</div>`
  const bar = actionBar({
    badge: 'trophy', tone: 'ok', title: '¡Buen trabajo!', detail: `${right} / ${total} correctas`,
    buttons: sideBtn('Intentar de nuevo', 'rotate-ccw') + nextBtn('Continuar a la siguiente parte', { href: H('Son-jam') }),
  })
  return dbScreen({
    course: SON, ...RITMO, i: 5, doneItems: 6, doneClasses: ['3.1'], comments: 3, title: 'Son Cubano Timbal · Resultados del cuestionario', hrefs: T32, body, bar,
    extraCss: `.rs-body{container:rsbody / size}
@container rsbody (min-width:800px) and (min-height:400px){.rs-sum{position:sticky;top:14px;align-self:flex-start;height:calc(100cqh - 28px)}}
`,
    navHrefs: { nextHref: H('Son-jam') },
  })
}

/**
 * The shared transport gives its two side groups equal columns that may shrink below their content;
 * on a stage about 860px wide the tools on the right then slide over the action button. Here each
 * side keeps at least its own width (the button stays centred whenever there is room).
 */
const roomy = (html) => html.replace('grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)', 'grid-template-columns:minmax(max-content,1fr) auto minmax(max-content,1fr)')

// ---------- B4 · jam session (class 3.2): no track today, and the player once a track exists ----------
function waveform({ n = 60, played = 0, flat = false, h = 132 }) {
  let out = ''
  for (let i = 0; i < n; i++) {
    const a = Math.abs(Math.sin(i * 0.9) * 0.5 + Math.sin(i * 0.31 + 1.2) * 0.34 + Math.sin(i * 2.3) * 0.16)
    const pc = flat ? 0 : Math.round(12 + Math.min(1, a) * 88)
    out += `<span style="flex:1;max-width:9px;height:${flat ? '3px' : pc + '%'};border-radius:99px;background:${flat ? 'var(--line)' : i < played ? 'var(--primary)' : 'var(--seg)'}"></span>`
  }
  return `<div aria-hidden="true" style="${S.row(0, `justify-content:space-between;gap:3px;height:${h}px`)}">${out}</div>`
}

export function sonJam() {
  const deck = 'position:absolute;inset:0;border-radius:18px;border:1px solid var(--line2);background:radial-gradient(70% 55% at 86% 0%,var(--art-glow),transparent 72%),linear-gradient(165deg,var(--art-a),var(--art-b));overflow:hidden;'
  const badge = (t) => `<span style="display:inline-flex;align-items:center;height:28px;padding:0 12px;border:1px solid var(--line);border-radius:99px;font-size:13px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--ink);white-space:nowrap">${t}</span>`
  const empty = `<div style="${deck}${S.col(22, 'justify-content:center;padding:30px 34px')}">
<div style="${S.col(14, 'align-items:center;text-align:center')}">
<span style="display:grid;place-items:center;width:64px;height:64px;border-radius:20px;background:var(--raised);border:1px solid var(--line);color:var(--ink3);box-shadow:var(--shadow-sm)">${icon('audio-lines', 28, { sw: 1.8 })}</span>
<p style="${S.h(19, 800, 'max-width:22ch;line-height:1.25;letter-spacing:-.015em;text-wrap:balance')}">La pista de esta sesión aún no está disponible</p>
</div>
${waveform({ flat: true, h: 28 })}
</div>`
  const playing = `<div style="${deck}${S.col(0, 'justify-content:space-between;padding:26px 30px 24px')}">
<div style="${S.row(12)}"><span style="display:grid;place-items:center;flex:none;width:40px;height:40px;border-radius:12px;background:linear-gradient(180deg,var(--primary-hi),var(--primary));color:var(--on-primary);box-shadow:0 10px 20px -10px var(--glow)">${icon('audio-lines', 20)}</span><span style="${S.col(2, 'min-width:0')}"><span style="${S.eyebrow('font-size:10.5px')}">Pista de la sesión</span><span style="font-size:14px;font-weight:600;color:var(--ink)">Toca junto con la banda</span></span></div>
<div style="position:relative">
${waveform({ played: 20 })}
<span aria-hidden="true" style="position:absolute;left:33.3%;top:-10px;bottom:-10px;width:2px;border-radius:2px;background:var(--primary);box-shadow:0 0 12px var(--glow)"></span>
</div>
<div style="${S.row(8, 'align-items:baseline;padding-right:22%')}"><span style="font-family:var(--head);font-size:30px;font-weight:800;letter-spacing:-.02em;line-height:1;font-variant-numeric:tabular-nums;color:var(--ink)">1:12</span><span style="font-size:14px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--ink3)">/ 3:40</span></div>
${watermark('right:30px;bottom:22px;width:20%')}
</div>`
  // Spacing and type follow the height of the stage (cqh), so the text also fits above the transport.
  const body = `<div class="lmm-scroll jm-body" style="display:flex;flex-wrap:wrap;align-items:stretch;min-height:0;overflow:auto">
<div style="${S.col(0, 'flex:1 1 360px;min-width:0;justify-content:center;padding:clamp(16px,5cqh,36px) 34px clamp(16px,4.8cqh,34px) 50px')}">
<span style="${S.row(10, S.eyebrow())}"><span style="display:grid;place-items:center;width:28px;height:28px;border-radius:9px;background:var(--tint);color:var(--primary-text)">${icon('music', 15, { sw: 2.2 })}</span>Jam Session</span>
<h2 style="${S.h(40, 800, 'margin-top:clamp(10px,2.6cqh,16px);font-size:clamp(26px,min(3.9cqw,7.4cqh),40px);letter-spacing:-.032em;line-height:1.06;text-wrap:balance')}">Conociendo el Genero</h2>
<sc-if value="{{ conPista }}" hint-placeholder-val="{{ false }}"><div style="${S.row(8, 'margin-top:clamp(10px,2.8cqh,18px);flex-wrap:wrap')}">${badge('BPM: 120')}${badge('Tonalidad: Do mayor')}<span style="${S.row(6, 'font-size:12.5px;color:var(--ink3);white-space:nowrap')}">${icon('info', 14)}Valores de ejemplo</span></div></sc-if>
<p style="${S.p(15.5, 'margin-top:clamp(10px,2.8cqh,18px);max-width:54ch;font-size:clamp(14.5px,3.3cqh,15.5px);line-height:clamp(22.5px,5cqh,26px)')}">${JAM_TEXT}</p>
</div>
<div style="position:relative;flex:1.15 1 400px;min-width:0;min-height:300px;margin:14px 14px 14px 0">
<sc-if value="{{ sinPista }}" hint-placeholder-val="{{ true }}">${empty}</sc-if>
<sc-if value="{{ conPista }}" hint-placeholder-val="{{ false }}">${playing}</sc-if>
</div>
</div>`
  const bar = `<div>
<sc-if value="{{ sinPista }}" hint-placeholder-val="{{ true }}">${actionBar({ prev: true, progress: 6 / 7, title: 'Lección en progreso', detail: '6 de 7 partes completadas', buttons: nextBtn('Siguiente lección') })}</sc-if>
<sc-if value="{{ conPista }}" hint-placeholder-val="{{ false }}">${roomy(transport({ time: '1:12', total: '3:40', pct: 32.7, playing: true, metronome: false, bpm: 120, cc: false, aria: 'Posición de la pista', action: { label: 'Siguiente lección', icon: 'arrow-right' } })).replace('Volumen del video', 'Volumen de la pista')}</sc-if>
</div>`
  const logic = `
const con = (this.props.estado ?? 'Sin pista (hoy)') === 'Con pista de audio';
vals.conPista = con; vals.sinPista = !con;
`
  return dbScreen({
    course: SON, ...RITMO, i: 6, doneClasses: ['3.1'], comments: 3, title: 'Son Cubano Timbal · Jam Session', hrefs: T32, body, bar, logic,
    extraCss: '.jm-body{container:jmbody / size}',
    props: { estado: { editor: 'enum', options: ['Sin pista (hoy)', 'Con pista de audio'], default: 'Sin pista (hoy)', section: 'Estado' } },
    navHrefs: { prevHref: H('Son-quiz-resultados') },
  })
}

// ---------- B5 · what follows the stage: description, notes and the class discussion (class 3.2, Lección) ----------
export function sonNotas() {
  const bars = Array.from({ length: 8 }, (_, i) => CASCARA[i % 2])
  const body = `<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;min-height:0;padding:12px">
<section aria-label="Video de la lección" style="min-width:0;min-height:0">${picture({ caption: 'Video de la lección', layers: banner({ title: 'RITMO BÁSICO', label: '"LA CÁSCARA"' }) + watermark('bottom:22%') })}</section>
${scorePane({ title: 'Ritmo Basico de la Cascara en el Son', meta: '8 compases · 4/4 · 120 BPM', heading: scoreHeading({ title: 'Ritmo Basico de la Cascara en el Son', instrument: 'Cáscara timbal' }), staff: percStaff({ bars, perLine: 2, width: 452, sp: 11, label: 'Partitura sincronizada: ritmo básico de la cáscara' }) })}
</div>`
  // Sample conversation: invented first names, and the instructor badge on a generic team account.
  const threads = [
    { who: 'Lucía', initials: 'LU', when: 'hace 2 días', likes: 2, mine: true, text: 'Me costó unir los dos compases a 120 BPM. ¿Conviene practicar más lento primero?', replies: [
      { who: 'Equipo LMM', initials: 'LM', when: 'hace 1 día', teacher: true, likes: 1, text: 'Sí. Baja el tempo desde el metrónomo de la barra de reproducción y súbelo poco a poco cuando el patrón salga parejo.' },
    ] },
    { who: 'Mateo', initials: 'MA', when: 'hace 5 h', text: 'La partitura sincronizada ayuda mucho para ver dónde cae cada golpe.' },
  ]
  const under = `<div style="flex:none;display:flex;flex-wrap:wrap;align-items:flex-start;gap:16px">
<div style="flex:1.3 1 420px;min-width:0;display:flex">${written(RITMO_TEXT).replace('flex:none;', 'flex:1;min-width:0;')}</div>
<div style="flex:1 1 340px;min-width:0;display:flex">${discussion({ count: 3, threads }).replace('flex:none;', 'flex:1;min-width:0;')}</div>
</div>`
  return dbScreen({
    course: SON, ...RITMO, i: 0, doneItems: 0, doneClasses: ['3.1'], comments: 3, title: 'Son Cubano Timbal · Notas y discusión bajo la lección', hrefs: T32, body,
    bar: roomy(transport({ time: '2:22', total: '7:20', pct: 32.3, sections: RITMO_SECTIONS, bpm: 120, action: { label: 'Siguiente', icon: 'arrow-right', href: H('Son-ejercicio-ver') }, clips: 2 })),
    under, underScroll: 0.01, extraCss: '.lmm-under{container-type:size}', stageStyle: 'margin-top:calc(114px - 100cqh);',
    navHrefs: { nextHref: H('Son-ejercicio-ver') },
  })
}

// ---------- B6 · a class that has no activities yet (class 2.3) ----------
export function sonClaseVacia() {
  const next = `<a href="${H('Son-quiz-audio')}" class="lift" style="${S.row(14, 'width:min(100%,430px);margin-top:26px;padding:12px 14px 12px 12px;border:1px solid var(--line);border-radius:16px;background:var(--raised);text-align:left;box-shadow:var(--shadow-sm)')}">
<span style="display:grid;place-items:center;flex:none;width:44px;height:44px;border-radius:12px;background:var(--tint);font-family:var(--head);font-size:13.5px;font-weight:800;font-variant-numeric:tabular-nums;color:var(--primary-text)">3.1</span>
<span style="${S.col(3, 'flex:1;min-width:0')}"><span style="${S.eyebrow('font-size:10.5px')}">Siguiente clase con contenido</span><span style="font-size:14.5px;font-weight:600;line-height:1.3;color:var(--ink)">Introducción: El Timbal en el Son</span><span style="font-size:12.5px;color:var(--ink2)">Módulo 3 · Lección y 4 cuestionarios</span></span>
<span style="display:grid;color:var(--ink3)">${icon('chevron-right', 18)}</span></a>`
  const body = emptyState({
    name: 'clock', eyebrow: 'Clase 2.3 · Curso básico técnico', title: 'Esta clase se está preparando',
    text: 'Aún no hay contenido disponible para esta clase.', actions: '',
    x: 'align-content:center;',
  }).replace('</div></div>', `${next}
<a href="#" class="ghost" style="${S.ghost('margin-top:14px;height:34px;font-size:13px')}">${icon('message-circle', 15)}La discusión de la clase está más abajo${icon('chevron-down', 15)}</a>
</div></div>`)
  return dbScreen({
    course: SON, m: 1, c: 2, title: 'Son Cubano Timbal · Clase sin contenido', body,
    bar: actionBar({ badge: 'clock', title: 'Aún sin contenido', detail: 'Clase 2.3 · Afinación del Timbal', buttons: sideBtn('Volver al curso', 'arrow-left') + nextBtn('Siguiente lección') }),
    under: discussion({ count: 0 }),
  })
}

// ---------- B6b · the first class of the course: its lesson has no video and no text yet (class 1.1) ----------
// The app draws an empty grey 16:9 card here. The frame says what is missing and where to go next.
export function sonLeccionVacia() {
  const art = `<span style="position:relative;display:grid;place-items:center;width:264px;height:148px;border-radius:22px;background:var(--sunken);border:1px solid var(--line2)">
<svg aria-hidden="true" width="216" height="104" viewBox="0 0 216 104" fill="none">
<rect x="33" y="5" width="150" height="84" rx="12" stroke="var(--ink3)" stroke-width="1.5" stroke-dasharray="5 4"></rect>
<circle cx="108" cy="47" r="19" stroke="var(--ink2)" stroke-width="1.5"></circle><path d="M102.5 38.5v17l14-8.5z" fill="var(--ink2)"></path>
<path d="M33 99H125M135 99H163" stroke="var(--ink3)" stroke-opacity=".7" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 7"></path>
</svg><span aria-hidden="true" style="position:absolute;right:-13px;top:-13px;display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:var(--tint);border:3px solid var(--surface);color:var(--primary-text)">${icon('hourglass', 16, { sw: 2.2 })}</span></span>`
  return dbScreen({
    course: SON, m: 0, c: 0, i: 0, title: 'Son Cubano Timbal · Lección sin video ni texto', doneItems: 0,
    body: emptyState({
      art, eyebrow: 'Lección', title: 'Esta lección aún no está lista',
      text: 'Todavía no tiene video ni texto. Puedes pasar a la siguiente clase.',
      x: 'background:radial-gradient(46% 56% at 50% 44%,var(--tint),transparent 74%)',
    }),
    bar: actionBar({ badge: 'clock', title: 'Lección en progreso', detail: '0 de 1 parte completada', progress: 0, buttons: nextBtn('Siguiente lección', { href: H('Son-clase-vacia') }) }),
    navHrefs: { nextHref: H('Son-clase-vacia') },
    under: discussion({ count: 0 }),
  })
}

// ---------- B7 · a paid class as a visitor without a subscription sees it (class 3.1) ----------
export function sonClaseBloqueada() {
  // The visitor's client receives no activity of a paid class, so the class arrives without items.
  const visitor = { ...SON, modules: SON.modules.map((mod, mi) => (mi !== INTRO.m ? mod : { ...mod, classes: mod.classes.map((c, ci) => (ci !== INTRO.c ? c : { ...c, items: [] })) })) }
  const lockedIds = SON.modules.flatMap((mod, mi) => mod.classes.map((_, ci) => cid(mi, ci)))
  const includes = (name, t) => `<span style="${S.row(8, 'height:34px;padding:0 14px 0 11px;border:1px solid var(--line2);border-radius:99px;background:var(--sunken);font-size:13px;font-weight:600;color:var(--ink2);white-space:nowrap')}">${icon(name, 15)}${t}</span>`
  const art = `<span style="display:grid;place-items:center;width:92px;height:92px;border-radius:50%;background:var(--tint);box-shadow:inset 0 0 0 1px var(--tint2),0 0 0 10px color-mix(in srgb,var(--tint) 55%,transparent);color:var(--primary-text)">${icon('lock', 34, { sw: 1.8 })}</span>`
  const body = emptyState({
    art, eyebrow: 'Clase 3.1 · Con suscripción', title: 'Esta lección está bloqueada',
    text: 'Suscríbete para desbloquear esta lección y obtener acceso a todos los videos, pistas de acompañamiento y partituras interactivas.',
    actions: includes('video', 'Videos') + includes('audio-lines', 'Pistas de acompañamiento') + includes('music', 'Partituras interactivas'),
  }).replace('margin-top:20px', 'margin-top:30px')
  const bar = actionBar({
    badge: 'lock', title: 'Esta lección está bloqueada',
    buttons: sideBtn('Volver al curso', 'arrow-left') + `<a href="#" class="press" style="${S.chunky('height:46px;font-size:14.5px')}">${icon('lock', 16)}Suscríbete para desbloquear</a>`,
  })
  return dbScreen({ course: visitor, ...INTRO, title: 'Son Cubano Timbal · Clase bloqueada', lockedIds, tabless: true, body, bar })
}

// ---------- the row ----------
