import {it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
import {listeningExamples} from '../listening-examples'
import {tupletStudy} from '../tuplet-study'
import type {CourseBookLesson} from '@/components/solfeo/first-document-lesson'

for (const path of ['solfeo-course/book-audit/local-solfeo','solfeo-infantil-course/books/local-solfeo-kids']){
  it('isolates every 5.7 title and fills each timed study in '+path,()=>{
    const book:CourseBookLesson=JSON.parse(readFileSync('local-artifacts/'+path+'-m04-c07.json','utf8'))
    let count=0
    for(const page of [...book.pages,...book.practice]){
      for(const block of page.blocks){
        if(!block.vector)continue
        const score=book.vectors[block.vector]
        const examples=listeningExamples(score,block.vector,block)
        for(const {audio,index,crop} of examples){
          const study=tupletStudy(block,index,audio)
          if(study){
            count++
            expect(study.audio.events[0].start).toBeCloseTo(0)
            expect(study.audio.events).toHaveLength(study.notes.length)
            if(study.reference)expect(study.notes).toHaveLength(6)
            const actual=study.notes.reduce((s,n)=>s+4/n.dur!*(n.tuplet?n.tuplet[1]/n.tuplet[0]:1),0)
              +study.rests.reduce((s,r)=>s+4/r,0)
            expect(actual).toBeCloseTo(Number(study.meter[0]))
            expect(study.audio.duration).toBeCloseTo(actual*60/audio.bpm)
            expect(study.audio.pulses).toHaveLength(Math.round(actual))
          }else{
            const heights=block.rowHeights!
            const top=12+heights.slice(0,index).reduce((a,b)=>a+b,0)
            expect(crop!.top).toBeLessThanOrEqual(top)
            expect(crop!.engravingBottom!).toBeLessThan(top+heights[index]+4)
          }
        }
      }
    }
    expect(count).toBeGreaterThanOrEqual(18)
  })
}

import {missingMeters} from '../manual-meters'
it('restores the first 4/4 of a legacy score without repeating the second row signature',()=>{
  const book:CourseBookLesson=JSON.parse(readFileSync('local-artifacts/solfeo-infantil-course/books/local-solfeo-kids-m06-c30.json','utf8'))
  const id='fd2ac964ddf2c999'
  const block=[...book.pages,...book.practice].flatMap(p=>p.blocks).find(b=>b.vector===id)
  const meters=missingMeters(block,book.vectors[id])
  expect(meters).toHaveLength(1)
  expect(meters[0].index).toBe(0)
  expect(meters[0].top).toBeCloseTo(36.8)
  expect(meters[0].bars).toHaveLength(6)
})
