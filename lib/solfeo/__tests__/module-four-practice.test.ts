import {readingTempo} from '../reading-tempo'
import {expect,it} from 'vitest'
import {readFileSync} from 'node:fs'
import {lessonNote} from '../notes'
const read=(p:string)=>JSON.parse(readFileSync(p,'utf8'))
const classes=read('local-artifacts/solfeo-course/structure.json').sections.find((m:any)=>m.id==='local-solfeo-m05').classes.slice(1,16)
const books=classes.map((c:any)=>read('local-artifacts/solfeo-course/book-audit/'+c.id+'.json'))
const diagrams=(p:any)=>p.blocks.filter((b:any)=>b.vector)
const bars=(d:any)=>d.rows.flatMap((r:any)=>r.bars)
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
  const source=diagrams(b.pages[[1,3,4,5][i]])[0].rows.flatMap((r:any)=>r.bars.flat())
  expect(ns.slice(0,16).map((n:any)=>n.pitch)).toEqual(source.map((n:any)=>n.pitch))
 }
})
it('uses the requested C triad and dominant patterns and reverses them back to the root',()=>{
 const ds=diagrams(books[0].practice[4])
 expect(ds).toHaveLength(4)
 expect(bars(ds[0]).slice(0,4).map((bar:any[])=>bar.map(n=>n.pitch).join(' '))).toEqual(['C4 E4 G4 C5','E4 G4 C5 E5','G4 C5 E5 G5','C5 E5 G5 C6'])
 expect(bars(ds[1]).slice(0,5).map((bar:any[])=>bar.map(n=>n.pitch).join(' '))).toEqual(['G3 B3 D4 F4','B3 D4 F4 G4','D4 F4 G4 B4','F4 G4 B4 D5','G4 B4 D5 F5'])
 for(const b of books)for(const d of diagrams(b.practice[4])){
  const bs=bars(d)
  const count=(bs.length-1)/2
  expect([4,5]).toContain(count)
  for(let i=1;i<count;i++){
   expect(bs[i].slice(0,3).map((n:any)=>n.pitch)).toEqual(bs[i-1].slice(1).map((n:any)=>n.pitch))
  }
  expect(bs.slice(count,count*2).flat().map((n:any)=>n.pitch)).toEqual(bs.slice(0,count).flat().map((n:any)=>n.pitch).reverse())
 }
})
it('moves groups of four degrees up and down in major and each minor form',()=>{
 for(const b of books){
  const ds=diagrams(b.practice[5]);expect(ds).toHaveLength(4)
  ds.forEach((d:any,i:number)=>{
   const bs=bars(d);expect(bs).toHaveLength(11)
   const model=diagrams(b.pages[[1,3,4,5][i]])[0].rows
   const up=model[0].bars.flat().map((n:any)=>n.pitch),down=model[1].bars.flat().map((n:any)=>n.pitch)
   for(let n=0;n<5;n++){
    expect(bs[n].map((e:any)=>e.pitch)).toEqual(up.slice(n,n+4))
    expect(bs[n+5].map((e:any)=>e.pitch)).toEqual(down.slice(n,n+4))
   }
  })
 }
})

it('preserves scale registers and keeps complete arpeggios below the C6 ceiling',()=>{
 const degree=(p:string)=>Number(p.match(/\d+$/)![0])*7+'CDEFGAB'.indexOf(p[0])
 for(const b of books){
  for(const [i,p] of b.practice.entries())for(const d of diagrams(p)){
   for(const n of bars(d).flat()){if(i===4)expect(degree(n.pitch),n.pitch).toBeLessThanOrEqual(42);else expect(degree(n.pitch),n.pitch).toBeGreaterThanOrEqual(26)}
  }
 }
 const gb=books[13]
 expect(bars(diagrams(gb.practice[0])[0])[0][0].pitch).toBe('Gb4')
 expect(bars(diagrams(gb.practice[4])[0])[0][0].pitch).toBe('Gb3')
})
