'use client'

import {createContext,useContext,useLayoutEffect,useRef,useState,useId} from 'react'

// The toolbar follows one example. Edits stay with that example until the page changes.
export function useLessonTempo(page:string,first:string,setBpm:(value:number)=>void,defaultBpm?:number){
  const [state,setState]=useState<{page:string;key:string;edits:Record<string,number>}>({page,key:first,edits:{}})
  const current=state.page===page?state:{page,key:first,edits:{}}
  if(state.page!==page)setState(current)
  const tempoFor=(key:string,base:number,figureBpm?:number)=>current.edits[key]??current.edits['']??
    (key.startsWith('tempo-sample-')?base:figureBpm??defaultBpm??base)
  function select(key:string,base:number,figureBpm?:number){
    // A page made entirely of interactive demos can have no initial score ID.
    const { '':beforeFirstPlay,...edits }=current.edits
    const tempo=beforeFirstPlay??tempoFor(key,base,figureBpm)
    setState({page,key,edits:beforeFirstPlay===undefined?edits:{...edits,[key]:tempo}})
    setBpm(tempo)
    return tempo
  }
  function edit(tempo:number){
    setState({...current,edits:{...current.edits,[current.key]:tempo}})
    setBpm(tempo)
  }
  return {tempoFor,select,edit,key:current.key}
}

export const LessonSoundSettings=createContext<{bpm?:number;volume?:number;lesson?:ReturnType<typeof useLessonTempo>}>({})

// Both note demonstrations and full scores use this hook, including nested examples.
export const RegisterLessonPlayer=createContext<(() => () => void) | null>(null)

export function useLiveSound(bpm:number|undefined,volume:number){
  const register=useContext(RegisterLessonPlayer)
  useLayoutEffect(()=>register?.(),[register])
  const settings=useContext(LessonSoundSettings)
  const player=useId()
  const lesson=settings.lesson
  const centralized=!!lesson
  const tempo=settings.bpm??bpm
  const pending=useRef<number|undefined>(undefined)
  const tempoFor=(base:number,key=player,figureBpm?:number)=>lesson?.tempoFor(key,base,figureBpm)??figureBpm??settings.bpm??base
  // Capture the new tempo immediately, even before React commits the toolbar update.
  // A further edit while piano/voice samples load supersedes this initial value.
  function selectTempo(base:number,key=player,figureBpm?:number){
    pending.current=lesson?.select(key,base,figureBpm)
    return pending.current??figureBpm??settings.bpm??base
  }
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
    if(tempo && tempo!==previous.tempo){
      if(centralized)pending.current=tempo
      retime.current?.(tempo)
    }
  },[tempo,level,centralized])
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
  return {output,retime,current,override:settings.bpm,tempoFor,selectTempo,pending,centralized}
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
