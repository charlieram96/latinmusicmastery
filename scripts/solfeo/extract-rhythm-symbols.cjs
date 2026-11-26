// Rebuild the shared Solfeo glyph catalog from the bundled, licensed Bravura font.
const fs = require('node:fs')
const fontkit = require('@pdf-lib/fontkit')
const font = fontkit.create(fs.readFileSync('ios/Packages/LMMKit/Sources/NotationEngraving/Resources/Bravura.otf'))
const glyph = code => {
  const g = font.glyphForCodePoint(code), b = g.bbox
  return {path:g.path.toSVG(), bounds:[b.minX,b.minY,b.maxX,b.maxY]}
}
const notes=[0xe1d2,0xe1d3,0xe1d5,0xe1d7,0xe1d9,0xe1db,0xe1dd,0xe1df,0xe1e1]
const rests=Array.from({length:9},(_,i)=>0xe4e3+i)
fs.writeFileSync('lib/solfeo/rhythm-symbols.json',JSON.stringify({unitsPerEm:font.unitsPerEm,notes:notes.map(glyph),rests:rests.map(glyph),dot:glyph(0xe1e7),filledHead:glyph(0xe0a4)})+'\n')
