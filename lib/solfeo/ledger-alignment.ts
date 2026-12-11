/** The imported whole-note outline spans x=0..422 font units. Its center is
 * wider than the half/quarter-note anchor; ledger lines must follow the glyph. */
export function centerWholeNoteLedgers(svg: string): string {
 const wholeNoteIds = new Set(
  Array.from(svg.matchAll(/<path\b[^>]*d="M216 125 [^"]*"[^>]*>/g), ([path]) => path.match(/\bid="([^"]+)"/)?.[1])
   .filter((id): id is string => Boolean(id)),
 )
 return svg.replace(/<g\b[^>]*class="manual-note"[^>]*>[\s\S]*?<\/g>/g, group => {
  const head = group.match(/<path\b[^>]*d="M216 125 [^"]*"[^>]*>/)?.[0] ??
   Array.from(group.matchAll(/<use\b[^>]*\bhref="#([^"]+)"[^>]*>/g)).find(([, id]) => wholeNoteIds.has(id))?.[0]
  const matrix = head?.match(/transform="matrix\(([^)]+)\)"/)?.[1].trim().split(/[\s,]+/).map(Number)
  if (!matrix || matrix.length !== 6 || matrix[1] !== 0 || matrix[2] !== 0) return group
  const center = matrix[4] + 211 * matrix[0]
  return group.replace(/<line\b[^>]*>/g, line => {
   const attrs=Object.fromEntries([...line.matchAll(/([\w-]+)="([^"]*)"/g)].map(m=>[m[1],m[2]]))
   const x1=+attrs.x1,x2=+attrs.x2
   if (+attrs.y1 !== +attrs.y2 || !Number.isFinite(x1+x2) || Math.abs(x2-x1)>40) return line
   // Engraved ledger lines use the page's vertical flip, with unchanged x.
   const transform=attrs.transform?.match(/matrix\(([^)]+)\)/)?.[1].trim().split(/[\s,]+/).map(Number)
   if (transform && (transform[0]!==1 || transform[2]!==0 || transform[4]!==0)) return line
   const half=Math.abs(x2-x1)/2
   return line.replace(/x1="[^"]*"/,`x1="${(center-half).toFixed(5)}"`).replace(/x2="[^"]*"/,`x2="${(center+half).toFixed(5)}"`)
  })
 })
}
