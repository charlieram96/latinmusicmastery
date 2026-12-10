// Reference sheets: the class menu state by state, and the system behind both worlds.
// Notes on the sheets are in English (they are for the people building the app); the interface stays in Spanish.
import { icon, S, chunkyTone } from './kit.mjs'
import { page, sidebar, sidebarMini, classNode, segs, tabs, toolBtn } from './frame.mjs'
import { NOTES, NOTE_COLORS, MODULES } from './data.mjs'
import { corcheita, lechuza, aranita, timbalito, mariposa, pajarito, girasol, brote, destello, estrella, cofre, cara, MUNDOS } from './kidsart.mjs'
import { paper, kh, kp, tag, kbtn, kbtn2, round, bubble } from './kidskit.mjs'
import { staff } from './notation.mjs'

const INK = '#283852'
const cap = (t, x = '') => `<span style="font-size:12.5px;line-height:1.45;font-weight:500;color:var(--ink3);text-wrap:pretty;${x}">${t}</span>`
const block = (title, inner, x = '') => `<section style="${S.col(14, `min-width:0;${x}`)}"><h2 style="margin:0;font-size:11.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--ink3)">${title}</h2>${inner}</section>`
const sw = (name, v, border = false) => `<div style="${S.col(6, 'min-width:0')}"><div style="height:42px;border-radius:10px;background:var(${v});${border ? 'border:1px solid var(--line);' : ''}"></div><span style="font-size:11.5px;font-weight:600;color:var(--ink2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${name}</span></div>`
const palette = (label, cls, cells, cols = 6) => `<div class="lmm ${cls}" style="${S.col(14, 'flex:1 1 0;min-width:0;padding:20px 22px 18px;border-radius:18px;border:1px solid var(--line);background:var(--bg)')}">
<span style="font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--ink3)">${label}</span>
<div style="display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));gap:12px 10px">${cells.map(([n, v, b]) => sw(n, v, b)).join('')}</div></div>`
const principle = (name, title, text, kids = false) => `<div style="${S.col(7, `flex:1 1 0;min-width:0;padding:16px 18px 17px;border-radius:${kids ? 22 : 16}px;background:var(--surface);border:${kids ? 2 : 1}px solid var(--line);${kids ? 'box-shadow:var(--shadow-sm)' : ''}`)}"><span style="display:grid;place-items:center;width:34px;height:34px;border-radius:${kids ? '50%' : '10px'};background:${kids ? 'var(--violet-tint)' : 'var(--tint)'};color:${kids ? 'var(--violet)' : 'var(--primary-text)'}">${icon(name, 17, { sw: kids ? 2.4 : 2 })}</span><strong style="font-family:var(--head);font-size:${kids ? 17 : 15}px;font-weight:${kids ? 600 : 800};letter-spacing:-.01em;color:var(--ink)">${title}</strong><span style="font-size:13px;line-height:1.5;font-weight:${kids ? 700 : 400};color:var(--ink2);text-wrap:pretty">${text}</span></div>`

// ---------- the class menu, state by state ----------
export function menuClases() {
  const W = 1640, H = 1200, PH = 874
  const panel = (label, note, inner, w = 332, extra = '') => `<figure style="position:relative;${S.col(12, 'margin:0;flex:none')}">
<figcaption style="${S.col(3, `width:${w + 2}px;min-height:40px;justify-content:flex-end`)}"><strong style="font-family:var(--head);font-size:14px;font-weight:800;letter-spacing:-.01em;color:var(--ink);white-space:nowrap">${label}</strong><span style="font-size:12.5px;line-height:1.35;color:var(--ink3);white-space:nowrap">${note}</span></figcaption>
<div style="display:flex;gap:12px">${inner}</div>${extra}
</figure>`
  const shell = (cls, inner, w = 332) => `<div class="lmm ${cls}" style="position:relative;box-sizing:content-box;width:${w}px;height:${PH}px;border:1px solid var(--line);border-radius:26px;overflow:hidden;box-shadow:var(--shadow-lg)">${inner}</div>`
  const callout = (n, top) => `<span aria-hidden="true" style="position:absolute;left:-13px;top:${top}px;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--primary);color:#fff;font-family:var(--head);font-size:12.5px;font-weight:800;box-shadow:0 0 0 3px var(--bg)">${n}</span>`
  const part = (n, title, text) => `<li style="display:grid;grid-template-columns:26px minmax(0,1fr);column-gap:10px;align-items:start"><span aria-hidden="true" style="display:grid;place-items:center;width:22px;height:22px;margin-top:1px;border-radius:50%;background:var(--primary);color:#fff;font-family:var(--head);font-size:11.5px;font-weight:800">${n}</span><span style="font-size:13px;line-height:1.45;color:var(--ink2);text-wrap:pretty"><strong style="font-weight:700;color:var(--ink)">${title}.</strong> ${text}</span></li>`
  const state = (node, name, text) => `<div style="display:grid;grid-template-columns:30px minmax(0,1fr);column-gap:10px;align-items:start"><span style="display:grid;place-items:center;height:24px">${node}</span><span style="font-size:13px;line-height:1.45;color:var(--ink2);text-wrap:pretty"><strong style="font-weight:700;color:var(--ink)">${name}.</strong> ${text}</span></div>`
  const T = 52 // caption height + gap: where a panel starts inside its figure
  const body = `<div style="${S.col(30, `width:${W}px;height:${H}px;padding:40px 26px 0 34px;background:var(--bg)`)}">
<header style="display:grid;grid-template-columns:minmax(0,1.04fr) minmax(0,1.1fr) minmax(0,1.1fr);gap:40px;align-items:start;padding-right:14px">
<div style="${S.col(10)}"><span style="${S.eyebrow()}">The class menu</span><h1 style="${S.h(36, 800, 'letter-spacing:-.03em;white-space:nowrap')}">One menu, every state</h1><p style="${S.p(15.5, 'line-height:1.55')}">The module you are in is one raised card that holds its classes as a path. Everything else stays quiet. Both worlds use the same parts in the same order.</p></div>
<div style="${S.col(10, 'padding-top:6px')}"><h2 style="margin:0;font-size:11.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--ink3)">How to read it</h2>
<ol style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 22px;margin:0;padding:0;list-style:none">
${part(1, 'Course', 'Its name, and the control that folds the menu away.')}
${part(2, 'Open module', 'Number, name and progress, on one card.')}
${part(3, 'Class path', 'Every class of the module, top to bottom.')}
${part(4, 'You are here', 'Only this class shows the activities inside it.')}
${part(5, 'More modules', 'Quiet rows. Opening one swaps the card.')}
${part(6, 'Teacher', 'Who gives the course.')}
</ol></div>
<div style="${S.col(10, 'padding-top:6px')}"><h2 style="margin:0;font-size:11.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--ink3)">The five class states</h2>
<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 22px">
${state(classNode('done'), 'Completada', 'Green check, and a green line to the next class.')}
${state(classNode('current'), 'Estás aquí', 'Orange, softly pulsing. One per menu.')}
${state(classNode('todo'), 'Pendiente', 'A hollow dot on the line.')}
${state(classNode('locked'), 'Con suscripción', 'Visible, and it opens the plan step.')}
${state(classNode('exam'), 'Examen final', 'The module evaluation, always last.')}
</div></div>
</header>
<div style="display:flex;gap:20px;align-items:flex-start">
${panel('Classic · night', 'In progress: class 1.2, exercise', shell('dark', sidebar({ activeId: '1.2', doneIds: ['1.1'], act: { done: 1, at: 1, total: 3, label: 'Ejercicio' }, standalone: true })), 332, `${callout(1, T + 28)}${callout(2, T + 108)}${callout(3, T + 228)}${callout(4, T + 321)}${callout(5, T + 678)}${callout(6, T + 834)}`)}
${panel('Classic · day', 'Further along, with locked classes', shell('', sidebar({ activeId: '1.4', doneIds: ['1.1', '1.2', '1.3'], lockedIds: ['1.5', '1.6', 'Examen'], act: { done: 2, at: 2, total: 5, label: 'Ejercicio 2' }, standalone: true })))}
${panel('Folded', 'One numbered dot per class', `${shell('dark', sidebarMini({ activeId: '1.2', doneIds: ['1.1'], standalone: true }), 76)}${shell('', sidebarMini({ activeId: '1.4', doneIds: ['1.1', '1.2', '1.3'], standalone: true }), 76)}`, 164)}
${panel('Kids · day', 'The same parts, as an adventure trail', shell('kids', sidebar({ kids: true, activeId: '1.2', doneIds: ['1.1'], act: { done: 1, at: 1, total: 3, label: 'Ejercicio' }, standalone: true })))}
${panel('Kids · night', 'Three adventures done', shell('kids dark', sidebar({ kids: true, activeId: '1.4', doneIds: ['1.1', '1.2', '1.3'], act: { done: 0, at: 0, total: 4, label: 'Lección' }, standalone: true })))}
</div>
</div>`
  return page({ title: 'Menú de clases · Todos los estados', dark: false, body, w: W, h: H, fixed: true })
}

// ---------- system · classic world ----------
export function sistemaClasico({ dark = true } = {}) {
  const W = 1440, H = 1440
  const CLASSIC = [['Canvas', '--bg', true], ['Stage', '--surface', true], ['Raised', '--raised', true], ['Sunken', '--sunken', true], ['Line', '--line'], ['Text', '--ink'],
    ['Text 2', '--ink2'], ['Brand', '--primary'], ['Brand edge', '--primary-deep'], ['Brand text', '--primary-text'], ['Tint', '--tint', true], ['Do4 reference', '--gold'],
    ['Correct', '--success'], ['Incorrect', '--danger'], ['Loop · info', '--info'], ['Notation ink', '--note', true], ['Staff', '--staff'], ['Guide', '--guide']]
  const type = (sample, style, note) => `<div style="${S.col(3)}"><span style="${style}">${sample}</span>${cap(note)}</div>`
  const line = (el, note) => `<div style="${S.row(14, 'min-height:46px')}">${el}${cap(note, 'flex:1;min-width:0')}</div>`
  const opt = (letter, text, kind) => {
    const c = {
      base: ['var(--line)', 'var(--raised)', 'background:var(--sunken);color:var(--ink2);border:1px solid var(--line)', ''],
      sel: ['var(--primary)', 'var(--tint)', 'background:var(--primary);color:var(--on-primary)', ''],
      ok: ['var(--success)', 'var(--success-tint)', 'background:var(--success);color:var(--surface)', `<span style="${S.row(6, 'font-size:12px;font-weight:700;color:var(--success)')}">Correcta${icon('circle-check', 20)}</span>`],
      bad: ['var(--danger)', 'var(--danger-tint)', 'background:var(--danger);color:var(--surface)', `<span style="${S.row(6, 'font-size:12px;font-weight:700;color:var(--danger)')}">Tu elección${icon('circle-x', 20)}</span>`],
    }[kind]
    return `<div style="${S.row(12, `min-height:50px;padding:8px 14px 8px 10px;border:1.5px solid ${c[0]};border-radius:14px;background:${c[1]};font-size:14.5px;font-weight:500;color:var(--ink)`)}"><span style="display:grid;place-items:center;flex:none;width:30px;height:30px;border-radius:9px;font-family:var(--head);font-size:12px;font-weight:800;${c[2]}">${letter}</span><span style="flex:1">${text}</span>${c[3]}</div>`
  }
  const feedback = (tone, name, title, detail, key) => `<div role="status" style="${S.row(12, `padding:10px 10px 10px 14px;border-radius:14px;background:var(--${tone}-tint)`)}"><span style="display:grid;place-items:center;flex:none;width:30px;height:30px;border-radius:50%;background:var(--${tone});color:var(--surface)">${icon(name, 15, { sw: 3 })}</span><div style="${S.col(1, 'flex:1;min-width:0')}"><strong style="font-family:var(--head);font-size:14px;font-weight:800;color:var(--${tone})">${title}</strong><span style="font-size:12.5px;line-height:1.4;color:var(--ink)">${detail}</span></div><span style="${chunkyTone(key, 'height:40px;padding:0 16px;font-size:13.5px;border-radius:12px')}">Continuar${icon('arrow-right', 15)}</span></div>`
  const nodeRow = (state, t) => `<span style="${S.row(8, 'font-size:13px;font-weight:500;color:var(--ink2);white-space:nowrap')}"><span style="display:grid;place-items:center;width:26px;height:26px">${classNode(state)}</span>${t}</span>`
  const read = (k, v) => `<span style="${S.col(2, 'align-items:flex-start')}"><span style="font-size:9.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--ink3)">${k}</span><span style="font-family:var(--head);font-size:14px;font-weight:800;font-variant-numeric:tabular-nums;color:var(--ink)">${v}</span></span>`
  const body = `<div style="${S.col(34, `width:${W}px;height:${H}px;padding:48px 56px 0;background:radial-gradient(1100px 600px at 84% -18%,var(--ambient),transparent 64%),var(--bg)`)}">
<header style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr);gap:48px;align-items:end">
<div style="${S.col(10)}"><span style="${S.eyebrow()}">System · Classic world</span><h1 style="${S.h(42, 800, 'letter-spacing:-.03em')}">Studio Amber, in order</h1><p style="${S.p(16, 'line-height:1.55;max-width:52ch')}">The brand the app already has: LMM orange, Montserrat with Inter, warm neutrals. What changes is the order. One set of names works by night (the default) and by day.</p></div>
<div style="${S.row(14, 'align-items:stretch')}">
${principle('layers', 'One stage', 'The activity lives on one raised card. The menu and the navigation sit on the quiet canvas around it.')}
${principle('mouse-pointer-click', 'One orange action', 'On each screen a single button carries the brand colour: the one that moves you forward.')}
${principle('route', 'Always located', 'The menu, the tabs and the bottom row say the same thing: where you are and what comes next.')}
</div>
</header>
${block('Colour · the same names by night and by day', `<div style="${S.row(18, 'align-items:stretch')}">${palette('Night · the app default', 'dark', CLASSIC)}${palette('Day', '', CLASSIC)}</div>`)}
<div style="display:grid;grid-template-columns:1.05fr 1.2fr 1fr;gap:44px">
${block('Type', `<div style="${S.col(13)}">
${type('Origen y nombres', 'font-family:var(--head);font-size:38px;font-weight:800;letter-spacing:-.035em;line-height:1.05;color:var(--ink)', 'Montserrat 800 · 52 on the cover, 38 for a page title')}
${type('Un sonido, dos nombres', 'font-family:var(--head);font-size:23px;font-weight:800;letter-spacing:-.022em;line-height:1.15;color:var(--ink)', 'Montserrat 800 · 23 · class title, card titles')}
${type('Ambos nombres señalan la misma altura.', 'font-size:17px;line-height:1.6;color:var(--ink)', 'Inter 400 · 17 / 1.62 · reading')}
${type('Página siguiente · Ejercicio 1', 'font-size:14px;font-weight:600;color:var(--ink)', 'Inter 600 · 14 · controls and the class menu')}
${type(`<span style="${S.row(10, S.eyebrow())}"><span style="width:22px;height:2px;border-radius:2px;background:var(--primary)"></span>Clase 1.1 · Lección</span>`, '', 'Inter 700 · 11 · eyebrow, always with its line')}
</div>`)}
${block('Actions', `<div style="${S.col(8)}">
${line(`<button class="press" style="${S.chunky('height:48px;padding:0 22px;font-size:14.5px')}">${icon('play', 15, { fill: 'currentColor' })}Empezar lección</button>`, 'The forward action. One per screen, with the pressed-key edge.')}
${line(`<button class="press" style="${S.primary()}">Página siguiente${icon('chevron-right', 16)}</button><button class="lift" style="${S.btn()}">${icon('chevron-left', 16)}Anterior</button>`, 'Inside a bar: primary and secondary.')}
${line(`<span style="${S.row(2)}">${toolBtn('metronome', 'Metrónomo')}${toolBtn('headphones', 'Escuchar la narración', { short: 'Narración', on: true })}</span>`, 'Tools carry their name. On is tinted.')}
${line(`<button disabled="true" style="${S.chunky('height:44px;padding:0 20px;font-size:14px;opacity:.45;box-shadow:none;cursor:default')}">Comprobar respuesta</button>`, 'Waiting for an answer.')}
${line(`<span style="${chunkyTone('ok', 'height:44px;padding:0 18px;font-size:14px')}">Continuar${icon('arrow-right', 15)}</span><span style="${chunkyTone('bad', 'height:44px;padding:0 18px;font-size:14px')}">Continuar${icon('arrow-right', 15)}</span>`, 'After checking, it takes the colour of the result.')}
${line(`<button class="lift" style="${S.row(6, 'height:36px;padding:0 13px 0 10px;border:1px solid var(--gold-line);border-radius:99px;background:var(--gold-tint);color:var(--gold);font-size:13px;font-weight:700')}">${icon('star', 15, { fill: 'currentColor' })}Do4</button>`, 'The reference pitch, in every header.')}
</div>`)}
${block('Layers and corners', `<div style="${S.col(12)}">
<div style="padding:12px 12px 12px;border-radius:18px;background:var(--bg);border:1px dashed var(--line)">
<span style="font-size:11.5px;font-weight:600;color:var(--ink3)">Canvas · quiet, carries the menu</span>
<div style="display:grid;grid-template-columns:86px minmax(0,1fr);gap:10px;margin-top:8px;align-items:start">
<div style="${S.col(6, 'padding:10px;border-radius:14px;background:var(--surface);border:1px solid var(--line);box-shadow:var(--shadow)')}"><span style="font-size:11px;font-weight:600;line-height:1.3;color:var(--ink2)">Module card</span>${[1, 0.7, 0.85].map((w) => `<span style="width:${w * 100}%;height:5px;border-radius:99px;background:var(--line)"></span>`).join('')}</div>
<div style="${S.col(8, 'padding:12px;border-radius:22px;background:var(--surface);border:1px solid var(--line);box-shadow:var(--shadow-lg)')}"><span style="font-size:11.5px;font-weight:700;color:var(--ink)">Stage · radius 22</span>
<div style="padding:9px 10px;border-radius:14px;background:var(--sunken);border:1px solid var(--line2);font-size:11px;font-weight:600;color:var(--ink2)">Well · sunken, for figures and maps</div>
<div style="${S.row(8)}"><span style="padding:7px 10px;border-radius:10px;background:var(--raised);border:1px solid var(--line);box-shadow:var(--shadow-sm);font-size:11px;font-weight:600;color:var(--ink)">Raised control</span><span style="font-size:11px;color:var(--ink3)">radius 10</span></div>
</div></div></div>
<div style="${S.row(12, 'align-items:flex-end')}">${[['8', 'Chips'], ['10', 'Buttons'], ['14', 'Blocks'], ['22', 'Stage'], ['99', 'Pills']].map(([r, t]) => `<div style="${S.col(5, 'align-items:center;flex:1')}"><div style="width:100%;height:58px;border:1.5px solid var(--ink3);border-radius:${r}px;background:var(--surface)"></div><span style="font-size:11.5px;font-weight:600;color:var(--ink2);white-space:nowrap">${r} · ${t}</span></div>`).join('')}</div>
</div>`)}
</div>
<div style="display:grid;grid-template-columns:1.05fr 1.2fr 1fr;gap:44px">
${block('Where you are', `<div style="${S.col(14)}">
<div style="display:grid;grid-template-columns:repeat(2,max-content);gap:6px 22px">${nodeRow('done', 'Completada')}${nodeRow('current', 'Estás aquí')}${nodeRow('todo', 'Pendiente')}${nodeRow('locked', 'Con suscripción')}${nodeRow('exam', 'Examen final')}</div>
<div style="${S.row(12)}">${segs(1, 1, 3, 'Ejercicio')}</div>
${cap('Inside the current class: one segment per activity. Green is done, orange is now.')}
<div style="border:1px solid var(--line);border-radius:16px;background:var(--surface);overflow:hidden">${tabs([{ label: 'Lección', kind: 'lesson', done: true }, { label: 'Ejercicio', kind: 'exercise' }, { label: 'Quiz', kind: 'quiz' }], 1)}</div>
${cap('Activity tabs: equal columns, brand text and an underline. No filled rectangle.')}
</div>`)}
${block('Answers and feedback', `<div style="${S.col(8)}">${opt('A', 'No elegida', 'base')}${opt('B', 'Elegida', 'sel')}${opt('C', 'El arte de organizar sonidos y silencios.', 'ok')}${opt('D', 'Solo sonidos fuertes.', 'bad')}
<div style="height:4px"></div>
${feedback('success', 'check', '¡Correcto!', 'La explicación aparece junto al resultado.', 'ok')}
${feedback('danger', 'x', 'No es correcto', 'Respuesta correcta y el porqué, sin regaños.', 'bad')}
</div>`)}
${block('Notation and playback', `<div style="${S.col(12)}">
<div style="padding:14px 16px 4px;border:1px solid var(--line2);border-radius:16px;background:var(--sunken)">${staff({ width: 300, sp: 12, notes: [{ step: -2, label: 'Do' }, { step: 2, label: 'Sol', color: 'var(--primary)', labelColor: 'var(--primary-text)', bold: true }, { step: 5, label: 'Do' }], top: 2.5, bottom: 4.4, label: 'Ejemplo de pentagrama' })}</div>
${cap('Bravura, 12 px or more between lines. Ink and paper follow the theme: white notation at night. Orange marks what sounds.')}
<div style="${S.col(8, 'padding:10px 12px 12px;border:1px solid var(--line);border-radius:16px;background:var(--surface)')}">
<div style="${S.row(10)}"><span style="font-size:12px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--ink2);white-space:nowrap">0:14<span style="color:var(--ink3)"> / 0:42</span></span><input type="range" min="0" max="42" step="1" value="14" aria-label="Posición del video"></div>
<div style="${S.row(10, 'justify-content:space-between')}"><span style="${S.row(8)}"><span style="display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:linear-gradient(180deg,var(--primary-hi),var(--primary));color:var(--on-primary)">${icon('pause', 17, { fill: 'currentColor' })}</span><span style="${S.row(14, 'height:40px;padding:0 14px;border-radius:11px;background:var(--well);border:1px solid var(--line2)')}">${read('Compás', '3 / 8')}${read('Tempo', '90')}</span></span><span style="${S.chunky('height:40px;padding:0 16px;font-size:13.5px;border-radius:12px')}">Tu turno${icon('arrow-right', 15)}</span></div>
</div>
${cap('One transport for every video: drag to seek, loop A to B, speed, captions. The next step sits beside the metronome.')}
</div>`)}
</div>
</div>`
  return page({ title: 'Sistema · Mundo clásico', dark, body, w: W, h: H, fixed: true })
}

// ---------- system · kids world ----------
export function sistemaInfantil({ dark = false } = {}) {
  const W = 1440, H = 1440
  const KIDS = [['Canvas', '--bg', true], ['Stage', '--surface', true], ['Sunken', '--sunken', true], ['Line', '--line'], ['Text', '--ink'], ['Text 2', '--ink2'],
    ['Action', '--primary'], ['Edge', '--primary-deep'], ['Chunk', '--chunk'], ['Voice', '--violet'], ['Sky', '--sky-a', true], ['Hill', '--hill2']]
  const who = (art, name, role, w = 132) => `<div style="${S.col(4, `align-items:center;justify-content:flex-end;text-align:center;width:${w}px`)}">${art}<span style="margin-top:4px;font-family:var(--head);font-size:16px;font-weight:600;color:var(--ink)">${name}</span><span style="font-size:12.5px;font-weight:700;line-height:1.35;color:var(--ink2);text-wrap:balance">${role}</span></div>`
  const trail = (i, state) => {
    const c = NOTE_COLORS[i % 7]
    return `<span style="position:relative;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:${c.fill};border:2.5px solid ${c.line};color:${INK};font-family:var(--head);font-size:18px;font-weight:700;box-shadow:${state === 'current' ? '0 0 0 3px var(--tint),0 0 0 6px var(--primary)' : `0 3px 0 ${c.line}`};${state === 'todo' ? 'opacity:.78' : ''}">${i + 1}${state === 'done' ? `<span style="position:absolute;right:-8px;bottom:-7px">${estrella({ size: 21 })}</span>` : ''}</span>`
  }
  const lab = (el, t) => `<span style="${S.col(6, 'align-items:center')}">${el}<span style="font-size:12px;font-weight:800;color:var(--ink2);white-space:nowrap">${t}</span></span>`
  const body = `<div style="${S.col(30, `width:${W}px;height:${H}px;padding:48px 56px 0;background:var(--bg)`)}">
<header style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr);gap:48px;align-items:end">
<div style="${S.col(8)}"><span style="font-size:12px;font-weight:900;letter-spacing:.12em;text-transform:uppercase;color:var(--violet)">System · Kids world · ages 6 to 9</span><h1 style="${kh(39, 'white-space:nowrap')}">One family, cut from paper</h1><p style="${kp(16, 'max-width:52ch;line-height:1.5')}">The same frame, tabs, tools and navigation as the classic world. What changes is the voice: Fredoka and Nunito, bigger targets, and one vector family in place of emoji.</p></div>
<div style="${S.row(14, 'align-items:stretch')}">
${principle('rainbow', 'The world is the page', 'Each module has its place. The lesson happens inside it, not in a box on top of it.', true)}
${principle('pointer', 'A thick edge means press', 'Anything a child can press has a chunky bottom edge. Nothing else does.', true)}
${principle('heart', 'Kind feedback', 'A right answer is a party. A wrong one gets a hint, soft tears and another try.', true)}
</div>
</header>
<div style="display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:36px">
${block('Colour · day and night', `<div style="${S.row(14, 'align-items:stretch')}">${palette('Day', 'kids', KIDS)}${palette('Night', 'kids dark', KIDS)}</div>`)}
${block('The seven note colours · Do to Si', `<div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:10px;padding-top:2px">${NOTE_COLORS.map((c, i) => `<div style="${S.col(8, 'align-items:center')}"><div style="${S.col(4, `align-items:center;justify-content:center;width:100%;height:92px;border:3px solid ${c.line};border-radius:20px;background:${c.fill};box-shadow:0 5px 0 ${c.line};color:${INK}`)}">${cara(30)}<span style="font-family:var(--head);font-size:21px;font-weight:600;line-height:1">${NOTES[i].es}</span></div><span style="font-size:11px;font-weight:800;color:var(--ink3)">${c.fill}</span></div>`).join('')}</div>
${cap('Every note keeps its colour everywhere: stairs, friends, trail numbers.', 'font-weight:700')}`)}
</div>
${block('The cast · flat fills, one darker outline, dot eyes and a small smile', `<div style="${S.row(6, `align-items:flex-end;justify-content:space-between;padding:20px 26px 18px;${paper()}`)}">
${who(corcheita({ size: 104, pose: 'hola' }), 'Corcheita', 'Greets and guides')}
${who(corcheita({ size: 104, pose: 'senala' }), 'Corcheita', 'Points at what matters')}
${who(`<div style="position:relative">${corcheita({ size: 112, pose: 'alegre' })}<div style="position:absolute;right:-22px;top:-6px">${destello({ size: 40, color: '#F98A0C' })}</div><div style="position:absolute;left:-18px;top:20px">${destello({ size: 30, color: '#2F8F86' })}</div></div>`, 'Right answer', 'She jumps, fireworks')}
${who(corcheita({ size: 96, pose: 'triste' }), 'Not yet', 'Soft tears, never a scolding')}
${who(lechuza({ size: 100 }), 'La lechuza', 'Gives the hint')}
${who(aranita({ size: 86 }), 'La arañita', 'Traces lines, reminds')}
${who(timbalito({ size: 100 }), 'Timbalito', 'Keeps the pulse')}
${who(`<div style="${S.row(6, 'align-items:flex-end')}">${mariposa({ size: 46 })}${pajarito({ size: 42 })}${girasol({ size: 44 })}${brote({ size: 30 })}</div>`, 'Small friends', 'Quiz path and questions', 170)}
</div>`)}
${block('Twelve worlds · one medallion per module', `<div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px 12px">${MODULES.map((m, i) => `<div style="${S.row(10, `padding:8px 12px 8px 8px;${paper('border-radius:18px;box-shadow:var(--shadow-sm)')}`)}"><span style="flex:none;display:grid">${MUNDOS[i].draw(44)}</span><span style="${S.col(1, 'min-width:0')}"><span style="font-size:10.5px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:var(--violet)">Módulo ${m.n}</span><span style="font-family:var(--head);font-size:14px;font-weight:600;line-height:1.15;color:var(--ink)">${m.world}</span></span></div>`).join('')}</div>`)}
<div style="display:grid;grid-template-columns:1fr 1.15fr 1.1fr;gap:36px">
${block('Type and buttons', `<div style="${S.col(10)}">
<span style="${kh(32)}">¡Conoce a las notas!</span>
<span style="${kp(16.5)}">Frases cortas, de una sola idea.</span>
${cap('Fredoka 600 for titles and buttons. Nunito 700 to 900 for reading.', 'font-weight:700')}
<div style="${S.row(12, 'flex-wrap:wrap;margin-top:4px')}"><button class="press" style="${kbtn('min-height:52px;padding:0 22px;font-size:18px')}">${icon('play', 16, { fill: 'currentColor' })}Comenzar</button><button class="press" style="${kbtn2('min-height:52px;padding:0 18px;font-size:16px')}"><span style="color:var(--violet);display:grid">${icon('volume-2', 19, { sw: 2.4 })}</span>Escuchar</button>${round('volume-2', 'Escuchar la pista')}</div>
<div style="${S.row(4, 'flex-wrap:wrap')}">${toolBtn('pause', 'Pausar animaciones', { kids: true, short: 'Pausar' })}${toolBtn('volume-2', 'Sonido de celebración activado', { kids: true, on: true, short: 'Celebración' })}</div>
${cap('One orange action per screen. Second actions are white with the same edge. Tools are flat, with their name.', 'font-weight:700')}
</div>`)}
${block('Voices and hints', `<div style="${S.col(12)}">
<div style="${S.row(4, 'align-items:flex-end')}"><span style="flex:none;margin-bottom:-4px">${corcheita({ size: 84, pose: 'hola' })}</span><div style="flex:1;min-width:0;margin-bottom:26px">${bubble({ text: '¡Psst! Soy Corcheita. ¿Qué nota viene después de Re?', tail: 'left', x: 'padding:11px 15px 13px' })}</div></div>
<div role="status" style="${S.row(10, `align-items:flex-start;padding:10px 14px 12px 8px;${paper('border-radius:22px;box-shadow:var(--shadow-sm)')}`)}"><span style="flex:none">${lechuza({ size: 62 })}</span><div style="${S.col(5, 'min-width:0')}"><strong style="font-family:var(--head);font-size:15.5px;font-weight:600;color:var(--ink)">La lechuza tiene una pista</strong><span style="${S.row(8, 'align-items:flex-start')}"><span style="flex:none;display:grid;place-items:center;min-width:40px;height:28px;padding:0 10px;border-radius:99px;background:var(--success-tint);border:2px solid var(--success);color:var(--success);font-family:var(--head);font-size:15px;font-weight:600">Mi</span><span style="font-size:14px;font-weight:700;line-height:1.38;color:var(--ink2)">Después de Re viene Mi.</span></span></div></div>
<div role="group" aria-label="Aviso de rutina pendiente" style="${S.row(12, `padding:12px 14px 14px 10px;${paper('border-radius:22px;box-shadow:var(--shadow-sm)')}`)}"><span style="flex:none">${aranita({ size: 58, thread: false })}</span><div style="${S.col(3, 'flex:1;min-width:0')}"><strong style="font-family:var(--head);font-size:15.5px;font-weight:600;color:var(--ink)">¡Todavía falta un poquito!</strong><span style="font-size:13.5px;font-weight:700;line-height:1.35;color:var(--ink2)">Completa toda la rutina para poder continuar.</span></div><button class="press" style="${kbtn('min-height:42px;padding:0 14px;font-size:14.5px;border-radius:15px;box-shadow:inset 0 2px 0 rgba(255,255,255,.35),0 4px 0 var(--primary-deep)')}">Seguir practicando</button></div>
</div>`)}
${block('Where you are', `<div style="${S.col(12)}">
<div style="${S.row(20, 'align-items:flex-start')}">${lab(trail(0, 'done'), '¡Lista!')}${lab(trail(1, 'current'), '¡Estás aquí!')}${lab(trail(2, 'todo'), 'Pendiente')}${lab(`<span style="display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:#FFE08A;border:2.5px solid #C99A1E;color:${INK};box-shadow:0 3px 0 #C99A1E">${icon('trophy', 18, { sw: 2.4 })}</span>`, 'Examen final')}</div>
${cap('The trail in the menu: numbered stones in the note colours. A star marks a finished adventure.', 'font-weight:700')}
<div style="${S.row(22, `align-items:flex-end;padding:8px 18px 10px;${paper('border-radius:22px;box-shadow:var(--shadow-sm)')}`)}">${lab(girasol({ size: 36 }), 'Resuelta')}${lab(mariposa({ size: 44 }), 'Ahora')}${lab(brote({ size: 28 }), 'Por descubrir')}<span style="flex:1"></span>${lab(`<span style="${S.row(3)}">${estrella({ size: 26 })}${estrella({ size: 26 })}${estrella({ size: 26, fill: 'none', line: 'var(--line)' })}</span>`, 'Evaluación')}</div>
${cap('The quiz path: the butterfly visits six flowers. A solved one blooms.', 'font-weight:700')}
<div style="${S.row(12, 'align-items:center;flex-wrap:wrap')}">${tag('Descubre jugando')}<span style="${S.row(10, `padding:7px 14px 7px 8px;${paper('border-radius:20px;box-shadow:var(--shadow-sm)')}`)}">${cofre({ size: 34 })}<span style="font-family:var(--head);font-size:14.5px;font-weight:600;color:var(--ink)">El cofre del conocimiento</span></span></div>
</div>`)}
</div>
</div>`
  return page({ title: 'Sistema · Mundo infantil', world: 'kids', dark, body, w: W, h: H, fixed: true })
}
