'use client'
import {useSyncExternalStore} from 'react'
// Session-wide preference shared by every “Listen · Understand” control.
let enabled=true
const listeners=new Set<()=>void>()
export const exampleClickEnabled=()=>enabled
export function setExampleClickEnabled(value:boolean){enabled=value;listeners.forEach(fn=>fn())}
export function subscribeExampleClick(fn:()=>void){listeners.add(fn);return()=>{listeners.delete(fn)}}
export function useExampleClick(){return [useSyncExternalStore(subscribeExampleClick,exampleClickEnabled,()=>true),setExampleClickEnabled] as const}
/** Gate accompaniment clicks only; count-in and the musical clock stay intact. */
export function connectExampleClick(ctx:AudioContext,source:AudioNode,destination:AudioNode=ctx.destination){
 const gate=ctx.createGain()
 const update=()=>gate.gain.setValueAtTime(enabled?1:0,ctx.currentTime)
 update();source.connect(gate);gate.connect(destination)
 const unsubscribe=subscribeExampleClick(update)
 return()=>{unsubscribe();gate.disconnect()}
}
