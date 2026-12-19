// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
const audio=vi.hoisted(()=>({play:vi.fn().mockResolvedValue(undefined),stop:vi.fn(),active:null,playing:false}))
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
 expect(host.querySelectorAll('svg[role="group"]')).toHaveLength(3)
 for(const staff of host.querySelectorAll('svg[role="group"]')){
  const button=staff.closest('section')!.querySelector('button')!
  expect(staff.compareDocumentPosition(button)&Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
 }
 expect(host.textContent).not.toContain('arañita')
 await act(async()=>root.unmount())
})
