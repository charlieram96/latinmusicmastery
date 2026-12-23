// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
const audio=vi.hoisted(()=>({play:vi.fn().mockResolvedValue(undefined),stop:vi.fn(),active:2 as number|null,playing:true}))
vi.mock('../use-book-translation',()=>({useBookTranslation:()=>({es:true,t:(text:string)=>text})}))
vi.mock('../use-note-demonstration',()=>({useNoteDemonstration:()=>audio}))
import {IntervalFamily} from '../interval-family'
import {INTERVAL_FAMILIES,intervalStaffY,KEY_CENTERS,intervalSemitoneSteps} from '@/lib/solfeo/interval-examples'
import {lessonNote} from '@/lib/solfeo/notes'
it('preserves diatonic spelling independently of sounding distance for all examples',()=>{
 const expected=[0,1,1,2,3,4,5,4,6,7,6,8,8,9,10,11,12]
 const items=Object.values(INTERVAL_FAMILIES).flat()
 expect(items.map(i=>lessonNote(i.upper).midi-lessonNote(i.lower??'C4').midi)).toEqual(expected)
 items.forEach(i=>expect(i.semitones).toBe(lessonNote(i.upper).midi-lessonNote(i.lower??'C4').midi))
 expect(intervalStaffY('Fb4')).toBe(130)
 expect(intervalStaffY('E4')).toBe(140)
 expect(intervalStaffY('C4')).toBe(160)
 expect(intervalStaffY('C5')).toBe(90)
})
it('plays ascending, descending and simultaneous intervals and lights both endpoint keys',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div'),root=createRoot(host)
 await act(async()=>root.render(<IntervalFamily family="seconds" settings={{}}/>))
 const card=host.querySelector('section')!
 expect(card.querySelectorAll('[role=button][data-sounding=true]')).toHaveLength(6)
 expect(card.querySelectorAll('[data-interval-staff]')).toHaveLength(3)
 expect(card.querySelectorAll('[aria-label="Piano de Do4 a Do5"]')).toHaveLength(3)
 expect(card.querySelectorAll('[data-piano-lower-semitone]')).toHaveLength(0)
 card.querySelectorAll('[data-interval-staff]').forEach(model=>{
   const graphics=model.querySelectorAll('svg')
   expect(graphics).toHaveLength(2)
   expect(model.querySelector('h4')!.compareDocumentPosition(graphics[1])&Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
   expect(graphics[1].compareDocumentPosition(model.querySelector('button')!)&Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
   expect(graphics[0].getAttribute('aria-label')).toBe('Piano de Do4 a Do5')
   expect(graphics[1].querySelectorAll('ellipse')).toHaveLength(2)
   expect(graphics[1].querySelector('[data-time-signature="4/4"]')).not.toBeNull()
   expect(graphics[1].querySelectorAll('[data-measure-divider]')).toHaveLength(model.getAttribute('data-interval-staff')==='together'?0:1)
   expect(graphics[1].querySelector('[data-final-bar]')).not.toBeNull()
 })
 const descending=Array.from(card.querySelectorAll('[data-interval-staff="down"] ellipse'))
 expect(descending.map(n=>n.getAttribute('data-pitch'))).toEqual(['Db4','C4'])
 expect(Number(descending[0].getAttribute('cx'))).toBeLessThan(Number(descending[1].getAttribute('cx')))
 const harmonic=Array.from(card.querySelectorAll('[data-interval-staff="together"] ellipse'))
 expect(Math.abs(Number(harmonic[1].getAttribute('cx'))-Number(harmonic[0].getAttribute('cx')))).toBe(26)
 expect(harmonic.map(n=>n.getAttribute('cy'))).toEqual(['160','150'])
 const buttons=Array.from(card.querySelectorAll('button'))
 for(const name of ['Escuchar melódico ascendente','Escuchar melódico descendente','Escuchar intervalo armónico'])await act(async()=>buttons.find(b=>b.textContent===name)!.click())
 const [c,db]=['C4','Db4'].map(p=>lessonNote(p).frequency)
 expect(audio.play.mock.calls[0][0].every((n:{beats:number})=>n.beats===4)).toBe(true)
 expect(audio.play.mock.calls[0][1]).toEqual({preview:false})
 expect(audio.play.mock.calls[0][0].map((n:{frequency:number})=>n.frequency)).toEqual([c,db])
 expect(audio.play.mock.calls[1][0].map((n:{frequency:number})=>n.frequency)).toEqual([db,c])
 expect(audio.play.mock.calls[2][0]).toEqual([{frequencies:[c,db],pitches:['C4','Db4'],beats:4,index:2}])
 await act(async()=>card.querySelector('[aria-label="Escuchar tecla Re♭4"]')!.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true})))
 expect(audio.play.mock.calls[3][0][0]).toMatchObject({pitch:'Db4',frequency:db})
 await act(async()=>root.unmount())
})

it('spans the full interval between key centers with one total-distance bracket per piano',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div'),root=createRoot(host)
 const totals=['ST','T','T + ST','2 T','2 T + ST','2 T','3 T','3 T + ST','3 T','4 T','4 T','4 T + ST','5 T','5 T + ST','6 T']
 let index=0
 for(const [family,items] of Object.entries(INTERVAL_FAMILIES)){
  await act(async()=>root.render(<IntervalFamily family={family} settings={{}}/>))
  expect(host.querySelector('[data-table-family="intervals"]')).not.toBeNull()
  expect(host.querySelector('[data-interval-staff] details')).toBeNull()
  const cards=host.querySelectorAll('section')
  const visible=items.filter(item=>item.id!=='A1')
  expect(cards).toHaveLength(visible.length)
  visible.forEach((item,i)=>{
   const brackets=cards[i].querySelectorAll('[data-interval-bracket]')
   expect(brackets).toHaveLength(item.semitones===0?0:3)
   if(!item.semitones)return
   const label=totals[index++]
   brackets.forEach(bracket=>{
    expect(bracket.querySelector('path')!.getAttribute('d')).toBe(item.id==='A4'?'M350 310 v12 H650 v-12':`M50 310 v12 H${KEY_CENTERS[item.semitones]} v-12`)
    expect(bracket.querySelector('text')!.textContent).toBe(label)
   })
  })
 }
 await act(async()=>root.unmount())
})

it('classifies written half steps including flat endpoints and reverses the same spelling',()=>{
 for(const item of Object.values(INTERVAL_FAMILIES).flat()){
  const steps=intervalSemitoneSteps(item)
  expect(steps).toHaveLength(item.semitones)
  steps.forEach(step=>{
   expect(lessonNote(step.to).midi-lessonNote(step.from).midi).toBe(1)
   const positions='CDEFGAB'
   const a=positions.indexOf(step.from[0]),b=positions.indexOf(step.to[0])
   expect((b-a+7)%7).toBe(step.chromatic?0:1)
  })
  expect(intervalSemitoneSteps(item,true)).toEqual([...steps].reverse().map(s=>({...s,from:s.to,to:s.from})))
 }
 expect(intervalSemitoneSteps(INTERVAL_FAMILIES.thirds[0]).at(-1)).toEqual({from:'D4',to:'Eb4',chromatic:false})
 expect(intervalSemitoneSteps(INTERVAL_FAMILIES.sevenths[1]).at(-1)).toEqual({from:'Bb4',to:'B4',chromatic:true})
})
it('offers all seventeen examples in a closed reference table with contextual counts',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div'),root=createRoot(host)
 await act(async()=>root.render(<IntervalFamily family="thirds" settings={{}}/>))
 const table=host.querySelector('table')!
 expect(table.closest('details')!.open).toBe(false)
 expect(table.querySelectorAll('tbody tr')).toHaveLength(17)
 expect(table.querySelector('tbody th')!.textContent).toBe('Unísono · misma altura')
 expect(table.querySelectorAll('[data-current-family=true]')).toHaveLength(2)
 const minorThird=Array.from(table.querySelectorAll('tbody tr')).find(row=>row.querySelector('th')!.textContent==='Tercera menor')!
 expect(minorThird.textContent).toContain('3 ST en total')
 expect(minorThird.textContent).toContain('1 ST cromáticos2 ST diatónicos')
 expect(table.querySelectorAll('svg[role=img]')).toHaveLength(17)
 expect(minorThird.querySelector('svg')!.getAttribute('aria-label')).toContain('Do4 – Mi♭4')
 expect(minorThird.textContent).toContain('Do4 → Do♯4 → Re4 → Mi♭4')
 expect(host.textContent).toContain('No son una propiedad fija del intervalo')
 await act(async()=>root.unmount())
})
it('opens only the clicked interval in a dismissible dialog and restores focus',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div');document.body.append(host);const root=createRoot(host)
 await act(async()=>root.render(<IntervalFamily family="thirds" settings={{}}/>))
 expect(document.querySelector('[role=dialog]')).toBeNull()
 const trigger=host.querySelector<HTMLButtonElement>('[aria-label="Abrir ejemplo: Tercera menor"]')!
 host.querySelector('details')!.open=true
 await act(async()=>trigger.click())
 const dialog=document.querySelector('[role=dialog]')!
 expect(dialog).not.toBeNull()
 expect(dialog.textContent).toContain('Tercera menor')
 expect(dialog.querySelector('[data-interval-staff] details')).toBeNull()
 expect(dialog.querySelectorAll('[aria-label="Piano de Do4 a Do5"]')).toHaveLength(3)
 expect(dialog.textContent).not.toContain('Tercera mayor')
 await act(async()=>Array.from(dialog.querySelectorAll('button')).find(b=>b.textContent==='Cerrar ×')!.click())
 expect(document.querySelector('[role=dialog]')).toBeNull()
 await act(async()=>root.unmount());host.remove()
})

it('ends page 3 of lesson 3.3 with unison and keeps all three augmented prime models in 3.4',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div'),root=createRoot(host)
 await act(async()=>root.render(<IntervalFamily family="firsts" settings={{}}/>))
 expect(host.querySelectorAll('section')).toHaveLength(1)
 expect(host.querySelector('section[aria-label="Unísono · misma altura"]')).not.toBeNull()
 expect(host.querySelectorAll('[data-interval-staff]')).toHaveLength(1)
 expect(host.querySelector('table [aria-label="Abrir ejemplo: Primera aumentada"]')).not.toBeNull()
 await act(async()=>root.render(<IntervalFamily family="first-only" settings={{}}/>))
 const example=host.querySelector('section[aria-label="Primera aumentada"]')!
 expect(example.querySelectorAll('[data-interval-staff]')).toHaveLength(3)
 const notes=example.querySelectorAll('[data-interval-staff="together"] ellipse')
 expect(notes[0].getAttribute('cy')).toBe(notes[1].getAttribute('cy'))
 expect(notes[0].getAttribute('cx')).not.toBe(notes[1].getAttribute('cx'))
 expect(intervalSemitoneSteps(INTERVAL_FAMILIES.firsts.find(i=>i.id==='A1')!)).toEqual([{from:'C4',to:'C#4',chromatic:true}])
 await act(async()=>root.unmount())
})

it('synchronizes external model playback across piano keys and all staff note labels',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const {IntervalExampleView}=await import('../interval-example')
 const host=document.createElement('div'),root=createRoot(host),item={...INTERVAL_FAMILIES.fourths[2],lower:'G4',upper:'C#5'}
 for(const active of [0,1,2,null]){
  await act(async()=>root.render(<IntervalExampleView item={item} settings={{}} playback={{playing:true,active,stop:()=>{}}}/>))
  const sounding=Array.from(host.querySelectorAll('ellipse[data-sounding=true]')).map(n=>n.getAttribute('data-pitch'))
  expect(sounding).toEqual(active===null?[]:active===2?['G4','C#5','C#5','G4','G4','C#5']:Array(3).fill(active===0?'G4':'C#5'))
  expect(host.querySelectorAll('svg[aria-label="Piano de Re4 a Re5"] [data-sounding=true]')).toHaveLength(active===null?0:active===2?6:3)
 }
 await act(async()=>root.unmount())
})

it('keeps the standalone prime lesson on C–C sharp with all three listening models',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div'),root=createRoot(host)
 await act(async()=>root.render(<IntervalFamily family="first-only" settings={{}}/>))
 expect(host.querySelectorAll('section')).toHaveLength(1)
 expect(host.querySelectorAll('[data-interval-staff]')).toHaveLength(3)
 expect(host.textContent).not.toMatch(/segunda menor/i)
 expect(host.querySelector('table')).toBeNull()
 expect(host.querySelectorAll('[data-interval-staff] details')).toHaveLength(3)
 expect(Array.from(host.querySelectorAll('[data-interval-staff="up"] ellipse')).map(n=>n.getAttribute('data-pitch'))).toEqual(['C4','C#4'])
 await act(async()=>root.unmount())
})

it('shows one unison and two chromatic directions on the same ledger line, before the listening models',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div'),root=createRoot(host)
 try{
  for(const family of ['firsts','first-only']){
   const prime=family==='first-only'
   await act(async()=>root.render(<IntervalFamily family={family} settings={{}}/>))
   const model=host.querySelector('[data-first-interval]')!
   expect(model.compareDocumentPosition(host.querySelector('[data-interval-staff]')!)&Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
   const staff=model.querySelectorAll('[data-standard-staff]')
   expect(staff).toHaveLength(prime?2:1)
   const expected=prime?['C4','C#4','C#4','C4']:['C4','C4']
   const notes=Array.from(model.querySelectorAll('[data-pitch]'))
   expect(notes.map(n=>n.getAttribute('data-pitch'))).toEqual(expected)
   expect(notes.map(n=>n.querySelector('text')?.textContent??'')).toEqual(prime?['','\uE262','\uE262','\uE261']:['',''])
   for(const row of staff){
    expect(row.textContent).toContain(prime?'1 ST':'0 ST')
    expect(row.querySelectorAll('[data-rhythm-glyph="note-0"]')).toHaveLength(2)
    expect(row.querySelector('[data-final-bar]')).not.toBeNull()
    row.querySelectorAll('[data-pitch]').forEach(note=>expect(note.getAttribute('transform')).toMatch(/ 92\)$/))
   }
   await act(async()=>notes.at(-1)!.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true})))
   expect(audio.play.mock.lastCall![0]).toMatchObject([{pitch:'C4',frequency:lessonNote('C4').frequency,index:expected.length-1}])
  }
  await act(async()=>root.render(<IntervalFamily family="seconds" settings={{}}/>))
  expect(host.querySelector('[data-first-interval]')).toBeNull()
 }finally{await act(async()=>root.unmount())}
})
