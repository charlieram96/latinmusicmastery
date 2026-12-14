// node preview/tokens.mjs
// Writes handoff/tokens.css: the four themes of src/kit.mjs, one declaration per line.
import fs from 'node:fs'
import path from 'node:path'
import { TOKENS, FONTS } from '../src/kit.mjs'
const names = { '.lmm': 'Classic world · day', '.lmm.dark': 'Classic world · night (the app default)', '.lmm.kids': 'Kids world · day', '.lmm.kids.dark': 'Kids world · night' }
let out = `/* Generated from design-refresh/src/kit.mjs (TOKENS). Do not edit by hand: change kit.mjs and run
   node design-refresh/preview/tokens.mjs
   Four themes, one set of names. A theme lower in this file inherits every token it does not restate
   (kids inherits classic day; kids night inherits kids day and classic night where both classes apply).
   Fonts: ${FONTS} */\n`
for (const m of TOKENS.matchAll(/(\.lmm[.\w]*)\{([^}]*)\}/g)) {
  const decl = m[2].replace(/\n/g, '').split(';').map((d) => d.trim()).filter(Boolean)
  out += `\n/* ${names[m[1]]} */\n${m[1]} {\n${decl.map((d) => '  ' + d.replace(/:\s*/, ': ') + ';').join('\n')}\n}\n`
}
const file = path.resolve(import.meta.dirname, '..', 'handoff', 'tokens.css')
fs.mkdirSync(path.dirname(file), { recursive: true })
fs.writeFileSync(file, out)
console.log('wrote', file)
