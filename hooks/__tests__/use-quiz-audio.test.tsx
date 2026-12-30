// @vitest-environment jsdom
import {act} from 'react'
import {createRoot} from 'react-dom/client'
import {afterEach,expect,it,vi} from 'vitest'
import {useQuizAudio} from '../use-quiz-audio'
;(globalThis as unknown as {IS_REACT_ACT_ENVIRONMENT:boolean}).IS_REACT_ACT_ENVIRONMENT=true
afterEach(()=>{vi.unstubAllGlobals();vi.useRealTimers()})
it.each([2,3,4,7])('in a %i-beat meter, schedules count-in, music and uninterrupted click on one clock, with phase-preserving pause',async(beatsPerBar)=>{
 vi.useFakeTimers();let time=10
 const tones:any[]=[],music:any[]=[]
 const node=()=>({connect:vi.fn(),disconnect:vi.fn(),start:vi.fn(),stop:vi.fn(),onended:null})
 class FakeAudio{
  get currentTime(){return time}destination={};resume=vi.fn().mockResolvedValue(undefined);close=vi.fn();decodeAudioData=vi.fn().mockResolvedValue({duration:20/3})
  createOscillator(){const n={...node(),frequency:{value:0}};tones.push(n);return n}
  createBufferSource(){const n={...node(),buffer:null};music.push(n);return n}
  createGain(){return {gain:{value:0,setValueAtTime:vi.fn(),linearRampToValueAtTime:vi.fn()},connect:vi.fn(),disconnect:vi.fn()}}
 }
 vi.stubGlobal('AudioContext',FakeAudio)
 let resolveFetch!:(value:unknown)=>void
 vi.stubGlobal('fetch',vi.fn(()=>new Promise(r=>{resolveFetch=r})))
 let sound!:ReturnType<typeof useQuizAudio>;const settings={bpm:90,beatsPerBar}
 function Probe(){sound=useQuizAudio('/test.wav',settings,90,true);return null}
 const root=createRoot(document.createElement('div'));act(()=>root.render(<Probe/>))
 let promise!:Promise<void>;await act(async()=>{promise=sound.play();await Promise.resolve()})
 expect(sound.loading).toBe(true);expect(tones).toHaveLength(0)
 await act(async()=>{resolveFetch({ok:true,arrayBuffer:async()=>new ArrayBuffer(8)});await promise})
 expect(tones).toHaveLength(beatsPerBar+10);expect(music).toHaveLength(1)
 const start=music[0].start.mock.calls[0][0]
 expect(start).toBeCloseTo(10.06+beatsPerBar*2/3)
 expect(sound.preparationSteps).toBe(beatsPerBar)
 for(let i=0;i<beatsPerBar;i++){
  time=10.07+i*2/3
  act(()=>vi.advanceTimersByTime(30))
  expect(sound.count).toBe(i+1)
 }
 time=start+.01
 act(()=>vi.advanceTimersByTime(30))
 expect(sound.count).toBe(0)
 for(let i=0;i<beatsPerBar+10;i++)expect(tones[i].start.mock.calls[0][0]).toBeCloseTo(10.06+i*2/3)
 expect(tones[beatsPerBar].start.mock.calls[0][0]).toBe(start)
 // The unknown note begins after a whole-note reference plus one full beat.
 expect(tones[beatsPerBar+5].start.mock.calls[0][0]).toBeCloseTo(start+10/3)
 time=start+1;act(()=>sound.pause());expect(sound.playing).toBe(false);expect(music[0].stop).toHaveBeenCalled()
 await act(async()=>sound.play());expect(fetch).toHaveBeenCalledTimes(1)
 expect(music[1].start.mock.calls[0][1]).toBeCloseTo(1);expect(sound.count).toBe(0)
 act(()=>music[1].onended());expect(sound.playing).toBe(false)
 await act(async()=>sound.play());expect(sound.count).toBe(1)
 act(()=>root.unmount());expect(music.at(-1).stop).toHaveBeenCalled()
})

it('uses the authored 80 BPM for the module 4 arpeggio even with stale 90 BPM state',async()=>{
 vi.useFakeTimers()
 const tones:any[]=[],music:any[]=[]
 const node=()=>({connect:vi.fn(),disconnect:vi.fn(),start:vi.fn(),stop:vi.fn(),onended:null})
 class FakeAudio {
  currentTime=10;destination={};resume=vi.fn().mockResolvedValue(undefined);close=vi.fn();decodeAudioData=vi.fn().mockResolvedValue({duration:12})
  createOscillator(){const n={...node(),frequency:{value:0}};tones.push(n);return n}
  createBufferSource(){const n={...node(),buffer:null};music.push(n);return n}
  createGain(){return {gain:{value:0,setValueAtTime:vi.fn(),linearRampToValueAtTime:vi.fn()},connect:vi.fn(),disconnect:vi.fn()}}
 }
 vi.stubGlobal('AudioContext',FakeAudio)
 vi.stubGlobal('fetch',vi.fn(async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(8)})))
 let sound!:ReturnType<typeof useQuizAudio>
 function Probe(){sound=useQuizAudio('/local-course-assets/solfeo/tonalidades-modulo-4/1-chord-1-sync.wav',{bpm:80},90,true);return null}
 const root=createRoot(document.createElement('div'));act(()=>root.render(<Probe/>))
 await act(async()=>sound.play())
 expect(tones).toHaveLength(20)
 const start=music[0].start.mock.calls[0][0]
 expect(start).toBeCloseTo(13.06)
 for(let note=0;note<4;note++){
  expect(tones[4+note*4].start.mock.calls[0][0]).toBeCloseTo(start+note*3)
  expect(tones[4+note*4].frequency.value).toBe(tones[0].frequency.value)
 }
 for(let i=0;i<20;i++)expect(tones[i].start.mock.calls[0][0]).toBeCloseTo(10.06+i*.75)
 act(()=>root.unmount())
})

it('retimes a recorded quiz to 100 including the click, with one count-in and source-time highlights',async()=>{
 vi.useFakeTimers()
 let now=0
 const clicks:number[]=[]
 const buffer=(length:number)=>({duration:length/1000,sampleRate:1000,getChannelData:()=>new Float32Array(length)})
 const start=vi.fn()
 const node={connect:vi.fn(),disconnect:vi.fn(),stop:vi.fn()}
 class Device {
  get currentTime(){return now}
  destination={};resume=vi.fn();close=vi.fn()
  decodeAudioData=async()=>buffer(8000)
  createBuffer=(_:number,n:number)=>buffer(n)
  createOscillator(){return {...node,frequency:{value:0},start:(at:number)=>clicks.push(at)}}
  createBufferSource(){return {...node,start}}
  createGain(){return {...node,gain:{value:0,setValueAtTime:vi.fn(),linearRampToValueAtTime:vi.fn()}}}
 }
 vi.stubGlobal('AudioContext',Device)
 vi.stubGlobal('fetch',vi.fn(async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(8)})))
 let audio!:ReturnType<typeof useQuizAudio>
 function Probe(){audio=useQuizAudio('/test.wav',{bpm:60,embeddedCountIn:true},60,true,undefined,100);return null}
 const root=createRoot(document.createElement('div'))
 act(()=>root.render(<Probe/>))
 await act(async()=>audio.play())
 expect(audio.error).toBe(false)
 expect(audio.duration).toBeCloseTo(2.4)
 expect(start.mock.calls[0][0]).toBeCloseTo(2.46)
 expect(start.mock.calls[0][1]).toBeCloseTo(2.4)
 expect(clicks).toHaveLength(8)
 clicks.forEach((t,i)=>expect(t).toBeCloseTo(.06+i*.6))
 now=3.06
 act(()=>vi.advanceTimersByTime(25))
 expect(audio.position).toBeCloseTo(1)
 act(()=>audio.pause())
 await act(async()=>audio.play())
 expect(start.mock.calls[1][1]).toBeCloseTo(3)
 expect(audio.count).toBe(0)
 act(()=>root.unmount())
})
