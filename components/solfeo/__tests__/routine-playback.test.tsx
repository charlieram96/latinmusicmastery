// @vitest-environment jsdom
import React, {act} from 'react'
import {createRoot} from 'react-dom/client'
import {afterEach, beforeEach, expect, it, vi} from 'vitest'
import {LessonSoundSettings,useLessonTempo} from '../use-live-sound'
import {useRoutinePlayback} from '../use-routine-playback'
;(globalThis as unknown as {IS_REACT_ACT_ENVIRONMENT:boolean}).IS_REACT_ACT_ENVIRONMENT=true
let contexts: FakeContext[]=[]
class FakeContext {
 currentTime=0; destination={}; clicks:number[]=[]; close=vi.fn(async()=>{}); resume=async()=>{}
 constructor(){contexts.push(this)}
 createGain(){return {gain:{value:0,setValueAtTime:vi.fn(),linearRampToValueAtTime:vi.fn(),exponentialRampToValueAtTime:vi.fn()},connect:vi.fn(),disconnect:vi.fn()}}
 createOscillator(){return {frequency:{value:0,setValueAtTime:vi.fn(),exponentialRampToValueAtTime:vi.fn()},connect:vi.fn(),disconnect:vi.fn(),start:(at:number)=>this.clicks.push(at),stop:vi.fn()}}
}
let unmount=()=>{}
beforeEach(()=>{contexts=[];vi.useFakeTimers();vi.stubGlobal('AudioContext',FakeContext);vi.stubGlobal('requestAnimationFrame',(fn:FrameRequestCallback)=>setTimeout(fn,16));vi.stubGlobal('cancelAnimationFrame',clearTimeout)})
afterEach(()=>{act(unmount);vi.unstubAllGlobals();vi.useRealTimers()})
function setup(){
 let api:ReturnType<typeof useRoutinePlayback>
 function Probe(){api=useRoutinePlayback(0);return null}
 const root=createRoot(document.createElement('div'));act(()=>root.render(<Probe/>));unmount=()=>root.unmount()
 return ()=>api!
}
it('preserves silent bars and synchronizes cursor, pause, seek and tempo',async()=>{
 const api=setup();await act(async()=>api().toggle())
 expect(contexts[0].clicks.map(t=>Math.round((t-.04)*100)/100)).toEqual([0,.75,1.5,2.25,3,3.75,4.5,5.25,6,6.75,7.5,8.25,24,24.75,25.5,26.25])
 contexts[0].currentTime=9.04;act(()=>vi.advanceTimersByTime(16));expect(api().position).toBeCloseTo(9)
 act(()=>api().pause());expect(contexts[0].close).toHaveBeenCalled()
 act(()=>api().seek(24));act(()=>api().setRate(2));await act(async()=>api().toggle())
 expect(contexts[1].clicks).toEqual([.04,.415,.79,1.165])
 contexts[1].currentTime=.54;act(()=>vi.advanceTimersByTime(16));expect(api().position).toBeCloseTo(25)
})
it('schedules A/B repeats on the existing audio clock without an extra count-in or gap',async()=>{
 const api=setup();act(()=>api().setLoopA(24));act(()=>api().setLoopB(27));act(()=>api().toggleLoop())
 await act(async()=>api().toggle());expect(contexts[0].clicks).toEqual([.04,.79,1.54,2.29])
 contexts[0].currentTime=2.95;act(()=>vi.advanceTimersByTime(16))
 expect(contexts[0].clicks.slice(4)).toEqual([3.04,3.79,4.54,5.29])
 contexts[0].currentTime=3.54;act(()=>vi.advanceTimersByTime(16));expect(api().position).toBeCloseTo(24.5)
 expect(contexts).toHaveLength(1)
})
it('changing volume does not restart playback and unmount stops all scheduled audio',async()=>{
 const api=setup();await act(async()=>api().toggle());act(()=>api().setVolume(.2));expect(contexts).toHaveLength(1)
 act(unmount);unmount=()=>{};expect(contexts[0].close).toHaveBeenCalled()
})

it('tracks each tempo of the last pulse exercise without interrupting the audio clock',async()=>{
 let api!:ReturnType<typeof useRoutinePlayback>,display=0
 function Probe(){api=useRoutinePlayback(2);return null}
 function Exercise(){
  const [bpm,setBpm]=React.useState(80)
  const lesson=useLessonTempo('three-tempos','',setBpm)
  display=bpm
  return <LessonSoundSettings.Provider value={{bpm,lesson}}><Probe/></LessonSoundSettings.Provider>
 }
 const root=createRoot(document.createElement('div'))
 act(()=>root.render(<Exercise/>))
 unmount=()=>root.unmount()
 await act(async()=>api.toggle())
 for(const [i,tempo] of [[0,80],[5,120],[10,140]]){
  contexts[0].currentTime=api.timeline.stages[i].time+.05
  act(()=>vi.advanceTimersByTime(16))
  expect(display).toBe(tempo)
  expect(api.rate).toBe(1)
 }
 expect(contexts).toHaveLength(1)
})
