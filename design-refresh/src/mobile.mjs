// Phone screens (390 × 844). Same parts as desktop, restacked: nothing is removed.
import { icon, mark, S } from './kit.mjs'
import { page } from './frame.mjs'
import { NOTES, NOTE_COLORS } from './data.mjs'
import { corcheita, jardin } from './kidsart.mjs'

function phone({ kids = false, classId, classTitle, tabList, active, content, pager, nav, steps, step }) {
  const tab = (t, i) => {
    const on = i === active
    return `<a href="#" role="tab" aria-selected="${on}" style="position:relative;${S.row(7, `flex:none;height:46px;padding:0 14px;font-size:${kids ? 15 : 14}px;font-weight:${on ? 700 : kids ? 700 : 500};color:${on ? 'var(--primary-text)' : 'var(--ink2)'};white-space:nowrap`)}">${t.done ? `<span style="color:var(--success);display:grid">${icon('circle-check', 16)}</span>` : icon(t.icon, 16)}${t.label}${on ? `<span style="position:absolute;left:10px;right:10px;bottom:0;height:${kids ? 4 : 2}px;border-radius:2px;background:var(--primary)"></span>` : ''}</a>`
  }
  const dots = Array.from({ length: steps }, (_, i) => `<span style="width:${i === step ? 14 : 5}px;height:5px;border-radius:99px;background:${i === step ? 'var(--primary)' : i < step ? 'var(--primary-deep)' : 'var(--line)'}"></span>`).join('')
  return `<div style="display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto minmax(0,1fr) auto auto;width:390px;height:844px;background:var(--bg)">
<header data-course-lesson-header style="${S.row(10, 'height:60px;padding:0 12px;background:var(--surface);border-bottom:1px solid var(--line2)')}">
<button aria-label="Abrir el menú de clases" style="${S.iconBtn('width:44px;height:44px;border:1px solid var(--line)')}">${icon('list', 20)}</button>
<div style="${S.col(1, 'flex:1;min-width:0')}"><span style="font-size:12px;font-weight:${kids ? 700 : 500};color:var(--ink3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${kids ? 'El jardín de las notas' : 'Módulo 1 · Solfeo Aplicado'}</span><h1 style="${S.h(kids ? 17 : 16, 800, 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis')}"><span style="color:var(--primary-text)">${classId}</span> ${classTitle}</h1></div>
<button aria-label="Escuchar la nota de referencia Do4" style="${S.row(5, `height:44px;padding:0 12px 0 10px;border:1px solid ${kids ? '#E9C766' : 'var(--line)'};border-radius:99px;background:${kids ? '#FFF4CC' : 'var(--gold-tint)'};color:${kids ? '#7A5606' : 'var(--gold)'};font-size:13px;font-weight:700`)}">${icon('star', 15, { fill: 'currentColor' })}Do4</button>
<button aria-label="Más opciones: mundo, tema, idioma y pantalla completa" style="${S.iconBtn('width:44px;height:44px')}">${icon('settings-2', 20)}</button>
</header>
<div role="tablist" aria-label="Actividades de la clase" style="display:flex;overflow-x:auto;padding:0 6px;background:var(--surface);border-bottom:1px solid var(--line)">
${tabList.map(tab).join('\n')}
</div>
<main style="position:relative;overflow:auto;min-height:0">
${content}
</main>
${pager}
<nav aria-label="Navegación del curso" style="display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:8px;height:52px;padding:0 10px;background:var(--surface);border-top:1px solid var(--line)">
<a href="#" aria-label="Anterior: ${nav.prev}" style="${S.row(4, 'justify-self:start;min-width:0;max-width:100%;height:44px;font-size:13px;font-weight:600;color:var(--ink2)')}">${icon('chevron-left', 16)}<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${nav.prev}</span></a>
<div aria-current="step" style="${S.col(4, 'align-items:center')}"><span style="font-family:var(--head);font-size:13.500px;font-weight:800;color:var(--ink)">${nav.current}</span><span aria-hidden="true" style="${S.row(3)}">${dots}</span></div>
<a href="#" aria-label="Siguiente: ${nav.next}" style="${S.row(4, 'justify-self:end;min-width:0;max-width:100%;height:44px;font-size:13px;font-weight:700;color:var(--primary-text)')}"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${nav.next}</span>${icon('chevron-right', 16)}</a>
</nav>
</div>`
}

const pagerBar = ({ p, total, kids = false }) => `<div style="${S.row(8, `justify-content:space-between;padding:8px 12px;background:var(--surface);border-top:1px solid var(--line2)`)}">
<div role="toolbar" aria-label="Herramientas de la lección" style="${S.row(0)}"><button aria-label="Metrónomo" style="${S.iconBtn('width:44px;height:44px')}">${icon('metronome', 20)}</button><button aria-label="Escuchar la narración" style="${S.iconBtn('width:44px;height:44px')}">${icon('headphones', 20)}</button><button aria-label="Ajustes de sonido y de la lección" style="${S.iconBtn('width:44px;height:44px')}">${icon('sliders-horizontal', 20)}</button></div>
<div style="${S.row(4)}"><button aria-label="Página anterior" style="${S.iconBtn('width:44px;height:44px;border:1px solid var(--line)')}">${icon('chevron-left', 18)}</button><button aria-haspopup="listbox" aria-label="Página ${p} de ${total}. Abrir el índice de páginas" style="${S.row(4, 'height:44px;padding:0 8px;border:0;background:transparent;font-size:14px;font-weight:700;color:var(--ink);font-variant-numeric:tabular-nums')}">${p} / ${total}${icon('chevron-down', 14)}</button><button aria-label="Página siguiente" style="display:grid;place-items:center;width:${kids ? 52 : 48}px;height:44px;border:0;border-radius:${kids ? 14 : 10}px;background:var(--primary);color:var(--on-primary);${kids ? 'box-shadow:0 4px 0 var(--primary-deep)' : ''}">${icon('chevron-right', 20, { sw: 2.6 })}</button></div>
</div>`

const TABS = [{ label: 'Lección', icon: 'book-open' }, { label: 'Ejercicio 1', icon: 'music' }, { label: 'Ejercicio 2', icon: 'music' }, { label: 'Ejercicio 3', icon: 'music' }, { label: 'Ejercicio 4', icon: 'music' }, { label: 'Quiz', icon: 'list-checks' }]

export function movilLeccion({ dark = false } = {}) {
  const tiles = NOTES.map((n, i) => {
    const on = i === 4
    return `<button aria-pressed="${on}" style="${S.col(1, `align-items:center;justify-content:center;height:68px;border:${on ? 2 : 1}px solid ${on ? 'var(--primary)' : 'var(--line)'};border-radius:12px;background:${on ? 'var(--tint)' : 'var(--surface)'}`)}"><span style="font-family:var(--head);font-size:19px;font-weight:800;color:var(--ink)">${n.es}</span><span style="font-size:13px;font-weight:600;color:${on ? 'var(--primary-text)' : 'var(--ink3)'}">${n.en}</span></button>`
  }).join('')
  const content = `<div style="${S.col(20, 'padding:24px 20px 28px;background:var(--surface);min-height:100%')}">
<h2 style="${S.h(26, 800)}">Un sonido, dos nombres</h2>
<p style="margin:0;font-size:17px;line-height:1.6;color:var(--ink);text-wrap:pretty">En la notación alfabética internacional, las letras C, D, E, F, G, A y B corresponden a Do, Re, Mi, Fa, Sol, La y Si. Pulsa una pareja: ambos nombres señalan la misma altura.</p>
<div role="group" aria-label="Parejas de nombres de notas" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px">${tiles}</div>
<div style="${S.col(6, 'padding:16px 18px;border-radius:12px;background:var(--sunken)')}"><h3 style="${S.h(16, 700)}">Una nota no es un acorde</h3><p style="margin:0;font-size:15px;line-height:1.55;color:var(--ink2)">La letra C puede nombrar la nota Do. En un cifrado de acordes, C indica Do mayor y Cm, Do menor. El contexto cambia lo que representa el símbolo.</p></div>
</div>`
  return page({ title: 'Móvil · Lección', dark, w: 390, h: 844, fixed: true, body: phone({ classId: '1.1', classTitle: 'Origen y nombres de las notas', tabList: TABS, active: 0, content, pager: pagerBar({ p: 5, total: 7 }), nav: { prev: 'Inicio del módulo', current: 'Lección', next: 'Ejercicio 1' }, steps: 6, step: 0 }) })
}

export function movilInfantil({ dark = false } = {}) {
  const steps = NOTES.map((n, i) => {
    const c = NOTE_COLORS[i % 7], on = i === 2
    return `<div style="${S.col(0, 'align-items:center;flex:1 1 0;min-width:0')}">${on ? `<div style="margin-bottom:-6px">${corcheita({ size: 52, pose: 'alegre' })}</div>` : ''}<button aria-label="${n.es}${i === 7 ? ' agudo' : ''}" aria-pressed="${on}" style="${S.col(4, `align-items:center;justify-content:flex-start;width:100%;height:${64 + i * 22}px;padding:10px 0 0;border:2px solid ${c.line};border-bottom:0;border-radius:12px 12px 0 0;background:${c.fill};color:#283852;${on ? 'box-shadow:0 0 0 3px var(--surface),0 0 0 6px var(--primary)' : ''}`)}"><span style="font-family:var(--head);font-size:16px;font-weight:900;line-height:1">${n.es}</span>${icon(on ? 'audio-lines' : 'volume-2', 14, { sw: 2.4 })}</button></div>`
  }).join('')
  const content = `${jardin({ flowers: false, clouds: false, sun: 'right' })}
<div style="position:relative;${S.col(14, 'align-items:center;text-align:center;padding:22px 14px 0;min-height:100%')}">
<div style="${S.col(6, 'align-items:center;padding:0 70px 0 10px;align-self:flex-start;text-align:left')}"><span style="align-self:flex-start;font-size:12px;font-weight:900;letter-spacing:.12em;text-transform:uppercase;color:var(--violet)">Descubre jugando</span><h2 style="margin:0;align-self:flex-start;font-family:var(--head);font-size:30px;font-weight:900;line-height:1.1;color:var(--ink)">¡Conoce a las notas!</h2></div>
<p style="margin:0;padding:0 10px;align-self:flex-start;text-align:left;font-size:17px;font-weight:700;line-height:1.4;color:var(--ink2)">Toca cada escalón. Después de Si llega otro Do, más agudo.</p>
<button class="press" style="display:inline-flex;align-items:center;justify-content:center;gap:10px;width:calc(100% - 20px);min-height:56px;border:0;border-radius:18px;background:var(--primary);color:var(--on-primary);font-family:var(--head);font-size:17px;font-weight:900;box-shadow:0 5px 0 var(--primary-deep)">${icon('play', 18, { fill: 'currentColor' })}Escuchar Do–Do y regreso</button>
<div role="group" aria-label="Escalera de notas, de Do a Do" style="${S.row(4, 'align-items:flex-end;width:100%;margin-top:auto')}">${steps}</div>
</div>`
  return page({ title: 'Móvil · Infantil', world: 'kids', dark, w: 390, h: 844, fixed: true, body: phone({ kids: true, classId: '1.1', classTitle: 'Origen y nombres de las notas', tabList: TABS, active: 0, content, pager: pagerBar({ p: 4, total: 7, kids: true }), nav: { prev: 'Inicio del módulo', current: 'Lección', next: 'Ejercicio 1' }, steps: 6, step: 0 }) })
}
