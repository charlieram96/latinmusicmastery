import {readFileSync} from 'node:fs'
import {expect,it} from 'vitest'

// Bravura's breathMarkComma (U+E4CE) is saved as a path in engraved examples.
const comma = 'M72 251 C50.0 250.33333333333334'
for (const base of ['solfeo-course/book-audit/local-solfeo','solfeo-infantil-course/books/local-solfeo-kids']) {
  it(`omits early breath marks and preserves the demonstrations in ${base}`,()=>{
    const read = (id:string)=>JSON.parse(readFileSync(`local-artifacts/${base}-${id}.json`,'utf8'))
    for (const id of ['m02-c08','m03-c06','m03-c07','m03-c08','m03-c09','m03-c16']) {
      const {pages,practice,vectors}=read(id)
      for (const page of [...pages,...practice]) {
        expect(JSON.stringify(page)).not.toMatch(/"breath(AtBarEnd)?":/)
        for (const block of page.blocks) {
          if (block.vector) expect(vectors[block.vector].svg.includes(comma)).toBe(false)
        }
      }
    }
    expect(JSON.stringify(read('m08-c03').pages).includes('Coma de respiración')).toBe(true)
    expect(JSON.stringify(read('m08-c05').vectors).includes(comma)).toBe(true)
  })
}

it('keeps the module two assessment images free of breath marks',()=>{
  for (const name of ['lesson-example-1','missing-measure-3']) {
    const svg=readFileSync(`public/local-course-assets/solfeo/combinations-quiz/${name}.svg`,'utf8')
    expect(svg.includes(comma)).toBe(false)
    expect(svg.includes('manual-note')).toBe(true)
  }
})
