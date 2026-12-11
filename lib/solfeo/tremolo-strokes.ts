// All coordinates are in staff spaces, measured from the tip of an upward stem.
export function upStemTremolo(stemX:number, tipY:number, space:number, count:number, flags=0) {
 // Extend the rising end past the outer curve of a detached flag.
 const first = flags ? (flags === 1 ? 1.65 : 2.05) : 0.5
 const left = space * (flags ? 0.62 : 0.68)
 const right = flags ? space * 1.25 : left
 const slope = flags ? 0.48 : 0.35
 return Array.from({length:count}, (_,index) => {
  const y = tipY + space * (first + index * 0.5)
  return {x1:stemX-left, y1:y+left*slope, x2:stemX+right, y2:y-right*slope}
 })
}
