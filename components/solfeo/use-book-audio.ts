'use client'
import {preparePiano,pianoKey} from '@/lib/solfeo/acoustic-piano'
import {useCourseVoice} from './aurielle-provider'
import {loadPerformance,performanceUrl,startPerformance} from '@/lib/solfeo/vocal-playback'
import {loadPassages,startPassage,type VocalPassage} from '@/lib/solfeo/vocal-audition'
import {sungEvents} from '@/lib/solfeo/aurielle'
import {connectExampleClick} from '@/lib/solfeo/example-click'
import {SOLFEO_HUMAN_VOICE_ENABLED} from '@/lib/solfeo/voice-policy'
import {METRONOME_CLICK} from '@/lib/audio/metronome-click'
import {bookAudioTimeline,bookAudioSections} from '@/lib/solfeo/book-audio-timeline'
import {useEffect,useRef,useState,useCallback} from 'react'
import {BOOK_SOUND_STOP,publishBookPlayback,type BookPulse} from '@/lib/solfeo/book-playback'
export type BookAudio={dynamicGainCeiling?:number;preserveTempo?:boolean;readingDurations?:number[];authoredTempo?:boolean;duration:number;bpm:number;completeScore?:boolean;stops?:number[];pulses?:BookPulse[];events:{endFrequency?:number;frequency:number;start:number;duration:number;gain:number;gainAfterAttack?:number;connected?:boolean;visualIndex:number;continuations?:{offset:number;visualIndex:number}[];pitch:string;vectorId?:string}[]}
export type VoiceSamples=Record<string,string>|((event:BookAudio['events'][number])=>string|undefined)
export function useBookAudio(volume=.7,onStart?:()=>void,targetBpm?:number,auditionClick=false,independentStaves=false){
 const course=useCourseVoice()
 const context=useRef<AudioContext|null>(null),voices=useRef<(OscillatorNode|AudioBufferSourceNode)[]>([]),frame=useRef(0),generation=useRef(0),ownsPlayback=useRef(false),selection=useRef({source:null as BookAudio|null,vectorId:"",index:0})
 const muted=useRef(new Set<number>()),noteGates=useRef<{index:number;gate:GainNode}[]>([])
 const setMutedIndices=useCallback((indices:number[])=>{muted.current=new Set(indices);for(const {index,gate} of noteGates.current)gate.gain.setValueAtTime(muted.current.has(index)?0:1,context.current?.currentTime??0)},[])
 const liveTempo=useRef<null|{bpm:number;change:(next:number)=>void}>(null)
 useEffect(()=>{
  const live=liveTempo.current
  if(live&&targetBpm&&targetBpm!==live.bpm)live.change(targetBpm)
 },[targetBpm])
 const motionClock=useRef<null|{context:AudioContext;start:number}>(null)
 const getElapsed=useCallback(()=>motionClock.current?motionClock.current.context.currentTime-motionClock.current.start:null,[])
 const completion=useRef<null|{at:number;advance:()=>void}>(null)
 const [pulseIndex,setPulseIndex]=useState<number|null>(null)
 const [playing,setPlaying]=useState(false),[active,setActive]=useState<number[]>([]),[continuations,setContinuations]=useState<number[]>([]),[error,setError]=useState(false),[count,setCount]=useState(0),[section,setSection]=useState(0),[sectionCount,setSectionCount]=useState(1)
 const stop=useCallback(()=>{liveTempo.current=null;motionClock.current=null;const pending=completion.current;completion.current=null;if(pending&&context.current&&context.current.currentTime>=pending.at)pending.advance();generation.current++;cancelAnimationFrame(frame.current);for(const v of voices.current)try{v.stop()}catch{}voices.current=[];noteGates.current=[];setPlaying(false);setPulseIndex(null);setActive([]);setContinuations([]);setCount(0);if(ownsPlayback.current){ownsPlayback.current=false;publishBookPlayback({playing:false,beat:0,beatsPerBar:4,count:0})}},[])
 useEffect(()=>{window.addEventListener(BOOK_SOUND_STOP,stop);return()=>{window.removeEventListener(BOOK_SOUND_STOP,stop);stop();const previous=context.current;context.current=null;if(previous&&previous.state!=='closed')void previous.close()?.catch(()=>{})}},[stop])
 async function play(source:BookAudio,vectorId:string,voiceSamples?:VoiceSamples,resume?:{bpm:number;elapsedBeats:number}){
  if(!SOLFEO_HUMAN_VOICE_ENABLED)voiceSamples=undefined
  if(selection.current.source!==source||selection.current.vectorId!==vectorId)selection.current={source,vectorId,index:0}
  const sections=bookAudioSections(source,vectorId),index=selection.current.index%Math.max(1,sections.length)
  setSection(index);setSectionCount(sections.length)
  const phrase=sections[index]??source
  const {score,origin,precount,clicks}=bookAudioTimeline(phrase,resume?.bpm??(source.authoredTempo?source.bpm:targetBpm))
  stop();window.dispatchEvent(new Event(BOOK_SOUND_STOP));onStart?.();const id=generation.current
  try{const ctx=context.current??new AudioContext();context.current=ctx;await ctx.resume();if(id!==generation.current)return;setError(false)
   const url=course.voice&&!independentStaves&&!muted.current.size?performanceUrl(phrase,course.singer):null
   let recording:AudioBuffer|null=null
   let passages:VocalPassage[]=[]
   if(course.voice&&sungEvents(score).length){
    setPlaying(true)
    try{
     if(url)recording=await loadPerformance(ctx,url,phrase.duration,phrase.bpm/score.bpm)
     else passages=await loadPassages(ctx,score,false,undefined,course.singer)
    }catch{
     if(id===generation.current){stop();setError(true);course.fallback?.()}
     return
    }
    if(id!==generation.current)return
   }
   const samples=new Map<string,AudioBuffer>()
   const sampleUrl=(e:BookAudio['events'][number])=>typeof voiceSamples==='function'?voiceSamples(e):voiceSamples?.[e.pitch]
   if(voiceSamples)await Promise.all([...new Set(score.events.filter(e=>!e.pitch.startsWith('click')).map(e=>{const url=sampleUrl(e);if(!url)throw new Error('Missing vocal note');return url}))].map(async url=>{
    const response=await fetch(url);if(!response.ok)throw new Error('Voice unavailable')
    samples.set(url,await ctx.decodeAudioData(await response.arrayBuffer()))
   }))
   if(id!==generation.current)return
   const bank=course.voice||voiceSamples?undefined:await preparePiano(ctx,score.events.filter(e=>!e.pitch.startsWith('click')).map(e=>e.frequency))
   if(id!==generation.current)return
   const now=ctx.currentTime
   const offset=resume?precount+resume.elapsedBeats*60/score.bpm:0
   const start=resume?now-offset:now+.04
   if(source.preserveTempo&&!source.authoredTempo&&targetBpm){
    liveTempo.current={bpm:score.bpm,change:next=>{
     const elapsedBeats=(ctx.currentTime-start-precount)*score.bpm/60
     void play(source,vectorId,voiceSamples,{bpm:next,elapsedBeats})
    }}
   }
   motionClock.current={context:ctx,start:start+precount}
   const gainCeiling=source.dynamicGainCeiling===.6?.6:.3
   const tone=(frequency:number,at:number,length:number,gain:number,type:OscillatorType,clickGate=false,visualIndex?:number,gainAfterAttack?:number,connected=false,endFrequency?:number)=>{
    const key=type==='triangle'?pianoKey(ctx,bank,frequency,at,length,endFrequency):null
    const o=key?.node??ctx.createOscillator(),g=ctx.createGain()
    if('frequency' in o){
      o.type=type;o.frequency.value=frequency
      if(endFrequency!==undefined&&endFrequency>0){
        o.frequency.setValueAtTime(frequency,at)
        o.frequency.exponentialRampToValueAtTime(endFrequency,at+length)
      }
    }
    const level=volume*(key?.level??1)
    g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(Math.min(gainCeiling,gain)*level,at+Math.min(.008,length/4));if(gainAfterAttack!==undefined)g.gain.linearRampToValueAtTime(Math.min(gainCeiling,gainAfterAttack)*level,at+Math.min(.08,length*.3));g.gain.setValueAtTime(Math.min(gainCeiling,gainAfterAttack??gain)*level,at+(connected?Math.max(0,length-.008):length-Math.min(length*.2,.12)));g.gain.linearRampToValueAtTime(0,at+length);o.connect(g);let disconnect=()=>{};if(clickGate)disconnect=connectExampleClick(ctx,g);else if(visualIndex!==undefined){const gate=ctx.createGain();gate.gain.setValueAtTime(muted.current.has(visualIndex)?0:1,ctx.currentTime);g.connect(gate);gate.connect(ctx.destination);noteGates.current.push({index:visualIndex,gate});disconnect=()=>gate.disconnect()}else g.connect(ctx.destination);o.start(at);o.stop(at+length);voices.current.push(o);o.onended=()=>{o.disconnect();g.disconnect();disconnect()}}
   if(recording)voices.current.push(startPerformance(ctx,recording,start+precount-origin,volume))
   for(const passage of passages){
    const {visualIndex,start:position}=passage.note
    const gate=ctx.createGain()
    gate.gain.setValueAtTime(muted.current.has(visualIndex)?0:1,now)
    const node=startPassage(ctx,passage,start+precount+position-origin,volume,gate)
    if(!node)continue
    gate.connect(ctx.destination)
    node.addEventListener('ended',()=>gate.disconnect(),{once:true})
    noteGates.current.push({index:visualIndex,gate})
    voices.current.push(node)
   }
   for(const e of score.events){const click=e.pitch.startsWith('click');const onset=start+precount+e.start-origin
    if(course.voice&&!click)continue
    if(resume&&(onset+e.duration<=now||(click&&onset<now)))continue
    const sample=samples.get(sampleUrl(e)??'')
    if(sample){e.duration=sample.duration;const node=ctx.createBufferSource(),gain=ctx.createGain();node.buffer=sample;gain.gain.value=volume;node.connect(gain);gain.connect(ctx.destination);const at=start+precount+e.start-origin;node.start(at);node.stop(at+sample.duration);voices.current.push(node);node.onended=()=>{node.disconnect();gain.disconnect()};continue}
    tone(click?(e.pitch==='click-accent'?METRONOME_CLICK.accentHz:METRONOME_CLICK.beatHz):e.frequency,Math.max(now,onset),click?METRONOME_CLICK.duration:e.duration-Math.max(0,now-onset),Number.isFinite(e.gain)?e.gain:.17,click?'sine':'triangle',click,click?undefined:e.visualIndex,e.gainAfterAttack,e.connected,e.endFrequency)}

   for(const p of clicks)if(!resume||p.start>=offset)tone(p.beat===1?METRONOME_CLICK.accentHz:METRONOME_CLICK.beatHz,start+p.start,METRONOME_CLICK.duration,.08,'sine',p.count===0&&!auditionClick)
   // Audio completion must not depend on animation frames (hidden tabs throttle them).
   const end=start+precount+score.duration-origin
   completion.current={at:end,advance:()=>{selection.current.index=(index+1)%Math.max(1,sections.length);setSection(selection.current.index)}}
   const marker=ctx.createOscillator(),silent=ctx.createGain();silent.gain.setValueAtTime(0,now);marker.connect(silent);silent.connect(ctx.destination)
   marker.onended=()=>{marker.disconnect();silent.disconnect();if(id===generation.current)stop()}
   marker.start(Math.max(now,start));marker.stop(end);voices.current.push(marker)
   setPlaying(true);ownsPlayback.current=true;let previous=-1
   const tick=()=>{if(id!==generation.current)return;const elapsed=ctx.currentTime-start,t=elapsed-precount+origin;if(t>=score.duration){stop();return}const pulse=clicks.findLastIndex(p=>p.start<=elapsed);if(pulse!==previous||previous===-1){previous=pulse;const p=clicks[Math.max(0,pulse)];setCount(p.count);setPulseIndex(p.count===0?pulse-clicks[0].beatsPerBar:null);publishBookPlayback({playing:true,beat:p.beat,beatsPerBar:p.beatsPerBar,count:p.count,sourceId:vectorId})}setActive(elapsed<precount?[]:score.events.filter(e=>(!e.vectorId||e.vectorId===vectorId)&&t>=e.start&&t<e.start+e.duration).map(e=>e.visualIndex));setContinuations(elapsed<precount?[]:score.events.filter(e=>(!e.vectorId||e.vectorId===vectorId)&&t>=e.start&&t<e.start+e.duration).flatMap(e=>{const note=e.continuations?.findLast(n=>t>=e.start+n.offset);return note?[note.visualIndex]:[]}));frame.current=requestAnimationFrame(tick)};tick()
  }catch{if(id===generation.current){stop();setError(true)}}
 }
 return {setMutedIndices,playing,active,continuations,play,stop,error,count,section,sectionCount,getElapsed,pulseIndex}
}
