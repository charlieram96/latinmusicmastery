/** Minimum readable spacing between staff lines, shared by manual and practice. */
export const STAFF_LINE_GAP_PX = 12
// Manual 2.6: 40..555.28 on the printed page, 6.8 units per staff space.
// Keep the same music scale when distributing interactive notes across a row.
export const MANUAL_STAFF_SPAN = Math.round(515.28 * STAFF_LINE_GAP_PX / 6.8)
export const MANUAL_STAFF_MARGIN = Math.ceil(15 * STAFF_LINE_GAP_PX / 6.8)
export const MANUAL_STAFF_WIDTH = MANUAL_STAFF_SPAN + 2 * MANUAL_STAFF_MARGIN
export const MANUAL_STEM_OFFSET = 6.5
export function staffDisplayWidth(viewBoxWidth:number, engravedLineGap:number){
 return Math.ceil(viewBoxWidth * STAFF_LINE_GAP_PX / engravedLineGap)
}

/** Measurements in the exported score's coordinates, before CSS scaling. */
export function engravedStaves(svg: string, minLength = 100) {
  const lines = [...svg.matchAll(/<line\b[^>]*>/g)].map(match => {
    const attrs = Object.fromEntries([...match[0].matchAll(/([\w-]+)="([^"]*)"/g)].map(a => [a[1], a[2]]))
    return { attrs, x1: +attrs.x1, x2: +attrs.x2, y1: +attrs.y1, y2: +attrs.y2 }
  })
  const groups = new Map<string, typeof lines>()
  for (const line of lines) {
    if (line.y1 !== line.y2 || line.x2 - line.x1 < minLength) continue
    const key = `${line.x1}:${line.x2}:${line.attrs.transform || ''}`
    const group = groups.get(key) ?? []
    group.push(line)
    groups.set(key, group)
  }
  const staves = []
  for (const group of groups.values()) {
    group.sort((a, b) => a.y1 - b.y1)
    for (let i = 0; i + 4 < group.length; i++) {
      const first = group[i], last = group[i + 4], gap = group[i + 1].y1 - first.y1
      if (gap <= 0 || ![2, 3, 4].every(n => Math.abs(group[i + n].y1 - first.y1 - n * gap) < .1)) continue
      const transform = first.attrs.transform || ''
      const matrix = transform.match(/matrix\(([^)]+)\)/)?.[1].trim().split(/[\s,]+/).map(Number)
      const spacing = gap * (matrix ? Math.hypot(matrix[2], matrix[3]) : 1)
      staves.push({first, last, gap, transform, spacing})
      i += 4
    }
  }
  return { lines, staves }
}

/** Keep the chart labels in the margin, but discard empty paper around music.
 * A repertoire system uses 8 units per space, unlike the 6.8-unit early examples. */
export function manualStaffLayout(score: {svg: string; width: number; minDisplayWidth?: number; repertoire?: boolean}) {
  const {staves} = engravedStaves(score.svg)
  const gap = Math.min(...staves.map(s => s.spacing))
  const fullStaff = staves.some(s => s.first.x2 - s.first.x1 > score.width / 2)
  const trimPaper = fullStaff && (score.repertoire || !score.minDisplayWidth)
  const margin = trimPaper
    ? Math.max(0, Math.min(25, ...staves.flatMap(({first}) => [first.x1 - 10, score.width - first.x2 - 10])))
    : 0
  const width = score.width - 2 * margin
  const natural = staffDisplayWidth(width, Number.isFinite(gap) && gap > 0 ? gap : 6.8)
  const preferred = staves.length ? natural : Math.max(natural, Math.round((score.minDisplayWidth ?? 0) * width / score.width))
  return {margin, width, preferred}
}

/** Used inside data-staff-viewport. Only phone-sized frames need a scrollable minimum. */
export function staffSize(readingWidth: number, maxWidth: number | 'none' = readingWidth) {
  return { width: '100%', maxWidth, height: 'auto', maxHeight: 'none', '--staff-reading-width': `${Math.ceil(readingWidth)}px` }
}
