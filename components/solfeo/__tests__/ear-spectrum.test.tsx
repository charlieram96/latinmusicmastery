// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
import {EarSpectrum} from '../ear-spectrum'
import {lessonNote} from '@/lib/solfeo/notes'

Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
vi.mock('../use-book-translation',()=>({useBookTranslation:()=>({es:true,t:(s:string)=>s})}))
const play=vi.fn().mockResolvedValue(undefined)
vi.mock('../use-note-demonstration',()=>({useNoteDemonstration:()=>({play,playing:false,count:0})}))

it('compares two independently playable models at the same pitch',()=>{
  const host=document.createElement('div'),root=createRoot(host)
  try{
    act(()=>root.render(<EarSpectrum pitch="C4" es timbre="piano"/>))
    const details=host.querySelector('details')!
    expect(details.textContent).toContain('Do4')
    expect(details.querySelectorAll('svg[role=img]')).toHaveLength(0)
    act(()=>{details.open=true;details.dispatchEvent(new Event('toggle'))})
    const waves=details.querySelectorAll('polyline')
    expect(waves).toHaveLength(2)
    expect(waves[0].getAttribute('points')).not.toEqual(waves[1].getAttribute('points'))
    expect(details.querySelectorAll('svg[role=img]')).toHaveLength(2)
    expect(details.querySelectorAll('svg[role=img] rect')).toHaveLength(16)
    const controls=details.querySelectorAll<HTMLButtonElement>('button')
    for(const button of controls)act(()=>button.click())
    const notes=[{index:0,pitch:'C4',frequency:lessonNote('C4').frequency,beats:2}]
    expect(play).toHaveBeenNthCalledWith(1,notes,{timbre:'grand'})
    expect(play).toHaveBeenNthCalledWith(2,notes,{timbre:'flute'})
    const select=details.querySelector('select')!
    act(()=>{select.value='violin';select.dispatchEvent(new Event('change',{bubbles:true}))})
    act(()=>details.querySelectorAll<HTMLButtonElement>('button')[1].click())
    expect(play).toHaveBeenNthCalledWith(3,notes,{timbre:'violin'})
  }finally{act(()=>root.unmount())}
})
