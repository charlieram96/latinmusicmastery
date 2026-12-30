import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { bookAudioTimeline } from '../book-audio-timeline'
import { lessonNote } from '../notes'
import { performanceUrl } from '../vocal-playback'
import type { BookAudio } from '@/components/solfeo/use-book-audio'

const root = 'local-artifacts/solfeo-course'
type Note = { dur:number; dot?:boolean; tuplet?:[number,number]; rest?:boolean; breath?:boolean; tiedFromPrevious?:boolean; dynamic?:string }
type Row = {
 bars:Note[][]; clef:string; meter?:string; key:number
 hairpins?:{kind:string; from:number; to:number}[]
 ritardando?:{from:number; toBar:number; resume?:number}
}
const book = (n:number) => JSON.parse(readFileSync(root+'/book-audit/local-solfeo-m11-c'+String(n+1).padStart(2,'0')+'.json','utf8'))

it('counts all 60 singing studies in both module titles and keeps the farewell separate',()=>{
 for(const folder of [root,'local-artifacts/solfeo-infantil-course']){
  const sections=JSON.parse(readFileSync(folder+'/structure.json','utf8')).sections
  const {classes,title,title_es}=sections.find((s:{id:string})=>s.id.endsWith('-m11'))
  expect(classes).toHaveLength(61)
  const count=classes.filter((c:{title_es:string})=>/^Lección \d+ ·/.test(c.title_es)).length
  expect(count).toBe(60)
  expect(title_es).toBe(`Módulo 10: Repertorio progresivo: ${count} lecciones de entonación`)
  expect(title).toBe(`Module 10: Progressive repertoire: ${count} singing studies`)
  expect(classes[0].id).toMatch(/-m11-c43$/)
  expect(classes[0].title_es).toBe('Lección 01 · Do mayor')
  expect(classes[1].id).toMatch(/-m11-c44$/)
  expect(classes[2].id).toMatch(/-m11-c45$/)
  expect(classes[3].id).toMatch(/-m11-c62$/)
  expect(classes[4].id).toMatch(/-m11-c46$/)
  expect(classes[5].id).toMatch(/-m11-c52$/)
  expect(classes[6].id).toMatch(/-m11-c47$/)
  classes.forEach((c:{id:string;title_es:string;items:{item_type:string}[]},i:number)=>{
   if(i===21)expect(c.id).toMatch(/-m11-c55$/)
   if(i===22)expect(c.id).toMatch(/-m11-c56$/)
   if(i===41)expect(c.id).toMatch(/-m11-c60$/)
   if(i===44)expect(c.id).toMatch(/-m11-c61$/)
   if(i===40)expect(c.id).toMatch(/-m11-c57$/)
   if(i===29)expect(c.id).toMatch(/-m11-c58$/)
   if(i===31)expect(c.id).toMatch(/-m11-c59$/)
   if(i===35)expect(c.id).toMatch(/-m11-c54$/)
   if(i===16)expect(c.id).toMatch(/-m11-c53$/)
   if(i===14)expect(c.id).toMatch(/-m11-c48$/)
   if(i===15)expect(c.id).toMatch(/-m11-c49$/)
   if(i===11)expect(c.id).toMatch(/-m11-c50$/)
   if(i===12)expect(c.id).toMatch(/-m11-c51$/)
   if(i>6 && ![11,12,14,15,16,21,22,29,31,35,40,41,44].includes(i)){
    const original=i-1-[11,12,14,15,16,21,22,29,31,35,40,41,44].filter(slot=>slot<i).length
    expect(c.id).toMatch(new RegExp('-m11-c'+String(original-4).padStart(2,'0')+'$'))
    expect(c.title_es).toBe(book(original-5).title)
   }
   expect(c.items.map(item=>item.item_type)).toEqual(['VIDEO'])
   const folderPath=folder===root?'book-audit':'books'
   const lesson=JSON.parse(readFileSync(`${folder}/${folderPath}/${c.id}.json`,'utf8'))
   expect(lesson.displayNumber).toBe(i+1)
   if(i>0)expect(new URL(lesson.previousLesson.href,'http://localhost').searchParams.get('class')).toBe(classes[i-1].id)
   if(i+1<classes.length)expect(new URL(lesson.nextHref,'http://localhost').searchParams.get('class')).toBe(classes[i+1].id)

  })
 }
 expect(book(41).courseFarewell).toBe(true)
})

it('changes from E major to A major at measure 9 of study 41 in both worlds',()=>{
 const classic=book(56)
 const kids=JSON.parse(readFileSync('local-artifacts/solfeo-infantil-course/books/local-solfeo-kids-m11-c57.json','utf8'))
 expect(classic.displayNumber).toBe(41)
 expect(kids.pages).toEqual(classic.pages)
 expect(kids.vectors).toEqual(classic.vectors)
 const diagram=classic.pages[0].blocks[1]
 const rows=diagram.rows as (Row & {startBarNumber:number})[]
 expect(rows.map(r=>[r.startBarNumber,r.key])).toEqual([[1,4],[5,4],[9,3],[13,3],[17,3],[21,3]])
 const vector=classic.vectors[diagram.vector], audio:BookAudio=vector.audio
 const bars=rows.flatMap(r=>r.bars)
 expect(bars).toHaveLength(21)
 const ds=audio.events.filter(e=>e.pitch.startsWith('D'))
 expect(ds.map(e=>[Math.floor(e.start*audio.bpm/240)+1,e.pitch])).toEqual([
  [2,'D#4'],[3,'D#4'],[6,'D#5'],[10,'D5'],[14,'D5'],[14,'D5'],[20,'D5']
 ])
 for(const e of ds){
  expect(vector.notes[e.visualIndex].pitch).toBe(e.pitch)
  expect(e.frequency).toBeCloseTo(lessonNote(e.pitch).frequency)
 }
 expect(performanceUrl(audio,'aurielle')).toBeTruthy()
 expect(performanceUrl(audio,'liam')).toBeTruthy()
})

it('matches the written meter, clef, note frequencies and click grid across all 960 measures',()=>{
 for(let n=1;n<=40;n++){
  const b=book(n), blocks=b.pages[0].blocks
  expect(b.pages).toHaveLength(1)
  expect(b.displayNumber).toBe(n+7+2*Number(n>=5)+3*Number(n>=6)+2*Number(n>=10)+Number(n>=20)+Number(n>=16)+Number(n>=17)+2*Number(n>=24)+Number(n>=26))
  expect(b.practice).toEqual([])
  expect(b.questions).toEqual([])
  const [diagram]=blocks.filter((block:{type:string})=>block.type==='diagram')
  expect(Object.keys(b.vectors)).toEqual([diagram.vector])
  const rows:Row[]=diagram.rows, bars=rows.flatMap(r=>r.bars),notes=bars.flat()
  expect(bars).toHaveLength(24)
  const meter=rows[0].meter!, [num,den]=meter.split('/').map(Number)
  for(const bar of bars)expect(bar.reduce((q,e)=>q+4/e.dur*(e.dot?1.5:1)*(e.tuplet?e.tuplet[1]/e.tuplet[0]:1),0)).toBeCloseTo(num*4/den)
  expect(notes.some(e=>e.rest)).toBe(true)
  const breathBars=bars.flatMap((bar,i)=>bar.at(-1)?.breath?[i+1]:[])
  expect(breathBars.length).toBeGreaterThan(0)
  expect(breathBars).not.toContain(24)
  bars.forEach((bar,i)=>bar.forEach((event,j)=>{
   if(!event.breath)return
   expect(j).toBe(bar.length-1)
   expect([2,4]).toContain(event.dur)
   expect(event.rest || event.tuplet || bars[i+1][0].rest || bars[i+1][0].tiedFromPrevious).toBeUndefined()
  }))
  expect(rows.every(r=>r.clef===([30,34].includes(n)?'C':[32,36].includes(n)?'F':'G'))).toBe(true)
  expect(new Set(rows.map(r=>r.key)).size).toBe([35,38].includes(n)?2:1)
  expect(notes.some(e=>e.dur===32)).toBe(n>=39)
  const vector=b.vectors[diagram.vector],audio:BookAudio=vector.audio
  expect(audio.stops).toBeUndefined()
  for(const e of audio.events){
   expect(vector.notes[e.visualIndex].pitch).toBe(e.pitch)
   expect(e.frequency).toBeCloseTo(lessonNote(e.pitch).frequency)
  }
  const slow=bookAudioTimeline(audio,audio.bpm/2)
  expect(slow.score.duration).toBeCloseTo(audio.duration*2)
  expect(slow.clicks.filter(c=>c.count>0)).toHaveLength(meter==='6/8'?2:num)
 }
})

it('plays the transcribed opening score with a four-click lead-in and phrase breaths',()=>{
 const b=book(42)
 const diagram=b.pages[0].blocks[1],rows=diagram.rows as Row[]
 const bars=rows.flatMap(r=>r.bars)
 const vector=b.vectors[diagram.vector]
 const audio=vector.audio as BookAudio
 expect(b.displayNumber).toBe(1)
 expect(rows[0].meter).toBe('4/4')
 expect(rows.every(r=>r.clef==='G'&&r.key===0)).toBe(true)
 expect(bars).toHaveLength(16)
 expect(bars.flatMap((bar,i)=>bar.some(e=>e.rest)?[i+1]:[])).toEqual([8,12,15])
 expect(bars.flatMap((bar,i)=>bar.at(-1)?.breath?[i+1]:[])).toEqual([2,4,6,8,10,12,14])
 expect(audio.pulses).toHaveLength(64)
 expect(bookAudioTimeline(audio,audio.bpm).clicks.filter(c=>c.count>0)).toHaveLength(4)
 expect(audio.events.at(-1)?.pitch).toBe('C4')
 expect(b.nextHref).toMatch(/-m11-c44$/)
 const kids=JSON.parse(readFileSync('local-artifacts/solfeo-infantil-course/books/local-solfeo-kids-m11-c43.json','utf8'))
 expect(kids.vectors).toEqual(b.vectors)
})

it('prints and plays both ends of each change in dynamics and tempo',()=>{
 const destinationDynamics=new Set<string>()
 const tuplets=new Set<number>()
 for(let n=1;n<=40;n++){
  const b=book(n),diagram=b.pages[0].blocks[1],rows=diagram.rows as Row[]
  const vector=b.vectors[diagram.vector]
  const kids=JSON.parse(readFileSync('local-artifacts/solfeo-infantil-course/books/local-solfeo-kids-m11-c'+String(n+1).padStart(2,'0')+'.json','utf8'))
  expect(kids.vectors[diagram.vector]).toEqual(vector)
  let visualOffset=0
  for(const row of rows){
   const notes=row.bars.flat()
   for(const note of notes)if(note.tuplet)tuplets.add(note.tuplet[0])
   for(const {from,to} of row.hairpins??[]){
    expect(notes[from].dynamic).toBe('p')
    expect(notes[to].dynamic).toBeTruthy()
    destinationDynamics.add(notes[to].dynamic!)
    const first=vector.audio.events.find((e:{visualIndex:number})=>e.visualIndex===visualOffset+from)
    const last=vector.audio.events.find((e:{visualIndex:number})=>e.visualIndex===visualOffset+to)
    expect(last.gain).toBeGreaterThan(first.gain)
   }
   visualOffset+=notes.length
  }
  const rit=rows.at(-1)!.ritardando
  if(rit){
   expect(vector.svg).toContain('stroke-dasharray="4 3"')
   expect(vector.svg.includes('>a tempo<')).toBe(rit.resume!==undefined)
   const pulses=vector.audio.pulses as {bar:number;beatSeconds:number}[]
   const end=20+rit.toBar
   expect(pulses.filter(p=>p.bar===end-1).at(-1)!.beatSeconds).toBeCloseTo(1.35*60/vector.audio.bpm)
   if(rit.resume!==undefined)expect(pulses.find(p=>p.bar===end)!.beatSeconds).toBeCloseTo(60/vector.audio.bpm)
  }
 }
 expect(destinationDynamics).toEqual(new Set(['mp','mf','f']))
 expect(tuplets).toEqual(new Set([3,5,6,7]))
})

it('sounds repeated bars in performance order and observes first-pass tacet',()=>{
 function music(n:number){
  const b=book(n),diagram=b.pages[0].blocks[1]
  return b.vectors[diagram.vector].audio as Omit<BookAudio,'pulses'> & {pulses:{bar:number;beat:number;start:number}[]}
 }
 const order=(n:number)=>music(n).pulses.filter(p=>p.beat===1).map(p=>p.bar+1)
 expect(order(22).slice(6,17)).toEqual([7,8,1,2,3,4,5,6,7,9,10])
 expect(order(29).slice(19)).toEqual([20,5,6,7,8,9,10,11,12,21,22,23,24])
 expect(order(31).at(-1)).toBe(16)
 for(const n of [28,37]){
  const audio=music(n),entries=audio.pulses.filter(p=>p.bar===0&&p.beat===1)
  expect(audio.events[0].start).toBeCloseTo(audio.pulses.find(p=>p.bar===4)!.start)
  expect(audio.events.find(e=>e.visualIndex===0)!.start).toBeCloseTo(entries[1].start)
 }
})

it('keeps key names and removes literary subtitles only in Classic, in both languages',async()=>{
 const {visibleSolfeoSections,repertoireTitle}=await import('../hybrid')
 const data=JSON.parse(readFileSync('local-artifacts/solfeo-infantil-course/structure.json','utf8'))
 const section=data.sections.find((s:{id:string})=>s.id.endsWith('-m11'))
 for(const language of ['title','title_es']){
  const classes=section.classes.map((l:Record<string,string>)=>({title:l[language],id:l.id}))
  const original=classes.map((c:{title:string})=>c.title)
  const source=[{id:section.id,classes}]
  const labels=visibleSolfeoSections(source,false)[0].classes.map((c:{title:string})=>c.title)
  for(const i of [8,18,19,37,39,40,60])expect(labels[i-1]).toBe('10.'+i)
  expect(labels[15]).toBe(language==='title'?'10.16 · E-flat major':'10.16 · Mi bemol mayor')
  expect(labels[21]).toBe(language==='title'?'10.22 · From B minor to G major':'10.22 · De si menor a sol mayor')
  expect(labels.at(-1)).toBe(original.at(-1))
  expect(repertoireTitle(original[39],false)).toBe(language==='title'?'Lesson 40':'Lección 40')
  expect(visibleSolfeoSections(source,true)[0].classes.map((c:{title:string})=>c.title)).toEqual(original)
 }
})

it('pairs the opening sign with the repeat in bar eight and follows both endings',()=>{
 const lessons=[]
 for(let n=1;n<=40;n++){
  const b=book(n),diagram=b.pages[0].blocks[1],v=b.vectors[diagram.vector]
  const repeats=diagram.rows[1].barStyles?.['3']==='repeat'
  expect(!!diagram.rows[0].repeatStart).toBe(repeats)
  if(!repeats)continue
  lessons.push(b.displayNumber)
  const opening=v.svg.split('<g class="manual-note"')[0]
  const dots=Array.from((opening as string).matchAll(/<circle cx="([^"]+)" cy="([^"]+)" r="1.4"/g))
  expect(dots).toHaveLength(2)
  expect(dots[0][1]).toBe(dots[1][1])
  expect(Number(dots[0][1])).toBeLessThan(v.notes[0].x-10)
  const bars=v.audio.pulses.filter((p:{beat:number})=>p.beat===1).map((p:{bar:number})=>p.bar+1)
  expect(bars.slice(6,16)).toEqual([7,8,1,2,3,4,5,6,7,diagram.rows[1].endings?9:8])
 }
 expect(lessons).toEqual([38,39,48,53,57,59,60])
})

it('places printed sharps to the right of the barline before their own heads',()=>{
 for(const id of ['50','55']){
  const b=JSON.parse(readFileSync(root+'/book-audit/local-solfeo-m11-c'+id+'.json','utf8'))
  const v=b.vectors[b.pages[0].blocks[1].vector]
  const sharps=[]
  for(const m of (v.svg as string).matchAll(/<line x1="([^"]+)" y1="([^"]+)" x2="([^"]+)" y2="([^"]+)" [^>]*stroke-width="0.6"\/><g class="manual-note" style="--note-order:(\d+)">([\s\S]*?)<\/g>/g)){
   if(m[1]!==m[3]||Number(m[4])-Number(m[2])!==32)continue
   const accidental=m[6].match(/matrix\(0.028 [^ ]+ [^ ]+ [^ ]+ ([^ ]+) /)
   if(!accidental)continue
   const index=Number(m[5]),x=Number(accidental[1])
   expect(x-Number(m[1])).toBeGreaterThanOrEqual(4.9)
   expect(v.notes[index].x-x).toBeCloseTo(16)
   sharps.push(index)
  }
  if(id==='50')expect(sharps).toEqual([1,8,26])
  else expect(sharps).toContain(4)
 }
})
