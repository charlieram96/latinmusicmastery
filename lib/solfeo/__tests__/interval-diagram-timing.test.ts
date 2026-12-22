import {expect,it} from 'vitest'
import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import {bookAudioTimeline} from '../book-audio-timeline'
const {diagramSound}=createRequire(import.meta.url)('../../../scripts/solfeo/score-audio.cjs')
const kinds=['interval-walks','interval-atlas-paths','harmonic-thirds','thirds-map']
it('holds whole-note endpoints for four clicks and harmonic pairs together at any study tempo',()=>{
 for(const lesson of ['04','05','06','07','08','09','16']){
  const book=JSON.parse(readFileSync(`local-artifacts/solfeo-course/book-audit/local-solfeo-m03-c${lesson}.json`,'utf8'))
  for(const page of [...book.pages,...book.practice])for(const block of page.blocks){
   if(!kinds.includes(block.kind)||!block.vector)continue
   const v=book.vectors[block.vector],compiled=diagramSound(block,{positions:v.notes,bpm:v.audio.bpm})
   expect(v.audio.duration).toBeCloseTo(compiled.length)
   expect(v.audio.events).toHaveLength(compiled.events.length)
   compiled.events.forEach((e:{start:number},i:number)=>expect(v.audio.events[i].start).toBeCloseTo(e.start,9))
   for(const bpm of [60,100,144]){
    const {score,clicks,precount,origin}=bookAudioTimeline(v.audio,bpm),beat=60/bpm
    expect(origin).toBe(0)
    expect(precount).toBeCloseTo(4*beat)
    const starts=[...new Set(score.events.map(e=>e.start))]
    for(const [i,start] of starts.entries()){
     const end=starts[i+1]??score.duration
     expect(end-start).toBeCloseTo(4*beat)
     expect(clicks.filter(c=>!c.count&&c.start>=precount+start-1e-8&&c.start<precount+end-1e-8).map(c=>c.beat)).toEqual([1,2,3,4])
     const sounding=score.events.filter(e=>e.start===start)
     expect(sounding).toHaveLength(block.kind==='harmonic-thirds'?2:1)
     for(const event of sounding)expect(event.duration).toBeCloseTo(4*beat*.92)
    }
   }
  }
 }
})
