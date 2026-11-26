'use client'
import {useEffect,useRef,useState} from 'react'
import {useLearningMode} from '@/components/learning-mode/store'
import {ConductingCompanion,SpiderWebBackdrop} from './conducting-companion'

/** Decoration follows the existing board's pointer, without changing its validation. */
export function SpiderTraceLayer({background=false,width=400,height=260}:{background?:boolean;width?:number;height?:number}){
 const kids=useLearningMode()==='kids',ref=useRef<SVGGElement>(null),[point,setPoint]=useState<{x:number;y:number}|null>(null)
 useEffect(()=>{
  const svg=ref.current?.ownerSVGElement;if(!kids||background||!svg)return
  let pointer:number|null=null
  const move=(e:PointerEvent)=>{if(pointer!==e.pointerId)return;const matrix=svg.getScreenCTM();if(!matrix)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());setPoint({x:p.x,y:p.y})}
  const start=(e:PointerEvent)=>{pointer=e.pointerId;move(e)}
  const end=()=>{pointer=null}
  svg.addEventListener('pointerdown',start);svg.addEventListener('pointermove',move);svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end)
  return()=>{svg.removeEventListener('pointerdown',start);svg.removeEventListener('pointermove',move);svg.removeEventListener('pointerup',end);svg.removeEventListener('pointercancel',end)}
 },[kids,background])
 return <g ref={ref} pointerEvents="none">{kids&&(background?<SpiderWebBackdrop width={width} height={height}/>:point?<ConductingCompanion {...point}/>:null)}</g>
}
