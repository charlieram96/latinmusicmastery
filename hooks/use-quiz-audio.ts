'use client'
import {renderNamedPrompt} from '@/lib/solfeo/named-assessment'
import {followTempo,type Singer} from '@/lib/solfeo/vocal-playback'
import {useCallback,useEffect,useRef,useState} from 'react'
import {pulseClicks, SUBDIVISION_PEAK} from '@/lib/solfeo/compound-subdivision'
import {configureMetronomeClick,METRONOME_CLICK} from '@/lib/audio/metronome-click'
import {BOOK_SOUND_STOP,meterPulse} from '@/lib/solfeo/book-playback'
import {balancePrompt,renderPianoPrompt} from '@/lib/solfeo/assessment-score'
import {quizClickGrid,type QuizClickSettings} from '@/lib/quiz/audio-metronome'

/** One AudioContext schedules preparation, decoded music and click; no media-event handoff. */
export function useQuizAudio(src:string,settings:QuizClickSettings,tempo:number,audible:boolean,singer?:Singer,playbackTempo?:number,subdivide=false){
 const beatsPerBar=settings.beatsPerBar??meterPulse(settings.meter).beatsPerBar
 const preparationSteps=beatsPerBar*(subdivide?3:1)
 const [playing,setPlaying]=useState(false),[count,setCount]=useState(0),[duration,setDuration]=useState(NaN),[loading,setLoading]=useState(false),[error,setError]=useState(false)
 const [position,setPosition]=useState(0)
 const ctxRef=useRef<AudioContext|null>(null),bufferRef=useRef<{src:string;buffer:AudioBuffer}|null>(null),generation=useRef(0)
 const nodes=useRef<Array<AudioScheduledSourceNode>>([]),gains=useRef<GainNode[]>([]),clickGain=useRef<GainNode|null>(null),timer=useRef<ReturnType<typeof setInterval>|null>(null)
 const clock=useRef<{start:number;offset:number;duration:number;ratio:number}|null>(null),offset=useRef(0)
 const clear=useCallback(()=>{
  generation.current++
  if(timer.current!==null){clearInterval(timer.current);timer.current=null}
  for(const n of nodes.current){n.onended=null;try{n.stop()}catch{}n.disconnect()}
  nodes.current=[];for(const g of gains.current)g.disconnect();gains.current=[];clickGain.current=null
  setPlaying(false);setCount(0);setLoading(false);setPosition(0)
 },[])
 const pause=useCallback(()=>{
  const c=clock.current,ctx=ctxRef.current
  if(c&&ctx)offset.current=Math.min(c.duration,c.offset+Math.max(0,ctx.currentTime-c.start)/c.ratio)
  clear();clock.current=null
 },[clear])
 useEffect(()=>{clear();offset.current=0;clock.current=null;bufferRef.current=null;setDuration(NaN);setError(false);return clear},[src,singer,clear])
 useEffect(()=>()=>{void ctxRef.current?.close();ctxRef.current=null},[])
 useEffect(()=>{if(clickGain.current&&ctxRef.current)clickGain.current.gain.setValueAtTime(audible?1:0,ctxRef.current.currentTime)},[audible])
 useEffect(()=>{window.addEventListener(BOOK_SOUND_STOP,pause);return()=>window.removeEventListener(BOOK_SOUND_STOP,pause)},[pause])
 const play=useCallback(async()=>{
  window.dispatchEvent(new Event(BOOK_SOUND_STOP));clear();const token=generation.current;setLoading(true);setError(false)
  try{
   const ctx=ctxRef.current??new AudioContext();ctxRef.current=ctx
   await ctx.resume()
   const key=(singer??'piano')+':'+src
   let buffer=bufferRef.current?.src===key?bufferRef.current.buffer:null
   if(!buffer)buffer=singer?await renderNamedPrompt(ctx,src,singer):await renderPianoPrompt(ctx,src)
   if(!buffer){const response=await fetch(src);if(!response.ok)throw new Error('audio fetch');buffer=balancePrompt(ctx,src,await ctx.decodeAudioData(await response.arrayBuffer()))}
   if(token!==generation.current)return
   bufferRef.current={src:key,buffer};setLoading(false)
   // Keep pause offsets and score highlights in the recording's original seconds.
   const sourceTempo=settings.bpm??tempo
   const target=playbackTempo??sourceTempo
   const ratio=sourceTempo/target
   const beat=60/target,embedded=settings.embeddedCountIn?beatsPerBar*60/sourceTempo:0
   const rendered=followTempo(ctx,buffer,ratio)
   const duration=buffer.duration-embedded,from=offset.current>=duration?0:offset.current,prep=from===0?beatsPerBar*beat:0
   setDuration(duration*ratio)
   const begin=ctx.currentTime+.06,musicStart=begin+prep
   const bus=ctx.createGain();bus.gain.value=audible?1:0;bus.connect(ctx.destination);gains.current.push(bus);clickGain.current=bus
   function click(at:number,accent=false,preparing=false,peak=.08){const osc=ctx.createOscillator(),gain=ctx.createGain();configureMetronomeClick(osc,gain,at,accent,peak);osc.connect(gain);gain.connect(preparing?ctx.destination:bus);osc.start(at);osc.stop(at+METRONOME_CLICK.duration);nodes.current.push(osc);gains.current.push(gain)}
   if(prep)for(let i=0;i<beatsPerBar;i++){
    for(const [part,time] of pulseClicks(i*beat,beat,subdivide).entries()){
     click(begin+time,!i&&!part,true,part?SUBDIVISION_PEAK:.08)
    }
   }
   const grid=quizClickGrid(duration,sourceTempo,settings.beatTimes)
   for(const [i,t] of grid.entries()){
    const seconds=grid[i+1]===undefined?60/sourceTempo:grid[i+1]-t
    for(const [part,time] of pulseClicks(t,seconds,subdivide).entries()){
     if(time>=from-1e-7&&time<duration-1e-7)click(musicStart+(time-from)*ratio,!part&&i%beatsPerBar===0,false,part?SUBDIVISION_PEAK:.08)
    }
   }
   const music=ctx.createBufferSource();music.buffer=rendered;music.connect(ctx.destination);music.start(musicStart,(from+embedded)*ratio);nodes.current.push(music)
   setPosition(prep?-1:from);clock.current={start:musicStart,offset:from,duration,ratio};setPlaying(true);setCount(prep?1:0)
   music.onended=()=>{if(token!==generation.current)return;offset.current=0;clock.current=null;clear()}
   timer.current=setInterval(()=>{if(token===generation.current){setPosition(ctx.currentTime<musicStart?-1:from+(ctx.currentTime-musicStart)/ratio);setCount(ctx.currentTime<musicStart&&prep?Math.min(preparationSteps,Math.max(1,1+Math.floor((ctx.currentTime-begin)*(subdivide?3:1)/beat))):0)}},25)
  }catch{if(token===generation.current){clear();setError(true)}}
 },[src,singer,settings.bpm,settings.beatTimes,settings.embeddedCountIn,beatsPerBar,tempo,playbackTempo,audible,subdivide,preparationSteps,clear])
 return {playing,count,preparationSteps,duration,loading,error,position,play,pause}
}
