'use client'
import {preparePiano,pianoKey} from '@/lib/solfeo/acoustic-piano'
import {useCourseVoice} from './aurielle-provider'
import {demonstrationScore,type DemoStep} from '@/lib/solfeo/aurielle'
import {loadPerformance,performanceUrl,startPerformance,vocalUrl,type VoiceExcerpt} from '@/lib/solfeo/vocal-playback'
import {loadPassages,startPassage,type Audition,type VocalPassage} from '@/lib/solfeo/vocal-audition'
import {connectExampleClick} from '@/lib/solfeo/example-click'
import {METRONOME_CLICK} from '@/lib/audio/metronome-click'
import {BOOK_SOUND_STOP,publishBookPlayback} from '@/lib/solfeo/book-playback'
import {useCallback,useEffect,useRef,useState} from 'react'
export interface DemonstrationSettings {onBpmChange?:(tempo:number)=>void;bpm?:number;metronome?:boolean;countInBars?:0|1|2;onDemoStart?:()=>void;beatsPerBar?:number}
/** Notes and clicks are scheduled on one AudioContext clock, never separate intervals. */
export function useNoteDemonstration({bpm=100,metronome=true,countInBars=1,onDemoStart,volume=.7,beatsPerBar=4}:DemonstrationSettings&{volume?:number}){
 const course=useCourseVoice()
 const audio=useRef<AudioContext|null>(null),voices=useRef<AudioScheduledSourceNode[]>([]),timers=useRef<ReturnType<typeof setTimeout>[]>([]),generation=useRef(0),ownsPlayback=useRef(false)
 const motionClock=useRef<null|{context:AudioContext;start:number}>(null)
 const getElapsed=useCallback(()=>motionClock.current?motionClock.current.context.currentTime-motionClock.current.start:null,[])
 const [active,setActive]=useState<number|null>(null),[playing,setPlaying]=useState(false),[count,setCount]=useState(0),[beatNumber,setBeatNumber]=useState(0),[measure,setMeasure]=useState(0)
 const stop=useCallback(()=>{motionClock.current=null;if(ownsPlayback.current){ownsPlayback.current=false;publishBookPlayback({playing:false,beat:0,beatsPerBar:4,count:0})}generation.current++;timers.current.forEach(clearTimeout);timers.current=[];voices.current.forEach(v=>{try{v.stop()}catch{}});voices.current=[];setPlaying(false);setCount(0);setBeatNumber(0);setMeasure(0);setActive(null)},[])
 useEffect(()=>{stop();return stop},[bpm,metronome,countInBars,beatsPerBar,stop])
 useEffect(()=>{window.addEventListener(BOOK_SOUND_STOP,stop);return()=>{window.removeEventListener(BOOK_SOUND_STOP,stop);const previous=audio.current;audio.current=null;void previous?.close()}},[stop])
 async function play(notes:DemoStep[],options:{pickupBeats?:number;excerpt?:VoiceExcerpt;recordedBpm?:number;preview?:boolean;original?:Audition;neutral?:boolean;minimumBeats?:number;onFirstNote?:()=>void;onComplete?:()=>void}={}){
  stop();window.dispatchEvent(new Event(BOOK_SOUND_STOP));onDemoStart?.();const id=generation.current,ctx=audio.current&&audio.current.state!=='closed'?audio.current:new AudioContext();audio.current=ctx;await ctx.resume();if(id!==generation.current)return
  let recording:AudioBuffer|null=null
  let passages:VocalPassage[]=[]
  if(course.voice){
   const score=demonstrationScore(notes,bpm)
   if(score.events.length){
    setPlaying(true)
    try{
     // An individual hit has no count-in and can seek straight to the
     // matching note. A full example keeps its recorded phrasing.
     if(options.excerpt && !options.neutral){
      const {take,seconds}=options.excerpt
      const url=vocalUrl(take,course.singer)
      if(!url)throw Error('Missing recording')
      recording=await loadPerformance(ctx,url,seconds,1)
     }else if(!options.neutral && !(options.preview && score.events.length===1)){
      for(const tempo of new Set([bpm,options.recordedBpm??100,100,80,96,75,60,120])){
       const phrase=tempo===bpm?score:demonstrationScore(notes,tempo)
       const url=performanceUrl(phrase,course.singer)
       if(!url)continue
       recording=await loadPerformance(ctx,url,phrase.duration,tempo/bpm)
       break
      }
     }
     if(!recording)passages=await loadPassages(ctx,score,options.neutral,options.original,course.singer)
    }catch{
     if(id===generation.current){stop();course.fallback?.()}
     return
    }
    if(id!==generation.current)return
   }
  }
  const pitchesForPiano=course.voice?[]:notes.flatMap(n=>{
    return [...(n.frequencies??(n.frequency?[n.frequency]:[])),...(n.tones??[]).map(t=>t.frequency)]
  })
  const bank=pitchesForPiano.length?await preparePiano(ctx,pitchesForPiano):undefined
  if(id!==generation.current)return
  const beat=60/bpm,start=ctx.currentTime+.03,precount=options.preview?0:beatsPerBar
  // Keep one full count-in. A partial pickup begins on the last beat(s)
  // before the first downbeat, including a fractional rest when necessary.
  const pickup=options.pickupBeats??0
  const phase=pickup?beatsPerBar-Math.ceil(pickup):0
  let cursor=(precount+Math.ceil(pickup)-pickup)*beat
  motionClock.current={context:ctx,start:start+cursor}
  const tone=(frequency:number,at:number,length:number,gainValue:number,type:OscillatorType,clickGate=false)=>{
    const key=type==='triangle'?pianoKey(ctx,bank,frequency,at,length):null
    const o=key?.node??ctx.createOscillator(),g=ctx.createGain()
    if('frequency' in o){o.type=type;o.frequency.value=frequency}
    const level=gainValue*volume*(key?.level??1)
    g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(level,at+Math.min(METRONOME_CLICK.attack,length/4));g.gain.setValueAtTime(level,at+length-Math.min(length*.2,.12));g.gain.linearRampToValueAtTime(0,at+length);o.connect(g);const disconnect=clickGate?connectExampleClick(ctx,g):()=>{};if(!clickGate)g.connect(ctx.destination);o.start(at);o.stop(at+length);voices.current.push(o);o.onended=()=>{o.disconnect();g.disconnect();disconnect()}}
  const later=(fn:()=>void,seconds:number)=>timers.current.push(setTimeout(fn,Math.max(0,seconds*1000)))
  setPlaying(true);ownsPlayback.current=!options.preview
  if(ownsPlayback.current)publishBookPlayback({playing:true,beat:1,beatsPerBar,count:precount})
  if(options.onFirstNote&&notes.length)later(options.onFirstNote,.03+cursor)
  if(recording)voices.current.push(startPerformance(ctx,recording,start+cursor,volume,options.excerpt))
  for(const passage of passages){
   const node=startPassage(ctx,passage,start+cursor+passage.note.start,volume)
   if(node)voices.current.push(node)
  }
  for(const n of notes){if(!course.voice){const pitches=n.frequencies??(n.frequency?[n.frequency]:[]);for(const voice of n.tones??[])tone(voice.frequency,start+cursor,voice.beats*beat*.96,(n.gain??.17)/Math.max(1,n.tones!.length),'triangle');for(const frequency of pitches)tone(frequency,start+cursor,n.beats*beat*.92,(n.gain??.17)/Math.max(1,pitches.length),'triangle')}later(()=>setActive(n.index),.03+cursor);cursor+=n.beats*beat}
  cursor=Math.max(cursor,(precount+(options.minimumBeats??0))*beat)
  for(let i=0;i<cursor/beat-1e-8;i++){
   const preparing=i<precount
   const position=preparing?i:i-precount+phase
   const pulse=position%beatsPerBar+1
   if(!options.preview&&(preparing||metronome))tone(pulse===1?METRONOME_CLICK.accentHz:METRONOME_CLICK.beatHz,start+i*beat,METRONOME_CLICK.duration,.08,'sine',!preparing)
   if(!options.preview)later(()=>{
    if(preparing)setCount(precount-i)
    setBeatNumber(preparing?0:pulse)
    if(!preparing)setMeasure(Math.floor(position/beatsPerBar))
    publishBookPlayback({playing:true,beat:pulse,beatsPerBar,count:preparing?precount-i:0})
   },.03+i*beat)
  }
  later(()=>setCount(0),.03+precount*beat);later(()=>{stop();options.onComplete?.()},.03+cursor)
 }
 return {active,playing,count,beatNumber,measure,play,stop,getElapsed}
}
