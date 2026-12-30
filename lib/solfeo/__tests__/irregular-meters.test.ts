import {readFileSync} from 'node:fs'
import {expect,it} from 'vitest'
import {bookAudioTimeline} from '../book-audio-timeline'
it('keeps three full measures, metric count-ins, continuous tonic endings and conducting groups aligned',()=>{
 for(const path of ['solfeo-course/book-audit/local-solfeo-m04-c05','solfeo-infantil-course/books/local-solfeo-kids-m04-c05']){
 const book=JSON.parse(readFileSync(`local-artifacts/${path}.json`,'utf8'))
 expect(book.title).toBe('5.5 · Compases irregulares')
 for(const page of book.pages.slice(1).filter((p:any)=>!p.unitDemonstration)){
 const block=page.blocks.find((b:any)=>b.vector),v=book.vectors[block.vector],a=v.audio
 const beats=v.conductingGroups.reduce((a:number,b:number)=>a+b,0)
 expect(block.rows[0].bars).toHaveLength(3)
 for(const bar of block.rows[0].bars)expect(bar.reduce((n:number,x:any)=>n+4/x.dur*(x.dot?1.5:1),0)).toBe(beats)
 expect(a.pulses).toHaveLength(beats*3)
 expect(a.events.at(-1).pitch).toBe('C4')
 expect(a.events.at(-1).duration).toBeCloseTo(beats*60/a.bpm)
 expect(a.events.at(-1).start+a.events.at(-1).duration).toBeCloseTo(a.duration)
 expect(bookAudioTimeline(a,80).precount).toBe(beats*.75)
 }
 }
})

it('places all unit demonstrations before conducting and preserves equivalent measure durations',()=>{
 const book=JSON.parse(readFileSync('local-artifacts/solfeo-course/book-audit/local-solfeo-m04-c05.json','utf8'))
 expect(book.pages.slice(1,4).map((p:any)=>p.title.slice(0,3))).toEqual(['5/4','6/4','7/4'])
 for(const page of book.pages.slice(1,4)){
  const beats=Number(page.title[0]),diagrams=page.blocks.filter((b:any)=>b.vector)
  expect(diagrams).toHaveLength(3)
  for(const d of diagrams){
   expect(d.rows[0].bars[0].reduce((n:number,x:any)=>n+4/x.dur*(x.dot?1.5:1),0)).toBe(beats)
   const a=book.vectors[d.vector].audio
   expect(a.duration).toBeCloseTo(beats*60/a.bpm)
   expect(bookAudioTimeline(a,80).precount).toBe(beats*.75)
  }
 }
})
it('provides two melodic routines per meter with complete tonic endings and six mixed questions',()=>{
 const book=JSON.parse(readFileSync('local-artifacts/solfeo-course/book-audit/local-solfeo-m04-c05.json','utf8'))
 expect(book.practice).toHaveLength(6)
 expect(book.practice.map((p:any)=>p.title.slice(0,3))).toEqual(['5/4','5/4','6/4','6/4','7/4','7/4'])
 const figures=new Set()
 for(const page of book.practice){
  const d=page.blocks.find((b:any)=>b.vector),r=d.rows[0],beats=Number(r.meter.split('/')[0]),v=book.vectors[d.vector]
  expect(r.bars).toHaveLength(3)
  for(const bar of r.bars){expect(bar.reduce((n:number,x:any)=>n+4/x.dur*(x.dot?1.5:1),0)).toBe(beats);for(const n of bar){figures.add(n.dur);expect(n.accent).toBeUndefined();expect(n.dynamic).toBeUndefined()}}
  expect(new Set(r.bars[0].map((n:any)=>n.pitch)).size).toBeGreaterThan(2)
  expect(r.bars.at(-1).every((n:any)=>n.pitch==='C4')).toBe(true)
  expect(v.audio.events.at(-1).duration).toBeCloseTo(beats*60/v.audio.bpm)
  expect(v.audio.pulses).toHaveLength(beats*3)
  expect(v.audio.events.at(-1).start+v.audio.events.at(-1).duration).toBeCloseTo(v.audio.duration)
 }
 expect([...figures].sort((a:any,b:any)=>a-b)).toEqual([1,2,4,8,16])
 expect(book.questions).toHaveLength(6)
 expect(book.questions.filter((q:any)=>q.audio_url)).toHaveLength(2)
 expect(book.questions.filter((q:any)=>q.image_url)).toHaveLength(2)
})
