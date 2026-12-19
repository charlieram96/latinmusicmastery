/** The imported metric-unit comparisons label every eighth separately.
 * One bracket per staff keeps the captions clear of the beams and barlines.
 * Use the original note coordinates so playback and touch targets stay intact.
 */
export function groupSubdivisionLabels(score: {
  svg: string
  notes: readonly {x: number; y: number; dur: number}[]
}, es: boolean) {
  const {svg, notes} = score
  if (!svg.includes('>subdivisión</text>')) return svg
  const rows = new Map<number, number[]>()
  for (const {x,y,dur} of notes) {
    if (dur !== 8) continue
    const row = rows.get(y) ?? []
    row.push(x)
    rows.set(y,row)
  }
  const labels = /<text\b[^>]*>subdivisión<\/text>/g
  const captions = svg.match(labels)
  const groups = [...rows.entries()]
  if (!captions || groups.some(([,xs])=>xs.length<2) ||
      groups.reduce((n,[,xs])=>n+xs.length,0)!==captions.length) return svg
  const title = es ? 'Unidad de subdivisión' : 'Beat subdivision'
  const brackets = groups.map(([y,xs])=>{
    const left = Math.min(...xs)-5, right = Math.max(...xs)+5
    const mid = (left+right)/2, top = y+34
    return `<g data-subdivision-bracket="" fill="var(--notation-staff, currentColor)">
      <path d="M${left} ${top}v3H${mid-2}l2 2 2 -2H${right}v-3" fill="none" stroke="var(--notation-staff, currentColor)" stroke-width=".8" stroke-linejoin="round"/>
      <text x="${mid}" y="${top+14}" text-anchor="middle" font-family="Arial,sans-serif" font-size="8">${title}</text>
    </g>`
  })
  return svg.replace(labels,'')+brackets.join('')
}
