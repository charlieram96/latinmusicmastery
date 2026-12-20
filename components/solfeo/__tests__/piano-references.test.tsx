// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
const audio=vi.hoisted(()=>({play:vi.fn().mockResolvedValue(undefined),stop:vi.fn(),active:null as number|null,playing:false}))
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
vi.mock('@/components/learning-mode/store',()=>({useLearningMode:()=> 'classic'}))
vi.mock('../use-book-translation',()=>({useBookTranslation:()=>({t:(s:string)=>s})}))
vi.mock('../use-note-demonstration',()=>({useNoteDemonstration:()=>audio}))
vi.mock('@/components/ui/dialog',()=>({Dialog:({open,children}:any)=>open?<div>{children}</div>:null,DialogContent:({children}:any)=><div>{children}</div>,DialogTitle:({children}:any)=><h2>{children}</h2>,DialogDescription:({children}:any)=><p>{children}</p>}))
import {PianoReferences} from '../octave-reference'
import {ClefNoteJourneys} from '../clef-note-journeys'
import {lessonNote} from '@/lib/solfeo/notes'
it('auditions only the selected key in both piano sizes and synchronizes the staff',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div'),root=createRoot(host)
 const render=()=>root.render(<><ClefNoteJourneys settings={{}}/><PianoReferences compact/></>)
 await act(async()=>render())
 await act(async()=>Array.from(host.querySelectorAll('button')).find(b=>b.textContent?.startsWith('Do4 '))!.click())
 const key=host.querySelector('div > svg > rect[data-piano-white="C4"]')!
 expect(key.getAttribute('role')).toBe('button')
 await act(async()=>key.dispatchEvent(new MouseEvent('click',{bubbles:true})))
 expect(audio.play).toHaveBeenLastCalledWith([{pitch:'C4',frequency:lessonNote('C4').frequency,beats:1.5,index:0}],{preview:true})
 const calls=audio.play.mock.calls.length
 await act(async()=>host.querySelector('div > svg > rect[data-piano-white="D4"]')!.dispatchEvent(new MouseEvent('click',{bubbles:true})))
 expect(audio.play).toHaveBeenCalledTimes(calls)
 audio.active=0
 await act(async()=>render())
 expect(host.querySelectorAll('[aria-label="Escuchar Do4"][data-sounding="true"]')).toHaveLength(2)
 await act(async()=>Array.from(host.querySelectorAll('button')).find(b=>b.textContent==='Ampliar teclado')!.click())
 const keys=host.querySelectorAll('rect[data-piano-white="C4"]')
 expect(keys).toHaveLength(2)
 await act(async()=>keys[1].dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true})))
 expect(audio.play).toHaveBeenCalledTimes(calls+1)
 audio.active=null
 await act(async()=>render())
 expect(host.querySelectorAll('[data-piano-white][data-sounding="true"]')).toHaveLength(0)
 await act(async()=>root.unmount())
})
