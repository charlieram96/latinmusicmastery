import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { withFinalBarlines } from '../final-barline'
const book=JSON.parse(readFileSync('local-artifacts/solfeo-course/book-audit/local-solfeo-m02-c07.json','utf8'))
describe('shared final bars',()=>{
 it('closes the three examples in class 2.7',()=>{
  const svg=book.vectors.d07ca097225fad5e.svg
  const fixed=withFinalBarlines(svg)
  expect(fixed.match(/stroke-width="2"/g)).toHaveLength(3)
  expect(withFinalBarlines(fixed)).toBe(fixed)
 })
 it('preserves the final bar already authored for quiz scores',()=>{
  const svg=readFileSync('public/local-course-assets/solfeo/combinations-quiz/q3.svg','utf8')
  expect(withFinalBarlines(svg)).toBe(svg)
 })
 it('leaves illustrations without a staff unchanged',()=>{
  const svg='<svg><line x1="0" y1="0" x2="200" y2="0"/></svg>'
  expect(withFinalBarlines(svg)).toBe(svg)
 })
})

it('ends each example on page two with a full measure of C4 and four clicks',()=>{
 const v=book.vectors.d07ca097225fad5e
 let from=0
 for(const end of v.audio.stops){
  const events=v.audio.events.filter((e:any)=>e.start>=from-1e-7&&e.start<end-1e-7)
  const last=events.at(-1)
  expect(last.pitch).toBe('C4')
  expect(v.notes[last.visualIndex].dur).toBe(1)
  expect(end-last.start).toBeCloseTo(4*60/v.audio.bpm)
  expect(v.audio.pulses.filter((p:any)=>p.start>=last.start-1e-7&&p.start<end-1e-7)).toHaveLength(4)
  from=end
 }
})

it('removes the premature tie on page three, plays G then F, and closes all examples in C4',()=>{
 const v=book.vectors.f2f53fb0f25d06d4
 const g=v.audio.events.find((e:any)=>e.visualIndex===32),f=v.audio.events.find((e:any)=>e.visualIndex===33)
 expect(g.pitch).toBe('G4');expect(f.pitch).toBe('F4');expect(v.notes[33].pitch).toBe('F4')
 expect(f.start-g.start).toBeCloseTo(2.4)
 expect(g.duration).toBeLessThan(2.4)
 const block=book.pages[1].blocks.find((b:any)=>b.rows)
 for(const row of block.rows){expect(row.ties).toEqual([]);expect(row.bars.at(-1)).toEqual([{dur:1,pitch:'C4'}])}
 for(const end of v.audio.stops){
  const last=v.audio.events.filter((e:any)=>e.start<end-1e-7).at(-1)
  expect(last.pitch).toBe('C4');expect(end-last.start).toBeCloseTo(2.4)
 }
})
