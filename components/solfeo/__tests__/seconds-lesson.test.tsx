// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es',t:(s:string)=>s})}))
vi.mock('@/components/learning-mode/store',()=>({useLearningMode:()=> 'kids'}))
vi.mock('../use-book-translation',()=>({useBookTranslation:()=>({es:true,t:(s:string)=>s,svg:(s:string)=>s})}))
vi.mock('../use-note-demonstration',()=>({useNoteDemonstration:()=>({active:null,playing:false,play:vi.fn(),stop:vi.fn()})}))
const playSection=vi.fn()
vi.mock('../use-book-audio',()=>({useBookAudio:()=>({active:[],continuations:[],playing:false,stop:vi.fn(),tempoFor:(bpm:number)=>bpm,play:playSection})}))
import {ManualBookPage,ManualVectorContext,type Vector} from '../manual-book-page'
import {readFileSync} from 'node:fs'
import type {ManualPage} from '../manual-book-page'

const destinations=[
 {id:'04',family:'seconds',name:'Segunda',pages:4},
 {id:'05',family:'thirds',name:'Tercera',pages:3},
 {id:'06',family:'fourths',name:'Cuarta',pages:5},
 {id:'07',family:'fifths',name:'Quinta',pages:5},
 {id:'08',family:'sixths',name:'Sexta',pages:5},
]
for(const base of ['solfeo-course/book-audit/local-solfeo','solfeo-infantil-course/books/local-solfeo-kids']){
it.each(destinations)(`moves $family from 3.4 to the end of page two in ${base}`,async ({id,family,name,pages})=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const read=(id:string)=>JSON.parse(readFileSync(`local-artifacts/${base}-m03-c${id}.json`,'utf8')) as {pages:ManualPage[];vectors:Record<string,Vector>}
 const overview=read('03'),lesson=read(id)
 expect(overview.pages.map(p=>p.blocks[0].kind)).not.toContain(family)
 expect(overview.pages.slice(2).map(page=>page.blocks[0].kind)).toEqual(['sevenths','octaves'])
 expect(lesson.pages).toHaveLength(pages)
 if(family==='fourths')expect(lesson.pages.map(p=>p.title)).toEqual([
  '3.8 · Cuartas',
  'Preparación de la cuarta justa',
  'LECCIÓN 13 · Cuartas con preparación',
  'LECCIÓN 14 · Cuartas sin preparación · 1/2',
  'LECCIÓN 14 · Cuartas sin preparación · 2/2',
 ])
 if(family==='fifths')expect(lesson.pages.map(p=>p.title)).toEqual([
  '3.9 · Quintas',
  'Preparación de la quinta justa',
  'LECCIÓN 15 · Quintas con preparación',
  'LECCIÓN 16 · Quintas sin preparación · 1/2',
  'LECCIÓN 16 · Quintas sin preparación · 2/2',
 ])
 if(family==='sixths')expect(lesson.pages.map(p=>p.title)).toEqual([
  '3.10 · Sextas',
  'Preparación de la sexta mayor',
  'LECCIÓN 17 · Sextas con preparación · 1/2',
  'LECCIÓN 17 · Sextas con preparación · 2/2',
  'LECCIÓN 18 · Sextas sin preparación',
 ])
 const host=document.createElement('div'),root=createRoot(host)
 await act(async()=>root.render(<ManualVectorContext.Provider value={lesson.vectors}>
  <ManualBookPage page={lesson.pages[0]} settings={{bpm:75}}/>
 </ManualVectorContext.Provider>))
 const controls=host.querySelectorAll('[data-listen-example]')
 expect(controls.length).toBeGreaterThan(0)
 const title=Array.from(host.querySelectorAll('h2')).find(x=>x.textContent==='Intervalos de '+name.toLowerCase())!
 expect(controls[controls.length-1].compareDocumentPosition(title)&Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
 expect(host.querySelector('[data-table-family="intervals"]')).toBeNull()
 const examples=host.querySelectorAll(`section[aria-label^="${name} "]`)
 const qualities=family==='fourths'||family==='fifths'
  ? ['justa','disminuida',family==='fourths'?'aumentada (tritono)':'aumentada']
  : ['menor','mayor']
 expect(Array.from(examples,n=>n.getAttribute('aria-label'))).toEqual(qualities.map(quality=>name+' '+quality))
 for(const example of examples){
  expect(title.compareDocumentPosition(example)&Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  expect(example.querySelectorAll('[data-interval-staff]')).toHaveLength(3)
  expect(example.querySelectorAll('svg[aria-label^="Piano de"]')).toHaveLength(3)
 }
 await act(async()=>root.unmount())
})
}

it.each(['solfeo-course/book-audit/local-solfeo','solfeo-infantil-course/books/local-solfeo-kids'])('keeps six separate 4/4 prepared thirds in %s',async base=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const book=JSON.parse(readFileSync(`local-artifacts/${base}-m03-c05.json`,'utf8')) as {pages:ManualPage[];vectors:Record<string,Vector>}
 const page=book.pages[2]
 expect(page.title).toBe('Terceras con preparación')
 expect(JSON.stringify(page)).not.toMatch(/breath|meterSymbol|hideMeter/)
 const host=document.createElement('div'),root=createRoot(host)
 await act(async()=>root.render(<ManualVectorContext.Provider value={book.vectors}>
  <ManualBookPage page={page} settings={{bpm:75}}/>
 </ManualVectorContext.Provider>))
 const examples=Array.from(host.querySelectorAll('section[aria-label^="Ejemplo "]'))
 expect(examples.map(el=>el.getAttribute('aria-label'))).toEqual(Array.from({length:6},(_,i)=>'Ejemplo '+(i+1)))
 const vector=book.vectors[page.blocks[0].vector!]
 expect(vector.svg.match(/>4<\/text>/g)).toHaveLength(12)
 const {bookAudioSections,bookAudioTimeline}=await import('@/lib/solfeo/book-audio-timeline')
 const sections=bookAudioSections(vector.audio!,page.blocks[0].vector!)
 expect(sections).toHaveLength(6)
 sections.forEach((audio,i)=>{
  expect(examples[i].querySelectorAll('[data-standard-staff]')).toHaveLength(1)
  expect(examples[i].querySelectorAll('[data-listen-example]')).toHaveLength(1)
  expect(audio.pulses).toHaveLength(28)
  expect(bookAudioTimeline(audio).clicks.slice(0,4).map(c=>c.count)).toEqual([4,3,2,1])
  expect(audio.pulses!.every((p,j)=>p.beatsPerBar===4&&p.beat===j%4+1)).toBe(true)
  expect(audio.events.every(e=>vector.notes[e.visualIndex].pitch===e.pitch)).toBe(true)
 })
 await act(async()=>root.unmount())
})
