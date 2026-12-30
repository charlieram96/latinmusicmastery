/** The two halves meet the number at the same height, with horizontal tangents.
 * All coordinates are in the staff's viewBox, independent of display size. */
export function tupletArc(left: number, right: number, endsY: number, rise: number, gap: number) {
  const center = (left + right) / 2
  const top = endsY - rise
  const inset = Math.min(gap, (right - left) / 4)
  const bend = (center - left - inset) * .4
  const path = `M${left} ${endsY} Q${left+bend} ${top} ${center-inset} ${top} ` +
    `M${center+inset} ${top} Q${right-bend} ${top} ${right} ${endsY}`
  return {path, center, top}
}

// The manuals contain two engravings: one screen-coordinate path, or a
// matched pair of PDF curves and a numeral in a vertically flipped group.
// Keep ties, phrase slurs, accents and other unnumbered paths untouched.
const screenArc = /<path data-tuplet-arc="true" d="M([\d.-]+) ([\d.-]+) Q[^"]+ M[^"]+ Q[^"]+ ([\d.-]+) [\d.-]+"[^>]*\/><text data-tuplet-number="(\d+)"[^>]*>\4<\/text>/g
const printArc = /<path d="M([\d.-]+) ([\d.-]+) C[^"]+" transform="matrix\([^)]* ([\d.-]+)\)" fill="none" stroke="[^"]+" stroke-width="0.65"\/><path d="M[^"]+ C[^"]+ ([\d.-]+) [\d.-]+" [^>]*stroke-width="0.65"\/><g transform="matrix\([^)]+\)"><text [^>]*>(\d+)<\/text><\/g>/g

function stems(svg: string) {
  const result: {x:number; top:number}[] = []
  for (const line of svg.matchAll(/<line x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)" transform="matrix\([^)]* ([\d.-]+)\)" [^>]*stroke-width="0\.7"\/>/g)) {
    if (+line[1] !== +line[3] || Math.abs(+line[2] - +line[4]) < 11) continue
    result.push({x:+line[1], top:+line[5] - Math.max(+line[2], +line[4])})
  }
  return result
}

export function centerTupletArcs(svg:string) {
  if (!svg.includes('data-tuplet-arc=') && !svg.includes('stroke-width="0.65"')) return svg
  const lines = stems(svg)
  function draw(original:string, start:number, end:number, y:number, count:string, screen:boolean) {
    // Both exports pad the first and last note centers by four units.
    // Stems can be on either side. A rest at either end keeps its own slot.
    const a = start + 4, b = end - 4
    const group = lines.filter(l=>l.x>=a-6 && l.x<=b+6 && l.top>=y-8 && l.top<=y+52)
    if (!group.length) return original
    const anchor = (x:number) => group.find(l=>Math.abs(l.x-x)<6)?.x ?? x
    const left = anchor(a), right = anchor(b)
    if (right <= left) return original
    const endsY = Math.min(y, ...group.map(l=>l.top-6))
    const arc = tupletArc(left, right, endsY, screen ? 10 : 8, screen ? 7 : 5)
    const ink = screen ? 'currentColor' : '#252723'
    return `<path data-tuplet-arc="centered" d="${arc.path}" fill="none" stroke="${ink}" stroke-width="${screen ? 0.8 : 0.65}"/>` +
      `<text data-tuplet-number="${count}" x="${arc.center}" y="${arc.top+3}" text-anchor="middle" font-family="Arial,sans-serif" font-size="${screen ? 9 : 8}" font-weight="700" fill="${ink}">${count}</text>`
  }
  return svg.replace(screenArc, (s,a,y,b,n)=>draw(s,+a,+b,+y,n,true))
    .replace(printArc, (s,a,y,h,b,n)=>draw(s,+a,+b,h-y,n,false))
}
