/** Close each displayed staff with a final bar, preserving authored double/repeat bars.
 * Works on the exported SVG fragments as well as complete question SVGs. */
export function withFinalBarlines(svg: string): string {
  const lines = [...svg.matchAll(/<line\b[^>]*\/?\s*>/g)].map(match => {
    const attrs = Object.fromEntries([...match[0].matchAll(/([\w-]+)="([^"]*)"/g)].map(a => [a[1], a[2]]))
    return { attrs, x1: +attrs.x1, x2: +attrs.x2, y1: +attrs.y1, y2: +attrs.y2 }
  })
  const groups = new Map<string, typeof lines>()
  for (const line of lines) {
    if (line.y1 !== line.y2 || line.x2 - line.x1 < 100) continue
    const key = `${line.x1}:${line.x2}:${line.attrs.transform || ''}`
    groups.set(key, [...(groups.get(key) || []), line])
  }
  const additions: string[] = []
  for (const group of groups.values()) {
    group.sort((a, b) => a.y1 - b.y1)
    for (let i = 0; i + 4 < group.length; i++) {
      const first = group[i], last = group[i + 4], gap = group[i + 1].y1 - first.y1
      if (gap <= 0 || ![2, 3, 4].every(n => Math.abs(group[i + n].y1 - first.y1 - n * gap) < .1)) continue
      const edge = first.x2, transform = first.attrs.transform || ''
      const endings = lines.filter(l => l.x1 === l.x2 && Math.abs(l.x1 - edge) < gap && l.y1 <= first.y1 + .1 && l.y2 >= last.y1 - .1 && (l.attrs.transform || '') === transform)
      // Authored final/repeat or double bars already satisfy the closing rule.
      if (endings.some(l => +(l.attrs['stroke-width'] || 1) >= 1.5) || new Set(endings.map(l => l.x1)).size >= 2) { i += 4; continue }
      const common = `y1="${first.y1}" y2="${last.y1}" transform="${transform}" stroke="#252723" fill="none"`
      additions.push(`<line x1="${edge - gap * .65}" x2="${edge - gap * .65}" ${common} stroke-width="0.7"/><line x1="${edge}" x2="${edge}" ${common} stroke-width="2"/>`)
      i += 4
    }
  }
  const extra = additions.join('')
  return svg.includes('</svg>') ? svg.replace(/<\/svg>\s*$/, extra + '</svg>') : svg + extra
}
