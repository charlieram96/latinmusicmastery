'use client'

import {createContext,useContext,useLayoutEffect,useRef} from 'react'

// Only the open document owns these controls. Keep the written tempo of
// specialized examples until the reader explicitly changes it on this page.
export const LessonSoundSettings=createContext<{bpm?:number;volume?:number}>({})

// Both note demonstrations and full scores use this hook, including nested examples.
export const RegisterLessonPlayer=createContext<(() => () => void) | null>(null)

export function useLiveSound(bpm:number|undefined,volume:number){
  const register=useContext(RegisterLessonPlayer)
  useLayoutEffect(()=>register?.(),[register])
  const settings=useContext(LessonSoundSettings)
  const tempo=settings.bpm??bpm
  const level=settings.volume??volume
  const current=useRef({tempo,level})
  const bus=useRef<{ctx:AudioContext;node:GainNode}|null>(null)
  const retime=useRef<((tempo:number)=>void)|null>(null)

  useLayoutEffect(()=>{
    const previous=current.current
    current.current={tempo,level}
    const gain=bus.current
    if(gain && previous.level!==level){
      // Smooth slider movement without rewriting the envelope of each note.
      gain.node.gain.setTargetAtTime(level,gain.ctx.currentTime,.005)
    }
    if(tempo && tempo!==previous.tempo)retime.current?.(tempo)
  },[tempo,level])
  useLayoutEffect(()=>()=>{
    retime.current=null
    bus.current?.node.disconnect()
    bus.current=null
  },[])

  function output(ctx:AudioContext){
    if(!bus.current || bus.current.ctx!==ctx){
      const node=ctx.createGain()
      node.gain.value=current.current.level
      node.connect(ctx.destination)
      bus.current={ctx,node}
    }
    return bus.current.node
  }
  return {output,retime,current,override:settings.bpm}
}

// One origin for all notes, beat markers, highlights and callbacks. Keep the
// fractional position through repeated edits, including inside the count-in.
export function tempoClock(start:number,bpm:number){
  return (now:number,next:number)=>{
    if(next===bpm)return start
    const position=(now-start)*bpm/60
    start=now-position*60/next
    bpm=next
    return start
  }
}
