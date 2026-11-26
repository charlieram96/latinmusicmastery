// @vitest-environment jsdom
import {act} from 'react'
import {createRoot} from 'react-dom/client'
import {afterEach,expect,it,vi} from 'vitest'
import {useAudioCountIn} from '../use-audio-count-in'
;(globalThis as unknown as {IS_REACT_ACT_ENVIRONMENT:boolean}).IS_REACT_ACT_ENVIRONMENT=true
afterEach(()=>{vi.unstubAllGlobals();vi.useRealTimers()})
it('prepares four beats on the audio clock, then starts; cancellation prevents delayed playback',async()=>{
 vi.useFakeTimers()
 const nodes:any[]=[]
 class FakeAudio{
  currentTime=10;destination={};resume=vi.fn().mockResolvedValue(undefined);close=vi.fn()
  createOscillator(){const n={frequency:{value:0},connect:vi.fn(),disconnect:vi.fn(),start:vi.fn(),stop:vi.fn(),onended:null};nodes.push(n);return n}
  createGain(){return {gain:{value:0,setValueAtTime:vi.fn(),linearRampToValueAtTime:vi.fn()},connect:vi.fn(),disconnect:vi.fn()}}
 }
 vi.stubGlobal('AudioContext',FakeAudio)
 let hook!:ReturnType<typeof useAudioCountIn>
 function Probe(){hook=useAudioCountIn();return null}
 const root=createRoot(document.createElement('div'));act(()=>root.render(<Probe/>))
 const ready=vi.fn();await act(async()=>hook.start(90,true,ready))
 expect(hook.count).toBe(1);expect(ready).not.toHaveBeenCalled()
 expect(nodes).toHaveLength(5)
 for(let i=0;i<4;i++)expect(nodes[i].start.mock.calls[0][0]).toBeCloseTo(10.04+i*60/90)
 expect(nodes[4].stop.mock.calls[0][0]).toBeCloseTo(10.04+4*60/90)
 act(()=>nodes[4].onended());expect(ready).toHaveBeenCalledTimes(1);expect(hook.count).toBe(0)
 await act(async()=>hook.start(90,true,ready));const pending=nodes.at(-1).onended
 act(()=>hook.cancel());act(()=>pending());expect(ready).toHaveBeenCalledTimes(1)
 await act(async()=>hook.start(90,true,ready));const unmounted=nodes.at(-1).onended
 act(()=>root.unmount());act(()=>unmounted());expect(ready).toHaveBeenCalledTimes(1)
})
