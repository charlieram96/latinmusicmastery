import {readFileSync} from 'node:fs'
import {expect,it} from 'vitest'
import {lessonNote} from '../notes'
import {courseQuestions} from '../course-assessment'
import {gradeQuestion} from '@/lib/quiz/grading'
const book=(id:string)=>JSON.parse(readFileSync(`local-artifacts/solfeo-course/book-audit/local-solfeo-${id}.json`,'utf8'))
const flatten=(blocks:any[]):any[]=>blocks.flatMap(x=>[x,...flatten(x.blocks??[])])
const diagrams=(b:any)=>[...b.pages,...b.practice].flatMap((p:any)=>flatten(p.blocks).filter((x:any)=>x.authoredReading))
const beats=(e:any)=>4/e.dur*(e.dot?1.5:1)*(e.tuplet?e.tuplet[1]/e.tuplet[0]:1)
it('keeps 6.1 lesson-only and keeps ten complete twelve-bar readings after the requested page removals',()=>{
 const b=book('m02-c07'),ds=diagrams(b).filter((d:any)=>!d.preservedReading);expect(b.lessonOnly).toBe(true);expect(b.practice).toEqual([]);expect(b.questions).toEqual([]);expect(ds).toHaveLength(10)
 expect(new Set(ds.map((d:any)=>d.rows[0].key)).size).toBe(6)
 for(const d of ds){expect(d.rows).toHaveLength(3);expect(d.rows.map((r:any)=>r.bars.length)).toEqual([4,4,4])}
 for(const p of b.pages)for(const d of p.blocks)for(const r of d.rows??[])expect(r.meterSymbol).toBeUndefined()
})
it('all new readings have complete bars, valid note/audio mappings and a complete click grid',()=>{
 for(const id of ['m02-c07','m07-c02',...Array.from({length:6},(_,i)=>`m08-c0${i+1}`)]){
  const b=book(id)
  for(const d of diagrams(b)){
   const meter=d.rows[0].meter,[num,den]=meter.split('/').map(Number),v=b.vectors[d.vector],flat=d.rows.flatMap((r:any)=>r.bars.flat())
   expect(v.notes).toHaveLength(flat.length)
   for(const row of d.rows)for(const bar of row.bars)expect(bar.reduce((a:number,e:any)=>a+beats(e),0)).toBeCloseTo(num*4/den,8)
   for(const e of v.audio.events){expect(Number.isFinite(e.frequency)).toBe(true);expect(e.frequency).toBeCloseTo(lessonNote(e.pitch).frequency,5);expect(e.visualIndex).toBeLessThan(v.notes.length);expect(e.start+e.duration).toBeLessThanOrEqual(v.audio.duration+1e-7)}
   expect(v.audio.pulses).toHaveLength(d.rows.reduce((a:number,r:any)=>a+r.bars.length,0)*(meter==='6/8'?2:num))
   expect(v.audio.stops).toEqual([v.audio.duration])
  }
 }
})
it('keeps modulation lesson-only, eight reading routines plus tracing per expression class and scoped exams',()=>{
 expect(book('m07-c02').practice).toHaveLength(0)
 expect(book('m07-c02').questions).toHaveLength(0)
 expect(book('m07-c02').lessonOnly).toBe(true)
 for(let i=1;i<=6;i++){const b=book(`m08-c0${i}`);expect(b.practice).toHaveLength(9);expect(b.questions).toHaveLength(i===1?6:i===6?18:8);for(const d of diagrams({...b,pages:[]}))expect(d.rows.flatMap((r:any)=>r.bars)).toHaveLength(i===6?4:8)}
 expect(book('m07-c03').questions).toHaveLength(20);expect(book('m08-c07').questions).toHaveLength(20)
})
it('makes intensity, articulation and tempo affect sound while preserving notation timing',()=>{
 const dynamic=book('m08-c01'),dyn=(title:string)=>{const d=dynamic.pages.flatMap((p:any)=>p.blocks).find((d:any)=>d.expressionTerm===title);return dynamic.vectors[d.vector].audio}
 expect(dyn('p · piano').events[0].gain).toBeLessThan(dyn('f · forte').events[0].gain)
 const c=dyn('Crescendo · regulador que se abre');expect(c.events[0].gain).toBeLessThan(c.events.at(-1).gain)
 const t=book('m08-c03'),p=t.pages.flatMap((p:any)=>p.blocks).find((b:any)=>b.expressionTerm?.startsWith('Ritardando')),a=t.vectors[p.vector].audio
 expect(a.pulses[7].beatSeconds).toBeGreaterThan(a.pulses[0].beatSeconds);expect(a.pulses[8].beatSeconds).toBe(a.pulses[0].beatSeconds)
 const art=book('m08-c04'),read=(title:string)=>art.vectors[art.pages.flatMap((p:any)=>flatten(p.blocks)).find((b:any)=>b.expressionTerm===title).vector].audio
 expect(read('Staccato · picado').events[0].duration).toBeLessThan(read('Ligadura de articulación y ejecución legato').events[0].duration)
 expect(read('Ligadura de prolongación').events[0].continuations).toHaveLength(1)
})
it('shares translated writing questions and grades articulation as well as pitch and value',()=>{
 const q=courseQuestions(book('m08-c04'),'es').at(-1)!
 expect((q.options as any).presentation).toBe('staff-note-drawing')
 expect(gradeQuestion(q,JSON.stringify({pitch:'C4',dur:4,mark:'staccato'}))).toBe(true)
 expect(gradeQuestion(q,JSON.stringify({pitch:'C4',dur:4,mark:'tenuto'}))).toBe(false)
 expect((courseQuestions(book('m08-c04'),'en').at(-1)!.options as any).answerLabel).toBe('C4 quarter note with staccato')
})
it('reserves clear horizontal space for dense rhythms and room between systems',()=>{
 const b=book('m02-c07')
 for(const d of diagrams(b)){
  const v=b.vectors[d.vector];let offset=0
  for(const row of d.rows){
   for(const bar of row.bars){
    const notes=v.notes.slice(offset,offset+bar.length)
    for(let i=1;i<notes.length;i++)expect(notes[i].x-notes[i-1].x).toBeGreaterThanOrEqual(16)
    offset+=bar.length
   }
  }
  expect(d.rowHeights.every((h:number)=>h>=132)).toBe(true)
  expect(v.minDisplayWidth/v.width*8).toBeGreaterThanOrEqual(12)
 }
})

it('places consolidated basic readings before advanced rhythms, with a single final close',()=>{
 const b=book('m02-c07');expect(b.pages).toHaveLength(13)
 for(const p of b.pages.slice(0,3)){const ds=p.blocks.filter((d:any)=>d.authoredReading);expect(ds).toHaveLength(1);const d=ds[0];expect(d.preservedReading).toBe(true);const last=d.rows.at(-1);expect(last.barStyles[String(last.bars.length-1)]).toBe('final');expect(b.vectors[d.vector].audio.stops).toHaveLength(1)}
 expect(b.pages.slice(3).every((p:any)=>p.title.startsWith('Lectura progresiva'))).toBe(true)
})

it('keeps the requested opening systems and closes both shortened readings on whole-note C',()=>{
 const b=book('m02-c07')
 for(const [pageIndex,rowCount] of [[0,4],[1,3]]){
  const d=b.pages[pageIndex].blocks.find((x:any)=>x.authoredReading),v=b.vectors[d.vector]
  expect(d.rows).toHaveLength(rowCount)
  expect(d.rows.at(-1).bars.at(-1)).toEqual([{dur:1,pitch:'C4'}])
  expect(d.rows.at(-1).barStyles['3']).toBe('final')
  expect(v.audio.pulses).toHaveLength(rowCount*16)
  expect(v.audio.duration).toBeCloseTo(rowCount*16*60/75)
 }
})

it('keeps triplets but replaces page twelve sextuplets with regular sixteenths',()=>{
 const p=book('m02-c07').pages[10],d=p.blocks.find((b:any)=>b.authoredReading)
 expect(p.title).toContain('Fa mayor · 3/4')
 const notes=d.rows.flatMap((r:any)=>r.bars.flat())
 expect(notes.some((n:any)=>n.tuplet?.[0]===6)).toBe(false)
 expect(notes.some((n:any)=>n.tuplet?.[0]===3)).toBe(true)
 expect(notes.some((n:any)=>n.dur===16&&!n.tuplet)).toBe(true)
})

it('organizes page four in complete 6/4 measures with six count-in beats and a final sustained C4',()=>{
 const b=book('m02-c07'),d=b.pages[2].blocks.find((b:any)=>b.authoredReading),a=b.vectors[d.vector].audio
 expect(d.rows).toHaveLength(4);expect(d.rows[0].meter).toBe('6/4')
 for(const row of d.rows)for(const bar of row.bars)expect(bar.reduce((s:number,e:any)=>s+beats(e),0)).toBe(6)
 expect(d.rows.at(-1).bars.at(-1)).toEqual([{pitch:'C4',dur:1,dot:true}])
 expect(a.bpm).toBe(75);expect(a.pulses[0].beatsPerBar).toBe(6);expect(a.pulses).toHaveLength(96)
})
it('starts the first modulation on G4 in measure four with an inline G-major signature',()=>{
 const b=book('m07-c02'),d=b.pages[1].blocks.find((x:any)=>x.vector),v=b.vectors[d.vector]
 expect(d.rows[0].key).toBe(0)
 expect(d.rows[0].keyChanges).toEqual({'3':1})
 expect(d.rows[0].barStyles['2']).toBe('double')
 expect(d.rows[1].key).toBe(1)
 const bars=d.rows.flatMap((r:any)=>r.bars)
 for(const index of [3,4]){
  expect(bars[index][0].pitch).toBe('G4')
  expect(v.audio.events.find((e:any)=>e.start===index*4).pitch).toBe('G4')
 }
 expect(v.svg).toContain('Nueva tónica: Sol')
 expect(v.svg).toContain('Reposo en la nueva tónica: Sol')
 expect(v.svg).not.toContain('Dominante de llegada')
})
it('groups dynamics into six-staff pages and makes both hairpins audible',()=>{
 const b=book('m08-c01'),pages=b.pages.filter((p:any)=>p.title.startsWith('Práctica de escucha'))
 expect(pages).toHaveLength(3)
 expect(pages.map((p:any)=>p.blocks.filter((d:any)=>d.authoredReading).length)).toEqual([6,8,6])
 const d=pages.at(-1).blocks.filter((d:any)=>d.authoredReading).at(-1)
 expect(d.expressionTerm).toBe('Crescendo y diminuendo')
 expect(d.rows[0].hairpins.map((h:any)=>h.kind)).toEqual(['cresc','dim'])
 const events=b.vectors[d.vector].audio.events,peak=events.find((e:any)=>e.start===b.vectors[d.vector].audio.pulses[8].start)
 expect(peak.gain).toBeGreaterThan(events[0].gain)
 expect(peak.gain).toBeGreaterThan(events.at(-1).gain)
 expect(new Set(b.vectors[d.vector].audio.pulses.map((p:any)=>p.beatSeconds)).size).toBe(1)
 expect(JSON.stringify(b.pages[0])).not.toContain('Observa un signo cada vez')
 expect(b.questions).toHaveLength(6)
})

it('anchors sudden dynamic changes to musical onsets in notation, guide and sound',()=>{
 for(const id of ['m08-c01','m08-c02']){
  const b=book(id)
  for(const d of diagrams(b)){
   let offset=0
   for(const row of d.rows){
    const flat=row.bars.flat(),change=row.dynamicChangeIndex
    if(change!==undefined){
     const onset=flat.slice(0,change).reduce((sum:number,e:any)=>sum+beats(e),0)
     expect(onset/(d.rows[0].meter==='6/8'?1.5:1)).toBeCloseTo(Math.round(onset/(d.rows[0].meter==='6/8'?1.5:1)),8)
     const vector=b.vectors[d.vector],event=vector.audio.events.find((e:any)=>e.visualIndex===offset+change)
     const mark=flat[change].dynamic
     if(!flat[change].rest)expect(event.gain).toBeCloseTo(.14*10**((mark==='p'?-10:6)/20),8)
     expect(vector.svg).toContain(`M${vector.notes[offset+change].x} `)
    }
    offset+=flat.length
   }
  }
 }
 const b=book('m08-c01'),d=b.practice[5].blocks.find((x:any)=>x.rows),bar=d.rows[0].bars[1]
 expect(bar.findIndex((e:any)=>e.dynamic==='p')).toBe(6)
 expect(bar[6].pitch).toBe('B4')
 expect(bar.slice(0,6).reduce((sum:number,e:any)=>sum+beats(e),0)).toBe(2)
})

it('teaches piano-forte beside forte-piano with two complete audible models',()=>{
 const b=book('m08-c01'),blocks=b.pages.flatMap((p:any)=>p.blocks)
 expect(blocks.some((x:any)=>x.text?.replace(/<[^>]*>/g,' ').includes('piano-forte'))).toBe(true)
 const models=blocks.filter((x:any)=>x.expressionTerm?.startsWith('Piano-forte · pf'))
 expect(models.map((x:any)=>x.rows[0].meter)).toEqual(['4/4','3/4'])
 for(const d of models){
  const notes=d.rows[0].bars.flat(),a=b.vectors[d.vector].audio
  expect(notes[0].dynamic).toBe('pf');expect(notes[1].dynamic).toBe('f')
  expect(a.events[0].gain).toBeLessThan(a.events[0].gainAfterAttack)
  expect(a.events[0].gainAfterAttack).toBe(a.events[1].gain)
  expect(d.rows[0].bars).toHaveLength(4)
 }
})

it('points accent and marcato guides at the actual marked note',()=>{
 for(const id of ['m08-c02']){
  const b=book(id)
  for(const d of diagrams(b)){
   if(!d.expressionTerm)continue
   const flat=d.rows[0].bars.flat(),index=flat.findIndex((e:any)=>['accent','marcato'].includes(e.mark))
   if(index<0)continue
   const svg=b.vectors[d.vector].svg
   expect(index).toBe(1)
   expect(svg).toContain(`data-target-note="${index}"`)
   expect(svg).toContain(flat[index].mark==='accent'?'Acento: destaca esta nota':'Marcato: ataque marcado')
  }
 }
})
it('anchors slur explanations to the curve and varies staccato stem directions',()=>{
 const b=book('m08-c04'),ds=diagrams(b)
 for(const term of ['Ligadura de articulación y ejecución legato','Ligadura de fraseo','Portato','Ligadura de prolongación']){
  const d=ds.find((d:any)=>d.expressionTerm===term),svg=b.vectors[d.vector].svg
  expect(svg).toContain('data-slur-guide="true"')
  expect(svg).not.toContain('data-expression-guide="true"')
 }
 const d=ds.find((d:any)=>d.expressionTerm==='Staccato · picado')
 const pitches=d.rows[0].bars.flat().map((e:any)=>e.pitch)
 expect(pitches).toContain('G4');expect(pitches).toContain('D5')
})

it('keeps ties inside a closed-by-default comparison, not the articulation examples',()=>{
 const b=book('m08-c04'),top=b.pages.flatMap((p:any)=>p.blocks)
 expect(top.some((x:any)=>x.expressionTerm==='Ligadura de prolongación')).toBe(false)
 const fold=top.find((x:any)=>x.type==='disclosure'&&x.text.includes('Comparar ligaduras'))
 expect(fold).toBeDefined()
 expect(fold.blocks.filter((x:any)=>x.type==='diagram')).toHaveLength(3)
 expect(JSON.stringify(fold)).not.toContain('data-expression-placement')
 const foldIndex=top.indexOf(fold)
 expect(top.slice(0,foldIndex).filter((x:any)=>x.type==='diagram').at(-1).expressionTerm).toBe('Ligadura de articulación y ejecución legato')
 expect(b.practice.some((p:any)=>p.title.includes('prolongación'))).toBe(false)
})
it('connects audio only inside written articulation groups and varies tonic approaches',()=>{
 const b=book('m08-c04')
 for(const d of diagrams(b)){
  const v=b.vectors[d.vector];let offset=0
  for(const row of d.rows){
   const notes=row.bars.flat()
   for(const [a,z] of row.slurs??[])expect(notes.slice(a,z+1).every((n:any)=>!n.rest)).toBe(true)
   for(let i=0;i<notes.length;i++){
    const event=v.audio.events.find((e:any)=>e.visualIndex===offset+i)
    if(event?.connected){
     expect(notes[i].rest).not.toBe(true)
     expect(notes[i+1]?.rest).not.toBe(true)
     expect((row.slurs??[]).some(([a,z]:number[])=>a<=i&&i<z)).toBe(true)
    }
    if(event&&row.slurs?.some(([,z]:number[])=>z===i)&&notes[i+1]){
     const next=v.audio.events.find((e:any)=>e.visualIndex===offset+i+1)
     if(next)expect(event.start+event.duration).toBeLessThan(next.start)
    }
   }
   offset+=notes.length
  }
 }
 const approaches=b.practice.map((p:any)=>p.blocks.find((x:any)=>x.rows)?.rows.flatMap((r:any)=>r.bars).at(-2).at(-1).pitch)
 expect(new Set(approaches).size).toBeGreaterThan(3)
})

it('keeps the 7.5 routine 4 fermata only at the first system ending, in notation and audio',()=>{
 const b=book('m08-c05'),d=flatten(b.practice[3].blocks).find((x:any)=>x.authoredReading)
 expect(d.rows[0].meter).toBe('6/8')
 expect(d.rows.flatMap((r:any)=>r.bars)).toHaveLength(8)
 expect(d.rows[0].bars[3]).toEqual([{pitch:'D4',dur:2,dot:true,mark:'fermata'}])
 expect(d.rows[1].bars.flat().some((e:any)=>e.mark==='fermata')).toBe(false)
 const pulses=b.vectors[d.vector].audio.pulses
 expect(pulses[7].beatSeconds).toBe(2*pulses[6].beatSeconds)
 expect(pulses[15].beatSeconds).toBe(pulses[14].beatSeconds)
})

it('gives 7.5 routine 5 two authored breaths per system after long arrivals',()=>{
 const b=book('m08-c05'),d=flatten(b.practice[4].blocks).find((x:any)=>x.authoredReading)
 const v=b.vectors[d.vector];let index=0
 expect(d.rows.flatMap((r:any)=>r.bars)).toHaveLength(8)
 for(const row of d.rows){
  expect(row.bars.flat().filter((e:any)=>e.breath)).toHaveLength(2)
  for(const bar of row.bars)for(let j=0;j<bar.length;j++,index++)if(bar[j].breath){
   expect(j).toBe(bar.length-1);expect(beats(bar[j])).toBeGreaterThanOrEqual(2)
   expect(bar[j].breathAtBarEnd).toBe(true)
   const event=v.audio.events.find((e:any)=>e.visualIndex===index),next=v.audio.events.find((e:any)=>e.visualIndex===index+1)
   expect(next.start-event.start-event.duration).toBeGreaterThan(.3)
  }
 }
 expect(d.rows.at(-1).bars.at(-1).at(-1).breath).toBeUndefined()
})

it('moves routine 7 breaths after the half note and second-system quarter note',()=>{
 const b=book('m08-c05'),d=flatten(b.practice[6].blocks).find((x:any)=>x.authoredReading)
 expect(d.rows[0].bars[2][0]).toMatchObject({dur:2,breath:true})
 expect(d.rows[1].bars[1][0]).toMatchObject({dur:4,breath:true})
 const flat=d.rows.flatMap((r:any)=>r.bars.flat())
 expect(flat.filter((e:any)=>e.breath)).toHaveLength(2)
 const events=b.vectors[d.vector].audio.events
 flat.forEach((e:any,i:number)=>{if(e.breath){
  const a=events.find((x:any)=>x.visualIndex===i),next=events.find((x:any)=>x.visualIndex===i+1)
  expect(next.start-a.start-a.duration).toBeGreaterThan(.3)
 }})
})

it('suspends notes and click for every authored caesura, including routine 8',()=>{
 const b=book('m08-c05');let count=0
 for(const d of diagrams(b)){
  const flat=d.rows.flatMap((r:any)=>r.bars.flat()),a=b.vectors[d.vector].audio
  if(!flat.some((e:any)=>e.mark==='//'))continue
  expect(a.pauses).toHaveLength(flat.filter((e:any)=>e.mark==='//').length)
  for(const pause of a.pauses){count++;expect(pause.duration).toBe(2)
   expect(a.events.filter((e:any)=>e.gain>0&&e.start<pause.start+2-1e-7&&e.start+e.duration>pause.start+1e-7)).toHaveLength(0)
   expect(a.pulses.filter((p:any)=>p.start>=pause.start-1e-7&&p.start<pause.start+2-1e-7)).toHaveLength(0)
  }
 }
 expect(count).toBeGreaterThan(2)
 const d=flatten(b.practice[7].blocks).find((x:any)=>x.authoredReading)
 expect(b.vectors[d.vector].audio.pauses).toHaveLength(2)
})

it('preserves expressive click timing in both quiz languages, including caesuras and A/B comparisons',()=>{
 for(let i=1;i<=7;i++){
  const b=book(`m08-c0${i}`)
  for(const locale of ['es','en']){
   const questions=courseQuestions(b,locale)
   b.questions.forEach((q:any,index:number)=>{
    if(!q.audio_url)return
    const grid=q.metronome.beatTimes
    expect(grid.length).toBeGreaterThan(0)
    expect((questions[index].options as any).metronome.beatTimes).toEqual(grid)
    expect(grid.every((t:number,j:number)=>j===0||t>grid[j-1])).toBe(true)
   })
  }
 }
 const paused=book('m08-c05').questions.filter((q:any)=>q.audio_url).at(-1).metronome
 expect(paused.beatTimes[4]-paused.beatTimes[3]).toBeCloseTo(60/paused.bpm+2)
 const comparisons=book('m08-c01').questions.filter((q:any)=>q.audio_url)
 expect(comparisons.some((q:any)=>q.metronome.beatTimes.length===32)).toBe(true)
})
