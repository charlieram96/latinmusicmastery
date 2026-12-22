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

it.each(['solfeo-course/book-audit/local-solfeo','solfeo-infantil-course/books/local-solfeo-kids'])('moves seconds from 3.4 to the end of 3.6 page two in %s',async base=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const read=(id:string)=>JSON.parse(readFileSync(`local-artifacts/${base}-m03-c${id}.json`,'utf8')) as {pages:ManualPage[];vectors:Record<string,Vector>}
 const overview=read('03'),seconds=read('04')
 expect(overview.pages.map(p=>p.blocks[0].kind)).not.toContain('seconds')
 expect(overview.pages[2].blocks[0].kind).toBe('thirds')
 expect(seconds.pages).toHaveLength(4)
 const host=document.createElement('div'),root=createRoot(host)
 await act(async()=>root.render(<ManualVectorContext.Provider value={seconds.vectors}>
  <ManualBookPage page={seconds.pages[0]} settings={{bpm:75}}/>
 </ManualVectorContext.Provider>))
 const controls=host.querySelectorAll('[data-listen-example]')
 expect(controls.length).toBeGreaterThan(0)
 const title=Array.from(host.querySelectorAll('h2')).find(x=>x.textContent==='Intervalos de segunda')!
 expect(controls[controls.length-1].compareDocumentPosition(title)&Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
 expect(host.querySelector('[data-table-family="intervals"]')).toBeNull()
 const examples=host.querySelectorAll('section[aria-label^="Segunda "]')
 expect(Array.from(examples,n=>n.getAttribute('aria-label'))).toEqual(['Segunda menor','Segunda mayor'])
 for(const example of examples){
  expect(title.compareDocumentPosition(example)&Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  expect(example.querySelectorAll('[data-interval-staff]')).toHaveLength(3)
  expect(example.querySelectorAll('svg[aria-label^="Piano de"]')).toHaveLength(3)
 }
 await act(async()=>root.unmount())
})
