'use client'
import {prepareRecording} from '@/lib/solfeo/prepare-recording'
import {renderNamedPrompt} from '@/lib/solfeo/named-assessment'
import type {Singer} from '@/lib/solfeo/vocal-playback'
import {useCallback,useEffect,useRef,useState} from 'react'
import {configureMetronomeClick,METRONOME_CLICK} from '@/lib/audio/metronome-click'
import {BOOK_SOUND_STOP} from '@/lib/solfeo/book-playback'
import {balancePrompt,renderPianoPrompt} from '@/lib/solfeo/assessment-score'
import {quizClickGrid,type QuizClickSettings} from '@/lib/quiz/audio-metronome'

/** One AudioContext schedules preparation, decoded music and click; no media-event handoff. */
export function useQuizAudio(src:string,settings:QuizClickSettings,tempo:number,audible:boolean,singer?:Singer){
 const beatsPerBar=settings.beatsPerBar??4
 const [playing,setPlaying]=useState(false),[count,setCount]=useState(0),[duration,setDuration]=useState(NaN),[loading,setLoading]=useState(false),[error,setError]=useState(false)
 const [position,setPosition]=useState(0)
 const ctxRef=useRef<AudioContext|null>(null),bufferRef=useRef<{src:string;buffer:AudioBuffer}|null>(null),generation=useRef(0)
 const nodes=useRef<Array<AudioScheduledSourceNode>>([]),gains=useRef<GainNode[]>([]),clickGain=useRef<GainNode|null>(null),timer=useRef<ReturnType<typeof setInterval>|null>(null)
 const clock=useRef<{start:number;offset:number;duration:number}|null>(null),offset=useRef(0)
 const clear=useCallback(()=>{
  generation.current++
  if(timer.current!==null){clearInterval(timer.current);timer.current=null}
  for(const n of nodes.current){n.onended=null;try{n.stop()}catch{}n.disconnect()}
  nodes.current=[];for(const g of gains.current)g.disconnect();gains.current=[];clickGain.current=null
  setPlaying(false);setCount(0);setLoading(false);setPosition(0)
 },[])
 const pause=useCallback(()=>{
  const c=clock.current,ctx=ctxRef.current
  if(c&&ctx)offset.current=Math.min(c.duration,c.offset+Math.max(0,ctx.currentTime-c.start))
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
   if(!buffer){const response=await fetch(src);if(!response.ok)throw new Error('audio fetch');buffer=balancePrompt(ctx,src,await prepareRecording(await ctx.decodeAudioData(await response.arrayBuffer()),src))}
   if(token!==generation.current)return
   bufferRef.current={src:key,buffer};setLoading(false)
   const beat=60/(settings.bpm??tempo),embedded=settings.embeddedCountIn?beatsPerBar*beat:0
   const duration=buffer.duration-embedded,from=offset.current>=duration?0:offset.current,prep=from===0?beatsPerBar*beat:0
   setDuration(duration)
   const begin=ctx.currentTime+.06,musicStart=begin+prep
   const bus=ctx.createGain();bus.gain.value=audible?1:0;bus.connect(ctx.destination);gains.current.push(bus);clickGain.current=bus
   function click(at:number,accent=false,preparing=false){const osc=ctx.createOscillator(),gain=ctx.createGain();configureMetronomeClick(osc,gain,at,accent,.08);osc.connect(gain);gain.connect(preparing?ctx.destination:bus);osc.start(at);osc.stop(at+METRONOME_CLICK.duration);nodes.current.push(osc);gains.current.push(gain)}
   if(prep)for(let i=0;i<beatsPerBar;i++)click(begin+i*beat,i===0,true)
   for(const [i,t] of quizClickGrid(duration,settings.bpm??tempo,settings.beatTimes).entries())if(t>=from-1e-7)click(musicStart+t-from,i%beatsPerBar===0)
   const music=ctx.createBufferSource();music.buffer=buffer;music.connect(ctx.destination);music.start(musicStart,from+embedded);nodes.current.push(music)
   setPosition(prep?-1:from);clock.current={start:musicStart,offset:from,duration};setPlaying(true);setCount(prep?1:0)
   music.onended=()=>{if(token!==generation.current)return;offset.current=0;clock.current=null;clear()}
   timer.current=setInterval(()=>{if(token===generation.current){setPosition(ctx.currentTime<musicStart?-1:from+ctx.currentTime-musicStart);setCount(ctx.currentTime<musicStart&&prep?Math.min(beatsPerBar,Math.max(1,1+Math.floor((ctx.currentTime-begin)/beat))):0)}},25)
  }catch{if(token===generation.current){clear();setError(true)}}
 },[src,singer,settings.bpm,settings.beatTimes,settings.embeddedCountIn,beatsPerBar,tempo,audible,clear])
 return {playing,count,duration,loading,error,position,play,pause}
}
