// The course frame every class screen shares: rail, class sidebar, header, activity tabs, stage, course navigation.
import { ASSET, FONTS, TOKENS, BASE_CSS, icon, mark, S, esc } from './kit.mjs'
import { MODULES, M1, NOTE_COLORS } from './data.mjs'

const FRAME_CSS = `
.lmm-shell{display:grid;grid-template-columns:60px 296px minmax(0,1fr);height:100vh;min-height:640px;overflow:hidden}
.lmm-shell.nomenu{grid-template-columns:60px minmax(0,1fr)}
.lmm-main{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto minmax(0,1fr) auto;min-width:0;min-height:0}
.lmm-stage{overflow:auto;min-height:0}
.lmm .tab:hover{color:var(--ink)}
.lmm .row:hover{background:var(--sunken)}
.lmm .opt:hover{border-color:var(--primary)}
.lmm .ghost:hover{background:var(--sunken);color:var(--ink)}
@media (max-width:1080px){.lmm-shell,.lmm-shell.nomenu{grid-template-columns:60px minmax(0,1fr)}.lmm-side{display:none!important}}
@media (max-width:640px){.lmm-shell,.lmm-shell.nomenu{grid-template-columns:minmax(0,1fr)}.lmm-rail{display:none!important}.lmm-hide-sm{display:none!important}.lmm-stage-pad{padding:16px!important}}
`

/** Wrap a screen into a complete Design Component file. */
export function page({ title, world = 'classic', dark = false, body, w = 1440, h = 900, extraCss = '', props = {}, logic = '', fixed = false }) {
  const kids = world === 'kids'
  const dataProps = JSON.stringify({
    noche: { editor: 'boolean', default: dark, section: 'Tema' },
    ...props,
    $preview: { width: w, height: h },
  }).replace(/&/g, '&amp;').replace(/'/g, '&#39;')
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="${FONTS}">
<style>
${BASE_CSS}${TOKENS}${fixed ? '' : FRAME_CSS}${extraCss}
</style>
</helmet>
<div class="lmm ${kids ? 'kids ' : ''}{{theme}}" style="${fixed ? `width:${w}px;height:${h}px;overflow:hidden;position:relative` : ''}">
${body}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='${dataProps}'>
class Component extends DCLogic {
renderVals() {
const dark = this.props.noche ?? ${dark};
const vals = { theme: dark ? 'dark' : '' };
${logic}
return vals;
}
}
</script>
</body>
</html>
`
}

// ---------- rail ----------
function railBtn(name, label, { active = false, kids = false, tone = 0 } = {}) {
  if (kids) {
    const c = NOTE_COLORS[tone % 7]
    return `<a href="#" aria-label="${label}" ${active ? 'aria-current="page"' : ''} style="display:grid;place-items:center;width:38px;height:38px;border-radius:13px;background:${c.fill};color:#26334F;box-shadow:${active ? `0 0 0 2px var(--surface),0 0 0 5px var(--primary)` : `0 3px 0 ${c.line}55`}">${icon(name, 19, { sw: 2.2 })}</a>`
  }
  return `<a href="#" aria-label="${label}" ${active ? 'aria-current="page"' : ''} class="ghost" style="display:grid;place-items:center;width:40px;height:40px;border-radius:10px;${active ? 'background:var(--tint);color:var(--primary-text)' : 'color:var(--ink2)'}">${icon(name, 20)}</a>`
}
const railSep = `<div style="width:24px;height:1px;background:var(--line);margin:4px 0"></div>`

export function rail({ kids = false } = {}) {
  const o = (tone) => ({ kids, tone })
  return `<nav class="lmm-rail" aria-label="Navegación principal" style="${S.col(kids ? 8 : 4, 'align-items:center;padding:14px 0 12px;background:var(--surface);border-right:1px solid var(--line);min-height:0;overflow:hidden')}">
<a href="#" aria-label="Latin Music Mastery · Inicio" style="display:grid;place-items:center;width:40px;height:36px;margin-bottom:8px">${mark(30, kids ? 'lgk' : 'lgc')}</a>
${railBtn('house', 'Inicio', o(5))}
${railBtn('book-open', 'Cursos', { active: true, ...o(4) })}
${railBtn('trending-up', 'Mi progreso', o(3))}
${railSep}
${railBtn('library', 'Biblioteca', o(5))}
${railBtn('graduation-cap', 'Mis cursos', o(0))}
${railBtn('crown', 'Logros', o(6))}
${railBtn('award', 'Certificados', o(2))}
${railSep}
${railBtn('video', 'Clases en vivo', o(0))}
${railBtn('users', 'Comunidad', o(1))}
${railBtn('audio-waveform', 'Afinador', o(4))}
<div style="flex:1"></div>
${railBtn('shield', 'Administración', o(2))}
${railBtn('languages', 'Idioma: Español', o(3))}
${railBtn('moon', 'Cambiar tema', o(6))}
${railBtn('settings', 'Ajustes', o(5))}
<a href="#" aria-label="Tu cuenta: Ana Rivera" style="display:grid;place-items:center;width:36px;height:36px;margin-top:6px;border-radius:50%;background:var(--tint2);color:var(--primary-text);font-size:12px;font-weight:700">AR</a>
</nav>`
}

// ---------- class sidebar ----------
function statusDot(state, kids) {
  if (kids) {
    if (state === 'done') return `<span style="color:#E0A21A;display:grid">${icon('star', 20, { fill: '#FFD45C', sw: 2, label: 'Completada' })}</span>`
    if (state === 'current') return `<span style="display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--primary);color:var(--on-primary)">${icon('play', 11, { fill: 'currentColor', sw: 2, label: 'En curso' })}</span>`
    return `<span style="color:var(--line);display:grid">${icon('star', 20, { sw: 2, label: 'Pendiente' })}</span>`
  }
  if (state === 'done') return `<span style="display:grid;place-items:center;width:18px;height:18px;border-radius:50%;background:var(--success);color:var(--surface)">${icon('check', 12, { sw: 3, label: 'Completada' })}</span>`
  if (state === 'current') return `<span role="img" aria-label="En curso" style="display:grid;place-items:center;width:18px;height:18px;border-radius:50%;border:2px solid var(--primary)"><span style="width:8px;height:8px;border-radius:50%;background:var(--primary)"></span></span>`
  return `<span role="img" aria-label="Pendiente" style="width:18px;height:18px;border-radius:50%;border:2px solid var(--line)"></span>`
}

function classRow(c, i, activeId, doneIds, kids) {
  const active = c.id === activeId
  const state = active ? 'current' : doneIds.includes(c.id) ? 'done' : 'todo'
  const num = c.exam ? icon('award', kids ? 18 : 16) : c.id
  if (kids) {
    const col = NOTE_COLORS[i % 7]
    return `<a href="#" ${active ? 'aria-current="true"' : ''} class="${active ? '' : 'row'}" style="${S.row(12, `padding:8px 10px;border-radius:16px;min-height:56px;${active ? 'background:var(--tint);box-shadow:inset 0 0 0 2px var(--primary)' : ''}`)}">
<span style="display:grid;place-items:center;flex:none;width:38px;height:38px;border-radius:12px;background:${col.fill};color:#26334F;font-size:14px;font-weight:900;box-shadow:0 3px 0 ${col.line}66">${num}</span>
<span style="flex:1;min-width:0;font-size:14px;line-height:1.3;font-weight:${active ? 800 : 700};color:var(--ink)">${c.title}</span>
${statusDot(state, true)}</a>`
  }
  return `<a href="#" ${active ? 'aria-current="true"' : ''} class="${active ? '' : 'row'}" style="${S.row(10, `padding:9px 10px;border-radius:8px;min-height:44px;${active ? 'background:var(--tint)' : ''}`)}">
<span style="flex:none;width:26px;display:grid;justify-items:start;font-size:12px;font-weight:600;font-variant-numeric:tabular-nums;color:${active ? 'var(--primary-text)' : 'var(--ink3)'}">${num}</span>
<span style="flex:1;min-width:0;font-size:14px;line-height:1.35;font-weight:${active ? 600 : 500};color:${active ? 'var(--ink)' : 'var(--ink2)'}">${c.title}</span>
${statusDot(state, false)}</a>`
}

export function sidebar({ kids = false, activeId = '1.1', doneIds = [], moduleOpen = 1 } = {}) {
  const m = MODULES[moduleOpen - 1]
  const doneCount = doneIds.length
  const rows = M1.map((c, i) => classRow(c, i, activeId, doneIds, kids)).join('\n')
  const others = MODULES.filter((x) => x.n !== moduleOpen).map((x) => {
    const col = NOTE_COLORS[(x.n - 1) % 7]
    return `<a href="#" class="row" style="${S.row(12, `padding:${kids ? '10px 12px' : '11px 12px'};border-top:1px solid var(--line2)`)}">
${kids ? `<span style="display:grid;place-items:center;flex:none;width:30px;height:30px;border-radius:10px;background:${col.fill};color:#26334F;font-size:13px;font-weight:900">${x.n}</span>` : `<span style="flex:none;width:20px;font-size:12px;font-weight:700;color:var(--ink3);font-variant-numeric:tabular-nums">${String(x.n).padStart(2, '0')}</span>`}
<span style="flex:1;min-width:0;${S.col(1)}"><span style="font-size:${kids ? 14 : 13.5}px;font-weight:${kids ? 800 : 600};line-height:1.3;color:var(--ink)">${kids ? x.world : x.title}</span>${kids ? `<span style="font-size:12px;font-weight:600;color:var(--ink3);line-height:1.3">${x.title}</span>` : ''}</span>
<span style="color:var(--ink3);display:grid">${icon('chevron-right', 16)}</span></a>`
  }).join('\n')

  return `<aside class="lmm-side" aria-label="Contenido del curso" style="${S.col(0, 'background:var(--surface);border-right:1px solid var(--line);min-height:0')}">
<div style="${S.row(12, 'padding:16px 14px 14px 16px;border-bottom:1px solid var(--line2)')}">
<span style="display:grid;place-items:center;flex:none;width:40px;height:40px;border-radius:${kids ? 14 : 10}px;background:var(--tint);color:var(--primary-text)"><svg aria-hidden="true" width="18" height="30" viewBox="233 105 62 214" fill="none" stroke="currentColor" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"><path d="M 268 240 C 267 226 281 219 291 230 C 306 249 285 273 261 262 C 235 251 236 231 250 210 C 264 190 287 169 287 143 C 287 127 283 116 279 111 C 264 120 258 137 261 156 C 265 185 271 214 276 243 C 280 266 288 292 276 308 C 267 320 248 314 248 303 C 248 297 251 294 255 294"></path></svg></span>
<div style="flex:1;min-width:0;${S.col(2)}">
<span style="font-family:var(--head);font-size:15px;font-weight:800;letter-spacing:-.01em;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${kids ? 'Solfeo Infantil Aplicado' : 'Solfeo Aplicado'}</span>
<span style="font-size:12px;font-weight:${kids ? 700 : 500};color:var(--ink3)">${kids ? 'Mi aventura musical' : 'Ruta de aprendizaje'}</span>
</div>
<button class="ghost" aria-label="Ocultar el menú de clases" style="${S.iconBtn('width:32px;height:32px')}">${icon('chevrons-left', 18)}</button>
</div>
<div style="flex:1;min-height:0;overflow:auto">
<div style="padding:14px 10px 10px">
<button aria-expanded="true" style="${S.row(10, 'width:100%;padding:4px 6px 10px;border:0;background:transparent;text-align:left')}">
<span style="flex:1;min-width:0;${S.col(3)}">
<span style="${S.eyebrow(kids ? 'color:var(--violet);letter-spacing:.1em;font-size:12px;font-weight:800' : '')}">Módulo ${m.n}${kids ? '' : ` · ${doneCount} de ${m.count}`}</span>
<span style="font-family:var(--head);font-size:${kids ? 17 : 15}px;font-weight:800;line-height:1.25;color:var(--ink)">${kids ? m.world : m.title}</span>
${kids ? `<span style="font-size:12.5px;font-weight:600;color:var(--ink3);line-height:1.3">${m.title}</span>` : ''}
</span>
<span style="color:var(--ink3);display:grid;align-self:flex-start;margin-top:4px">${icon('chevron-down', 18)}</span>
</button>
<div role="img" aria-label="${doneCount} de ${m.count} clases completadas" style="height:${kids ? 8 : 4}px;margin:0 6px 10px;border-radius:99px;background:var(--line2);overflow:hidden"><div style="width:${Math.max(4, Math.round(doneCount / m.count * 100))}%;height:100%;border-radius:99px;background:var(--primary)"></div></div>
<div style="${S.col(kids ? 4 : 2)}">
${rows}
</div>
</div>
<div style="${S.col(0)}">
${others}
</div>
</div>
<div style="${S.row(10, 'padding:12px 16px;border-top:1px solid var(--line)')}">
<span style="display:grid;place-items:center;flex:none;width:32px;height:32px;border-radius:50%;background:var(--sunken);color:var(--ink2);font-size:11px;font-weight:700">RP</span>
<span style="${S.col(1)}"><span style="font-size:11px;font-weight:600;color:var(--ink3)">Impartido por</span><span style="font-size:13.5px;font-weight:700;color:var(--ink)">Raffy Pérez</span></span>
</div>
</aside>`
}

// ---------- header ----------
export function header({ kids = false, classId = '1.1', classTitle = 'Origen y nombres de las notas', moduleN = 1, course = null, moduleLabel = null, menuBtn = false } = {}) {
  const m = MODULES[moduleN - 1]
  const courseName = course ?? (kids ? 'Solfeo Infantil Aplicado' : 'Solfeo Aplicado')
  const modName = moduleLabel ?? `Módulo ${m.n} · ${kids ? m.world : m.title}`
  const seg = (label, on, name) => `<button aria-pressed="${on}" style="${S.row(6, `height:30px;padding:0 12px;border:0;border-radius:${kids ? 99 : 6}px;font-size:13px;font-weight:${on ? 700 : 600};background:${on ? 'var(--raised)' : 'transparent'};color:${on ? 'var(--ink)' : 'var(--ink2)'};box-shadow:${on ? '0 1px 2px rgba(0,0,0,.12)' : 'none'}`)}">${icon(name, 15)}<span class="lmm-hide-sm">${label}</span></button>`
  return `<header data-course-lesson-header style="${S.row(16, 'justify-content:space-between;min-height:64px;padding:10px 24px;background:var(--surface);border-bottom:1px solid var(--line2);flex-wrap:wrap')}">
${menuBtn ? `<button class="ghost" aria-label="Mostrar el menú de clases" style="${S.iconBtn('border:1px solid var(--line);flex:none')}">${icon('list', 18)}</button>` : ''}
<div style="${S.col(3, 'min-width:0;flex:1 1 320px')}">
<nav aria-label="Ruta" style="${S.row(6, 'font-size:12.5px;font-weight:500;color:var(--ink3);min-width:0;white-space:nowrap;overflow:hidden')}"><a href="#">${courseName}</a>${icon('chevron-right', 13)}<a href="#" style="overflow:hidden;text-overflow:ellipsis">${modName}</a></nav>
<h1 style="${S.h(kids ? 21 : 19, 800, 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis')}"><span style="color:var(--primary-text)">${classId}</span>&nbsp; ${classTitle}</h1>
</div>
<div style="${S.row(8, 'flex:none')}">
<button aria-label="Escuchar la nota de referencia Do4" style="${S.row(6, `height:36px;padding:0 12px 0 10px;border:1px solid ${kids ? '#E9C766' : 'var(--line)'};border-radius:99px;background:${kids ? '#FFF4CC' : 'var(--gold-tint)'};color:${kids ? '#7A5606' : 'var(--gold)'};font-size:13px;font-weight:700`)}">${icon('star', 15, { fill: 'currentColor' })}Do4</button>
<div role="group" aria-label="Mundo de aprendizaje" style="${S.row(2, `height:36px;padding:3px;border-radius:${kids ? 99 : 8}px;background:var(--sunken);border:1px solid var(--line2)`)}">${seg('Clásico', !kids, 'music-2')}${seg('Infantil', kids, 'rainbow')}</div>
<button class="ghost" aria-label="Pantalla completa" style="${S.iconBtn()}">${icon('maximize', 18)}</button>
<a href="#" class="lmm-hide-sm" style="${S.btn('height:36px;padding:0 12px;font-size:13px')}">${icon('pencil', 15)}Editor</a>
</div>
</header>`
}

// ---------- activity tabs ----------
/** tabs: [{label, kind:'lesson'|'exercise'|'quiz'|'jam', href, done}] */
export function tabs(list, active, { kids = false } = {}) {
  const ic = { lesson: 'book-open', exercise: 'music', quiz: 'list-checks', jam: 'drum' }
  const cells = list.map((t, i) => {
    const on = i === active
    return `<a href="${t.href || '#'}" role="tab" aria-selected="${on}" class="${on ? '' : 'tab'}" style="position:relative;${S.row(8, `justify-content:center;height:${kids ? 52 : 46}px;padding:0 18px;font-size:${kids ? 15 : 14}px;font-weight:${on ? 700 : kids ? 700 : 500};color:${on ? 'var(--primary-text)' : 'var(--ink2)'};white-space:nowrap`)}">
${t.done ? `<span style="color:var(--success);display:grid">${icon('circle-check', 16)}</span>` : icon(ic[t.kind], 16)}<span>${t.label}</span>
${on ? `<span style="position:absolute;left:14px;right:14px;bottom:0;height:${kids ? 4 : 2}px;border-radius:${kids ? '4px 4px 0 0' : '2px'};background:var(--primary)"></span>` : ''}
${i < list.length - 1 ? `<span style="position:absolute;right:-7px;top:50%;margin-top:-7px;color:var(--ink3);opacity:.55;display:grid">${icon('chevron-right', 14)}</span>` : ''}</a>`
  }).join('\n')
  return `<div role="tablist" aria-label="Actividades de la clase" class="lmm-activity-tabs" style="display:grid;grid-template-columns:repeat(${list.length},minmax(max-content,1fr));padding:0 24px;background:var(--surface);border-bottom:1px solid var(--line);overflow-x:auto">
${cells}
</div>`
}

// ---------- persistent course navigation ----------
export function courseNav({ prev, current, next, prevHref = '#', nextHref = '#', kids = false, steps = 0, step = 0 }) {
  const dots = steps ? `<span aria-hidden="true" style="${S.row(4)}">${Array.from({ length: steps }, (_, i) => `<span style="width:${i === step ? 16 : 6}px;height:6px;border-radius:99px;background:${i === step ? 'var(--primary)' : i < step ? 'var(--primary-deep)' : 'var(--line)'}"></span>`).join('')}</span>` : ''
  return `<nav aria-label="Navegación del curso" style="display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:16px;height:${kids ? 60 : 52}px;padding:0 12px 0 24px;background:var(--surface);border-top:1px solid var(--line)">
<a href="${prevHref}" aria-label="Anterior: ${prev}" style="${S.row(6, 'justify-self:start;min-width:0;max-width:100%;height:36px;font-size:13.5px;font-weight:600;color:var(--ink2)')}">${icon('chevron-left', 16)}<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${prev}</span></a>
<div aria-current="step" style="${S.col(5, 'align-items:center')}"><span style="font-family:var(--head);font-size:${kids ? 15 : 13.5}px;font-weight:800;color:var(--ink)">${current}</span>${dots}</div>
<div style="${S.row(8, 'justify-self:end;min-width:0;max-width:100%')}">
<a href="${nextHref}" aria-label="Siguiente: ${next}" style="${S.row(6, 'min-width:0;height:36px;font-size:13.5px;font-weight:700;color:var(--primary-text)')}"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${next}</span>${icon('chevron-right', 16)}</a>
<span style="width:1px;height:20px;background:var(--line)"></span>
<button class="ghost" aria-label="Ocultar la barra de navegación" style="${S.iconBtn('width:32px;height:32px')}">${icon('panel-bottom-close', 17)}</button>
</div>
</nav>`
}

/** Compose the whole class screen. */
export function classScreen({ kids = false, activeId, doneIds = [], classId, classTitle, tabList, activeTab, stage, nav, stageStyle = '', noMenu = false, course = null, moduleLabel = null }) {
  return `<div class="lmm-shell${noMenu ? ' nomenu' : ''}">
${rail({ kids })}
${noMenu ? '' : sidebar({ kids, activeId, doneIds })}
<div class="lmm-main">
${header({ kids, classId, classTitle, course, moduleLabel, menuBtn: noMenu })}
${tabList ? tabs(tabList, activeTab, { kids }) : '<div></div>'}
<main class="lmm-stage lmm-stage-pad" style="padding:24px 32px;background:var(--bg);${stageStyle}">
${stage}
</main>
${courseNav({ ...nav, kids })}
</div>
</div>`
}

// ---------- lesson page bar (tools + pager), docked at the bottom of the lesson surface ----------
export function lessonBar({ page: p, total, pageTitle = '', first = false, last = false, kids = false, nextLabel = 'Página siguiente' }) {
  const tool = (name, label, on = false) => `<button class="${on ? '' : 'ghost'}" aria-label="${label}" aria-pressed="${on}" style="${S.iconBtn(`${on ? 'background:var(--tint);color:var(--primary-text);' : ''}${kids ? 'width:44px;height:44px;border-radius:14px;' : ''}`)}">${icon(name, kids ? 20 : 18)}</button>`
  const bh = kids ? 48 : 40
  return `<div style="${S.row(12, `justify-content:space-between;flex-wrap:wrap;padding:${kids ? '12px 16px' : '10px 14px'};border-top:1px solid var(--line2);background:var(--surface)`)}">
<div role="toolbar" aria-label="Herramientas de la lección" style="${S.row(2)}">
${tool('metronome', 'Metrónomo')}${tool('headphones', 'Escuchar la narración')}${tool('sliders-horizontal', 'Ajustes de sonido')}${tool('settings-2', 'Ajustes de la lección')}${kids ? tool('pause', 'Pausar animaciones') : ''}
</div>
<div style="${S.row(8)}">
<button ${first ? 'disabled="true"' : ''} style="${S.btn(`height:${bh}px;${kids ? 'border-radius:14px;font-weight:800;font-size:15px;' : ''}${first ? 'color:var(--ink3);background:transparent;cursor:default;' : ''}`)}">${icon('chevron-left', 16)}<span class="lmm-hide-sm">${first ? 'Anterior' : 'Página anterior'}</span></button>
<button aria-haspopup="listbox" aria-label="Página ${p} de ${total}. Abrir el índice de páginas" class="ghost" style="${S.row(8, `height:${bh}px;padding:0 12px;border:0;border-radius:var(--r1);background:transparent;font-size:${kids ? 15 : 14}px;font-weight:600;color:var(--ink)`)}"><span style="font-variant-numeric:tabular-nums">Página ${p} / ${total}</span>${pageTitle ? `<span class="lmm-hide-sm" style="color:var(--ink3);font-weight:500">· ${pageTitle}</span>` : ''}${icon('chevron-down', 15)}</button>
<button style="${first ? S.btn(`height:${bh}px;${kids ? 'border-radius:14px;font-weight:800;font-size:15px;' : ''}`) : S.primary(`height:${bh}px;${kids ? 'border-radius:14px;font-weight:800;font-size:15px;box-shadow:0 4px 0 var(--primary-deep);' : ''}`)}">${last ? 'Terminar lección' : nextLabel}${icon('chevron-right', 16)}</button>
</div>
</div>`
}

export { ASSET }
