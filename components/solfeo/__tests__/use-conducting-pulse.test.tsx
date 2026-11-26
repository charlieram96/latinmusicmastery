// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
function renderHook(hook:()=>number|null){const result={current:null as number|null};const el=document.createElement('div');document.body.append(el);const root=createRoot(el);function Probe(){result.current=hook();return null}act(()=>root.render(<Probe/>));return {result,unmount:()=>act(()=>{root.unmount();el.remove()})}}
import {describe,it,expect} from 'vitest'
import {publishBookPlayback} from '@/lib/solfeo/book-playback'
import {useConductingPulse} from '../use-conducting-pulse'
describe('Conducting pulse link',()=>{
 it('follows its audio source after the count-in and clears on stop or another source',()=>{
  const {result,unmount}=renderHook(()=>useConductingPulse('gesture'))
  const pulse={sourceId:'gesture',playing:true,beat:1,beatsPerBar:2,count:1}
  act(()=>publishBookPlayback(pulse));expect(result.current).toBeNull()
  act(()=>publishBookPlayback({...pulse,count:0}));expect(result.current).toBe(1)
  act(()=>publishBookPlayback({...pulse,count:0,beat:2}));expect(result.current).toBe(2)
  act(()=>publishBookPlayback({...pulse,count:0,sourceId:'another'}));expect(result.current).toBeNull()
  act(()=>publishBookPlayback({...pulse,count:0}));act(()=>publishBookPlayback({...pulse,playing:false,count:0}));expect(result.current).toBeNull();unmount()
 })
})
