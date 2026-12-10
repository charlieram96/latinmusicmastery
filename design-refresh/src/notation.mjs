// Notation drawn with Bravura (the font the app uses), on the shared notation tokens:
// --paper, --note, --staff, --guide. 12 px between lines is the platform minimum.
const G = { clef: '', whole: '', half: '', black: '', four: '', timeSigN: (n) => String.fromCodePoint(0xE080 + n) }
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

/** The manual figure for class 1.2: five numbered lines, four numbered spaces. */
export function linesAndSpaces({ width = 760, sp = 34 }) {
  const top = 46, left = 96, right = width - 150
  const h = top + 4 * sp + 34
  let out = `<text x="${left - 62}" y="22" font-family="Montserrat,system-ui,sans-serif" font-size="17" font-weight="800" fill="var(--primary-text)">Líneas</text><text x="${width - 8}" y="22" text-anchor="end" font-family="Montserrat,system-ui,sans-serif" font-size="17" font-weight="800" fill="var(--guide)">Espacios</text>`
  for (let i = 0; i < 5; i++) {
    const y = top + (4 - i) * sp
    out += `<line x1="${left}" x2="${right}" y1="${y}" y2="${y}" stroke="var(--staff)" stroke-width="2"></line>`
    out += `<line x1="${left}" x2="${left + 92}" y1="${y}" y2="${y}" stroke="var(--primary)" stroke-width="3" stroke-linecap="round"></line>`
    out += `<text x="${left - 22}" y="${y + 7}" text-anchor="middle" font-family="Montserrat,system-ui,sans-serif" font-size="20" font-weight="800" fill="var(--primary-text)">${i + 1}</text>`
  }
  for (let i = 0; i < 4; i++) {
    const y = top + (3.5 - i) * sp
    out += `<line x1="${right - 120}" x2="${right + 62}" y1="${y}" y2="${y}" stroke="var(--guide)" stroke-width="2.5" stroke-dasharray="7 6" stroke-linecap="round"></line>`
    out += `<text x="${right + 92}" y="${y + 7}" text-anchor="middle" font-family="Montserrat,system-ui,sans-serif" font-size="20" font-weight="800" fill="var(--guide)">${i + 1}</text>`
  }
  return `<svg role="img" aria-label="Pentagrama con las cinco líneas numeradas a la izquierda y los cuatro espacios numerados a la derecha" viewBox="0 0 ${width} ${h}" width="${width}" height="${h}" style="display:block;max-width:100%;height:auto">${out}</svg>`
}

/** The tracing board of the routine: drawn lines, the one in progress, and what is left. */
export function traceBoard({ width = 640, sp = 44, drawn = 2 }) {
  const top = 30, left = 70, right = width - 28
  const h = top + 4 * sp + 30
  let out = ''
  for (let i = 0; i < 5; i++) {
    const y = top + (4 - i) * sp
    const done = i < drawn, now = i === drawn
    out += `<text x="${left - 34}" y="${y + 6}" text-anchor="middle" font-family="Montserrat,system-ui,sans-serif" font-size="18" font-weight="800" fill="${done || now ? 'var(--primary-text)' : 'var(--ink3)'}">${i + 1}</text>`
    if (done) out += `<line x1="${left}" x2="${right}" y1="${y}" y2="${y}" stroke="var(--note)" stroke-width="3" stroke-linecap="round"></line>`
    else {
      out += `<line x1="${left}" x2="${right}" y1="${y}" y2="${y}" stroke="var(--line)" stroke-width="2" stroke-dasharray="2 9" stroke-linecap="round"></line>`
      if (now) {
        const mid = left + (right - left) * 0.42
        out += `<line x1="${left}" x2="${mid}" y1="${y}" y2="${y}" stroke="var(--primary)" stroke-width="3.5" stroke-linecap="round"></line>`
        out += `<circle cx="${mid}" cy="${y}" r="9" fill="var(--primary)"></circle><circle cx="${mid}" cy="${y}" r="16" fill="none" stroke="var(--primary)" stroke-opacity=".35" stroke-width="2"></circle>`
        out += `<path d="M${mid + 30} ${y}h34m-9 -8l9 8l-9 8" fill="none" stroke="var(--primary)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"></path>`
      }
    }
  }
  return `<svg role="img" aria-label="Tablero de trazado: ${drawn} de 5 líneas dibujadas" viewBox="0 0 ${width} ${h}" width="${width}" height="${h}" style="display:block;max-width:100%;height:auto;touch-action:none">${out}</svg>`
}
