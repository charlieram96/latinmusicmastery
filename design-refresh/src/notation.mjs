// Notation drawn with Bravura (the font the app uses), on the shared notation tokens:
// --paper, --note, --staff, --guide. 12 px between lines is the platform minimum.
const G = { clef: '', whole: '', half: '', black: '', timeSigN: (n) => String.fromCodePoint(0xE080 + n) }
const HEAD_W = { whole: 1.69, half: 1.18, black: 1.18 }

/**
 * A treble staff. notes: [{ step, dur:'whole'|'half'|'black', x?, label?, color?, stem?:false }]
 * step 0 is the bottom line (Mi4); each step is one line or space; Do4 is step -2.
 */
export function staff({ width, sp = 12, notes = [], clef = true, time = null, final = true, top = 3, bottom = 3, labelSize = 13, start = null, end = null, label = 'Pentagrama' }) {
  const y0 = top * sp
  const yOf = (step) => y0 + 4 * sp - (step * sp) / 2
  const h = y0 + 4 * sp + bottom * sp
  const fs = 4 * sp
  const x0 = 1
  let out = ''
  for (let i = 0; i < 5; i++) out += `<line x1="${x0}" x2="${width - 1}" y1="${y0 + i * sp}" y2="${y0 + i * sp}" stroke="var(--staff)" stroke-width="1.2"></line>`
  out += `<line x1="${x0}" x2="${x0}" y1="${y0}" y2="${y0 + 4 * sp}" stroke="var(--staff)" stroke-width="1.2"></line>`
  if (final) {
    out += `<line x1="${width - 8}" x2="${width - 8}" y1="${y0}" y2="${y0 + 4 * sp}" stroke="var(--note)" stroke-width="1.4"></line>`
    out += `<rect x="${width - 5}" y="${y0}" width="4.5" height="${4 * sp}" fill="var(--note)"></rect>`
  }
  let cursor = x0 + sp * 0.8
  if (clef) { out += `<text class="sm" x="${cursor}" y="${yOf(2)}" font-size="${fs}" fill="var(--note)">${G.clef}</text>`; cursor += sp * 3.4 }
  if (time) {
    out += `<text class="sm" x="${cursor}" y="${yOf(6)}" font-size="${fs}" fill="var(--note)">${G.timeSigN(time[0])}</text><text class="sm" x="${cursor}" y="${yOf(2)}" font-size="${fs}" fill="var(--note)">${G.timeSigN(time[1])}</text>`
    cursor += sp * 2.6
  }
  const a = start ?? cursor + sp * 1.2
  const b = end ?? width - sp * 3
  notes.forEach((n, i) => {
    const hw = HEAD_W[n.dur || 'whole'] * sp
    const cx = n.x ?? (notes.length === 1 ? (a + b) / 2 : a + ((b - a) * i) / (notes.length - 1))
    const y = yOf(n.step)
    const col = n.color || 'var(--note)'
    // Ledger lines are centred on the real notehead.
    for (let s = -2; s >= n.step; s -= 2) out += `<line x1="${cx - hw / 2 - sp * 0.45}" x2="${cx + hw / 2 + sp * 0.45}" y1="${yOf(s)}" y2="${yOf(s)}" stroke="var(--staff)" stroke-width="1.4"></line>`
    for (let s = 10; s <= n.step; s += 2) out += `<line x1="${cx - hw / 2 - sp * 0.45}" x2="${cx + hw / 2 + sp * 0.45}" y1="${yOf(s)}" y2="${yOf(s)}" stroke="var(--staff)" stroke-width="1.4"></line>`
    out += `<text class="sm" x="${cx - hw / 2}" y="${y}" font-size="${fs}" fill="${col}">${G[n.dur || 'whole']}</text>`
    if ((n.dur === 'half' || n.dur === 'black') && n.stem !== false) {
      const up = n.step < 4
      const sx = up ? cx + hw / 2 - 0.7 : cx - hw / 2 + 0.7
      out += `<line x1="${sx}" x2="${sx}" y1="${y + (up ? -1 : 1) * sp * 0.15}" y2="${y + (up ? -3.5 : 3.5) * sp}" stroke="${col}" stroke-width="1.5"></line>`
    }
    if (n.label) out += `<text x="${cx}" y="${h - sp * 0.35}" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="${labelSize}" font-weight="${n.bold ? 700 : 600}" fill="${n.labelColor || 'var(--ink2)'}">${n.label}</text>`
  })
  return `<svg role="img" aria-label="${label}" viewBox="0 0 ${width} ${h}" width="${width}" height="${h}" style="display:block;max-width:100%;height:auto;color:var(--note)">${out}</svg>`
}

/**
 * The cover figure of class 1.1: the scale from Do to Do on a staff that runs edge to edge,
 * each note joined to its key on a keyboard below. The two Do and the octave between them are lit.
 * Piano keys keep their own colours in both themes.
 */
export function scaleArt({ sp = 17, labels = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si', 'Do'], id = 'sa' } = {}) {
  const width = 600, step = 50, a = 150
  const y0 = 100
  const yOf = (st) => y0 + 4 * sp - (st * sp) / 2
  const fs = 4 * sp
  const hw = HEAD_W.whole * sp
  const xs = labels.map((_, i) => a + step * i)
  const ky = 252, kh = 132, bh = 82
  const h = ky + kh + 16
  const fade = `<stop offset="0" stop-color="#fff" stop-opacity="0"></stop><stop offset=".1" stop-color="#fff" stop-opacity="1"></stop><stop offset=".9" stop-color="#fff" stop-opacity="1"></stop><stop offset="1" stop-color="#fff" stop-opacity="0"></stop>`
  let out = `<defs>
<linearGradient id="${id}f" x1="0" x2="${width}" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="var(--staff)" stop-opacity="0"></stop><stop offset=".07" stop-color="var(--staff)" stop-opacity=".9"></stop><stop offset=".93" stop-color="var(--staff)" stop-opacity=".9"></stop><stop offset="1" stop-color="var(--staff)" stop-opacity="0"></stop></linearGradient>
<radialGradient id="${id}g"><stop offset="0" stop-color="var(--primary)" stop-opacity=".42"></stop><stop offset="1" stop-color="var(--primary)" stop-opacity="0"></stop></radialGradient>
<linearGradient id="${id}w" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#FFFFFF"></stop><stop offset="1" stop-color="#EFE6DA"></stop></linearGradient>
<linearGradient id="${id}h" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#FFD29A"></stop><stop offset="1" stop-color="#F59331"></stop></linearGradient>
<linearGradient id="${id}b" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3B2F27"></stop><stop offset="1" stop-color="#120E0B"></stop></linearGradient>
<linearGradient id="${id}m" x1="0" x2="${width}" y1="0" y2="0" gradientUnits="userSpaceOnUse">${fade}</linearGradient>
<mask id="${id}k" maskUnits="userSpaceOnUse" x="0" y="${ky - 12}" width="${width}" height="${kh + 40}"><rect x="0" y="${ky - 12}" width="${width}" height="${kh + 40}" fill="url(#${id}m)"></rect></mask>
</defs>`
  for (let i = 0; i < 5; i++) out += `<line x1="0" x2="${width}" y1="${y0 + i * sp}" y2="${y0 + i * sp}" stroke="url(#${id}f)" stroke-width="1.3"></line>`
  out += `<text class="sm" x="44" y="${yOf(2)}" font-size="${fs}" fill="var(--note)">${G.clef}</text>`
  // The octave bracket, from the first Do to the last.
  const by = y0 - 58
  out += `<path d="M${xs[0]} ${by + 14} V${by} H${xs[7]} V${by + 14}" fill="none" stroke="var(--primary)" stroke-width="1.6" stroke-dasharray="1 6" stroke-linecap="round"></path>`
  out += `<rect x="${(xs[0] + xs[7]) / 2 - 52}" y="${by - 14}" width="104" height="28" rx="14" fill="var(--tint)" stroke="var(--primary)" stroke-opacity=".45"></rect><text x="${(xs[0] + xs[7]) / 2}" y="${by + 4.5}" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="12.5" font-weight="700" fill="var(--primary-text)">Una octava</text>`
  // Keyboard: Sol3 to Mi5, fading at both ends; the octave Do4 to Do5 is the lit part.
  const names = { '-3': 'Sol', '-2': 'La', '-1': 'Si', 8: 'Re', 9: 'Mi' }
  const noBlackAfter = new Set([-1, 2, 6]) // Si–Do and Mi–Fa have no black key between them
  let keys = `<rect x="0" y="${ky - 5}" width="${width}" height="5" fill="var(--primary)" opacity=".85"></rect>`
  for (let k = -3; k <= 9; k++) {
    const cx = a + step * k, inOct = k >= 0 && k <= 7, hot = k === 0 || k === 7
    keys += `<path d="M${cx - 24} ${ky} H${cx + 24} V${ky + kh - 8} a8 8 0 0 1 -8 8 H${cx - 16} a8 8 0 0 1 -8 -8 Z" fill="url(#${id}${hot ? 'h' : 'w'})" stroke="rgba(74,48,22,.28)" stroke-width="1" opacity="${inOct ? 1 : 0.5}"></path>`
    keys += `<text x="${cx}" y="${ky + kh - 17}" text-anchor="middle" font-family="Montserrat,system-ui,sans-serif" font-size="14.5" font-weight="800" fill="${hot ? '#3A1D05' : '#3B3029'}" opacity="${inOct ? 1 : 0.45}">${inOct ? labels[k] : names[k]}</text>`
  }
  for (let k = -3; k <= 8; k++) {
    if (noBlackAfter.has(k)) continue
    const bx = a + step * k + step / 2, inOct = k >= 0 && k <= 6
    keys += `<path d="M${bx - 14} ${ky} H${bx + 14} V${ky + bh - 5} a5 5 0 0 1 -5 5 H${bx - 9} a5 5 0 0 1 -5 -5 Z" fill="url(#${id}b)" opacity="${inOct ? 1 : 0.6}"></path><rect x="${bx - 10}" y="${ky + 4}" width="20" height="3" rx="1.5" fill="#fff" opacity=".1"></rect>`
  }
  out += `<g mask="url(#${id}k)">${keys}</g>`
  labels.forEach((t, i) => {
    const cx = xs[i], st = i - 2, y = yOf(st), hot = i === 0 || i === labels.length - 1
    out += `<line x1="${cx}" x2="${cx}" y1="${y + sp * 0.95}" y2="${ky - 12}" stroke="${hot ? 'var(--primary)' : 'var(--staff)'}" stroke-opacity="${hot ? 0.8 : 0.45}" stroke-width="1.3" stroke-dasharray="1 5" stroke-linecap="round"></line>`
    out += `<circle cx="${cx}" cy="${ky - 12}" r="2.6" fill="${hot ? 'var(--primary)' : 'var(--staff)'}" fill-opacity="${hot ? 1 : 0.6}"></circle>`
    if (hot) out += `<circle cx="${cx}" cy="${y}" r="${sp * 2.1}" fill="url(#${id}g)"></circle>`
    for (let s2 = -2; s2 >= st; s2 -= 2) out += `<line x1="${cx - hw / 2 - sp * 0.5}" x2="${cx + hw / 2 + sp * 0.5}" y1="${yOf(s2)}" y2="${yOf(s2)}" stroke="var(--staff)" stroke-width="1.5"></line>`
    out += `<text class="sm" x="${cx - hw / 2}" y="${y}" font-size="${fs}" fill="${hot ? 'var(--primary)' : 'var(--note)'}">${G.whole}</text>`
  })
  return `<svg role="img" aria-label="Escala de Do a Do en clave de Sol, con cada nota unida a su tecla del piano: Do, Re, Mi, Fa, Sol, La, Si y Do, una octava más agudo" viewBox="0 0 ${width} ${h}" width="${width}" height="${h}" style="display:block;width:100%;height:auto">${out}</svg>`
}

/** The manual figure for class 1.2: five numbered lines, four numbered spaces. */
export function linesAndSpaces({ width = 640, sp = 40 }) {
  const top = 58, left = 92, right = width - 92
  const h = top + 4 * sp + 40
  const num = (x, y, n, color, tint) => `<circle cx="${x}" cy="${y}" r="15" fill="${tint}"></circle><text x="${x}" y="${y + 5.5}" text-anchor="middle" font-family="Montserrat,system-ui,sans-serif" font-size="15" font-weight="800" fill="${color}">${n}</text>`
  let out = `<text x="${left - 44}" y="24" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="11" font-weight="700" letter-spacing="1.5" fill="var(--primary-text)">LÍNEAS</text><text x="${right + 44}" y="24" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="11" font-weight="700" letter-spacing="1.5" fill="var(--guide)">ESPACIOS</text>`
  for (let i = 0; i < 4; i++) {
    const y = top + (3.5 - i) * sp
    out += `<rect x="${left + 150}" y="${y - sp / 2 + 5}" width="${right - left - 150}" height="${sp - 10}" rx="${(sp - 10) / 2}" fill="var(--guide)" fill-opacity=".1"></rect>`
    out += `<line x1="${right - 10}" x2="${right + 22}" y1="${y}" y2="${y}" stroke="var(--guide)" stroke-width="2.2" stroke-dasharray="2 6" stroke-linecap="round"></line>`
    out += num(right + 44, y, i + 1, 'var(--guide)', 'color-mix(in srgb, var(--guide) 14%, transparent)')
  }
  for (let i = 0; i < 5; i++) {
    const y = top + (4 - i) * sp
    out += `<line x1="${left}" x2="${right}" y1="${y}" y2="${y}" stroke="var(--staff)" stroke-width="2"></line>`
    out += `<line x1="${left}" x2="${left + 120}" y1="${y}" y2="${y}" stroke="var(--primary)" stroke-width="3.5" stroke-linecap="round"></line>`
    out += `<line x1="${left - 24}" x2="${left - 8}" y1="${y}" y2="${y}" stroke="var(--primary)" stroke-width="2.2" stroke-dasharray="2 6" stroke-linecap="round"></line>`
    out += num(left - 44, y, i + 1, 'var(--primary-text)', 'var(--tint)')
  }
  return `<svg role="img" aria-label="Pentagrama con las cinco líneas numeradas a la izquierda y los cuatro espacios numerados a la derecha" viewBox="0 0 ${width} ${h}" width="${width}" height="${h}" style="display:block;max-width:100%;height:auto">${out}</svg>`
}

/** The tracing board of the routine: drawn lines, the one in progress, and what is left. */
export function traceBoard({ width = 640, sp = 44, drawn = 2, kids = false }) {
  const top = 34, left = 78, right = width - 34
  const h = top + 4 * sp + 34
  let out = ''
  for (let i = 0; i < 5; i++) {
    const y = top + (4 - i) * sp
    const done = i < drawn, now = i === drawn
    out += `<circle cx="${left - 40}" cy="${y}" r="15" fill="${done ? 'var(--success-tint)' : now ? 'var(--tint)' : 'transparent'}" stroke="${done || now ? 'none' : 'var(--line)'}" stroke-width="1.5"></circle><text x="${left - 40}" y="${y + 5.5}" text-anchor="middle" font-family="${kids ? 'Fredoka,Nunito' : 'Montserrat'},system-ui,sans-serif" font-size="15" font-weight="${kids ? 700 : 800}" fill="${done ? 'var(--success)' : now ? 'var(--primary-text)' : 'var(--ink3)'}">${i + 1}</text>`
    if (done) out += `<line x1="${left}" x2="${right}" y1="${y}" y2="${y}" stroke="var(--note)" stroke-width="3" stroke-linecap="round"></line>`
    else {
      out += `<line x1="${left}" x2="${right}" y1="${y}" y2="${y}" stroke="var(--staff)" stroke-opacity=".5" stroke-width="2" stroke-dasharray="2 9" stroke-linecap="round"></line>`
      if (now) {
        const mid = left + (right - left) * 0.42
        out += `<line x1="${left}" x2="${mid}" y1="${y}" y2="${y}" stroke="var(--primary)" stroke-width="4" stroke-linecap="round"></line>`
        if (!kids) out += `<circle cx="${mid}" cy="${y}" r="20" fill="var(--primary)" fill-opacity=".16"></circle><circle cx="${mid}" cy="${y}" r="9" fill="var(--primary)"></circle>`
        out += `<path d="M${mid + 34} ${y}h34m-9 -8l9 8l-9 8" fill="none" stroke="var(--primary)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"></path>`
      }
    }
  }
  return `<svg role="img" aria-label="Tablero de trazado: ${drawn} de 5 líneas dibujadas" viewBox="0 0 ${width} ${h}" width="${width}" height="${h}" style="display:block;max-width:100%;height:auto;touch-action:none">${out}</svg>`
}
