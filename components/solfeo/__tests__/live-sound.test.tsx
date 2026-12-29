// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {afterEach,expect,it,vi} from 'vitest'
import {useMetronome} from '@/hooks/use-metronome'
import {useNoteDemonstration} from '../use-note-demonstration'
import {useBookAudio} from '../use-book-audio'
import {LessonSoundSettings,useLessonTempo} from '../use-live-sound'
import {lessonNote} from '@/lib/solfeo/notes'

Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
afterEach(()=>{vi.useRealTimers();vi.unstubAllGlobals()})
function device(){
 vi.useFakeTimers()
 const starts:{hz:number;at:number}[]=[]
 const level=vi.fn()
 class Device{
  currentTime=0;destination={};resume=vi.fn();close=vi.fn()
  createGain(){return {connect:vi.fn(),disconnect:vi.fn(),gain:{value:0,setTargetAtTime:level,setValueAtTime:vi.fn(),linearRampToValueAtTime:vi.fn()}}}
  createOscillator(){
   const frequency={value:0}
   return {frequency,connect:vi.fn(),disconnect:vi.fn(),start:(at:number)=>starts.push({at,hz:frequency.value}),stop:vi.fn()}
  }
 }
 const ctx=new Device()
 vi.stubGlobal('AudioContext',class {constructor(){return ctx}})
 const root=createRoot(document.createElement('div'))
 return {ctx,starts,level,root}
}

it('reschedules only the remaining scale and changes volume through zero without restarting',async()=>{
 const {ctx,starts,level,root}=device()
 let sound!:ReturnType<typeof useNoteDemonstration>
 function Probe(){sound=useNoteDemonstration({bpm:100});return null}
 const render=(bpm:number,volume:number)=>act(()=>root.render(<LessonSoundSettings.Provider value={{bpm,volume}}><Probe/></LessonSoundSettings.Provider>))
 render(100,.5)
 const first=vi.fn(),end=vi.fn()
 const notes=['C4','D4','E4','F4'].map((name,index)=>({...lessonNote(name),beats:1,index}))
 await act(async()=>sound.play(notes,{preview:true,onFirstNote:first,onComplete:end}))
 ctx.currentTime=.93
 act(()=>vi.advanceTimersByTime(930))
 render(100,0);render(100,.8)
 expect(level.mock.calls.map(c=>c[0])).toEqual([0,.8])
 expect(starts).toHaveLength(4)
 render(60,.8)
 expect(sound.playing).toBe(true)
 expect(sound.active).toBe(1)
 expect(starts.slice(4).map(n=>n.hz)).toEqual(notes.slice(1).map(n=>n.frequency))
 expect(starts[5].at).toBeCloseTo(1.43)
 ctx.currentTime=1.18
 act(()=>vi.advanceTimersByTime(250))
 render(120,.8)
 expect(starts.at(-2)?.at).toBeCloseTo(1.305)
 act(()=>vi.advanceTimersByTime(1200))
 expect(first).toHaveBeenCalledTimes(1)
 expect(end).toHaveBeenCalledTimes(1)
 expect(sound.playing).toBe(false)
 act(()=>root.unmount())
})

it('preserves a partial preparation measure and keeps the downbeat on the first piano note',async()=>{
 const {ctx,starts,level,root}=device()
 let sound!:ReturnType<typeof useBookAudio>
 function Probe({bpm,vol}:{bpm:number;vol:number}){sound=useBookAudio(vol,undefined,bpm);return null}
 act(()=>root.render(<Probe bpm={60} vol={.5}/>))
 const c=lessonNote('C4')
 await act(async()=>sound.play({duration:1,bpm:60,events:[{pitch:c.name,frequency:c.frequency,gain:.17,start:0,duration:.9,visualIndex:0}]},'staff'))
 ctx.currentTime=1.54
 starts.length=0
 await act(async()=>root.render(<Probe bpm={120} vol={.3}/>))
 expect(level).toHaveBeenCalledWith(.3,1.54,.005)
 expect(sound.count).toBe(3)
 const notes=starts.filter(n=>n.hz===c.frequency)
 expect(notes[0].at).toBeCloseTo(2.79)
 const clicks=starts.filter(n=>n.hz>=1000)
 expect(clicks).toHaveLength(3)
 expect(clicks[2].at).toBe(notes[0].at)
 act(()=>root.unmount())
})

it('retimes a running standalone metronome in the middle of a beat',()=>{
 const {ctx,starts,root}=device()
 let metro!:ReturnType<typeof useMetronome>
 function Probe({bpm}:{bpm:number}){
  metro=useMetronome({bpm,liveTempo:true,timeSignature:[4,4],countInBeats:0,silent:false});return null
 }
 act(()=>root.render(<Probe bpm={60}/>))
 act(()=>{metro.startMetronome(ctx as unknown as AudioContext);vi.advanceTimersByTime(50)})
 ctx.currentTime=.55
 act(()=>root.render(<Probe bpm={120}/>))
 act(()=>vi.advanceTimersByTime(25))
 ctx.currentTime=.78
 act(()=>vi.advanceTimersByTime(25))
 expect(starts).toHaveLength(2)
 expect(starts[1].at).toBeCloseTo(.8)
 expect(metro.isPlaying).toBe(true)
 act(()=>{metro.stopMetronome();root.unmount()})
})

it('counts a dictation listen once when the tempo changes during the two-beat count-in and a tied note',async()=>{
 const {ctx,root}=device()
 let sound!:ReturnType<typeof useNoteDemonstration>
 function Probe({bpm}:{bpm:number}){sound=useNoteDemonstration({bpm,beatsPerBar:2});return null}
 const render=(bpm:number)=>act(()=>root.render(<Probe bpm={bpm}/>))
 const first=vi.fn(),end=vi.fn()
 render(60)
 await act(async()=>sound.play([{...lessonNote('C4'),index:0,beats:2,tiedHeads:[{index:1,offset:1}]}],{neutral:true,onFirstNote:first,onComplete:end}))
 ctx.currentTime=.53
 act(()=>vi.advanceTimersByTime(530))
 render(120)
 expect(first).not.toHaveBeenCalled()
 ctx.currentTime=1.53
 act(()=>vi.advanceTimersByTime(1000))
 expect(first).toHaveBeenCalledOnce()
 expect(sound.active).toBe(0)
 render(60)
 ctx.currentTime=2.13
 act(()=>vi.advanceTimersByTime(600))
 expect(sound.active).toBe(1)
 expect(first).toHaveBeenCalledOnce()
 expect(end).not.toHaveBeenCalled()
 act(()=>vi.advanceTimersByTime(1000))
 expect(end).toHaveBeenCalledOnce()
 act(()=>root.unmount())
})

it('uses the last selected tempo for the toolbar, live audio and replay without changing its neighbors',async()=>{
 const {ctx,starts,root}=device()
 let player!:ReturnType<typeof useBookAudio>,toolbar!:ReturnType<typeof useLessonTempo>,display=0
 function Probe(){player=useBookAudio(.5,undefined,display);return null}
 function Page({page}:{page:string}){
  const [bpm,setBpm]=React.useState(60)
  display=bpm
  toolbar=useLessonTempo(page,'pulse',setBpm)
  return <LessonSoundSettings.Provider value={{bpm,lesson:toolbar}}><Probe/></LessonSoundSettings.Provider>
 }
 const note=lessonNote('C4')
 const play=(key:string,bpm:number)=>act(async()=>{
  starts.length=0
  await player.play({duration:4,bpm:60,events:[{pitch:note.name,frequency:note.frequency,gain:.17,start:0,duration:1,visualIndex:0}]},'shared-score',undefined,{key,bpm})
 })
 const onset=()=>starts.find(n=>n.hz===note.frequency)!.at
 act(()=>root.render(<Page page="A"/>))
 await play('rhythm',60)
 expect(display).toBe(60)
 expect(onset()).toBeCloseTo(4.04)
 ctx.currentTime=1.04
 starts.length=0
 act(()=>toolbar.edit(83))
 expect(display).toBe(83)
 expect(onset()).toBeCloseTo(1.04+3*60/83)
 expect(player.tempoFor(60,'pulse')).toBe(60)
 await play('tempo',120)
 expect(display).toBe(120)
 expect(onset()).toBeCloseTo(3.08)
 await play('rhythm',60)
 expect(display).toBe(83)
 expect(onset()).toBeCloseTo(1.08+4*60/83)
 act(()=>root.render(<Page page="B"/>))
 expect(player.tempoFor(60,'rhythm')).toBe(60)
 act(()=>root.unmount())
})

it('starts exercises at 100 despite a slower source and applies live edits to the click and notes',async()=>{
 const {ctx,starts,root}=device()
 let demo!:ReturnType<typeof useNoteDemonstration>
 function Exercise(){demo=useNoteDemonstration({bpm:75});return null}
 const render=(bpm:number)=>act(()=>root.render(<LessonSoundSettings.Provider value={{bpm}}><Exercise/></LessonSoundSettings.Provider>))
 render(100)
 expect(demo.tempo).toBe(100)
 await act(async()=>demo.play([{...lessonNote('C4'),beats:1,index:0}]))
 const freq=lessonNote('C4').frequency
 expect(starts.find(e=>e.hz===freq)?.at).toBeCloseTo(.03+4*.6)
 ctx.currentTime=.63
 starts.length=0
 render(60)
 expect(demo.tempo).toBe(60)
 expect(starts.find(e=>e.hz===freq)?.at).toBeCloseTo(.63+3)
 act(()=>root.unmount())
})

it('uses the course default for different source markings and resets edits on a new page',()=>{
 const {root}=device()
 let toolbar!:ReturnType<typeof useLessonTempo>
 const display=vi.fn()
 function Page({id}:{id:string}){toolbar=useLessonTempo(id,'first',display,100);return null}
 act(()=>root.render(<Page id="one"/>))
 expect(toolbar.tempoFor('first',75)).toBe(100)
 act(()=>toolbar.edit(87))
 expect(toolbar.tempoFor('first',75)).toBe(87)
 act(()=>{toolbar.select('second',120)})
 expect(display).toHaveBeenLastCalledWith(100)
 act(()=>root.render(<Page id="two"/>))
 expect(toolbar.tempoFor('first',60)).toBe(100)
 act(()=>root.unmount())
})

it('uses the displayed figure tempo for the count-in and isolates manual edits per example',async()=>{
 const {starts,root}=device()
 let player!:ReturnType<typeof useBookAudio>,toolbar!:ReturnType<typeof useLessonTempo>,display=0
 function Probe(){player=useBookAudio(.5,undefined,display);return null}
 function Page(){
  const [bpm,setBpm]=React.useState(100)
  display=bpm
  toolbar=useLessonTempo('mixed','first',setBpm,100)
  return <LessonSoundSettings.Provider value={{bpm,lesson:toolbar}}><Probe/></LessonSoundSettings.Provider>
 }
 const note=lessonNote('C4')
 const play=async(key:string,figureBpm:number,expected:number)=>{
  starts.length=0
  expect(player.tempoFor(60,key,figureBpm)).toBe(expected)
  await act(async()=>player.play({duration:4,bpm:60,events:[{pitch:note.name,frequency:note.frequency,gain:.17,start:0,duration:.125,visualIndex:0}]},'staff',undefined,{key,bpm:60,figureBpm}))
  expect(display).toBe(expected)
  expect(starts.find(n=>n.hz===note.frequency)!.at).toBeCloseTo(.04+4*60/expected)
 }
 act(()=>root.render(<Page/>))
 await play('first',100,100)
 await play('second',80,80)
 act(()=>toolbar.edit(92))
 await play('first',100,100)
 await play('second',80,92)
 expect(toolbar.tempoFor('tempo-sample-1',120)).toBe(120)
 act(()=>root.unmount())
})
