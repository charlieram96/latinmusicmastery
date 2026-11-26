'use client'
import {useCallback,useEffect,useRef,useState} from 'react'
import {configureMetronomeClick,METRONOME_CLICK} from '@/lib/audio/metronome-click'

/** Preparation lives before media time zero; it never shifts the recording's beat grid. */
export function useAudioCountIn(){
 const [count,setCount]=useState(0)
 const context=useRef<AudioContext|null>(null),nodes=useRef<OscillatorNode[]>([]),timer=useRef<ReturnType<typeof setInterval>|null>(null),generation=useRef(0)
 const cancel=useCallback(()=>{
  generation.current++
  if(timer.current!==null){clearInterval(timer.current);timer.current=null}
  for(const node of nodes.current){node.onended=null;try{node.stop()}catch{}node.disconnect()}
  nodes.current=[];setCount(0)
 },[])
 useEffect(()=>()=>{cancel();void context.current?.close();context.current=null},[cancel])
 const start=useCallback(async(bpm:number,audible:boolean,onReady:()=>void)=>{
  cancel();const token=generation.current
  const ctx=context.current??new AudioContext();context.current=ctx
  await ctx.resume()
  if(token!==generation.current)return
  const beat=60/Math.max(20,Math.min(300,bpm)),at=ctx.currentTime+.04,end=at+4*beat
  setCount(1)
  for(let i=0;i<4;i++){
   const osc=ctx.createOscillator(),gain=ctx.createGain()
   configureMetronomeClick(osc,gain,at+i*beat,i===0,audible?.08:0)
   osc.connect(gain);gain.connect(ctx.destination);osc.start(at+i*beat);osc.stop(at+i*beat+METRONOME_CLICK.duration)
   osc.onended=()=>{osc.disconnect();gain.disconnect()};nodes.current.push(osc)
  }
  // Audio-clock completion remains correct when animation/timer callbacks are throttled.
  const marker=ctx.createOscillator(),silent=ctx.createGain();silent.gain.value=0
  marker.connect(silent);silent.connect(ctx.destination);marker.start(at);marker.stop(end);nodes.current.push(marker)
  marker.onended=()=>{marker.disconnect();silent.disconnect();if(token!==generation.current)return;cancel();onReady()}
  timer.current=setInterval(()=>{if(token===generation.current)setCount(Math.min(4,Math.max(1,1+Math.floor((ctx.currentTime-at)/beat))))},30)
 },[cancel])
 return {count,start,cancel}
}
