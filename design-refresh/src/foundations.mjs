// Reference sheets: the system behind the screens, for both worlds.
import { icon, S } from './kit.mjs'
import { page } from './frame.mjs'
import { NOTES, NOTE_COLORS, MODULES } from './data.mjs'
import { corcheita, buho, aranita, timbalito, sol, luna, nube, flor, destello, estrella, cofre, MUNDOS } from './kidsart.mjs'
import { staff } from './notation.mjs'

const sw = (name, v, border = false) => `<div style="${S.col(6, 'min-width:0')}"><div style="height:52px;border-radius:10px;background:var(${v});${border ? 'border:1px solid var(--line);' : ''}"></div><span style="font-size:12px;font-weight:600;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${name}</span></div>`
const palette = (label, cls) => `<div class="lmm ${cls}" style="${S.col(14, 'flex:1 1 0;min-width:0;padding:22px;border-radius:16px;border:1px solid var(--line);background:var(--bg)')}">
<span style="${S.eyebrow('color:var(--ink3)')}">${label}</span>
<div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px">
${sw('Background', '--bg', true)}${sw('Surface', '--surface', true)}${sw('Sunken', '--sunken', true)}${sw('Line', '--line')}${sw('Text', '--ink')}${sw('Text 2', '--ink2')}
${sw('Brand', '--primary')}${sw('Brand deep', '--primary-deep')}${sw('Brand text', '--primary-text')}${sw('Tint', '--tint', true)}${sw('Correct', '--success')}${sw('Incorrect', '--danger')}
${sw('Paper', '--paper', true)}${sw('Notation ink', '--note')}${sw('Staff', '--staff')}${sw('Guide', '--guide')}${sw('Do4 reference', '--gold')}${sw('Loop / info', '--info')}
</div></div>`
const block = (title, inner, x = '') => `<section style="${S.col(14, x)}"><h2 style="margin:0;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--ink3)">${title}</h2>${inner}</section>`
const cap = (t) => `<span style="font-size:12px;font-weight:500;color:var(--ink3)">${t}</span>`

export function sistemaClasico({ dark = false } = {}) {
  const W = 1440, H = 1340
  const status = (el, t) => `<span style="${S.row(8, 'font-size:13.500px;font-weight:500;color:var(--ink2)')}">${el}${t}</span>`
  const opt = (letter, text, kind) => {
    const c = { base: ['var(--line)', 'var(--surface)', 'background:var(--sunken);color:var(--ink2);border:1px solid var(--line)'], sel: ['var(--primary)', 'var(--tint)', 'background:var(--primary);color:var(--on-primary)'], ok: ['var(--success)', 'var(--success-tint)', 'background:var(--success);color:var(--surface)'], bad: ['var(--danger)', 'var(--danger-tint)', 'background:var(--danger);color:var(--surface)'] }[kind]
    return `<div style="${S.row(12, `min-height:52px;padding:10px 14px;border:1.500px solid ${c[0]};border-radius:12px;background:${c[1]};font-size:15px;font-weight:500;color:var(--ink)`)}"><span style="display:grid;place-items:center;flex:none;width:28px;height:28px;border-radius:7px;font-size:12px;font-weight:700;${c[2]}">${letter}</span><span style="flex:1">${text}</span>${kind === 'ok' ? `<span style="color:var(--success);display:grid">${icon('circle-check', 20)}</span>` : kind === 'bad' ? `<span style="color:var(--danger);display:grid">${icon('circle-x', 20)}</span>` : ''}</div>`
  }
  const body = `<div style="${S.col(36, `width:${W}px;height:${H}px;padding:56px 64px;background:var(--bg)`)}">
<header style="${S.col(10)}"><span style="${S.eyebrow()}">System · Classic world</span><h1 style="${S.h(44, 800, 'letter-spacing:-.03em')}">Studio Amber, tuned</h1><p style="margin:0;font-size:17px;line-height:1.55;color:var(--ink2);max-width:74ch">The brand you have today: LMM orange, Montserrat with Inter, warm paper. What changes is the discipline: one set of colours, four radii, one main action per screen and a single way of marking what is active.</p></header>
${block('Colour · the same names by day and by night', `<div style="${S.row(20, 'align-items:stretch')}">${palette('Day', '')}${palette('Night', 'dark')}</div>`)}
<div style="display:grid;grid-template-columns:1.1fr 1fr 1fr;gap:40px">
${block('Type', `<div style="${S.col(12)}">
<div style="${S.col(2)}"><span style="font-family:var(--head);font-size:40px;font-weight:800;letter-spacing:-.03em;line-height:1.1;color:var(--ink)">Origen y nombres</span>${cap('Montserrat 800 · 44 · cover title')}</div>
<div style="${S.col(2)}"><span style="font-family:var(--head);font-size:28px;font-weight:800;letter-spacing:-.02em;color:var(--ink)">Un sonido, dos nombres</span>${cap('Montserrat 800 · 32 / 28 · page title')}</div>
<div style="${S.col(2)}"><span style="font-family:var(--head);font-size:19px;font-weight:800;color:var(--ink)">1.1 Origen y nombres de las notas</span>${cap('Montserrat 800 · 19 · class header')}</div>
<div style="${S.col(2)}"><span style="font-size:17px;line-height:1.6;color:var(--ink)">Ambos nombres señalan la misma altura.</span>${cap('Inter 400 · 17 / 1.65 · reading')}</div>
<div style="${S.col(2)}"><span style="font-size:14px;font-weight:600;color:var(--ink)">Página siguiente · Ejercicio 1</span>${cap('Inter 600 · 14 · controls and class menu')}</div>
<div style="${S.col(2)}"><span style="${S.eyebrow()}">Solfeo Aplicado · Clase 1.1</span>${cap('Inter 700 · 11 · eyebrow')}</div>
</div>`)}
${block('Actions', `<div style="${S.col(14)}">
<div style="${S.row(14)}"><button class="press" style="${S.chunky()}">${icon('play', 16, { fill: 'currentColor' })}Empezar lección</button>${cap('The action that moves you forward. One per screen.')}</div>
<div style="${S.row(14)}"><button style="${S.primary()}">Página siguiente${icon('chevron-right', 16)}</button>${cap('Primary inside a bar')}</div>
<div style="${S.row(14)}"><button style="${S.btn()}">${icon('rotate-ccw', 16)}Reintentar</button>${cap('Secondary')}</div>
<div style="${S.row(14)}"><span style="${S.row(2)}"><button class="ghost" aria-label="Metrónomo" style="${S.iconBtn()}">${icon('metronome', 18)}</button><button aria-label="Narración activa" aria-pressed="true" style="${S.iconBtn('background:var(--tint);color:var(--primary-text)')}">${icon('headphones', 18)}</button><button class="ghost" aria-label="Ajustes de sonido" style="${S.iconBtn()}">${icon('sliders-horizontal', 18)}</button></span>${cap('Tools: at rest and active')}</div>
<div style="${S.row(14)}"><button disabled="true" style="${S.chunky('opacity:.45;box-shadow:none;cursor:default;height:44px')}">Comprobar respuesta</button>${cap('Disabled')}</div>
<div style="${S.row(14)}"><button style="${S.row(6, 'height:36px;padding:0 12px 0 10px;border:1px solid var(--line);border-radius:99px;background:var(--gold-tint);color:var(--gold);font-size:13px;font-weight:700')}">${icon('star', 15, { fill: 'currentColor' })}Do4</button>${cap('Reference pitch, always in the header')}</div>
</div>`)}
${block('Shape', `<div style="${S.col(16)}">
<div style="${S.row(14, 'align-items:flex-end')}">${[['8', 'Controls'], ['12', 'Blocks'], ['16', 'Surfaces'], ['99', 'Pills']].map(([r, t]) => `<div style="${S.col(6, 'align-items:center')}"><div style="width:64px;height:48px;border:1.500px solid var(--ink3);border-radius:${r}px;background:var(--surface)"></div><span style="font-size:12px;font-weight:600;color:var(--ink)">${r === '99' ? 'Full' : r + ' px'}</span>${cap(t)}</div>`).join('')}</div>
<div style="${S.col(8, 'padding:16px 18px;border:1px solid var(--line);border-radius:16px;background:var(--surface);box-shadow:var(--shadow)')}"><span style="font-size:14px;font-weight:600;color:var(--ink)">One surface per activity</span><span style="font-size:13.500px;line-height:1.5;color:var(--ink2)">Hairline border, soft shadow. No cards inside cards: blocks are separated by space, a sunken fill or a rule.</span></div>
</div>`)}
</div>
<div style="display:grid;grid-template-columns:1fr 1.2fr 1.1fr;gap:40px">
${block('Progress states', `<div style="${S.col(12)}">
${status(`<span role="img" aria-label="Pendiente" style="width:18px;height:18px;border-radius:50%;border:2px solid var(--line)"></span>`, 'Not started')}
${status(`<span role="img" aria-label="En curso" style="display:grid;place-items:center;width:18px;height:18px;border-radius:50%;border:2px solid var(--primary)"><span style="width:8px;height:8px;border-radius:50%;background:var(--primary)"></span></span>`, 'In progress')}
${status(`<span style="display:grid;place-items:center;width:18px;height:18px;border-radius:50%;background:var(--success);color:var(--surface)">${icon('check', 12, { sw: 3, label: 'Completada' })}</span>`, 'Completed')}
<div style="${S.row(0, 'margin-top:6px;border-bottom:1px solid var(--line)')}"><span style="position:relative;${S.row(8, 'height:44px;padding:0 16px;font-size:14px;font-weight:700;color:var(--primary-text)')}">${icon('book-open', 16)}Lección<span style="position:absolute;left:10px;right:10px;bottom:-1px;height:2px;background:var(--primary)"></span></span><span style="${S.row(8, 'height:44px;padding:0 16px;font-size:14px;font-weight:500;color:var(--ink2)')}">${icon('music', 16)}Ejercicio</span><span style="${S.row(8, 'height:44px;padding:0 16px;font-size:14px;font-weight:500;color:var(--ink2)')}"><span style="color:var(--success);display:grid">${icon('circle-check', 16)}</span>Quiz</span></div>
${cap('Tabs: brand-coloured text and an underline. No filled rectangle.')}
</div>`)}
${block('Answers', `<div style="${S.col(8)}">${opt('A', 'No elegida', 'base')}${opt('B', 'Elegida', 'sel')}${opt('C', 'Correcta', 'ok')}${opt('D', 'Incorrecta', 'bad')}</div>`)}
${block('Notation', `<div style="${S.col(10)}"><div style="padding:18px 20px 8px;border:1px solid var(--line);border-radius:12px;background:var(--paper)">${staff({ width: 330, sp: 12, notes: [{ step: -2, label: 'Do' }, { step: 2, label: 'Sol', color: 'var(--primary)', labelColor: 'var(--primary-text)', bold: true }, { step: 5, label: 'Do' }], top: 2.5, bottom: 4.4, label: 'Ejemplo de pentagrama' })}</div>${cap('Bravura, at least 12 px between lines. Paper and ink follow the theme; orange marks what is sounding.')}</div>`)}
</div>
</div>`
  return page({ title: 'System · Classic world', dark, body, w: W, h: H, fixed: true })
}

export function sistemaInfantil({ dark = false } = {}) {
  const W = 1440, H = 1320
  const kh = (px) => `margin:0;font-family:var(--head);font-size:${px}px;font-weight:900;letter-spacing:-.015em;line-height:1.12;color:var(--ink)`
  const who = (art, name, role) => `<div style="${S.col(6, 'align-items:center;text-align:center;width:150px')}">${art}<span style="font-family:var(--head);font-size:17px;font-weight:900;color:var(--ink)">${name}</span><span style="font-size:13.500px;font-weight:700;line-height:1.35;color:var(--ink2)">${role}</span></div>`
  const paper = `background:var(--surface);border:2px solid var(--line);border-radius:var(--r2);box-shadow:var(--shadow)`
  const body = `<div style="${S.col(34, `width:${W}px;height:${H}px;padding:52px 64px;background:var(--bg)`)}">
<header style="${S.col(10)}"><span style="font-size:13px;font-weight:900;letter-spacing:.12em;text-transform:uppercase;color:var(--violet)">System · Kids world · ages 6 to 9</span><h1 style="${kh(46)}">One hand draws the whole kids world</h1><p style="margin:0;font-size:18px;font-weight:600;line-height:1.5;color:var(--ink2);max-width:78ch">Same tools and same structure as the classic world. What changes is the typeface (Nunito), the size of the controls and the characters: all drawn with flat fills, a rounded 3 px outline in a darker tone of the same colour, dot eyes and a small smile. No emoji.</p></header>
<div style="display:grid;grid-template-columns:1.35fr 1fr;gap:44px">
${block('The seven note colours', `<div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:12px">${NOTE_COLORS.map((c, i) => `<div style="${S.col(6, 'align-items:center')}"><div style="${S.col(4, `align-items:center;justify-content:center;width:100%;height:84px;border:2.500px solid ${c.line};border-radius:18px;background:${c.fill};box-shadow:0 5px 0 ${c.line};color:#283852`)}"><span style="font-family:var(--head);font-size:24px;font-weight:900">${NOTES[i].es}</span></div><span style="font-size:12px;font-weight:700;color:var(--ink3);margin-top:6px">${c.fill}</span></div>`).join('')}</div>`)}
${block('Type and buttons', `<div style="${S.col(12)}">
<span style="${kh(34)}">¡Conoce a las notas!</span>
<span style="font-size:19px;font-weight:700;line-height:1.45;color:var(--ink2)">Toca cada escalón. Frases cortas, de una idea.</span>
<div style="${S.row(12, 'flex-wrap:wrap')}"><button class="press" style="display:inline-flex;align-items:center;gap:10px;min-height:56px;padding:0 28px;border:0;border-radius:18px;background:var(--primary);color:var(--on-primary);font-family:var(--head);font-size:18px;font-weight:900;box-shadow:0 5px 0 var(--primary-deep)">${icon('play', 18, { fill: 'currentColor' })}Empezar</button><button style="display:inline-flex;align-items:center;gap:10px;min-height:56px;padding:0 22px;${paper};border-radius:18px;font-family:var(--head);font-size:17px;font-weight:800;color:var(--ink)">${icon('volume-2', 20, { sw: 2.4 })}Escuchar</button></div>
${cap('Controls at least 56 px tall. Nunito 900 for titles, 700 for reading.')}
</div>`)}
</div>
${block('Characters', `<div style="${S.row(18, `align-items:flex-end;justify-content:space-between;padding:26px 30px 22px;${paper};border-radius:var(--r3)`)}">
${who(corcheita({ size: 120, pose: 'hola' }), 'Corcheita', 'Greets and guides the lesson')}
${who(corcheita({ size: 120, pose: 'senala' }), 'Corcheita', 'Points at what to look at')}
${who(`<div style="position:relative">${corcheita({ size: 120, pose: 'alegre' })}<div style="position:absolute;right:-26px;top:-8px">${destello({ size: 46, color: '#F98A0C' })}</div><div style="position:absolute;left:-22px;top:18px">${destello({ size: 34, color: '#2F8F86' })}</div></div>`, 'Correct answer', 'She jumps, the sun shines, fireworks appear')}
${who(corcheita({ size: 120, pose: 'triste' }), 'Incorrect answer', 'Gentle sadness, white tears, a hint and another try')}
${who(buho({ size: 116 }), 'Búho', 'Gives hints in the question corner')}
${who(aranita({ size: 100 }), 'Arañita', 'Traces with her thread in routines')}
${who(timbalito({ size: 116 }), 'Timbalito', 'Keeps the pulse in instrument courses')}
</div>`)}
${block('The twelve worlds · one medallion per module', `<div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:16px 20px">${MODULES.map((m, i) => `<div style="${S.row(12, `padding:12px 14px;${paper}`)}"><span style="flex:none">${MUNDOS[i].draw(52)}</span><span style="${S.col(2, 'min-width:0')}"><span style="font-size:12px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:var(--violet)">Módulo ${m.n}</span><span style="font-family:var(--head);font-size:15px;font-weight:900;line-height:1.2;color:var(--ink)">${m.world}</span></span></div>`).join('')}</div>`)}
${block('Scenery and rewards', `<div style="${S.row(34, 'align-items:flex-end;flex-wrap:wrap')}">${sol({ size: 92 })}${luna({ size: 70 })}${nube({ size: 128 })}<span style="${S.row(8, 'align-items:flex-end')}">${flor({ size: 40, color: 1 })}${flor({ size: 34, color: 0 })}${flor({ size: 40, color: 2 })}${flor({ size: 34, color: 3 })}</span>${destello({ size: 64, color: '#7251B1' })}<span style="${S.row(4)}">${estrella({ size: 40 })}${estrella({ size: 40 })}${estrella({ size: 40, fill: 'none', line: 'var(--line)' })}</span>${cofre({ size: 64 })}<span style="font-size:14px;font-weight:700;line-height:1.45;color:var(--ink2);max-width:36ch">Sun by day, moon by night. Stars mark completed classes; the chest holds the full explanation of each page.</span></div>`)}
</div>`
  return page({ title: 'System · Kids world', world: 'kids', dark, body, w: W, h: H, fixed: true })
}
