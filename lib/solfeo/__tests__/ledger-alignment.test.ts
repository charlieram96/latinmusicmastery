import {it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
import {centerWholeNoteLedgers} from '../ledger-alignment'
it('centers all three new C4 ledger lines on their whole-note glyphs',()=>{
 const book=JSON.parse(readFileSync('local-artifacts/solfeo-course/book-audit/local-solfeo-m02-c07.json','utf8'))
 const svg=centerWholeNoteLedgers(book.vectors.d07ca097225fad5e.svg)
 for(const index of [54,55,56]){
  const group=svg.match(new RegExp(`<g class="manual-note" style="--note-order:${index}">([\\s\\S]*?)</g>`))![1]
  const x1=Number(group.match(/x1="([^"]+)"/)![1]),x2=Number(group.match(/x2="([^"]+)"/)![1])
  const matrix=group.match(/<path[^>]*transform="matrix\(([^)]+)\)"/)![1].split(' ').map(Number)
  expect((x1+x2)/2).toBeCloseTo(matrix[4]+211*matrix[0],4)
 }
 expect(centerWholeNoteLedgers(svg)).toBe(svg)
})
