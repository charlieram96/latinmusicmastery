// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {it,expect,vi} from 'vitest'
import {KeySignaturePractice} from '../key-signature-practice'
import {keyRoutineGroups,majorScaleDirections} from '@/lib/solfeo/key-signature-routines'
vi.mock('../use-book-translation',()=>({useBookTranslation:()=>({es:true})}))
vi.mock('../manual-book-page',()=>({ManualBookPage:()=>null}))
vi.mock('../use-note-demonstration',()=>({useNoteDemonstration:()=>({stop:vi.fn(),play:vi.fn(),playing:false,count:0,active:-1})}))
it('introduces the routine before its selector and allows only the next authored pitch in every model',()=>{
 vi.stubGlobal('React',React);vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true)
 const host=document.createElement('div'),root=createRoot(host)
 for(const [group,routines] of Object.entries(keyRoutineGroups)){
  act(()=>root.render(<KeySignaturePractice key={group} page={{title:'',blocks:[{type:'key-routines',kind:group}]}} onComplete={()=>{}}/>))
  const nav=host.querySelector('nav')!
  expect(nav.previousElementSibling?.tagName).toBe('P')
  for(let i=0;i<routines.length;i++){
   act(()=> (nav.querySelectorAll('button')[i] as HTMLButtonElement).click())
   const routine=routines[i],target=routine.notes.length===8?majorScaleDirections(routine.notes).flatMap(d=>d.pitches):routine.notes
   for(const pitch of target){
    const palettes=[...host.querySelectorAll('[aria-label="Notas disponibles"]')]
    const enabled=palettes.flatMap(p=>[...p.querySelectorAll('button')]).filter(b=>!b.disabled)
    expect(enabled).toHaveLength(1)
    const disabled=palettes.flatMap(p=>[...p.querySelectorAll('button')]).find(b=>b.disabled)!
    act(()=>disabled.click())
    const before=host.querySelectorAll('[data-note]:not([data-note=""])').length
    act(()=>enabled[0].click())
    const written=[...host.querySelectorAll('[data-note]:not([data-note=""])')]
    expect(written).toHaveLength(before+1)
    expect(written.at(-1)?.getAttribute('data-note')).toBe(pitch)
   }
   expect([...host.querySelectorAll('[aria-label="Notas disponibles"] button')].every(b=>(b as HTMLButtonElement).disabled)).toBe(true)
   const button=(label:string)=>[...host.querySelectorAll('button')].find(b=>b.textContent===label)!
   act(()=>button('Deshacer').click())
   expect(host.querySelectorAll('[data-note]:not([data-note=""])')).toHaveLength(target.length-1)
   act(()=>button('Rehacer').click())
   expect(host.querySelectorAll('[data-note]:not([data-note=""])')).toHaveLength(target.length)
  }
 }
 act(()=>root.unmount());vi.unstubAllGlobals()
})
