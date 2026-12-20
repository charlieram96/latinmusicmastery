// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
const audio=vi.hoisted(()=>({play:vi.fn().mockResolvedValue(undefined),stop:vi.fn(),active:null as number|null,playing:false}))
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
vi.mock('@/components/learning-mode/store',()=>({useLearningMode:()=> 'classic'}))
vi.mock('../use-book-translation',()=>({useBookTranslation:()=>({t:(s:string)=>s})}))
vi.mock('../use-note-demonstration',()=>({useNoteDemonstration:()=>audio}))
import {ClefNoteJourneys} from '../clef-note-journeys'
import {lessonNote} from '@/lib/solfeo/notes'
it('plays the descending route in order and permits keyboard audition of middle C',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div'),root=createRoot(host)
 await act(async()=>root.render(<ClefNoteJourneys settings={{bpm:100}}/>))
 await act(async()=>host.querySelector<HTMLButtonElement>('[aria-label="Escuchar Desde Sol4 hacia abajo"]')!.click())
 expect(audio.play.mock.calls[0][0].map((n:{frequency:number})=>n.frequency)).toEqual(['G4','F4','E4','D4','C4'].map(n=>lessonNote(n).frequency))
 await act(async()=>host.querySelector('[aria-label="Escuchar Do4"]')!.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true})))
 expect(audio.play.mock.calls[1][0]).toEqual([{pitch:'C4',frequency:lessonNote('C4').frequency,beats:1.5,index:14}])
 expect(host.querySelectorAll('section > div > svg[role="group"]')).toHaveLength(3)
 for(const staff of host.querySelectorAll('section > div > svg[role="group"]')){
  const button=staff.closest('section')!.querySelector('button')!
  expect(staff.compareDocumentPosition(button)&Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
 }
 expect(host.textContent).not.toContain('arañita')
 expect(host.textContent).toContain('Reconoce los ocho sonidos de Do4 a Do5')
 const panels=Array.from(host.querySelectorAll('details'))
 expect(panels.map(panel=>panel.open)).toEqual([false,true,false])
 const routes=[['G4','A4','B4','C5','D5','E5','F5'],['G4','F4','E4','D4','C4'],['C4','D4','E4','F4','G4','A4','B4','C5']]
 for(const [row,panel] of panels.entries()){
  expect(panel.querySelector('summary')?.textContent).toBe('Ver en el piano')
  const keys=Array.from(panel.querySelectorAll('[data-piano-white][role="button"]'))
  expect(keys.map(k=>k.getAttribute('data-piano-white'))).toEqual([...routes[row]].sort((a,b)=>lessonNote(a).midi-lessonNote(b).midi))
  for(const key of keys){
   const pitch=key.getAttribute('data-piano-white')!
   const index=row*10+routes[row].indexOf(pitch)
   await act(async()=>key.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true})))
   expect(audio.play).toHaveBeenLastCalledWith([{pitch,frequency:lessonNote(pitch).frequency,beats:1.5,index}],{preview:true})
   audio.active=index
   await act(async()=>root.render(<ClefNoteJourneys settings={{bpm:100}}/>))
   expect(key.getAttribute('data-sounding')).toBe('true')
   expect(host.querySelectorAll('[data-sounding]')).toHaveLength(2)
   expect(panel.closest('section')?.querySelector('svg [data-sounding] text')?.textContent).toBe(key.textContent)
  }
 }
 audio.active=null
 await act(async()=>root.unmount())
})
