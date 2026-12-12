import { engravedStaves } from './staff-display'

/** Close each displayed staff with a final bar, preserving authored double/repeat bars.
 * Works on the exported SVG fragments as well as complete question SVGs. */
export function withFinalBarlines(svg: string): string {
  const { lines, staves } = engravedStaves(svg)
  const additions: string[] = []
  for (const {first, last, gap, transform} of staves) {
    const edge = first.x2
    const endings = lines.filter(l => l.x1 === l.x2 && Math.abs(l.x1 - edge) < gap && l.y1 <= first.y1 + .1 && l.y2 >= last.y1 - .1 && (l.attrs.transform || '') === transform)
    // Authored final/repeat or double bars already satisfy the closing rule.
    if (endings.some(l => +(l.attrs['stroke-width'] || 1) >= 1.5) || new Set(endings.map(l => l.x1)).size >= 2) continue
    const common = `y1="${first.y1}" y2="${last.y1}" transform="${transform}" stroke="#252723" fill="none"`
    additions.push(`<line x1="${edge - gap * .65}" x2="${edge - gap * .65}" ${common} stroke-width="0.7"/><line x1="${edge}" x2="${edge}" ${common} stroke-width="2"/>`)
  }
  const extra = additions.join('')
  return svg.includes('</svg>') ? svg.replace(/<\/svg>\s*$/, extra + '</svg>') : svg + extra
}
