// The approved frame applied to the instrument courses of the database: the class menu, the tabs
// and the course navigation are derived from the real course structure (src/courses.mjs).
import { icon, S } from './kit.mjs'
import { page, classScreen } from './frame.mjs'
import { tabsOf, locate, navOf } from './courses.mjs'
import { MEDALLAS_SON, medallaTambor, timbalito, corcheita } from './kidsart.mjs'

export const H = (name) => `${name}.dc.html`
export const cid = (m, c) => `${m + 1}.${c + 1}`

/** The course tile of the class menu. In the app this is the course thumbnail; the canvas shows the instrument. */
export const courseTile = (kids = false, size = 44) => `<span style="display:grid;place-items:center;flex:none;width:${size}px;height:${size}px;border-radius:${kids ? 15 : 12}px;background:linear-gradient(140deg,#FFB347,#EC7A13 55%,#D9541E);color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 6px 14px -6px var(--glow)">${icon('drum', Math.round(size * 0.54), { sw: 2 })}</span>`

const generic = (t) => /^Módulo \d+$/.test(t)

/** The class menu of a real course with module m open. Classes are numbered module.class, as in Solfeo.
 *  A module without content says so instead of opening onto nothing. */
export function menuOf(course, m, { kids = false } = {}) {
  const total = course.modules.length
  const modules = course.modules.map((mod, i) => {
    const n = i + 1, count = mod.classes.length
    const soon = !mod.classes.some((c) => c.items.length)
    const unit = kids ? (count === 1 ? 'aventura' : 'aventuras') : count === 1 ? 'clase' : 'clases'
    const title = generic(mod.title) && mod.desc ? mod.desc : mod.title
    return {
      n, title, count, soon,
      // a module named only "Módulo n" does not repeat its name under itself
      meta: generic(mod.title) && !mod.desc ? (soon ? 'Muy pronto' : `${count} ${unit}`) : soon ? `Módulo ${n} · Muy pronto` : `Módulo ${n} · ${count} ${unit}`,
      ...(generic(mod.title) && !mod.desc ? { eyebrow: `${course.title} · ${n} de ${total}` } : {}),
      ...(kids ? { world: title, sub: mod.caption ?? '', medal: (course.key === 'son' ? MEDALLAS_SON[i] : null) ?? medallaTambor } : {}),
    }
  })
  const classes = course.modules[m].classes.map((cls, ci) => ({ id: cid(m, ci), title: cls.title, note: cls.items.length ? null : 'Aún sin contenido' }))
  return {
    modules, classes, moduleOpen: m + 1, course: course.title,
    teacher: { name: course.teacher, initials: course.initials }, tile: courseTile(kids),
    mascot: mascotOf(course),
  }
}
/** The guide of a course in the kids world: Timbalito on the timbal courses, Corcheita elsewhere (the app's rule). */
export const mascotOf = (course) => (/timbal/i.test(course.title) ? timbalito : corcheita)
export const mascotName = (course) => (/timbal/i.test(course.title) ? 'Timbalito' : 'Corcheita')

/** The folded menu: every class of the course, module by module (the app lists the whole course). */
export function miniOf(course, { kids = false } = {}) {
  return {
    // a module that has no content yet is one quiet marker, as in the open menu ("Muy pronto")
    groups: course.modules.map((mod, mi) => ({ n: mi + 1, title: generic(mod.title) && mod.desc ? mod.desc : mod.title, soon: !mod.classes.some((c) => c.items.length), classes: mod.classes.map((cls, ci) => ({ id: cid(mi, ci), title: cls.title })) })),
    teacher: { name: course.teacher, initials: course.initials }, tile: courseTile(kids),
  }
}

/**
 * One class screen of a real course. m, c = module and class index; i = the open activity.
 * doneItems = activities of this class already completed; doneClasses / lockedIds use module.class ids.
 */
export function dbScreen({ course, m, c, i = 0, title, kids = false, dark = !kids, mini = false, doneItems = i, doneClasses = [], lockedIds = [], tabless = false, hrefs = {}, comments = 0, streak = 4, body, bar = '', fit = null, under = '', underScroll = 0, props = {}, logic = '', extraCss = '', stageStyle = '', navHrefs = {} }) {
  const loc = locate(course, m, c)
  const all = tabsOf(loc.cls, { done: doneItems })
  const tabList = tabless || !all.length ? null : all.map((t, k) => ({ ...t, href: hrefs[k] ?? '#' }))
  const menu = mini ? { ...miniOf(course, { kids }), doneIds: doneClasses, lockedIds } : { ...menuOf(course, m, { kids }), doneIds: doneClasses, lockedIds }
  return page({
    title, world: kids ? 'kids' : 'classic', dark, props, logic, extraCss,
    body: classScreen({
      kids, mini, menu, activeId: cid(m, c), doneIds: doneClasses, classId: cid(m, c), classTitle: loc.cls.title,
      course: course.title, moduleLabel: generic(loc.module.title) ? (loc.module.desc ? `Módulo ${m + 1} · ${loc.module.desc}` : `Módulo ${m + 1}`) : `Módulo ${m + 1} · ${loc.module.title}`,
      act: all.length ? { done: doneItems, at: i, total: all.length } : null,
      tabList, activeTab: i, body, bar, fit, under, underScroll, stageStyle,
      head: { student: { streak, comments } },
      nav: { ...navOf(loc, i), ...navHrefs },
    }),
  })
}

// ---------- the class action bar (a strip, for activities without a video transport) ----------
const TONES = { ok: ['success', 'success-tint'], bad: ['danger', 'danger-tint'], gold: ['gold', 'gold-tint'] }
/** badge + title + detail on the left, the buttons on the right; `lead` holds tools such as the read-aloud control. */
export function actionBar({ kids = false, badge = 'play', title, detail = '', tone = null, lead = '', buttons = '', prev = false, prevHref = '#', progress = null, x = '' }) {
  const [fg, bg] = TONES[tone] ?? ['primary-text', 'tint']
  return `<div style="position:relative;${S.row(14, `flex-wrap:wrap;padding:12px 14px 12px ${prev ? 12 : 20}px;border-top:${kids ? 2 : 1}px solid var(--line2);background:${tone && tone !== 'gold' ? `var(--${bg})` : 'var(--surface)'};${x}`)}">
${progress !== null ? `<span role="img" aria-label="Progreso de la lección" style="position:absolute;left:0;right:0;top:-1px;height:2px;background:transparent"><span style="display:block;width:${Math.round(progress * 100)}%;height:100%;border-radius:0 2px 2px 0;background:var(--primary)"></span></span>` : ''}
${prev ? `<a href="${prevHref}" aria-label="Anterior" title="Anterior" class="lift" style="display:grid;place-items:center;flex:none;width:40px;height:40px;border-radius:${kids ? 14 : 11}px;background:var(--tint);color:var(--primary-text)">${icon('chevron-left', 18)}</a>` : ''}
${lead}
<div style="${S.row(12, 'flex:1 1 240px;min-width:0')}"><span style="display:grid;place-items:center;flex:none;width:38px;height:38px;border-radius:50%;${tone && tone !== 'gold' ? `background:var(--${fg});color:var(--surface)` : `background:var(--${tone ? bg : 'tint'});${tone === 'gold' ? 'border:1px solid var(--gold-line);' : ''}color:var(--${fg})`}">${icon(badge, 17, badge === 'play' ? { fill: 'currentColor', style: 'margin-left:2px' } : {})}</span>
<div style="${S.col(1, 'min-width:0')}"><strong style="font-family:var(--head);font-size:${kids ? 16.5 : 15.5}px;font-weight:${kids ? 600 : 800};color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${title}</strong>${detail ? `<span style="font-size:13.5px;font-weight:${kids ? 700 : 400};color:var(--ink2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${detail}</span>` : ''}</div></div>
<div style="${S.row(8, 'flex:none;flex-wrap:wrap;justify-content:flex-end')}">${buttons}</div>
</div>`
}
/**
 * A designed waiting or empty state, centred on the stage: one icon tile (or a drawing), a title,
 * one or two lines and at most two actions. Used wherever the app shows a bare line or nothing.
 */
export function emptyState({ kids = false, name = 'clock', art = '', eyebrow = '', title, text = '', note = '', actions = '', tone = null, x = '' }) {
  const [fg, bg] = TONES[tone] ?? ['primary-text', 'tint']
  return `<div style="display:grid;place-items:center;min-height:0;padding:28px 24px;${x}">
<div style="${S.col(0, 'align-items:center;max-width:560px;text-align:center')}">
${art || `<span style="display:grid;place-items:center;width:72px;height:72px;border-radius:${kids ? 26 : 22}px;background:var(--${bg});color:var(--${fg});box-shadow:inset 0 0 0 1px var(--${tone === 'gold' ? 'gold-line' : 'tint2'})">${icon(name, 30, { sw: 1.8 })}</span>`}
${eyebrow ? `<span style="${S.eyebrow('margin-top:20px')}">${eyebrow}</span>` : ''}
<h2 style="${S.h(kids ? 27 : 25, kids ? 600 : 800, `margin-top:${eyebrow ? 8 : 20}px;line-height:1.18;text-wrap:balance`)}">${title}</h2>
${text ? `<p style="${S.p(kids ? 16.5 : 15.5, `margin-top:10px;max-width:50ch;${kids ? 'font-weight:700;' : ''}`)}">${text}</p>` : ''}
${actions ? `<div style="${S.row(10, 'margin-top:22px;flex-wrap:wrap;justify-content:center')}">${actions}</div>` : ''}
${note ? `<p style="${S.p(13, 'margin-top:16px;max-width:54ch;color:var(--ink3)')}">${note}</p>` : ''}
</div></div>`
}

export const nextBtn = (label = 'Siguiente', { href = '#', kids = false, ic = 'arrow-right', x = '' } = {}) => `<a href="${href}" class="press" style="${S.chunky(`height:46px;font-size:14.5px;${kids ? 'border-radius:16px;font-weight:600;font-size:16.5px;' : ''}${x}`)}">${label}${ic ? icon(ic, 17) : ''}</a>`
export const sideBtn = (label, name = null, { href = '#', kids = false, x = '' } = {}) => `<a href="${href}" class="lift" style="${S.btn(`height:46px;padding:0 16px;font-family:var(--head);font-weight:700;${kids ? 'border-radius:16px;border-width:2px;font-weight:600;font-size:15.5px;' : ''}${x}`)}">${name ? icon(name, 16) : ''}${label}</a>`

// ---------- what follows the stage when the student scrolls ----------
const block = (inner, x = '') => `<section style="flex:none;padding:22px 26px 24px;border:1px solid var(--line);border-radius:var(--r3);background:var(--surface);box-shadow:var(--shadow);${x}">${inner}</section>`
const h3 = (t, name) => `<h2 style="${S.row(9, 'margin:0 0 10px;font-family:var(--head);font-size:15.5px;font-weight:800;letter-spacing:-.01em;color:var(--ink)')}"><span style="display:grid;color:var(--primary-text)">${icon(name, 17)}</span>${t}</h2>`

/** "Descripción" and "Notas y explicación" of the open activity, then "Sobre esta lección" of the class. */
export function written({ description = '', notes = [], about = '' }) {
  const para = (t) => `<p style="${S.p(15, 'line-height:1.8;max-width:86ch')}">${t}</p>`
  return block(`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:22px 40px">
${description ? `<div>${h3('Descripción', 'file-text')}${para(description)}</div>` : ''}
${notes.length ? `<div style="${S.col(10)}">${h3('Notas y explicación', 'book-open').replace('margin:0 0 10px', 'margin:0')}${notes.map(para).join('')}</div>` : ''}
</div>
${about ? `<div style="margin-top:20px;padding:16px 18px;border:1px solid var(--line2);border-radius:14px;background:var(--sunken)">${h3('Sobre esta lección', 'info')}${para(about)}</div>` : ''}`)
}

const avatar = (initials, x = '') => `<span style="display:grid;place-items:center;flex:none;width:34px;height:34px;border-radius:50%;background:var(--sunken);border:1px solid var(--line);font-size:11px;font-weight:700;color:var(--ink2);${x}">${initials}</span>`
function comment({ who, initials, when, text, teacher = false, likes = 0, mine = false, replies = [] }) {
  const act = (name, t) => `<button class="ghost" style="${S.ghost('height:30px;padding:0 8px;font-size:12.5px')}">${icon(name, 14)}${t}</button>`
  return `<li style="${S.row(12, 'align-items:flex-start')}">
${avatar(initials, teacher ? 'background:var(--tint);border-color:var(--tint2);color:var(--primary-text);' : '')}
<div style="${S.col(6, 'flex:1;min-width:0')}">
<div style="${S.row(8, 'flex-wrap:wrap;row-gap:2px')}"><strong style="font-size:14px;font-weight:700;color:var(--ink)">${who}</strong>${teacher ? `<span style="height:20px;padding:0 8px;border:1px solid var(--gold-line);border-radius:99px;background:var(--gold-tint);font-size:11px;font-weight:700;line-height:18px;color:var(--gold)">Instructor</span>` : ''}<span style="font-size:12.5px;color:var(--ink3)">${when}</span></div>
<p style="${S.p(14.5, 'line-height:1.6;color:var(--ink)')}">${text}</p>
<div style="${S.row(2, 'margin-left:-8px;flex-wrap:wrap')}">${likes ? `<button aria-pressed="${mine}" style="${S.row(6, `height:30px;margin:0 6px 0 8px;padding:0 10px;border:1px solid ${mine ? 'var(--primary)' : 'var(--line)'};border-radius:99px;background:${mine ? 'var(--tint)' : 'transparent'};font-size:12.5px;font-weight:700;color:${mine ? 'var(--primary-text)' : 'var(--ink2)'}`)}">${icon('thumbs-up', 13)}${likes}</button>` : ''}${act('reply', 'Responder')}${act('smile-plus', 'Reaccionar')}</div>
${replies.length ? `<ol style="${S.col(14, 'margin:6px 0 0;padding:2px 0 2px 16px;list-style:none;border-left:2px solid var(--line2)')}">${replies.map(comment).join('')}</ol>` : ''}
</div></li>`
}
/** The class discussion: the same thread under every activity of the class. */
export function discussion({ count = 0, threads = [] }) {
  return block(`<div style="${S.row(10, 'margin-bottom:14px')}">${h3('Discusión', 'message-circle').replace('margin:0 0 10px', 'margin:0')}${count ? `<span style="display:grid;place-items:center;min-width:22px;height:22px;padding:0 7px;border-radius:99px;background:var(--tint);font-size:12px;font-weight:800;color:var(--primary-text)">${count}</span>` : ''}</div>
<div style="${S.row(12, 'align-items:flex-start')}">
${avatar('AR', 'background:var(--tint2);border-color:transparent;color:var(--primary-text);')}
<div style="${S.col(8, 'flex:1;min-width:0')}">
<textarea rows="3" aria-label="Escribe un comentario" placeholder="Escribe un comentario..." style="width:100%;min-height:76px;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--sunken);font:inherit;font-size:14.5px;line-height:1.5;color:var(--ink);resize:vertical"></textarea>
<div style="${S.row(12, 'justify-content:space-between;flex-wrap:wrap')}"><span style="font-size:12.5px;color:var(--ink3)">Presiona Cmd+Enter para enviar</span><button class="press" style="${S.primary('height:38px')}">${icon('send', 15)}Publicar</button></div>
</div></div>
${threads.length ? `<ol style="${S.col(18, 'margin:20px 0 0;padding:18px 0 0;list-style:none;border-top:1px solid var(--line2)')}">${threads.map(comment).join('')}</ol>` : `<p style="${S.p(14.5, 'margin-top:18px;padding-top:18px;border-top:1px solid var(--line2);color:var(--ink3)')}">Aún no hay comentarios. ¡Sé el primero en iniciar la conversación!</p>`}`)
}
