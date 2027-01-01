'use client'
import {tempoClock,useLiveSound} from './use-live-sound'
import {preparePiano,pianoKey} from '@/lib/solfeo/acoustic-piano'
import {playEarTimbre} from '@/lib/solfeo/ear-timbres'
import {lessonNote} from '@/lib/solfeo/notes'
import {useCourseVoice} from './aurielle-provider'
import {demonstrationScore,type DemoStep} from '@/lib/solfeo/aurielle'
import {followTempo,loadPerformance,performanceUrl,startPerformance,vocalUrl,type VoiceExcerpt} from '@/lib/solfeo/vocal-playback'
import {loadPassages,startPassage,type Audition,type VocalPassage} from '@/lib/solfeo/vocal-audition'
import {connectExampleClick} from '@/lib/solfeo/example-click'
import {METRONOME_CLICK} from '@/lib/audio/metronome-click'
import {BOOK_SOUND_STOP,publishBookPlayback} from '@/lib/solfeo/book-playback'
import {useCallback,useEffect,useRef,useState} from 'react'
import {pulseClicks, SUBDIVISION_PEAK} from '@/lib/solfeo/compound-subdivision'
export interface DemonstrationSettings {subdivide?:boolean;figureBpm?:number;exampleKey?:string;onBpmChange?:(tempo:number)=>void;bpm?:number;metronome?:boolean;countInBars?:0|1|2;onDemoStart?:()=>void;beatsPerBar?:number}
/** Notes and clicks are scheduled on one AudioContext clock, never separate intervals. */
export function useNoteDemonstration({subdivide=false,bpm=100,figureBpm,exampleKey,metronome=true,countInBars=1,onDemoStart,volume=.7,beatsPerBar=4}:DemonstrationSettings&{volume?:number}){
 const course=useCourseVoice()
 const {output,retime,current:settings,selectTempo,tempoFor,pending,centralized}=useLiveSound(bpm,volume)
 const audio=useRef<AudioContext|null>(null),voices=useRef<AudioScheduledSourceNode[]>([]),timers=useRef<ReturnType<typeof setTimeout>[]>([]),generation=useRef(0),ownsPlayback=useRef(false)
 const motionClock=useRef<null|{context:AudioContext;start:number}>(null)
 const getElapsed=useCallback(()=>motionClock.current?motionClock.current.context.currentTime-motionClock.current.start:null,[])
 const [active,setActive]=useState<number|null>(null),[playing,setPlaying]=useState(false),[count,setCount]=useState(0),[beatNumber,setBeatNumber]=useState(0),[measure,setMeasure]=useState(0)
 const clearSchedule=useCallback(()=>{
  timers.current.forEach(clearTimeout);timers.current=[]
  voices.current.forEach(v=>{try{v.stop()}catch{}});voices.current=[]
 },[])
 const stop=useCallback(()=>{retime.current=null;motionClock.current=null;if(ownsPlayback.current){ownsPlayback.current=false;publishBookPlayback({playing:false,beat:0,beatsPerBar:4,count:0})}generation.current++;clearSchedule();setPlaying(false);setCount(0);setBeatNumber(0);setMeasure(0);setActive(null)},[clearSchedule,retime])
 useEffect(()=>{stop();return stop},[metronome,countInBars,beatsPerBar,stop])
 useEffect(()=>{window.addEventListener(BOOK_SOUND_STOP,stop);return()=>{window.removeEventListener(BOOK_SOUND_STOP,stop);const previous=audio.current;audio.current=null;void previous?.close()}},[stop])
 async function play(notes:DemoStep[],options:{figureBpm?:number;exampleKey?:string;instruments?:string[];timbre?:string;referenceC4?:boolean;pickupBeats?:number;excerpt?:VoiceExcerpt;recordedBpm?:number;preview?:boolean|'pulse';original?:Audition;neutral?:boolean;holdNamed?:boolean;minimumBpm?:number;minimumBeats?:number;onFirstNote?:()=>void;onComplete?:()=>void}={}){
  const preferred=options.figureBpm??figureBpm
  const example=centralized&&(!options.preview||notes.length>1||options.figureBpm!==undefined)
  if(example)selectTempo(bpm,options.exampleKey??exampleKey,preferred)
  stop();window.dispatchEvent(new Event(BOOK_SOUND_STOP));onDemoStart?.();const id=generation.current,ctx=audio.current&&audio.current.state!=='closed'?audio.current:new AudioContext();audio.current=ctx;await ctx.resume();if(id!==generation.current)return
  let recording:AudioBuffer|null=null
  let passages:VocalPassage[]=[]
  const selected=options.timbre
  const singer=selected==='liam'||selected==='aurielle'?selected:course.singer
  const singing=selected?selected==='liam'||selected==='aurielle':course.voice
  if(singing){
   const score=demonstrationScore(notes,bpm)
   if(score.events.length){
    setPlaying(true)
    try{
     // An individual hit has no count-in and can seek straight to the
     // matching note. A full example keeps its recorded phrasing.
     if(options.excerpt && !options.neutral){
      const {take,seconds}=options.excerpt
      const url=vocalUrl(take,singer)
      if(!url)throw Error('Missing recording')
      recording=await loadPerformance(ctx,url,seconds,1)
     }else if(!options.neutral && !(options.preview && score.events.length===1)){
      for(const tempo of new Set([bpm,options.recordedBpm??100,100,80,96,75,60,120])){
       const phrase=tempo===bpm?score:demonstrationScore(notes,tempo)
       const url=performanceUrl(phrase,singer)
       if(!url)continue
       recording=await loadPerformance(ctx,url,phrase.duration,tempo/bpm)
       break
      }
     }
     if(!recording)passages=await loadPassages(ctx,score,options.neutral,options.original,singer,Math.max(1,bpm/(options.minimumBpm??bpm)),false,options.holdNamed)
    }catch{
     if(id===generation.current){stop();course.fallback?.()}
     return
    }
    if(id!==generation.current)return
   }
  }
  const pitchesForPiano=singing?[]:notes.flatMap(n=>{
    const timbre=options.instruments?.[n.index]??selected
    if(timbre&&timbre!=='piano'&&timbre!=='grand')return []
    return [...(n.frequencies??(n.frequency?[n.frequency]:[])),...(n.tones??[]).map(t=>t.frequency)]
  })
  if(options.referenceC4&&!options.preview)pitchesForPiano.push(lessonNote('C4').frequency)
  const bank=pitchesForPiano.length?await preparePiano(ctx,pitchesForPiano):undefined
  if(id!==generation.current)return
  // A tapped duration starts immediately like a single key, but keeps the
  // lesson's beat indicators and switchable click, even for a rest.
  const withPulse=options.preview!==true
  const precount=options.preview?0:beatsPerBar
  const pickup=options.pickupBeats??0
  const phase=pickup?beatsPerBar-Math.ceil(pickup):0
  const initial=example?(pending.current??bpm):(!centralized?preferred:undefined)??settings.current.tempo??bpm
  const clock=tempoClock(ctx.currentTime+.03,initial)
  let notified=false
  function schedule(tempo:number){
   clearSchedule()
   const beat=60/tempo,now=ctx.currentTime,start=clock(now,tempo)
   const ratio=bpm/tempo
   let cursor=(precount+Math.ceil(pickup)-pickup)*beat
   motionClock.current={context:ctx,start:start+cursor}
   const tone=(frequency:number,at:number,length:number,gainValue:number,type:OscillatorType,clickGate=false)=>{
     const elapsed=Math.max(0,now-at)
     if(elapsed>=length || (elapsed>0 && type==='sine'))return
     at+=elapsed
     length-=elapsed
     const key=type==='triangle'?pianoKey(ctx,bank,frequency,at,length):null
     const o=key?.node??ctx.createOscillator(),g=ctx.createGain()
     if('frequency' in o){o.type=type;o.frequency.value=frequency}
     const level=gainValue*(key?.level??1)
     g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(level,at+Math.min(METRONOME_CLICK.attack,length/4));g.gain.setValueAtTime(level,at+length-Math.min(length*.2,.12));g.gain.linearRampToValueAtTime(0,at+length);o.connect(g);const disconnect=clickGate?connectExampleClick(ctx,g,output(ctx)):()=>{};if(!clickGate)g.connect(output(ctx));if(key&&elapsed>0)key.node.start(at,elapsed*key.node.playbackRate.value);else o.start(at);o.stop(at+length);voices.current.push(o);o.onended=()=>{o.disconnect();g.disconnect();disconnect()}}
   const later=(fn:()=>void,seconds:number)=>timers.current.push(setTimeout(fn,Math.max(0,(start+seconds-now)*1000)))
   setPlaying(true);ownsPlayback.current=withPulse
   if(ownsPlayback.current&&start>=now)publishBookPlayback({playing:true,beat:1,beatsPerBar,count:precount,subdivision:subdivide?1:undefined})
   // Sustain concert C4 through the existing count-in, even for the lower vocal register.
   if(options.referenceC4&&precount)tone(lessonNote('C4').frequency,start,precount*beat,.16,'triangle')
   if(options.onFirstNote&&notes.length&&!notified)later(()=>{notified=true;options.onFirstNote?.()},cursor)
   if(recording){
     const take=followTempo(ctx,recording,ratio)
     const clip=options.excerpt
     const at=start+cursor
     if(at+(clip?.length??recording.duration)*ratio>now)
       voices.current.push(startPerformance(ctx,take,at,1,clip?{...clip,offset:clip.offset*ratio,length:clip.length*ratio}:undefined,output(ctx)))
   }
   for(const passage of passages){
    const {note}=passage
    const node=startPassage(ctx,{...passage,note:{...note,duration:note.duration*ratio}},start+cursor+note.start*ratio,1,output(ctx))
    if(node)voices.current.push(node)
   }
   let currentTimbre=selected
   const instrument=(hz:number,at:number,length:number,gain:number)=>{
     if(at+length<=now)return
     if(currentTimbre&&currentTimbre!=='piano'&&currentTimbre!=='grand')voices.current.push(...playEarTimbre(ctx,output(ctx),currentTimbre,hz,Math.max(now,at),length-Math.max(0,now-at),gain))
     else tone(hz,at,length,gain,'triangle')
   }
   // Do not replay the sequence of past highlights on every tempo edit.
   let sounding:number|null=null
   const highlight=(index:number,offset:number)=>{
    if(start+offset<=now)sounding=index
    else later(()=>setActive(index),offset)
   }
   for(const n of notes){if(!singing){
     currentTimbre=options.instruments?.[n.index]??selected
     const pitches=n.frequencies??(n.frequency?[n.frequency]:[]);for(const voice of n.tones??[])instrument(voice.frequency,start+cursor,voice.beats*beat*.96,(n.gain??.17)/Math.max(1,n.tones!.length));for(const frequency of pitches)instrument(frequency,start+cursor,n.beats*beat*.92,(n.gain??.17)/Math.max(1,pitches.length))}highlight(n.index,cursor)
    for(const continuation of n.tiedHeads??[])highlight(continuation.index,cursor+continuation.offset*beat)
    cursor+=n.beats*beat
   }
   if(sounding!==null)setActive(sounding)
   cursor=Math.max(cursor,(precount+(options.minimumBeats??0))*beat)
   for(let i=0;i<cursor/beat-1e-8;i++){
    if(start+(i+1)*beat<=now)continue
    const preparing=i<precount
    const position=preparing?i:i-precount+phase
    const pulse=position%beatsPerBar+1
    if(withPulse&&(preparing||metronome)){
     for(const [part,time] of pulseClicks(i*beat,beat,subdivide).entries()){
      if(preparing&&part>0)later(()=>publishBookPlayback({
       playing:true,beat:pulse,beatsPerBar,count:precount-i,subdivision:part+1
      }),time)
      if(time<cursor-1e-8)tone(!part&&pulse===1?METRONOME_CLICK.accentHz:METRONOME_CLICK.beatHz,start+time,METRONOME_CLICK.duration,part?SUBDIVISION_PEAK:.08,'sine',!preparing)
     }
    }
    if(withPulse)later(()=>{
     if(preparing)setCount(precount-i)
     setBeatNumber(preparing?0:pulse)
     if(!preparing)setMeasure(Math.floor(position/beatsPerBar))
     publishBookPlayback({playing:true,beat:pulse,beatsPerBar,count:preparing?precount-i:0,subdivision:preparing&&subdivide?1:undefined})
    },i*beat)
   }
   later(()=>setCount(0),precount*beat);later(()=>{stop();options.onComplete?.()},cursor)
  }
  retime.current=schedule
  schedule(initial)
 }
 return {tempo:tempoFor(bpm,exampleKey,figureBpm),active,playing,count,beatNumber,measure,play,stop,getElapsed}
}
