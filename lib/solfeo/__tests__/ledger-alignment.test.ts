import {it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
import {centerWholeNoteLedgers} from '../ledger-alignment'

it('engraves the opening and closing C4 ledger lines symmetrically around the whole-note heads',()=>{
 const book=JSON.parse(readFileSync('local-artifacts/solfeo-course/book-audit/local-solfeo-m11-c43.json','utf8'))
 const vector=book.vectors[book.pages[0].blocks[1].vector]
 for(const index of [0,vector.notes.length-1]){
  const group=vector.svg.match(new RegExp(`<g class="manual-note" style="--note-order:${index}">([\\s\\S]*?)</g>`))![1]
  const x1=Number(group.match(/x1="([^"]+)"/)![1]),x2=Number(group.match(/x2="([^"]+)"/)![1])
  const matrix=group.match(/<use[^>]*transform="matrix\(([^)]+)\)"/)![1].split(' ').map(Number)
  expect((x1+x2)/2).toBeCloseTo(matrix[4]+211*matrix[0],4)
 }
})

it.each([
 '<path d="M216 125 C1 2 3 4 5 6" transform="matrix(0.032 0 0 -0.032 119 88)"/>',
 '<use href="#whole" transform="matrix(0.032 0 0 -0.032 119 88)"/>',
])('centers ledger lines from inline and referenced whole-note glyphs',head=>{
 const svg=`<svg><defs><path id="whole" d="M216 125 C1 2 3 4 5 6"/></defs><g class="manual-note"><line x1="115" x2="133" y1="304" y2="304"/>${head}</g></svg>`
 const centered=centerWholeNoteLedgers(svg)
 expect(centered).toContain('x1="116.75200" x2="134.75200"')
 expect(centerWholeNoteLedgers(centered)).toBe(centered)
})
