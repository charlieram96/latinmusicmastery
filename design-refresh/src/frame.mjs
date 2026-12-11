// The course frame every class screen shares: rail, class menu, header, one raised stage
// (activity tabs + activity + its own bar) and the persistent course navigation.
import { ASSET, FONTS, TOKENS, BASE_CSS, icon, mark, ring, clefPath, S, esc, fluid, fitCss } from './kit.mjs'
import { MODULES, M1, NOTE_COLORS } from './data.mjs'
import { MUNDOS, corcheita, estrella } from './kidsart.mjs'

const NAVY = '#24314E'
const TEACHER = { name: 'Raffy Pérez', initials: 'RP' }

const FRAME_CSS = `
.lmm{--ambient:rgba(236,122,19,.07);--seg:rgba(169,76,10,.20)}
.lmm.dark{--ambient:rgba(242,140,40,.11);--seg:rgba(247,165,82,.24)}
.lmm.kids,.lmm.kids.dark{--ambient:transparent}
.lmm-shell{display:grid;grid-template-columns:64px 332px minmax(0,1fr);height:100vh;min-height:640px;overflow:hidden;background:radial-gradient(1100px 600px at 84% -18%,var(--ambient),transparent 64%),var(--bg)}
.lmm-shell.mini{grid-template-columns:64px 76px minmax(0,1fr)}
.lmm-main{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;min-width:0;min-height:0;padding:0 20px 0 6px}
.lmm-stage{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;min-height:0;background:var(--surface);border:1px solid var(--line);border-radius:var(--r4);box-shadow:var(--shadow-lg);overflow:hidden}
.lmm.kids .lmm-stage{border-width:2px}
.lmm-stage{container:stage / inline-size}
.lmm-fit{display:grid;grid-template:minmax(0,1fr) / minmax(0,1fr);min-width:0;min-height:0}
@container stage (max-width:900px){.lmm-tool-label{display:none!important}}
@container stage (max-width:1000px){.lmm.kids .lmm-tool-label{display:none!important}}
@container stage (max-width:940px){.lmm-tabs-tight .lmm-tab-ic{display:none!important}}
/* Scroll areas never take layout space: the app's ScrollArea shows its thin thumb over the content, so a board lays out the same on every system. */
.lmm,.lmm *{scrollbar-width:none}
.lmm::-webkit-scrollbar,.lmm ::-webkit-scrollbar{display:none}
.lmm-fade{-webkit-mask-image:linear-gradient(to bottom,#000 calc(100% - 40px),transparent);mask-image:linear-gradient(to bottom,#000 calc(100% - 40px),transparent)}
.lmm .tab:hover{color:var(--ink)}
.lmm-show-md{display:none!important}
@media (max-width:1100px){.lmm-shell,.lmm-shell.mini{grid-template-columns:64px minmax(0,1fr)}.lmm-side{display:none!important}.lmm-main{padding-left:14px}.lmm-hide-md{display:none!important}.lmm-show-md{display:grid!important}}
@media (max-width:640px){.lmm-shell,.lmm-shell.mini{grid-template-columns:minmax(0,1fr)}.lmm-rail{display:none!important}.lmm-hide-sm{display:none!important}.lmm-main{padding:0 10px}}
`

/** Wrap a screen into a complete Design Component file. */
export function page({ title, world = 'classic', dark = false, body, w = 1440, h = 900, extraCss = '', props = {}, logic = '', fixed = false }) {
  const kids = world === 'kids'
  // A fitted stage (see stageCard) leaves its design size on the element; its rule goes in the page CSS.
  const fitMark = body.match(/ data-fit="([^"]*)"/)
  if (fitMark) {
    const [fw, fh, fmin, fmax] = fitMark[1].split(',')
    extraCss += fitCss({ w: +fw, h: +fh, ...(fmin ? { min: +fmin } : {}), ...(fmax ? { max: +fmax } : {}) })
    body = body.replace(fitMark[0], '')
  }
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
${BASE_CSS}${TOKENS}${FRAME_CSS}${extraCss}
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

// ---------- rail (global navigation, 64 px) ----------
function railBtn(name, label, { active = false, kids = false, tone = 0 } = {}) {
  if (kids) {
    const c = NOTE_COLORS[tone % 7]
    return `<a href="#" aria-label="${label}" ${active ? 'aria-current="page"' : ''} class="lift" style="display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:${c.fill};color:${NAVY};box-shadow:${active ? `0 0 0 3px var(--rail),0 0 0 6px var(--primary)` : `inset 0 -3px 0 ${c.line}44`}">${icon(name, 19, { sw: 2.3 })}</a>`
  }
  return `<a href="#" aria-label="${label}" ${active ? 'aria-current="page"' : ''} class="${active ? '' : 'ghost'}" style="position:relative;display:grid;place-items:center;width:40px;height:40px;border-radius:12px;${active ? 'background:var(--tint);color:var(--primary-text)' : 'color:var(--ink3)'}">${icon(name, 20, { sw: 1.9 })}${active ? `<span aria-hidden="true" style="position:absolute;left:-12px;top:10px;bottom:10px;width:3px;border-radius:0 3px 3px 0;background:var(--primary)"></span>` : ''}</a>`
}
const railSep = `<div style="width:22px;height:1px;background:var(--line);margin:6px 0"></div>`

export function rail({ kids = false } = {}) {
  const o = (tone) => ({ kids, tone })
  return `<nav class="lmm-rail" aria-label="Navegación principal" style="${S.col(kids ? 8 : 4, 'align-items:center;padding:16px 0 14px;background:var(--rail);border-right:1px solid var(--line2);min-height:0;overflow:hidden')}">
<a href="#" aria-label="Latin Music Mastery · Inicio" style="display:grid;place-items:center;width:40px;height:36px;margin-bottom:10px">${mark(30, kids ? 'lgk' : 'lgc')}</a>
${railBtn('house', 'Inicio', o(5))}
${railBtn('book-open', 'Mis cursos', { active: true, ...o(4) })}
${railBtn('trending-up', 'Mi progreso', o(3))}
${railSep}
${railBtn('library', 'Explorar cursos', o(5))}
${railBtn('graduation-cap', 'Profesores', o(0))}
${railBtn('crown', 'Clases magistrales', o(6))}
${railBtn('award', 'Logros', o(2))}
${railSep}
${railBtn('video', 'Comentarios del profesor', o(0))}
${railBtn('users', 'Comunidad', o(1))}
${railBtn('audio-waveform', 'Afinador', o(4))}
<div style="flex:1"></div>
${railBtn('languages', 'Idioma: Español', o(3))}
${railBtn('moon', 'Cambiar entre día y noche', o(6))}
${railBtn('settings', 'Ajustes', o(5))}
<a href="#" aria-label="Tu cuenta: Ana Rivera" style="display:grid;place-items:center;width:36px;height:36px;margin-top:8px;border-radius:50%;background:var(--tint2);color:var(--primary-text);font-size:12px;font-weight:700;box-shadow:0 0 0 2px var(--rail),0 0 0 3px var(--line)">AR</a>
</nav>`
}

// ---------- class menu ----------
const courseTile = (kids, size = 44) => `<span style="display:grid;place-items:center;flex:none;width:${size}px;height:${size}px;border-radius:${kids ? 15 : 12}px;background:linear-gradient(140deg,#FFB347,#EC7A13 55%,#D9541E);color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 6px 14px -6px var(--glow)">${clefPath(Math.round(size * 0.68), 15)}</span>`

export function classNode(state) {
  const base = 'position:relative;z-index:2;display:grid;place-items:center;width:24px;height:24px;margin-top:-2px;border-radius:50%;'
  if (state === 'done') return `<span role="img" aria-label="Completada" style="${base}background:var(--success);color:var(--surface)">${icon('check', 13, { sw: 3.2 })}</span>`
  if (state === 'current') return `<span role="img" aria-label="Estás aquí" style="${base}background:var(--primary);color:var(--on-primary);animation:lmm-pulse 2.6s ease-in-out infinite">${icon('play', 10, { fill: 'currentColor', sw: 2, style: 'margin-left:1px' })}</span>`
  if (state === 'locked') return `<span role="img" aria-label="Con suscripción" style="${base}background:var(--sunken);border:1.5px solid var(--line);color:var(--ink3)">${icon('lock', 11, { sw: 2.4 })}</span>`
  if (state === 'exam') return `<span aria-hidden="true" style="${base}background:var(--gold-tint);border:1.5px solid var(--gold-line);color:var(--gold)">${icon('award', 13, { sw: 2.2 })}</span>`
  return `<span role="img" aria-label="Pendiente" style="position:relative;z-index:2;width:12px;height:12px;margin-top:4px;border-radius:50%;background:var(--surface);border:2px solid var(--ink3);opacity:.7"></span>`
}

export const segs = (done, at, total, label = '', kids = false) => `<span style="${S.row(8, `margin-top:${kids ? 6 : 7}px;flex-wrap:wrap;row-gap:4px`)}"><span role="img" aria-label="Actividad ${at + 1} de ${total}" style="${S.row(3)}">${Array.from({ length: total }, (_, i) => `<span style="width:${kids ? (total > 4 ? 9 : 12) : total > 4 ? 13 : 18}px;height:${kids ? 7 : 4}px;border-radius:99px;background:${i < done ? 'var(--success)' : i === at ? 'var(--primary)' : kids ? 'var(--tint2)' : 'var(--seg)'}"></span>`).join('')}</span>${label ? `<span style="font-size:11.5px;line-height:1;font-weight:${kids ? 800 : 600};color:var(--ink2);white-space:nowrap">${label} · ${at + 1} de ${total}</span>` : ''}</span>`

function classRow(c, i, list, { activeId, doneIds, lockedIds = [], act }) {
  const stateOf = (x) => (x.id === activeId ? 'current' : doneIds.includes(x.id) ? 'done' : lockedIds.includes(x.id) ? 'locked' : x.exam ? 'exam' : 'todo')
  const kind = stateOf(c), state = kind === 'exam' ? 'todo' : kind
  const last = i === list.length - 1
  const nextDot = !last && stateOf(list[i + 1]) === 'todo'
  const label = c.label ?? (c.exam ? 'Evaluación del módulo' : `Clase ${c.id}`)
  const meta = c.note && state === 'todo' ? `${label} · ${c.note}` : state === 'current'
    ? `${label} · <strong style="font-weight:700;color:var(--primary-text)">Estás aquí</strong>`
    : state === 'done' ? `${label} · <span style="font-weight:600;color:var(--success)">Completada</span>`
      : state === 'locked' ? `${label} · Con suscripción` : label
  return `<li style="position:relative">
${last ? '' : `<span aria-hidden="true" style="position:absolute;z-index:1;left:21px;top:${kind === 'todo' ? 29 : 34}px;bottom:${nextDot ? -10 : -4}px;width:2px;border-radius:2px;pointer-events:none;background:${state === 'done' ? 'var(--success)' : 'var(--line)'};opacity:${state === 'done' ? 0.5 : 1}"></span>`}
<a href="#" ${state === 'current' ? 'aria-current="page"' : ''} class="${state === 'current' ? '' : 'row'}" style="display:grid;grid-template-columns:28px minmax(0,1fr);column-gap:10px;align-items:start;padding:9px 12px 10px 8px;border-radius:12px;${state === 'current' ? 'background:var(--tint)' : ''}">
<span style="display:grid;justify-items:center">${classNode(kind)}</span>
<span style="${S.col(2, 'min-width:0')}">
<span style="font-size:14px;line-height:20px;font-weight:${state === 'current' ? 700 : 500};color:${state === 'locked' ? 'var(--ink3)' : 'var(--ink)'}">${c.title}</span>
<span style="font-size:12px;line-height:16px;color:var(--ink3)">${meta}</span>
${state === 'current' && act ? segs(act.done, act.at, act.total, act.label) : ''}
</span></a></li>`
}

function trailRow(c, i, list, { activeId, doneIds, lockedIds = [], act, mascot = corcheita }) {
  const locked = lockedIds.includes(c.id)
  const state = c.id === activeId ? 'current' : doneIds.includes(c.id) ? 'done' : 'todo'
  const col = NOTE_COLORS[i % 7]
  const last = i === list.length - 1
  const node = `<span style="position:relative;z-index:2;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:${c.exam ? '#FFE08A' : col.fill};border:2.5px solid ${c.exam ? '#C99A1E' : col.line};color:${NAVY};font-family:var(--head);font-size:18px;font-weight:700;box-shadow:${state === 'current' ? '0 0 0 3px var(--tint),0 0 0 6px var(--primary)' : `0 3px 0 ${c.exam ? '#C99A1E' : col.line}`};${state === 'todo' ? 'opacity:.78' : ''}">${c.exam ? icon('trophy', 18, { sw: 2.4 }) : i + 1}${state === 'done' ? `<span style="position:absolute;right:-8px;bottom:-7px">${estrella({ size: 21 })}</span>` : ''}${locked ? `<span role="img" aria-label="Con suscripción" style="position:absolute;right:-7px;bottom:-6px;display:grid;place-items:center;width:20px;height:20px;border-radius:50%;background:var(--surface);border:2px solid var(--line);color:var(--ink2)">${icon('lock', 10, { sw: 2.8 })}</span>` : ''}</span>`
  const label = c.label ?? (c.exam ? 'Evaluación del módulo' : `Aventura ${i + 1}`)
  const meta = c.note && state === 'todo' ? `${label} · ${c.note}` : state === 'current' ? `<strong style="font-weight:900;color:var(--primary-text)">¡Estás aquí!</strong>` : state === 'done' ? `${label} · <span style="font-weight:800;color:var(--success)">¡Lista!</span>` : label
  return `<li style="position:relative">
${last ? '' : `<span aria-hidden="true" style="position:absolute;z-index:1;left:26px;top:54px;bottom:-4px;width:6px;pointer-events:none;background:radial-gradient(circle at 3px 3px,var(--line) 2.6px,transparent 3px) 0 2px/6px 10px repeat-y"></span>`}
<a href="#" ${state === 'current' ? 'aria-current="page"' : ''} class="${state === 'current' ? '' : 'row'}" style="display:grid;grid-template-columns:42px minmax(0,1fr) auto;column-gap:12px;align-items:center;min-height:60px;padding:8px 10px 10px 8px;border-radius:18px;${state === 'current' ? 'background:var(--tint)' : ''}">
${node}
<span style="${S.col(1, 'min-width:0')}">
<span style="font-size:14px;line-height:19px;font-weight:800;color:var(--ink)">${c.title}</span>
<span style="font-size:12px;line-height:16px;font-weight:700;color:var(--ink3)">${meta}</span>
${state === 'current' && act ? segs(act.done, act.at, act.total, act.label, true) : ''}
</span>
${state === 'current' ? `<span style="margin:-6px -2px -8px 0">${mascot({ size: 44, pose: 'hola', label: '' })}</span>` : ''}
</a></li>`
}

function moduleRow(m, { kids }) {
  const soon = m.soon ? 'opacity:.72;' : ''
  if (kids) {
    return `<a href="#" class="row" style="display:grid;grid-template-columns:42px minmax(0,1fr) 18px;column-gap:12px;align-items:center;padding:9px 10px 9px 10px;border-radius:18px;${soon}">
<span style="display:grid">${(m.medal ?? MUNDOS[m.n - 1].draw)(42)}</span>
<span style="${S.col(1, 'min-width:0')}"><span style="font-size:14px;line-height:19px;font-weight:800;color:var(--ink)">${m.world}</span><span style="font-size:12px;line-height:16px;font-weight:700;color:var(--ink3)">${m.meta ?? `Módulo ${m.n} · ${m.count} aventuras`}</span></span>
<span style="color:var(--ink3);display:grid">${icon('chevron-down', 17, { sw: 2.4 })}</span></a>`
  }
  return `<a href="#" class="row" style="display:grid;grid-template-columns:36px minmax(0,1fr) 18px;column-gap:12px;align-items:center;padding:10px 12px 10px 14px;border-radius:14px;${soon}">
${m.done ? `<span role="img" aria-label="Módulo completado" style="display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:var(--success-tint);color:var(--success)">${icon('check', 16, { sw: 3 })}</span>` : ring({ size: 36, pct: m.pct ?? 0, label: m.n, font: 13, x: 'color:var(--ink2)', ...(m.soon ? { track: 'var(--line2)' } : {}) })}
<span style="${S.col(2, 'min-width:0')}"><span style="font-size:14px;line-height:19px;font-weight:600;color:var(--ink)">${m.title}</span><span style="font-size:12px;line-height:16px;color:var(--ink3)">${m.meta ?? `Módulo ${m.n} · ${m.count} ${m.count === 1 ? 'clase' : 'clases'}`}</span></span>
<span style="color:var(--ink3);display:grid">${icon('chevron-down', 16)}</span></a>`
}

/**
 * The class menu. One open module (a raised card holding its classes as a path),
 * the other modules as quiet rows. Same parts in both worlds.
 */
export function sidebar({ kids = false, activeId = '1.1', doneIds = [], lockedIds = [], act = null, moduleOpen = 1, classes = M1, modules = MODULES, course = null, standalone = false, teacher = TEACHER, tile = null, kicker = null, pinned = false, scrollY = 0, mascot = corcheita } = {}) {
  const m = modules[moduleOpen - 1]
  const doneCount = classes.filter((c) => doneIds.includes(c.id)).length
  const total = classes.length
  const rows = classes.map((c, i, l) => (kids ? trailRow(c, i, l, { activeId, doneIds, lockedIds, act, mascot }) : classRow(c, i, l, { activeId, doneIds, lockedIds, act }))).join('\n')
  // Modules keep their course order: earlier ones above the open module, the rest below it.
  const before = modules.filter((x) => x.n < moduleOpen).map((x) => moduleRow(x, { kids })).join('\n')
  const after = modules.filter((x) => x.n > moduleOpen).map((x) => moduleRow(x, { kids })).join('\n')
  const courseName = course ?? (kids ? 'Solfeo Infantil Aplicado' : 'Solfeo Aplicado')
  const medal = m.medal ?? (kids ? MUNDOS[m.n - 1].draw : null)
  const unit = kids ? (total === 1 ? 'aventura' : 'aventuras') : total === 1 ? 'clase' : 'clases'
  const bar = `<div style="${S.row(10, 'padding:0 14px 14px')}"><div role="img" aria-label="${doneCount} de ${total} ${unit} ${total === 1 ? 'completada' : 'completadas'}" style="flex:1;height:${kids ? 10 : 5}px;border-radius:99px;background:var(--well);overflow:hidden"><div style="width:${Math.max(5, Math.round((doneCount / total) * 100))}%;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--primary-hi),var(--primary))"></div></div><span style="font-size:12px;font-weight:${kids ? 800 : 600};color:var(--ink2);font-variant-numeric:tabular-nums;white-space:nowrap">${doneCount} de ${total} ${unit}</span></div>`
  const head = kids
    ? `<div style="${S.row(12, 'align-items:center;padding:14px 10px 12px 14px')}">
<span style="display:grid;flex:none">${medal(54)}</span>
<a href="#" style="flex:1;min-width:0;${S.col(1)}"><span style="font-size:11px;font-weight:900;letter-spacing:.12em;text-transform:uppercase;color:var(--violet)">Módulo ${m.n} de ${modules.length}</span><span style="font-family:var(--head);font-size:18px;font-weight:600;line-height:1.15;color:var(--ink)">${m.world}</span>${(m.sub ?? m.title) && (m.sub ?? m.title) !== m.world ? `<span style="font-size:12px;line-height:1.3;font-weight:700;color:var(--ink3)">${m.sub ?? m.title}</span>` : ''}</a>
<button aria-expanded="true" aria-label="Ocultar las aventuras de este módulo" class="ghost" style="${S.iconBtn('width:32px;height:32px;border-radius:50%;align-self:flex-start')}">${icon('chevron-up', 18, { sw: 2.4 })}</button>
</div>
${bar}`
    : `<div style="${S.row(12, 'align-items:flex-start;padding:14px 10px 12px 14px')}">
${ring({ size: 42, pct: doneCount / total, label: m.n, font: 15, sw: 3.5, x: 'color:var(--ink)' })}
<a href="#" class="link" style="flex:1;min-width:0;${S.col(3, 'padding-top:1px')}"><span style="${S.eyebrow('font-size:10.5px')}">${m.eyebrow ?? `Módulo ${m.n} de ${modules.length}`}</span><span style="font-family:var(--head);font-size:15.5px;font-weight:800;letter-spacing:-.01em;line-height:1.22;color:var(--ink)">${m.title}</span></a>
<button aria-expanded="true" aria-label="Ocultar las clases de este módulo" class="ghost" style="${S.iconBtn('width:30px;height:30px')}">${icon('chevron-up', 17)}</button>
</div>
${bar}`
  const list = kids
    ? `<div style="padding:10px 8px 10px;border-top:2px solid var(--line2)"><div style="padding:0 8px 6px;font-size:11px;font-weight:900;letter-spacing:.12em;text-transform:uppercase;color:var(--ink3)">Pequeñas aventuras</div>
<ol style="${S.col(2, 'margin:0;padding:0;list-style:none')}">
${rows}
</ol></div>`
    : `<div style="padding:8px 6px 8px;border-top:1px solid var(--line2)"><div style="padding:4px 10px 4px;font-size:10.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--ink3)">Clases</div>
<ol style="${S.col(0, 'margin:0;padding:0;list-style:none')}">
${rows}
</ol></div>`
  const card = `background:var(--surface);border:${kids ? 2 : 1}px solid var(--line);box-shadow:var(--shadow);overflow:hidden`
  const r = kids ? 24 : 18
  const label = `Módulo ${m.n}: ${kids ? m.world : m.title}`
  // In a long module the head of the open module stays pinned while its classes scroll under it.
  const open = pinned
    ? `<section aria-label="${label}" style="flex:none;${card};border-top:0;border-radius:0 0 ${r}px ${r}px">${list}</section>`
    : `<section aria-label="${label}" style="flex:none;${card};border-radius:${r}px">
${head}
${list}
</section>`
  const more = after ? `<div style="padding:14px 14px 4px;font-size:10.5px;font-weight:${kids ? 900 : 700};letter-spacing:.14em;text-transform:uppercase;color:var(--ink3)">Más módulos</div>
${after}` : ''

  return `<aside class="${standalone ? 'lmm-menu' : 'lmm-side'}" aria-label="Contenido del curso" style="${S.col(0, `min-height:0;${standalone ? 'width:100%;height:100%;background:var(--bg);' : ''}`)}">
<div style="${S.row(12, 'padding:18px 12px 14px 16px')}">
${tile ?? courseTile(kids)}
<div style="flex:1;min-width:0;${S.col(3)}">
<span style="font-family:var(--head);font-size:${kids ? 17 : 15.5}px;font-weight:${kids ? 600 : 800};letter-spacing:-.01em;line-height:1.15;color:var(--ink);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-wrap:balance">${courseName}</span>
<span style="font-size:12px;font-weight:${kids ? 800 : 500};color:var(--ink3)">${kicker ?? `${kids ? 'Mi aventura musical' : 'Ruta de aprendizaje'} · ${modules.length} ${modules.length === 1 ? 'módulo' : 'módulos'}`}</span>
</div>
<button class="ghost" aria-label="Ocultar el menú de clases" style="${S.iconBtn('width:32px;height:32px')}">${icon('chevrons-left', 18)}</button>
</div>
${pinned ? `<div style="flex:none;position:relative;z-index:3;margin:2px 10px 0 12px;${card};border-bottom:${kids ? 2 : 1}px solid var(--line2);border-radius:${r}px ${r}px 0 0;box-shadow:0 14px 18px -16px rgba(0,0,0,.5)">${head}</div>` : ''}
<div class="lmm-scroll lmm-fade" style="flex:1;min-height:0;overflow:${scrollY ? 'hidden' : 'auto'};padding:${pinned ? 0 : 2}px 10px 30px 12px;${S.col(kids ? 6 : 4)}">
${scrollY ? `<div style="${S.col(kids ? 6 : 4, `flex:none;margin-top:-${scrollY}px`)}">` : ''}
${pinned ? '' : before}
${open}
${more}
${scrollY ? '</div>' : ''}
</div>
<div style="${S.row(10, 'padding:12px 18px 14px;border-top:1px solid var(--line)')}">
<span style="display:grid;place-items:center;flex:none;width:34px;height:34px;border-radius:50%;background:var(--surface);border:1px solid var(--line);color:var(--ink2);font-size:11px;font-weight:700">${teacher.initials}</span>
<span style="${S.col(1, 'min-width:0')}"><span style="font-size:11px;font-weight:600;color:var(--ink3)">Impartido por</span><span style="font-size:13.5px;font-weight:700;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${teacher.name}</span></span>
</div>
</aside>`
}

/** The collapsed class menu: course, expand control and one numbered dot per class.
 *  `groups` ([{ n, classes }]) lists the whole course, module by module, as the app does. */
export function sidebarMini({ kids = false, classes = M1, activeId = '1.1', doneIds = [], lockedIds = [], teacher = TEACHER, standalone = false, tile = null, groups = null } = {}) {
  const dot = (c, i) => {
    const state = c.id === activeId ? 'current' : doneIds.includes(c.id) ? 'done' : lockedIds.includes(c.id) ? 'locked' : 'todo'
    const n = c.exam ? icon('award', 15) : state === 'locked' ? icon('lock', 13, { sw: 2.4 }) : String(i + 1).padStart(2, '0')
    return `<li><a href="#" aria-label="${c.title}" title="${c.title}" ${state === 'current' ? 'aria-current="page"' : ''} class="${state === 'current' ? '' : 'ghost'}" style="display:grid;place-items:center;width:40px;height:${groups ? 34 : 40}px;border-radius:12px;font-family:var(--head);font-size:13px;font-weight:800;font-variant-numeric:tabular-nums;${state === 'current' ? 'background:linear-gradient(180deg,var(--primary-hi),var(--primary));color:var(--on-primary);box-shadow:0 8px 16px -8px var(--glow)' : state === 'done' ? 'background:var(--success-tint);color:var(--success)' : `border:1px solid var(--line);color:${state === 'locked' ? 'var(--ink3)' : 'var(--ink2)'}`}">${state === 'done' ? icon('check', 16, { sw: 3 }) : n}</a></li>`
  }
  const dots = groups
    ? groups.map((g) => `<li aria-hidden="true" style="margin:${g.n === groups[0].n ? 0 : 6}px 0 1px;font-size:9.5px;font-weight:800;letter-spacing:.1em;color:var(--ink3)">M${g.n}</li>${g.soon ? `<li><span role="img" aria-label="Módulo ${g.n} · ${g.title} · Muy pronto" title="Módulo ${g.n} · ${g.title} · Muy pronto" style="display:grid;place-items:center;width:40px;height:30px;border:1px dashed var(--line);border-radius:12px;color:var(--ink3)">${icon('clock', 14)}</span></li>` : g.classes.map(dot).join('')}`).join('')
    : classes.map(dot).join('')
  return `<aside class="${standalone ? 'lmm-menu' : 'lmm-side'}" aria-label="Contenido del curso" style="${S.col(10, `align-items:center;min-height:0;padding:18px 0 14px;${standalone ? 'width:100%;height:100%;background:var(--bg);' : ''}`)}">
${tile ?? courseTile(kids)}
<button class="ghost" aria-label="Mostrar el menú de clases" aria-expanded="false" style="${S.iconBtn('width:40px;height:36px;border:1px solid var(--line);background:var(--surface)')}">${icon('chevrons-right', 18)}</button>
<div style="width:26px;height:1px;background:var(--line)"></div>
<ol class="${groups ? 'lmm-fade' : ''}" style="${S.col(groups ? 4 : 6, 'margin:0;padding:0;list-style:none;align-items:center;flex:1;min-height:0;overflow:hidden')}">${dots}</ol>
<span aria-label="Impartido por ${teacher.name}" title="Impartido por ${teacher.name}" style="display:grid;place-items:center;flex:none;width:36px;height:36px;border-radius:50%;background:var(--surface);border:1px solid var(--line);color:var(--ink2);font-size:11px;font-weight:700">${teacher.initials}</span>
</aside>`
}

// ---------- header ----------
export function header({ kids = false, classId = '1.1', classTitle = 'Origen y nombres de las notas', moduleN = 1, course = null, moduleLabel = null, student = null } = {}) {
  const m = MODULES[moduleN - 1]
  const courseName = course ?? (kids ? 'Solfeo Infantil Aplicado' : 'Solfeo Aplicado')
  const modName = moduleLabel ?? `Módulo ${m.n} · ${kids ? m.world : m.title}`
  const seg = (label, on, name) => `<button aria-pressed="${on}" style="${S.row(6, `height:30px;padding:0 12px;border:0;border-radius:${kids ? 99 : 8}px;font-size:13px;font-weight:${on ? 700 : 600};background:${on ? 'var(--raised)' : 'transparent'};color:${on ? 'var(--ink)' : 'var(--ink3)'};box-shadow:${on ? 'var(--shadow-sm)' : 'none'}`)}">${icon(name, 15)}<span class="lmm-hide-sm">${label}</span></button>`
  // A class of an instrument course keeps the student tools of the app: streak, about and
  // comments, full screen and "close lesson". Solfeo keeps its Editor entry for authors.
  const tools = student
    ? `<a href="#" aria-label="Racha de ${student.streak} días aprendiendo" title="¡Racha de ${student.streak} días aprendiendo!" class="lift lmm-hide-sm" style="${S.row(5, `height:36px;padding:0 12px 0 9px;border-radius:99px;background:var(--tint);color:var(--primary-text);font-family:var(--head);font-size:13px;font-weight:800;font-variant-numeric:tabular-nums`)}">${icon('flame', 16, { fill: 'currentColor', sw: 1.6 })}${student.streak}</a>
<button class="ghost" aria-label="Acerca de y comentarios${student.comments ? `: ${student.comments} comentarios` : ''}" title="Acerca de y comentarios" style="position:relative;${S.iconBtn()}">${icon('message-square-text', 18)}${student.comments ? `<span aria-hidden="true" style="position:absolute;top:1px;right:0;display:grid;place-items:center;min-width:16px;height:16px;padding:0 4px;border-radius:99px;background:var(--primary);color:var(--on-primary);font-size:10px;font-weight:800;line-height:1">${student.comments}</span>` : ''}</button>
<button class="ghost" aria-label="Pantalla completa" title="Pantalla completa" style="${S.iconBtn()}">${icon('maximize', 18)}</button>
<a href="#" class="ghost" aria-label="Cerrar lección" title="Cerrar lección" style="${S.iconBtn(`border:${kids ? 2 : 1}px solid var(--line);background:var(--surface);color:var(--ink)`)}">${icon('x', 18)}</a>`
    : `<button class="ghost" aria-label="Pantalla completa" style="${S.iconBtn()}">${icon('maximize', 18)}</button>
<a href="#" class="lmm-hide-sm" style="${S.btn('height:36px;padding:0 12px;font-size:13px')}">${icon('pencil', 15)}Editor</a>`
  return `<header data-course-lesson-header style="${S.row(16, 'justify-content:space-between;padding:14px 2px 14px 14px;flex-wrap:wrap')}">
<button aria-label="Abrir el menú de clases" class="ghost lmm-show-md" style="${S.iconBtn(`flex:none;width:40px;height:40px;border:${kids ? 2 : 1}px solid var(--line);border-radius:${kids ? '50%' : '12px'};background:var(--surface);color:var(--ink)`)}">${icon('list', 19)}</button>
<div style="${S.col(5, 'min-width:0;flex:1 1 320px')}">
<nav aria-label="Ruta" style="${S.row(6, `font-size:12.5px;font-weight:${kids ? 700 : 500};color:var(--ink3);min-width:0;white-space:nowrap;overflow:hidden`)}"><a href="#" class="link">${courseName}</a><span aria-hidden="true" style="opacity:.6">/</span><a href="#" class="link" style="overflow:hidden;text-overflow:ellipsis">${modName}</a></nav>
<h1 style="${S.row(10, 'margin:0;min-width:0')}"><span style="flex:none;display:grid;place-items:center;height:26px;padding:0 9px;border-radius:${kids ? 99 : 8}px;background:var(--tint);color:var(--primary-text);font-family:var(--head);font-size:13px;font-weight:${kids ? 700 : 800};font-variant-numeric:tabular-nums">${classId}</span><span title="${classTitle}" style="${classTitle.length > 38 ? S.h(kids ? 20 : 19, kids ? 600 : 800, 'display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;line-height:1.2;text-wrap:balance') : S.h(kids ? 24 : 23, kids ? 600 : 800, 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.2')}">${classTitle}</span></h1>
</div>
<div style="${S.row(8, 'flex:none')}">
<button aria-label="Escuchar la nota de referencia Do4" class="lift" style="${S.row(6, `height:36px;padding:0 13px 0 10px;border:1px solid var(--gold-line);border-radius:99px;background:var(--gold-tint);color:var(--gold);font-size:13px;font-weight:700`)}">${icon('star', 15, { fill: 'currentColor' })}Do4</button>
<div role="group" aria-label="Mundo de aprendizaje" style="${S.row(2, `height:36px;padding:3px;border-radius:${kids ? 99 : 10}px;background:var(--well);border:1px solid var(--line2)`)}">${seg('Clásico', !kids, 'music-2')}${seg('Infantil', kids, 'rainbow')}</div>
${tools}
</div>
</header>`
}

// ---------- activity tabs (top row of the stage) ----------
/** tabs: [{label, kind:'lesson'|'exercise'|'quiz'|'jam', href, done}] */
export function tabs(list, active, { kids = false, phone = false } = {}) {
  const ic = { lesson: 'book-open', exercise: 'music', quiz: 'list-checks', jam: 'drum' }
  // When a class repeats a kind of activity, each tab also names its activity on a second line.
  const two = list.some((t) => t.sub)
  const h = two ? (kids ? 64 : 60) : kids ? 54 : 50
  const cells = list.map((t, i) => {
    const on = i === active
    const tight = list.length > 6
    // In a strip of seven or more tabs the kind icon gives way first, so the number is never cut.
    const mark = t.done ? `<span style="color:var(--success);display:grid;flex:none">${icon('circle-check', 16, { sw: 2.2 })}</span>` : tight ? `<span class="lmm-tab-ic" style="display:grid;flex:none">${icon(ic[t.kind], 16)}</span>` : icon(ic[t.kind], 16)
    const chev = i < list.length - 1 ? `<span style="position:absolute;right:-7px;top:50%;margin-top:-7px;color:var(--ink3);opacity:.5;display:grid">${icon('chevron-right', 14)}</span>` : ''
    const line = on ? `<span style="position:absolute;left:18px;right:18px;bottom:0;height:${kids ? 4 : 3}px;border-radius:3px 3px 0 0;background:var(--primary)"></span>` : ''
    if (two) {
      return `<a href="${t.href || '#'}" role="tab" aria-selected="${on}" ${t.sub ? `title="${t.sub}"` : ''} class="${on ? '' : 'tab'}" style="position:relative;${S.col(3, `align-items:center;justify-content:center;min-width:0;height:${h}px;padding:0 ${tight ? 7 : 14}px;color:${on ? 'var(--primary-text)' : 'var(--ink2)'}`)}">
<span style="${S.row(tight ? 5 : 7, `max-width:100%;min-width:0;font-size:${kids ? 15 : 14}px;font-weight:${on ? 700 : kids ? 700 : 500};white-space:nowrap`)}">${mark}<span style="overflow:hidden;text-overflow:ellipsis">${t.label}</span></span>
${t.sub ? `<span style="${phone ? 'width:0;min-width:100%;text-align:center;' : 'max-width:100%;'}font-size:${kids ? 12 : 11.5}px;line-height:1.2;font-weight:${kids ? 700 : 500};color:${on ? 'var(--ink2)' : 'var(--ink3)'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t.sub}</span>` : ''}
${line}${chev}</a>`
    }
    return `<a href="${t.href || '#'}" role="tab" aria-selected="${on}" class="${on ? '' : 'tab'}" style="position:relative;${S.row(tight ? 6 : 8, `justify-content:center;height:${h}px;padding:0 ${tight ? 10 : 18}px;font-size:${kids ? 15 : 14}px;font-weight:${on ? 700 : kids ? 700 : 500};color:${on ? 'var(--primary-text)' : 'var(--ink2)'};white-space:nowrap`)}">
${mark}<span>${t.label}</span>
${line}
${chev}</a>`
  }).join('\n')
  return `<div role="tablist" aria-label="Actividades de la clase" class="lmm-activity-tabs lmm-scroll${list.length > 6 ? ' lmm-tabs-tight' : ''}" style="display:grid;grid-template-columns:repeat(${list.length},minmax(${two && !phone ? (list.length > 6 ? '90px' : '112px') : 'max-content'},1fr));padding:0 14px;border-bottom:${kids ? 2 : 1}px solid var(--line2);overflow-x:auto">
${cells}
</div>`
}

// ---------- persistent course navigation ----------
export function courseNav({ prev, current, next, prevHref = '#', nextHref = '#', kids = false, steps = 0, step = 0, prevOff = false, nextOff = false, done = null }) {
  const filled = (i) => (done ? done.includes(i) : i < step)
  const dots = steps ? `<span aria-hidden="true" style="${S.row(4)}">${Array.from({ length: steps }, (_, i) => `<span style="width:${i === step ? 18 : 6}px;height:6px;border-radius:99px;background:${i === step ? 'var(--primary)' : filled(i) ? 'var(--success)' : 'var(--line)'}"></span>`).join('')}</span>` : ''
  // The two ends of a course ("Inicio del curso", "Fin del curso") are quiet text, not links.
  const off = (t) => `<span aria-disabled="true" style="${S.row(6, `height:38px;padding:0 12px;font-size:13.5px;font-weight:${kids ? 800 : 600};color:var(--ink3);opacity:.8;white-space:nowrap`)}">${t}</span>`
  const prevLink = `<a href="${prevHref}" aria-label="Anterior: ${prev}" class="ghost" style="${S.row(6, `justify-self:start;min-width:0;max-width:100%;height:38px;padding:0 14px 0 8px;border-radius:${kids ? 99 : 10}px;font-size:13.5px;font-weight:${kids ? 800 : 600};color:var(--ink2)`)}">${icon('chevron-left', 16)}<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${prev}</span></a>`
  const nextLink = `<a href="${nextHref}" aria-label="Siguiente: ${next}" class="lift" style="${S.row(6, `min-width:0;height:38px;padding:0 8px 0 16px;border-radius:${kids ? 99 : 10}px;background:var(--tint);font-size:13.5px;font-weight:${kids ? 800 : 700};color:var(--primary-text)`)}"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${next}</span>${icon('chevron-right', 16)}</a>`
  return `<nav aria-label="Navegación del curso" style="display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:16px;height:${kids ? 62 : 58}px;padding:0 0 0 6px">
${prevOff ? `<span style="justify-self:start">${off(prev)}</span>` : prevLink}
<div aria-current="step" style="${S.col(6, 'align-items:center')}"><span style="font-family:var(--head);font-size:${kids ? 15 : 13.5}px;font-weight:${kids ? 600 : 800};color:var(--ink);white-space:nowrap">${current}</span>${dots}</div>
<div style="${S.row(6, 'justify-self:end;min-width:0;max-width:100%')}">
${nextOff ? off(next) : nextLink}
<button class="ghost" aria-label="Ocultar la barra de navegación" style="${S.iconBtn('width:36px;height:36px')}">${icon('panel-bottom-close', 17)}</button>
</div>
</nav>`
}

/** The raised stage: activity tabs on top, the activity, and the activity's own bar. */
/** With `fit` ({ w, h } = the body's size on the 1440 x 900 design), the activity scales to the
 *  room it gets, like a canvas, so nothing is cut off on shorter screens. Documents skip it and scroll. */
export function stageCard({ tabList, activeTab, kids = false, body, bar = '', x = '', fit = null }) {
  return `<main class="lmm-stage" style="${x}">
${tabList ? tabs(tabList, activeTab, { kids }) : '<div></div>'}
${fit ? `<div class="lmm-fit" data-fit="${[fit.w, fit.h, fit.min ?? '', fit.max ?? ''].join(',')}">${fluid(body)}</div>` : body}
${bar || '<div></div>'}
</main>`
}

/** Compose the whole class screen. `menu` replaces the Solfeo menu (an object for sidebar() or,
 *  with mini, for sidebarMini()); `head` adds header options such as the student tools. */
export function classScreen({ kids = false, activeId, doneIds = [], act = null, classId, classTitle, tabList, activeTab, body, bar = '', nav, stageStyle = '', mini = false, course = null, moduleLabel = null, classes, miniDone = [], fit = null, menu = null, head = {}, under = '', underScroll = 0 }) {
  const actFull = act && tabList ? { label: tabList[activeTab]?.label, ...act } : act
  const side = mini
    ? sidebarMini(menu ? { kids, activeId, ...menu } : { kids, classes, activeId, doneIds: miniDone })
    : sidebar(menu ? { kids, activeId, doneIds, act: actFull, ...menu } : { kids, activeId, doneIds, act: actFull })
  return `<div class="lmm-shell${mini ? ' mini' : ''}">
${rail({ kids })}
${side}
<div class="lmm-main">
${header({ kids, classId, classTitle, course, moduleLabel, ...head })}
${under ? `<div class="lmm-scroll lmm-under" ${underScroll ? 'data-shown-scrolled ' : ''}style="min-height:0;overflow:${underScroll ? 'hidden' : 'auto'}"><div style="${S.col(16, `height:100%;${underScroll ? `margin-top:-${underScroll}px;` : ''}`)}">${stageCard({ tabList, activeTab, kids, body, bar, x: `flex:none;height:100%;${stageStyle}`, fit })}${under}</div></div>` : stageCard({ tabList, activeTab, kids, body, bar, x: stageStyle, fit })}
${courseNav({ ...nav, kids })}
</div>
</div>`
}

// ---------- lesson bar (tools + pager), the bottom row of the stage ----------
export function toolBtn(name, label, { kids = false, on = false, short = null } = {}) {
  return `<button class="${on ? '' : 'ghost'}" aria-label="${label}" aria-pressed="${on}" style="${S.ghost(`height:${kids ? 44 : 38}px;padding:0 ${kids ? 12 : 10}px;border-radius:${kids ? 14 : 10}px;font-size:${kids ? 14 : 13}px;font-weight:${kids ? 800 : 600};${on ? 'background:var(--tint);color:var(--primary-text);' : ''}`)}">${icon(name, kids ? 20 : 17)}<span class="lmm-hide-md lmm-tool-label">${short ?? label}</span></button>`
}

export function lessonBar({ page: p, total, pageTitle = '', first = false, last = false, kids = false, nextLabel = 'Página siguiente' }) {
  const bh = kids ? 48 : 40
  const kb = kids ? 'border-radius:16px;font-weight:800;font-size:15px;' : ''
  return `<div style="${S.row(12, `justify-content:space-between;flex-wrap:wrap;padding:${kids ? '10px 14px' : '10px 12px 10px 10px'};border-top:${kids ? 2 : 1}px solid var(--line2);background:var(--surface)`)}">
<div role="toolbar" aria-label="Herramientas de la lección" style="${S.row(2)}">
${toolBtn('metronome', 'Metrónomo', { kids })}${toolBtn('headphones', 'Escuchar la narración', { kids, short: 'Narración' })}${toolBtn('sliders-horizontal', 'Ajustes de sonido', { kids, short: 'Sonido' })}${toolBtn('settings-2', 'Ajustes de la lección', { kids, short: 'Ajustes' })}${kids ? toolBtn('pause', 'Pausar animaciones', { kids, short: 'Pausar' }) : ''}
</div>
<div style="${S.row(8)}">
<button ${first ? 'disabled="true"' : ''} class="${first ? '' : 'lift'}" style="${S.btn(`height:${bh}px;${kb}${first ? 'color:var(--ink3);background:transparent;box-shadow:none;border-color:var(--line2);cursor:default;' : ''}`)}">${icon('chevron-left', 16)}<span class="lmm-hide-sm">Anterior</span></button>
<button aria-haspopup="listbox" aria-label="Página ${p} de ${total}${pageTitle ? ': ' + pageTitle : ''}. Abrir el índice de páginas" class="ghost" style="${S.row(8, `height:${bh}px;padding:0 12px;border:0;border-radius:${kids ? 16 : 10}px;background:transparent;font-size:${kids ? 15 : 14}px;font-weight:${kids ? 800 : 600};color:var(--ink)`)}"><span style="font-variant-numeric:tabular-nums">Página ${p} / ${total}</span>${icon('chevron-down', 15)}</button>
<button class="press" style="${first && !kids ? S.btn(`height:${bh}px;${kb}`) : S.primary(`height:${bh}px;${kb}${kids ? 'box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 4px 0 var(--primary-deep);' : ''}`)}">${last ? 'Terminar lección' : nextLabel}${icon('chevron-right', 16)}</button>
</div>
</div>`
}

export { ASSET }
