import {readingTempo} from '../reading-tempo'
import {expect,it} from 'vitest'
import {readFileSync} from 'node:fs'
import {lessonNote} from '../notes'
import {transpose} from '@tonaljs/note'
import {scaleLessons} from '../scale-lessons'
const read=(p:string)=>JSON.parse(readFileSync(p,'utf8'))
const classes=read('local-artifacts/solfeo-course/structure.json').sections.find((m:any)=>m.id==='local-solfeo-m05').classes.slice(1,16)
const books=classes.map((c:any)=>read('local-artifacts/solfeo-course/book-audit/'+c.id+'.json'))
const diagrams=(p:any)=>p.blocks.filter((b:any)=>b.vector)
const bars=(d:any)=>d.rows.flatMap((r:any)=>r.bars)
function scaleModel(book:any,form:number){
 const key=scaleLessons.find(k=>k.number===book.number)!
 const vector=[key.major,key.natural,key.harmonic,key.melodic][form]
 return book.pages.flatMap(diagrams).find((d:any)=>d.vector===vector)
}
it('fills every measure, reserves whole notes for final roots and synchronizes every rhythmic event',()=>{
 for(const b of books){
  expect(b.practice).toHaveLength(6)
  expect(b.questions).toHaveLength(8)
  expect(b.questions.some((q:any)=>q.image_url?.includes('piano'))).toBe(true)
  for(const p of b.practice)for(const d of diagrams(p)){
   const bs=bars(d),ns=bs.flat(),v=b.vectors[d.vector],ev=v.audio.events
   expect(ns.slice(0,-1).every((n:any)=>[2,4,8].includes(n.dur))).toBe(true)
   expect(ns.at(-1).dur).toBe(1)
   expect(ns.at(-1).pitch).toBe(ns[0].pitch)
   bs.forEach((bar:any[])=>expect(bar.reduce((t,n)=>t+4/n.dur,0)).toBe(4))
   expect(v.notes).toHaveLength(ns.length)
   const tempo=readingTempo(ns), beatSeconds=60/tempo
   expect(v.audio.bpm).toBe(tempo)
   let time=0
   ns.forEach((n:any,i:number)=>{
    expect(ev[i].pitch).toBe(n.pitch);expect(lessonNote(v.notes[i].pitch).name).toBe(lessonNote(n.pitch).name)
    expect(ev[i].start).toBeCloseTo(time)
    expect(ev[i].duration).toBeCloseTo(4/n.dur*beatSeconds*23/24)
    expect(ev[i].frequency).toBeCloseTo(lessonNote(n.pitch).frequency,8)
    time+=4/n.dur*beatSeconds
   })
   expect(v.audio.duration).toBeCloseTo(time)
   expect(v.audio.pulses).toHaveLength(bs.length*4)
   v.audio.pulses.forEach((p:any,i:number)=>expect(p.start).toBeCloseTo(i*beatSeconds))
   expect(d.rows[0].meter).toBe('4/4')
   expect(d.rows.slice(1).every((r:any)=>!r.meter)).toBe(true)
   expect(d.rows.at(-1).barStyles[String(d.rows.at(-1).bars.length-1)]).toBe('final')
  }
 }
})
it('mirrors scale rhythm and uses natural minor on the melodic descent',()=>{
 for(const b of books)for(let i=0;i<4;i++){
  const ns=bars(diagrams(b.practice[i])[0]).flat()
  expect(ns).toHaveLength(17)
  expect(ns.slice(0,8).map((n:any)=>n.dur)).toEqual([2,4,8,8,2,4,8,8])
  expect(ns.slice(8,16).map((n:any)=>n.dur)).toEqual([8,8,4,2,8,8,4,2])
  const source=scaleModel(b,i).rows.flatMap((r:any)=>r.bars.flat())
  expect(ns.slice(0,16).map((n:any)=>n.pitch)).toEqual(source.map((n:any)=>n.pitch))
 }
})
it('varies the four arpeggios in eight singable bars without climbing through registers',()=>{
 for(const b of books){
  const ds=diagrams(b.practice[4])
  expect(ds).toHaveLength(4)
  const contours=new Set<string>()
  ds.forEach((d:any,i:number)=>{
   const tonic=i<2?b.tonalityModel.major:b.tonalityModel.minor
   const root=i%2?transpose(tonic,'5P'):tonic
   const intervals=i%2?['1P','3M','5P','7m']:['1P',i===2?'3m':'3M','5P']
   const bs=bars(d),pitches:string[]=bs.flat().map((n:any)=>n.pitch)
   expect(d.rows.map((r:any)=>r.bars.length)).toEqual([4,4])
   expect(bs.slice(0,7).every((bar:any[])=>bar.length===4&&bar.every(n=>n.dur===4))).toBe(true)
   expect(bs[7]).toEqual([{pitch:pitches[0],dur:1}])
   expect(pitches[0].slice(0,-1)).toBe(root)
   expect(new Set(pitches.map(p=>p.slice(0,-1)))).toEqual(new Set(intervals.map(v=>transpose(root,v))))
   const midi=pitches.map(p=>lessonNote(p).midi)
   expect(Math.max(...midi)-Math.min(...midi)).toBeLessThanOrEqual(12)
   const steps=midi.slice(1).map((pitch,j)=>pitch-midi[j])
   expect(steps.every(s=>s!==0&&Math.abs(s)<=7)).toBe(true)
   expect(steps.filter((s,j)=>j&&s*steps[j-1]<0).length).toBeGreaterThan(5)
   contours.add(steps.map(Math.sign).join(','))
   expect(b.vectors[d.vector].audio.events.map((e:any)=>e.visualIndex)).toEqual(midi.map((_,j)=>j))
  })
  expect(contours.size).toBe(4)
 }
})
it('moves groups of four degrees up and down in major and each minor form',()=>{
 for(const b of books){
  const ds=diagrams(b.practice[5]);expect(ds).toHaveLength(4)
  ds.forEach((d:any,i:number)=>{
   const bs=bars(d);expect(bs).toHaveLength(11)
   const model=scaleModel(b,i).rows
   const up=model[0].bars.flat().map((n:any)=>n.pitch),down=model[1].bars.flat().map((n:any)=>n.pitch)
   for(let n=0;n<5;n++){
    expect(bs[n].map((e:any)=>e.pitch)).toEqual(up.slice(n,n+4))
    expect(bs[n+5].map((e:any)=>e.pitch)).toEqual(down.slice(n,n+4))
   }
  })
 }
})

it('preserves scale registers and needs at most one ledger line for vocal arpeggios',()=>{
 const degree=(p:string)=>Number(p.match(/\d+$/)![0])*7+'CDEFGAB'.indexOf(p[0])
 for(const b of books){
  for(const [i,p] of b.practice.entries())for(const d of diagrams(p)){
   for(const n of bars(d).flat()){
    if(i===4){
     expect(degree(n.pitch),n.pitch).toBeGreaterThanOrEqual(degree('B3'))
     expect(degree(n.pitch),n.pitch).toBeLessThanOrEqual(degree('B5'))
    }else expect(degree(n.pitch),n.pitch).toBeGreaterThanOrEqual(26)
   }
  }
 }
 const gb=books[13]
 expect(bars(diagrams(gb.practice[0])[0])[0][0].pitch).toBe('Gb4')
 expect(bars(diagrams(gb.practice[4])[0])[0][0].pitch).toBe('Gb4')
})
