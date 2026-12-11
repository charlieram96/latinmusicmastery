// Phone screens (390 × 844). The same parts as the desktop frame, restacked: nothing is removed.
// The stage keeps its card; tools lose their labels (they keep them for assistive tech); the class menu becomes a sheet.
import { icon, S } from './kit.mjs'
import { page, tabs, sidebar } from './frame.mjs'
import { NOTES, NOTE_COLORS } from './data.mjs'
import { corcheita, cofre, cara } from './kidsart.mjs'
import { kh, kp, tag, kbtn, paper, bubble, scene } from './kidskit.mjs'

const INK = '#283852'

const T11 = [
  { label: 'Lección', kind: 'lesson' }, { label: 'Ejercicio 1', kind: 'exercise' }, { label: 'Ejercicio 2', kind: 'exercise' },
  { label: 'Ejercicio 3', kind: 'exercise' }, { label: 'Ejercicio 4', kind: 'exercise' }, { label: 'Quiz', kind: 'quiz' },
]

/**
 * The phone frame. tabScroll = how far the tab strip is shown scrolled (the app scrolls the active
 * tab into view); nav.prevFull / nav.nextFull = the complete destination for assistive tech when
 * the visible text is the short one; more = what the "more" button also holds on this screen.
 */
export function phone({ kids = false, moduleLine, classId, classTitle, tabList = T11, active = 0, body, bar, nav, overlay = '', tabScroll = 0, more = '' }) {
  const dots = Array.from({ length: nav.steps }, (_, i) => `<span style="width:${i === nav.step ? 16 : 5}px;height:5px;border-radius:99px;background:${i === nav.step ? 'var(--primary)' : i < nav.step ? 'var(--success)' : 'var(--line)'}"></span>`).join('')
  return `<div style="position:relative;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;width:390px;height:844px;background:radial-gradient(520px 300px at 90% -10%,var(--ambient),transparent 66%),var(--bg);overflow:hidden">
<header data-course-lesson-header style="${S.row(8, 'min-height:70px;padding:8px 8px 8px 10px')}">
<button aria-label="Abrir el menú de clases" class="ghost" style="${S.iconBtn(`flex:none;width:44px;height:44px;border:${kids ? 2 : 1}px solid var(--line);border-radius:${kids ? '50%' : '13px'};background:var(--surface);color:var(--ink)`)}">${icon('list', 20)}</button>
<div style="${S.col(2, 'flex:1;min-width:0')}">
<span style="font-size:11.5px;font-weight:${kids ? 800 : 500};color:var(--ink3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${moduleLine}</span>
<h1 style="${S.row(7, 'margin:0;min-width:0;align-items:flex-start')}"><span style="flex:none;display:grid;place-items:center;height:20px;padding:0 7px;border-radius:${kids ? 99 : 7}px;background:var(--tint);color:var(--primary-text);font-family:var(--head);font-size:11px;font-weight:${kids ? 700 : 800}">${classId}</span><span style="${S.h(kids ? 16 : 15, kids ? 600 : 800, 'line-height:1.22;text-wrap:balance;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden')}">${classTitle}</span></h1>
</div>
<button aria-label="Escuchar la nota de referencia Do4" style="${S.row(5, 'flex:none;height:40px;padding:0 11px 0 9px;border:1px solid var(--gold-line);border-radius:99px;background:var(--gold-tint);color:var(--gold);font-size:12.5px;font-weight:700')}">${icon('star', 14, { fill: 'currentColor' })}Do4</button>
<button aria-label="Más opciones: ${more}mundo clásico o infantil, idioma, día o noche, pantalla completa y editor" class="ghost" style="${S.iconBtn('flex:none;width:38px;height:44px')}">${icon('ellipsis', 20)}</button>
</header>
<main class="lmm-stage" style="margin:0 8px;border-radius:${kids ? 26 : 22}px">
${tabScroll ? `<div data-shown-scrolled style="min-width:0;overflow:hidden"><div style="width:calc(100% + ${tabScroll}px);margin-left:-${tabScroll}px">${tabs(tabList, active, { kids, phone: true })}</div></div>` : tabs(tabList, active, { kids, phone: true })}
${body}
${bar}
</main>
<nav aria-label="Navegación del curso" style="display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr) auto;align-items:center;gap:6px;height:56px;padding:0 4px 0 8px">
<a href="#" aria-label="Anterior: ${nav.prevFull ?? nav.prev}" class="ghost" style="${S.row(3, `justify-self:start;min-width:0;max-width:100%;height:40px;padding:0 10px 0 4px;border-radius:${kids ? 99 : 10}px;font-size:13px;font-weight:${kids ? 800 : 600};color:var(--ink2)`)}">${icon('chevron-left', 16)}<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${nav.prev}</span>${nav.prevTail ? `<span style="flex:none">${nav.prevTail}</span>` : ''}</a>
<div aria-current="step" style="${S.col(5, 'align-items:center')}"><span style="font-family:var(--head);font-size:${kids ? 14.5 : 13}px;font-weight:${kids ? 600 : 800};color:var(--ink)">${nav.current}</span><span aria-hidden="true" style="${S.row(3)}">${dots}</span></div>
<a href="${nav.nextHref ?? '#'}" aria-label="Siguiente: ${nav.nextFull ?? nav.next}" style="${S.row(3, `justify-self:end;min-width:0;max-width:100%;height:40px;padding:0 6px 0 13px;border-radius:${kids ? 99 : 10}px;background:var(--tint);font-size:13px;font-weight:${kids ? 800 : 700};color:var(--primary-text)`)}"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${nav.next}</span>${nav.nextTail ? `<span style="flex:none">${nav.nextTail}</span>` : ''}${icon('chevron-right', 16)}</a>
<button class="ghost" aria-label="Ocultar la barra de navegación" style="${S.iconBtn('width:34px;height:40px')}">${icon('panel-bottom-close', 17)}</button>
</nav>
${overlay}
</div>`
}

/** The lesson bar on a phone: the same tools, as icons, and the pager. */
function phoneBar({ p, total, kids = false, first = false }) {
  const tool = (name, label) => `<button class="ghost" aria-label="${label}" style="${S.iconBtn(`width:${kids ? 44 : 42}px;height:44px;border-radius:${kids ? 14 : 12}px`)}">${icon(name, 20, { sw: kids ? 2.2 : 2 })}</button>`
  const tools = kids
    ? `${tool('headphones', 'Escuchar la narración')}${tool('pause', 'Pausar animaciones')}${tool('ellipsis', 'Más herramientas: metrónomo, ajustes de sonido y ajustes de la lección')}`
    : `${tool('metronome', 'Metrónomo')}${tool('headphones', 'Escuchar la narración')}${tool('sliders-horizontal', 'Ajustes de sonido')}${tool('settings-2', 'Ajustes de la lección')}`
  const r = kids ? 16 : 11
  return `<div style="${S.row(6, `justify-content:space-between;padding:8px 10px;border-top:${kids ? 2 : 1}px solid var(--line2);background:var(--surface)`)}">
<div role="toolbar" aria-label="Herramientas de la lección" style="${S.row(0)}">${tools}</div>
<div style="${S.row(6)}">
<button aria-label="Página anterior" ${first ? 'disabled="true"' : ''} class="${first ? '' : 'lift'}" style="${S.btn(`width:44px;height:44px;padding:0;border-radius:${r}px;${first ? 'color:var(--ink3);background:transparent;box-shadow:none;border-color:var(--line2);cursor:default;' : ''}`)}">${icon('chevron-left', 18)}</button>
<button aria-haspopup="listbox" aria-label="Página ${p} de ${total}. Abrir el índice de páginas" class="ghost" style="${S.row(4, `height:44px;padding:0 8px;border:0;border-radius:${r}px;background:transparent;font-size:${kids ? 15 : 14}px;font-weight:${kids ? 800 : 700};color:var(--ink);font-variant-numeric:tabular-nums;white-space:nowrap`)}">${p} / ${total}${icon('chevron-down', 14)}</button>
<button aria-label="Página siguiente" class="press" style="${S.primary(`width:54px;height:44px;padding:0;border-radius:${r}px;${kids ? 'box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 4px 0 var(--primary-deep);' : ''}`)}">${icon('chevron-right', 20, { sw: 2.4 })}</button>
</div></div>`
}

const eyebrowLine = (t) => `<span style="${S.row(10, S.eyebrow())}"><span aria-hidden="true" style="width:22px;height:2px;border-radius:2px;background:var(--primary)"></span>${t}</span>`
const eq = `<span aria-hidden="true" style="${S.row(2, 'align-items:flex-end;height:10px')}">${[0, 0.25, 0.5].map((d) => `<span style="width:2.5px;height:10px;border-radius:2px;background:currentColor;transform-origin:bottom;animation:lmm-bars .9s ${d}s ease-in-out infinite"></span>`).join('')}</span>`

function lessonContent() {
  const tiles = NOTES.map((n, i) => {
    const on = i === 4
    return `<button aria-pressed="${on}" aria-label="${n.es}, ${n.en}${i === 7 ? ' agudo' : ''}" style="position:relative;${S.col(6, `align-items:center;justify-content:center;height:76px;border:${on ? 2 : 1}px solid ${on ? 'var(--primary)' : 'var(--line)'};border-radius:14px;background:${on ? 'var(--tint)' : 'var(--raised)'};box-shadow:${on ? '0 12px 22px -14px var(--glow)' : 'var(--shadow-sm)'}`)}"><span style="font-family:var(--head);font-size:20px;font-weight:800;letter-spacing:-.02em;line-height:1;color:var(--ink)">${n.es}</span><span style="${S.row(5, `justify-content:center;min-width:28px;height:20px;padding:0 7px;border-radius:99px;background:${on ? 'var(--primary)' : 'var(--sunken)'};color:${on ? 'var(--on-primary)' : 'var(--ink2)'};font-size:11.5px;font-weight:700`)}">${n.en}${on ? eq : ''}</span></button>`
  }).join('')
  return `<div class="lmm-scroll" style="${S.col(16, 'min-height:0;overflow:auto;padding:24px 18px 22px')}">
${eyebrowLine('Página 5 de 7')}
<h2 style="${S.h(28, 800, 'letter-spacing:-.03em;text-wrap:balance')}">Un sonido, dos nombres</h2>
<p style="${S.p(16, 'color:var(--ink);line-height:1.58')}">En la notación alfabética internacional, las letras C, D, E, F, G, A y B corresponden a Do, Re, Mi, Fa, Sol, La y Si. Pulsa una pareja: ambos nombres señalan la misma altura.</p>
<div style="${S.col(12, 'padding:14px 12px 12px;border-radius:18px;border:1px solid var(--line2);background:radial-gradient(70% 60% at 85% 0%,var(--art-glow),transparent 70%),linear-gradient(165deg,var(--art-a),var(--art-b))')}">
<div style="${S.row(10, 'justify-content:space-between;padding:0 4px')}"><span style="${S.eyebrow('font-size:10.5px')}">Pulsa una pareja</span><span style="${S.row(5, 'font-size:12px;font-weight:600;color:var(--ink2)')}">${icon('volume-2', 13)}Sonido digital</span></div>
<div role="group" aria-label="Parejas de nombres de notas" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px">${tiles}</div>
</div>
<div style="${S.row(12, 'align-items:flex-start;padding:14px 16px;border-radius:14px;background:var(--sunken);border:1px solid var(--line2)')}">
<span style="display:grid;place-items:center;flex:none;width:32px;height:32px;border-radius:10px;background:var(--raised);border:1px solid var(--line);color:var(--ink2)">${icon('info', 16)}</span>
<div style="${S.col(4)}"><h3 style="${S.h(15, 700, 'letter-spacing:-.01em;line-height:1.3')}">Una nota no es un acorde</h3><p style="${S.p(14, 'line-height:1.55')}">La letra C puede nombrar la nota Do. En un cifrado de acordes, C indica Do mayor y Cm, Do menor.</p></div>
</div>
</div>`
}

const CLASSIC = { moduleLine: 'Solfeo Aplicado · Módulo 1', classId: '1.1', classTitle: 'Origen y nombres de las notas', nav: { prev: 'Inicio del módulo', current: 'Lección', next: 'Ejercicio 1', steps: 6, step: 0 } }

export function movilLeccion({ dark = true } = {}) {
  return page({ title: 'Móvil · Lección', dark, w: 390, h: 844, fixed: true, body: phone({ ...CLASSIC, body: lessonContent(), bar: phoneBar({ p: 5, total: 7 }) }) })
}

export function movilMenu({ dark = true } = {}) {
  const overlay = `<div style="position:absolute;inset:0;background:rgba(6,5,4,.62)"></div>
<div style="position:absolute;left:0;top:0;bottom:0;width:338px;border-radius:0 26px 26px 0;overflow:hidden;box-shadow:0 0 60px rgba(0,0,0,.5);border-right:1px solid var(--line)">
${sidebar({ activeId: '1.1', doneIds: [], act: { done: 0, at: 0, total: 6, label: 'Lección' }, standalone: true })}
</div>
<button aria-label="Cerrar el menú de clases" style="position:absolute;right:6px;top:10px;display:grid;place-items:center;width:40px;height:40px;border:1px solid rgba(255,255,255,.22);border-radius:50%;background:rgba(20,17,15,.8);color:#F4EFE9">${icon('x', 18)}</button>`
  return page({ title: 'Móvil · Menú de clases', dark, w: 390, h: 844, fixed: true, body: phone({ ...CLASSIC, body: lessonContent(), bar: phoneBar({ p: 5, total: 7 }), overlay }) })
}

export function movilInfantil({ dark = false } = {}) {
  const SW = 39, GAP = 5
  const steps = NOTES.map((n, i) => {
    const c = NOTE_COLORS[i % 7], on = i === 2, h = 78 + i * 15
    return `<div style="position:relative;flex:none;width:${SW}px;${S.col(0, 'align-items:center')}">
${on ? `<div style="margin:0 -12px -8px">${corcheita({ size: 62, pose: 'alegre', label: 'Corcheita' })}</div>
<div style="position:absolute;left:-52px;bottom:${h + 64}px;width:214px">${bubble({ text: 'Mi viene después de Re. ¡Toca Mi y escúchala!', tail: 'down', x: 'padding:9px 13px 11px' })}</div>` : ''}
<button aria-label="Escuchar ${n.es}${i === 7 ? ', más agudo' : ''}" aria-pressed="${on}" class="press" style="${S.col(5, `align-items:center;justify-content:flex-start;width:100%;height:${h}px;padding:9px 0 0;border:2.5px solid ${c.line};border-bottom:0;border-radius:15px 15px 0 0;background:linear-gradient(180deg,${c.fill} 0 62%,${c.fill}CC);color:${INK};${on ? 'box-shadow:0 0 0 3px var(--surface),0 0 0 6px var(--primary)' : ''}`)}">
${cara(22)}
<span style="font-family:var(--head);font-size:${n.es.length > 2 ? 15 : 17}px;font-weight:600;line-height:1">${n.es}</span>
<span style="display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.7);color:${INK}">${icon(on ? 'audio-lines' : i === 7 ? 'arrow-up' : 'volume-2', 12, { sw: 2.8 })}</span>
</button></div>`
  }).join('\n')
  const body = scene(`
<div style="position:relative;${S.col(0, 'min-height:100%;padding:16px 14px 0')}">
<div style="${S.col(7, 'align-items:flex-start')}">
${tag('Descubre jugando', 'height:26px;padding:0 11px;font-size:10.5px')}
<h2 style="${kh(29, 'margin-top:2px;max-width:270px')}">¡Conoce a las notas!</h2>
<p style="${kp(15.5, 'color:var(--ink);max-width:31ch')}">Toca cada escalón. Después de Si llega otro Do, más agudo.</p>
</div>
<button class="press" style="${kbtn('align-self:stretch;min-height:52px;margin-top:14px;padding:0 16px;font-size:17px;border-radius:18px')}">${icon('play', 16, { fill: 'currentColor' })}Escuchar Do–Do y regreso</button>
<button aria-expanded="false" class="press" style="${S.row(10, `margin-top:12px;padding:7px 12px 7px 9px;text-align:left;${paper('border-radius:18px;box-shadow:var(--shadow-sm)')}`)}">
<span style="flex:none">${cofre({ size: 34 })}</span>
<span style="flex:1;min-width:0;font-family:var(--head);font-size:15px;font-weight:600;color:var(--ink)">El cofre del conocimiento</span>
<span style="display:grid;place-items:center;flex:none;width:28px;height:28px;border-radius:50%;background:var(--violet-tint);color:var(--violet)">${icon('plus', 16, { sw: 2.8 })}</span>
</button>
<div style="flex:1;min-height:150px"></div>
<div role="region" aria-label="Escalera de nombres de notas" style="${S.row(GAP, 'align-items:flex-end;justify-content:center')}">
${steps}
</div>
</div>`, { sun: 'right', sunScale: 0.62, clouds: false, flowers: false, bushes: false, hills: 28, stars: [[62, 22, 2], [90, 96, 2.2], [8, 250, 2], [30, 262, 1.8], [52, 246, 2.2], [86, 258, 2], [70, 276, 6]] })
  return page({
    title: 'Móvil · Lección infantil', world: 'kids', dark, w: 390, h: 844, fixed: true,
    body: phone({ kids: true, moduleLine: 'Módulo 1 · El jardín de las notas', classId: '1.1', classTitle: 'Origen y nombres de las notas', body, bar: phoneBar({ p: 4, total: 7, kids: true }), nav: { prev: 'Bienvenida', current: 'Lección', next: 'Ejercicio 1', steps: 6, step: 0 } }),
  })
}
