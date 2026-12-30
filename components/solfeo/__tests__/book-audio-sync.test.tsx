// @vitest-environment jsdom
import {act} from 'react'
import {readFileSync} from 'node:fs'
import {createRoot} from 'react-dom/client'
import {afterEach,expect,it,vi} from 'vitest'
import {METRONOME_CLICK} from '@/lib/audio/metronome-click'
import {useBookAudio} from '../use-book-audio'
import {BOOK_PLAYBACK_STATE,BOOK_SOUND_STOP,type BookPlaybackState} from '@/lib/solfeo/book-playback'
;(globalThis as unknown as {IS_REACT_ACT_ENVIRONMENT:boolean}).IS_REACT_ACT_ENVIRONMENT=true
afterEach(()=>{vi.unstubAllGlobals();vi.useRealTimers()})
it('counts one 3/4 measure, shares note/click timestamps, and stops both at the end or on cancel',async()=>{
 vi.useFakeTimers();let time=10
 const voices:Array<{frequency:{value:number};start:ReturnType<typeof vi.fn>;stop:ReturnType<typeof vi.fn>;onended:(()=>void)|null}>=[]
 class FakeAudio{get currentTime(){return time}destination={};resume=vi.fn().mockResolvedValue(undefined);close=vi.fn();createOscillator(){const o={frequency:{value:0},type:'sine',connect:vi.fn(),disconnect:vi.fn(),start:vi.fn(),stop:vi.fn(),onended:null};voices.push(o);return o}createGain(){return {gain:{setValueAtTime:vi.fn(),linearRampToValueAtTime:vi.fn()},connect:vi.fn(),disconnect:vi.fn()}}}
 vi.stubGlobal('AudioContext',FakeAudio)
 let playback!:ReturnType<typeof useBookAudio>;function Probe(){playback=useBookAudio(.7,undefined,undefined,false,true);return null}
 const states:BookPlaybackState[]=[];const listener=(e:Event)=>states.push((e as CustomEvent<BookPlaybackState>).detail);window.addEventListener(BOOK_PLAYBACK_STATE,listener)
 const root=createRoot(document.createElement('div'));act(()=>root.render(<Probe/>))
 const score={bpm:60,duration:3,pulses:[0,1,2].map(i=>({start:i,beat:i+1,beatsPerBar:3,beatSeconds:1})),events:[{frequency:392,start:0,duration:2.76,gain:.17,visualIndex:0,pitch:'G4'}]}
 await act(async()=>playback.play(score,'test'))
 expect(voices[0].start.mock.calls[0][0]).toBeCloseTo(13.04)
 expect(voices[4].start.mock.calls[0][0]).toBe(voices[0].start.mock.calls[0][0])
 expect(voices).toHaveLength(8);expect(playback.count).toBe(3);expect(playback.active).toEqual([])
 expect(playback.heard).toEqual([])
 time=13.1;act(()=>vi.advanceTimersByTime(20));expect(playback.active).toEqual([0]);expect(playback.count).toBe(0)
 expect(playback.pulseIndex).toBe(0)
 time=14.1;act(()=>vi.advanceTimersByTime(20));expect(playback.pulseIndex).toBe(1);expect(playback.active).toEqual([0])
 time=15.1;act(()=>vi.advanceTimersByTime(20));expect(playback.pulseIndex).toBe(2);expect(playback.active).toEqual([0])
 time=15.9;act(()=>vi.advanceTimersByTime(20));expect(playback.pulseIndex).toBe(2);expect(playback.active).toEqual([])
 expect(playback.heard).toEqual([0]) // Retain the signature across the gap before the bar line.
 time=16.1;act(()=>vi.advanceTimersByTime(20));expect(playback.pulseIndex).toBeNull();expect(playback.playing).toBe(false);expect(states.at(-1)?.playing).toBe(false)
 expect(playback.heard).toEqual([])
 const scale={...score,events:[0,1,2].map((start,i)=>({...score.events[0],start,duration:.9,visualIndex:8+i}))}
 await act(async()=>playback.play(scale,'descending'))
 time+=4.3;act(()=>vi.advanceTimersByTime(20))
 expect(playback.heard).toEqual([8,9])
 act(()=>playback.stop())
 expect(playback.heard).toEqual([])
 await act(async()=>playback.play(score,'test'));act(()=>window.dispatchEvent(new Event(BOOK_SOUND_STOP)));expect(playback.playing).toBe(false)
 expect(voices.every(o=>o.stop.mock.calls.length>=2)).toBe(true)
 // Only schedule the selected staff. Natural completion advances; manual stop repeats it.
 const divided={...score,stops:[1,3],events:[...score.events.map(e=>({...e,duration:.9})),{...score.events[0],start:1,duration:1.8,visualIndex:1}]}
 await act(async()=>playback.play(divided,'test'));const before=voices.length
 expect(playback.section).toBe(0);expect(playback.sectionCount).toBe(2)
 time+=4.1;act(()=>vi.advanceTimersByTime(20));expect(playback.playing).toBe(false);expect(playback.section).toBe(1)
 expect(voices.length).toBe(before)
 await act(async()=>playback.play(divided,'test'));expect(playback.section).toBe(1)
 act(()=>playback.stop());await act(async()=>playback.play(divided,'test'));expect(playback.section).toBe(1)
 // Preserve multi-section playback coverage independently of editorial page changes.
 const dynamics={...score,duration:9,stops:[3,6,9],events:[0,3,6].map((start,visualIndex)=>({...score.events[0],start,visualIndex,duration:2.5})),pulses:Array.from({length:9},(_,i)=>({start:i,beat:i%3+1,beatsPerBar:3,beatSeconds:1}))}
 for(let index=0;index<3;index++){
  await act(async()=>playback.play(dynamics,'a3dbb5a2f98fa608'))
  expect(playback.section).toBe(index)
  const marker=voices.at(-1)!
  time=marker.stop.mock.calls[0][0]
  act(()=>marker.onended?.())
  expect(playback.playing).toBe(false)
  expect(playback.section).toBe((index+1)%3)
 }
 // Three main beats in 9/8, with subdivisions in both the preparation and music.
 act(()=>playback.stop())
 const from=voices.length
 const origin=time+.04
 await act(async()=>playback.play(score,'compound',undefined,{key:'compound',bpm:80,subdivide:true}))
 const clicks=voices.slice(from).filter(o=>[METRONOME_CLICK.beatHz,METRONOME_CLICK.accentHz].includes(o.frequency.value)).map(o=>o.start.mock.calls[0][0])
 expect(clicks).toHaveLength(18)
 clicks.forEach((at,i)=>expect(at).toBeCloseTo(origin+i*.25))
 expect(playback.count).toBe(3)
 expect(voices[from].start.mock.calls[0][0]).toBeCloseTo(origin+2.25)
 for(let i=0;i<9;i++){
  time=origin+.25*i+.01
  act(()=>vi.advanceTimersByTime(20))
  expect(states.at(-1)).toMatchObject({beat:1+Math.floor(i/3),subdivision:1+i%3,count:3-Math.floor(i/3)})
  expect(playback.pulseIndex).toBeNull()
 }
 time=origin+2.8;act(()=>vi.advanceTimersByTime(20))
 expect(playback.pulseIndex).toBe(0)
 act(()=>root.unmount());window.removeEventListener(BOOK_PLAYBACK_STATE,listener)
})

it('ignores legacy vocal samples and always plays digital notes while voice is disabled',async()=>{
 vi.useFakeTimers()
 const buffers:Array<{start:ReturnType<typeof vi.fn>;stop:ReturnType<typeof vi.fn>}>=[],oscillators:Array<{frequency:{value:number}}>=[]
 const node=()=>({connect:vi.fn(),disconnect:vi.fn(),start:vi.fn(),stop:vi.fn(),onended:null})
 class FakeAudio{currentTime=10;destination={};resume=vi.fn().mockResolvedValue(undefined);close=vi.fn();decodeAudioData=vi.fn().mockResolvedValue({duration:2.4});createBufferSource(){const n={...node(),buffer:null};buffers.push(n);return n}createOscillator(){const n={...node(),frequency:{value:0},type:'sine'};oscillators.push(n);return n}createGain(){return {gain:{value:0,setValueAtTime:vi.fn(),linearRampToValueAtTime:vi.fn()},connect:vi.fn(),disconnect:vi.fn()}}}
 vi.stubGlobal('AudioContext',FakeAudio);vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:true,arrayBuffer:async()=>new ArrayBuffer(8)}))
 let playback!:ReturnType<typeof useBookAudio>;function Probe(){playback=useBookAudio(.7,undefined,100);return null}
 const root=createRoot(document.createElement('div'));act(()=>root.render(<Probe/>))
 const score={bpm:100,duration:12,events:['C4','D4','E4','F4','C4'].map((pitch,i)=>({pitch,frequency:261.63,start:i*2.4,duration:2.208,gain:.17,visualIndex:i}))}
 await act(async()=>playback.play(score,'pilot',{C4:'/do.wav',D4:'/re.wav',E4:'/mi.wav',F4:'/fa.wav'}))
 expect(buffers).toHaveLength(0);expect(fetch).not.toHaveBeenCalled()
 expect(oscillators.some(n=>n.frequency.value===261.63)).toBe(true)
 act(()=>playback.stop())
 act(()=>root.unmount())
})

it('plays all six meter practices with finite Web Audio values, including legacy missing gain',async()=>{
 vi.useFakeTimers()
 const gains:number[]=[]
 const param=(value:number,time:number)=>{if(!Number.isFinite(value)||!Number.isFinite(time))throw new TypeError('Non-finite AudioParam');gains.push(value)}
 class FakeAudio{currentTime=10;destination={};resume=vi.fn().mockResolvedValue(undefined);close=vi.fn();createOscillator(){return {frequency:{value:0},type:'triangle',connect:vi.fn(),disconnect:vi.fn(),start:vi.fn(),stop:vi.fn(),onended:null}}createGain(){return {gain:{setValueAtTime:param,linearRampToValueAtTime:param},connect:vi.fn(),disconnect:vi.fn()}}}
 vi.stubGlobal('AudioContext',FakeAudio)
 let playback!:ReturnType<typeof useBookAudio>;function Probe(){playback=useBookAudio();return null}
 const root=createRoot(document.createElement('div'));act(()=>root.render(<Probe/>))
 const book=JSON.parse(readFileSync('local-artifacts/solfeo-course/book-audit/local-solfeo-m04-c04.json','utf8'))
 for(const practice of book.practice){
  const diagram=practice.blocks.find((b:{type:string})=>b.type==='diagram');const audio=book.vectors[diagram.vector].audio
  expect(audio.events.every((e:{gain:number})=>Number.isFinite(e.gain))).toBe(true)
  await act(async()=>playback.play(audio,diagram.vector));expect(playback.error).toBe(false);expect(playback.playing).toBe(true)
  expect(playback.count).toBe(audio.pulses[0].beatsPerBar);act(()=>playback.stop())
  const legacy={...audio,events:audio.events.map((e:object)=>({...e,gain:undefined}))}
  await act(async()=>playback.play(legacy,diagram.vector));expect(playback.error).toBe(false);expect(playback.playing).toBe(true);act(()=>playback.stop())
 }
 expect(gains.some(g=>g>0)).toBe(true);act(()=>root.unmount())
})

it('plays and highlights both tuplet comparison staves together at distinct pitches',async()=>{
 vi.useFakeTimers();let time=10
 const voices:Array<{frequency:{value:number};start:ReturnType<typeof vi.fn>}>=[]
 class FakeAudio{get currentTime(){return time}destination={};resume=vi.fn().mockResolvedValue(undefined);close=vi.fn();createOscillator(){const o={frequency:{value:0},type:'triangle',connect:vi.fn(),disconnect:vi.fn(),start:vi.fn(),stop:vi.fn(),onended:null};voices.push(o);return o}createGain(){return {gain:{setValueAtTime:vi.fn(),linearRampToValueAtTime:vi.fn()},connect:vi.fn(),disconnect:vi.fn()}}}
 vi.stubGlobal('AudioContext',FakeAudio)
 let playback!:ReturnType<typeof useBookAudio>;function Probe(){playback=useBookAudio();return null}
 const root=createRoot(document.createElement('div'));act(()=>root.render(<Probe/>))
 const book=JSON.parse(readFileSync('local-artifacts/solfeo-course/book-audit/local-solfeo-m04-c06.json','utf8'))
 const d=book.pages[1].blocks.find((b:any)=>b.vector),a=book.vectors[d.vector].audio,split=d.rows[0].bars.flat().length
 await act(async()=>playback.play(a,d.vector))
 expect(playback.sectionCount).toBe(1)
 expect(voices[0].start.mock.calls[0][0]).toBe(voices[split].start.mock.calls[0][0])
 expect(voices[split].frequency.value/voices[0].frequency.value).toBeCloseTo(2 ** (7/12),8)
 time=voices[0].start.mock.calls[0][0]+.01;act(()=>vi.advanceTimersByTime(20))
 expect(playback.active).toEqual([0,split])
 time+=.5;act(()=>vi.advanceTimersByTime(20))
 expect(playback.active).toEqual([1,split])
 act(()=>playback.stop());expect(playback.active).toEqual([]);act(()=>root.unmount())
})

it('mutes each staff independently and toggles accompaniment clicks without muting the count-in',async()=>{
 const {setExampleClickEnabled}=await import('@/lib/solfeo/example-click')
 setExampleClickEnabled(true)
 const oscillators:any[]=[]
 const gainNode=()=>({gain:{setValueAtTime:vi.fn(),linearRampToValueAtTime:vi.fn()},connect:vi.fn(),disconnect:vi.fn()})
 class FakeAudio{currentTime=10;destination={};resume=vi.fn().mockResolvedValue(undefined);close=vi.fn();createGain=gainNode;createOscillator(){const o={frequency:{value:0},connect:vi.fn(),disconnect:vi.fn(),start:vi.fn(),stop:vi.fn(),onended:null};oscillators.push(o);return o}}
 vi.stubGlobal('AudioContext',FakeAudio)
 let playback!:ReturnType<typeof useBookAudio>;function Probe(){playback=useBookAudio();return null}
 const root=createRoot(document.createElement('div'));act(()=>root.render(<Probe/>))
 const a={duration:2,bpm:60,pulses:[0,1].map(i=>({start:i,beat:i+1,beatsPerBar:2,beatSeconds:1})),events:[392,587.3295].map((frequency,i)=>({frequency,pitch:i?'D5':'G4',visualIndex:i,start:0,duration:2,gain:.12}))}
 await act(async()=>playback.play(a,'paired'))
 const envelope=(i:number)=>oscillators[i].connect.mock.calls[0][0]
 const gate=(i:number)=>envelope(i).connect.mock.calls[0][0]
 expect(gate(0).gain.setValueAtTime).toHaveBeenLastCalledWith(1,10)
 expect(gate(1).gain.setValueAtTime).toHaveBeenLastCalledWith(1,10)
 act(()=>playback.setMutedIndices([0]))
 expect(gate(0).gain.setValueAtTime).toHaveBeenLastCalledWith(0,10)
 expect(gate(1).gain.setValueAtTime).toHaveBeenLastCalledWith(1,10)
 act(()=>playback.setMutedIndices([0,1]))
 expect(gate(1).gain.setValueAtTime).toHaveBeenLastCalledWith(0,10)
 // Two prep clicks bypass the switch; two in-example clicks have a live gate.
 const master=gate(0).connect.mock.calls[0][0]
 expect(gate(2)).toBe(master);expect(gate(3)).toBe(master)
 expect(gate(4).connect).toHaveBeenCalledWith(master)
 expect(gate(5).connect).toHaveBeenCalledWith(master)
 setExampleClickEnabled(false)
 expect(gate(4).gain.setValueAtTime).toHaveBeenLastCalledWith(0,10)
 expect(gate(5).gain.setValueAtTime).toHaveBeenLastCalledWith(0,10)
 act(()=>playback.setMutedIndices([1]))
 expect(gate(0).gain.setValueAtTime).toHaveBeenLastCalledWith(1,10)
 setExampleClickEnabled(true)
 expect(gate(4).gain.setValueAtTime).toHaveBeenLastCalledWith(1,10)
 act(()=>root.unmount())
})
it('preserves expanded teaching attacks above the legacy ceiling and the soft sustain',async()=>{
 vi.useFakeTimers();const gains:any[]=[];const voices:any[]=[]
 class FakeAudio{currentTime=0;destination={};resume=vi.fn().mockResolvedValue(undefined);close=vi.fn();createOscillator(){const o={frequency:{value:0},connect:vi.fn(),disconnect:vi.fn(),start:vi.fn(),stop:vi.fn(),onended:null};voices.push(o);return o}createGain(){const g={gain:{setValueAtTime:vi.fn(),linearRampToValueAtTime:vi.fn()},connect:vi.fn(),disconnect:vi.fn()};gains.push(g);return g}}
 vi.stubGlobal('AudioContext',FakeAudio)
 let playback!:ReturnType<typeof useBookAudio>;function Probe(){playback=useBookAudio(1);return null}
 const root=createRoot(document.createElement('div'));act(()=>root.render(<Probe/>))
 await act(async()=>playback.play({dynamicGainCeiling:.6,bpm:60,duration:1,events:[{pitch:'G4',frequency:392,start:0,duration:1,gain:.4,gainAfterAttack:.07,visualIndex:0}]},'fp'))
 expect(voices.filter(o=>o.frequency.value===392)).toHaveLength(1)
 expect(gains[0].gain.linearRampToValueAtTime.mock.calls.some((c:number[])=>c[0]===.4)).toBe(true)
 expect(gains[0].gain.linearRampToValueAtTime.mock.calls.some((c:number[])=>c[0]===.07)).toBe(true)
 expect(gains[0].gain.setValueAtTime.mock.calls.some((c:number[])=>c[0]===.07)).toBe(true)
 act(()=>root.unmount())
})

it('keeps four preparation beats audible and gates all eight tempo clicks',async()=>{
 const {setExampleClickEnabled}=await import('@/lib/solfeo/example-click')
 setExampleClickEnabled(false)
 const voices:any[]=[]
 class FakeAudio{
  currentTime=0;destination={};resume=vi.fn().mockResolvedValue(undefined);close=vi.fn()
  createOscillator(){const o={frequency:{value:0},type:'sine',connect:vi.fn(),disconnect:vi.fn(),start:vi.fn(),stop:vi.fn(),onended:null};voices.push(o);return o}
  createGain(){return {gain:{setValueAtTime:vi.fn(),linearRampToValueAtTime:vi.fn()},connect:vi.fn(),disconnect:vi.fn()}}
 }
 vi.stubGlobal('AudioContext',FakeAudio)
 let playback!:ReturnType<typeof useBookAudio>
 function Probe(){playback=useBookAudio();return null}
 const root=createRoot(document.createElement('div'));act(()=>root.render(<Probe/>))
 await act(async()=>playback.play({bpm:92,authoredTempo:true,duration:8*60/92,events:[]},'tempo'))
 expect(voices).toHaveLength(13) // Twelve scheduled pulses plus the completion marker.
 const destination=(i:number)=>voices[i].connect.mock.calls[0][0].connect.mock.calls[0][0]
 for(let i=1;i<4;i++)expect(destination(i)).toBe(destination(0))
 for(let i=4;i<12;i++)expect(destination(i).gain.setValueAtTime).toHaveBeenLastCalledWith(0,0)
 setExampleClickEnabled(true)
 for(let i=4;i<12;i++)expect(destination(i).gain.setValueAtTime).toHaveBeenLastCalledWith(1,0)
 expect(voices[1].start.mock.calls[0][0]-voices[0].start.mock.calls[0][0]).toBeCloseTo(60/92)
 expect(playback.playing).toBe(true)
 act(()=>root.unmount())
 expect(voices.every(v=>v.stop.mock.calls.length>=2)).toBe(true)
 setExampleClickEnabled(true)
})

it('schedules a continuous glissando between its exact named endpoints after the count-in',async()=>{
 const {ornamentSample}=await import('@/lib/solfeo/ornament-samples')
 const voices:any[]=[]
 class FakeAudio{currentTime=10;destination={};resume=vi.fn().mockResolvedValue(undefined);close=vi.fn();createOscillator(){const o={frequency:{value:0,setValueAtTime:vi.fn(),exponentialRampToValueAtTime:vi.fn()},connect:vi.fn(),disconnect:vi.fn(),start:vi.fn(),stop:vi.fn(),onended:null};voices.push(o);return o}createGain(){return {gain:{setValueAtTime:vi.fn(),linearRampToValueAtTime:vi.fn()},connect:vi.fn(),disconnect:vi.fn()}}}
 vi.stubGlobal('AudioContext',FakeAudio)
 let playback!:ReturnType<typeof useBookAudio>;function Probe(){playback=useBookAudio();return null}
 const root=createRoot(document.createElement('div'));act(()=>root.render(<Probe/>))
 const score=ornamentSample(9).score;await act(async()=>playback.play(score,'gliss'))
 const glide=voices.find(o=>o.frequency.exponentialRampToValueAtTime.mock.calls.length)
 expect(glide).toBeDefined();expect(glide.frequency.setValueAtTime.mock.calls[0][0]).toBe(score.events[0].frequency)
 expect(glide.frequency.exponentialRampToValueAtTime.mock.calls[0][0]).toBe(score.events[0].endFrequency)
 expect(glide.start.mock.calls[0][0]).toBeCloseTo(12.44)
 expect(glide.frequency.exponentialRampToValueAtTime.mock.calls[0][1]-glide.start.mock.calls[0][0]).toBeCloseTo(score.events[0].duration)
 act(()=>root.unmount())
})

it('retimes remaining repertoire notes and clicks in place when BPM changes',async()=>{
 vi.useFakeTimers();let time=10
 const voices:Array<{frequency:{value:number};start:ReturnType<typeof vi.fn>;stop:ReturnType<typeof vi.fn>;onended:(()=>void)|null}>=[]
 class FakeAudio{get currentTime(){return time}destination={};resume=vi.fn().mockResolvedValue(undefined);close=vi.fn();createOscillator(){const o={frequency:{value:0},type:'sine',connect:vi.fn(),disconnect:vi.fn(),start:vi.fn(),stop:vi.fn(),onended:null};voices.push(o);return o}createGain(){return {gain:{setValueAtTime:vi.fn(),linearRampToValueAtTime:vi.fn()},connect:vi.fn(),disconnect:vi.fn()}}}
 vi.stubGlobal('AudioContext',FakeAudio)
 let playback!:ReturnType<typeof useBookAudio>
 function Probe({bpm}:{bpm:number}){playback=useBookAudio(.7,undefined,bpm);return null}
 const root=createRoot(document.createElement('div'))
 act(()=>root.render(<Probe bpm={60}/>))
 const events=[0,1,2,3].map(i=>({pitch:'C4',frequency:262,start:i,duration:.9,gain:.17,visualIndex:i}))
 await act(async()=>playback.play({bpm:60,preserveTempo:true,duration:4,events},'song'))
 time=14.54 // Halfway through beat one, after the four-beat count-in.
 const before=voices.length
 await act(async()=>root.render(<Probe bpm={120}/>))
 const next=voices.slice(before)
 const notes=next.filter(node=>node.frequency.value===262)
 expect(notes[0].start.mock.calls[0][0]).toBeCloseTo(time)
 expect(notes[1].start.mock.calls[0][0]).toBeCloseTo(time+.25)
 expect(notes[2].start.mock.calls[0][0]).toBeCloseTo(time+.75)
 expect(next.filter(node=>node.start.mock.calls[0][0]===notes[1].start.mock.calls[0][0])).toHaveLength(2)
 expect(playback.count).toBe(0)
 expect(playback.active).toEqual([0])
 act(()=>root.unmount())
})
