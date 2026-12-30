import {it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
import {listeningExamples} from '../listening-examples'
import {tupletStudy} from '../tuplet-study'
import {lessonNote} from '../notes'
import {readingInfo,scoreTempoDefault} from '../course-tempo'
import {bookSvg} from '../book-translation'
import {bookAudioTimeline} from '../book-audio-timeline'
import {withReadingTempo} from '../reading-tempo'
import type {CourseBookLesson} from '@/components/solfeo/first-document-lesson'

for (const path of ['solfeo-course/book-audit/local-solfeo','solfeo-infantil-course/books/local-solfeo-kids']){
  for(const n of [5,7]){
    it('matches the ten '+n+':4 models to their timed practice in '+path,()=>{
      const book:CourseBookLesson=JSON.parse(readFileSync('local-artifacts/'+path+'-m04-c07.json','utf8'))
      const offset=n===5?0:3
      for(const practice of [false,true]){
        const pages=practice?book.practice:book.pages
        const first=(practice?5:7)+offset
        const patterns=n===5?[[2,3],[3,2]]:[[2,2,3],[3,2,2]]
        for(const [type,count] of [5,3,2].entries()){
          const block=pages[first+type].blocks.find(b=>b.vector)!
          const id=block.vector!, score=book.vectors[id]
          const examples=listeningExamples({...score,audio:withReadingTempo(score.audio!,score.notes)},id,block)
          expect(examples).toHaveLength(count)
          if(type===1)expect(bookSvg(score.svg,'en')).toContain('Phrase 1')
          for(const {index,audio} of examples){
            const study=tupletStudy(block,index,audio)
            const bpm=scoreTempoDefault(score,audio,readingInfo(block,index,count).irregular)
            expect(bpm).toBe(80)
            const {score:played,precount}=bookAudioTimeline(study?.audio??audio,bpm)
            const beat=60/bpm
            const beats=type===0&&index===0?4:2
            expect(precount).toBeCloseTo(beats*beat)
            expect(played.duration).toBeCloseTo(beat*(type===1?4:beats))
            const groupStart=type===1&&practice?4:0
            const length=type===0?4/2**index:1
            expect(played.events).toHaveLength(type===1?n+5:n)
            for(const [i,e] of played.events.entries()){
              expect(e.gain).toBe(.17)
              expect(score.notes[e.visualIndex].pitch).toBe(e.pitch)
              expect(e.frequency).toBeCloseTo(lessonNote(e.pitch).frequency)
              if(i>=groupStart&&i<groupStart+n){
                expect(e.start/beat).toBeCloseTo((groupStart?2:0)+(i-groupStart)*length/n)
              }
            }
            if(type===2)expect(study?.levels?.[1].map(g=>g.length)).toEqual(patterns[index])
            if(type===1){
              expect(played.events[groupStart+n].start/beat).toBeCloseTo(practice?3:1)
              expect(played.events.at(-1)!.start/beat).toBeCloseTo(3)
            }
          }
        }
      }
    })
  }
  it('numbers 5.7 page 8 from one quarter note through seven matching recordings in '+path,()=>{
    const book:CourseBookLesson=JSON.parse(readFileSync('local-artifacts/'+path+'-m04-c07.json','utf8'))
    const block=book.pages[6].blocks.find(b=>b.vector)!
    const score=book.vectors[block.vector!]
    const examples=listeningExamples(score,block.vector!,block)
    expect(examples.map(e=>e.index+1)).toEqual([1,2,3,4,5,6,7])
    expect(examples.map(e=>e.audio.events.length)).toEqual([1,3,2,6,6,6,6])
    const indices=examples.flatMap(e=>e.audio.events.map(note=>note.visualIndex))
    expect(indices).toEqual(score.notes.map((_,i)=>i))
    expect(indices).toEqual([...score.svg.matchAll(/--note-order:(\d+)/g)].map(m=>Number(m[1])))
  })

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
            if(study.reference){
              const size=study.notes[0].tuplet![0]
              expect([5,6,7]).toContain(size)
              expect(study.notes).toHaveLength(size)
            }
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
