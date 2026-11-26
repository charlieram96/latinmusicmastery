'use client'
import {useLearningMode} from '@/components/learning-mode/store'
import {ConductingCompanion} from '@/components/solfeo-kids/conducting-companion'
import {useEffect,useRef} from 'react'
import {conductingPosition,type ConductingPoint} from '@/lib/solfeo/conducting-motion'
// Preserve the original manual's hand and baton, as one moving SVG group.
export const CONDUCTING_HAND_OUTLINE='M-12 -18 L-15 0 C-28 10 -24 20 -18 16 L-10 9 L-9 33 C-9 41 -3 41 -3 33 L-2 14 L1 38 C2 44 8 43 8 36 L7 13 L12 32 C15 38 20 34 17 27 L12 9 L19 23 C23 27 27 23 23 15 L15 -9 L10 -18 Z'
export function ConductingHand({paths,seconds,getElapsed,running,subdivide=false}:{paths:ConductingPoint[][];seconds:number;getElapsed:()=>number|null;running:boolean;subdivide?:boolean}){
 const kids=useLearningMode()==='kids'
 const group=useRef<SVGGElement|null>(null)
 const idle=conductingPosition(paths,null,subdivide)
 useEffect(()=>{
  let frame=0
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
  const update=()=>{
   const elapsed=running?getElapsed():null,beatTime=elapsed===null?null:elapsed/seconds
   const point=conductingPosition(paths,beatTime,subdivide,reduced.matches)
   group.current?.setAttribute('transform',`translate(${point.x} ${point.y})`)
   group.current?.setAttribute('data-hand-beat-time',beatTime===null?'idle':String(beatTime))
   if(running)frame=requestAnimationFrame(update)
  }
  update();return()=>cancelAnimationFrame(frame)
 },[paths,seconds,getElapsed,running,subdivide])
 return <g ref={group} data-conducting-hand transform={`translate(${idle.x} ${idle.y})`} aria-hidden="true" pointerEvents="none">
  {kids?<ConductingCompanion x={0} y={0}/>:<g transform="scale(.6 -.6)"><path d={CONDUCTING_HAND_OUTLINE} fill="#fff3e7" stroke="#265b4d" strokeWidth="1.5"/><path d="M2 8 L41 60" fill="none" stroke="#265b4d" strokeWidth="2" strokeLinecap="round"/></g>}
 </g>
}
export function withoutStaticConductingHand(svg:string){
 return svg.replace(/<path d="M-12 -18[^>]*\/>/g,'').replace(/<line x1="2" y1="8" x2="41" y2="60"[^>]*\/>/g,'')
}
