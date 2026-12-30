'use client'
import {TraceKeyboardHint,traceKeyboard,traceSpace} from '@/components/solfeo/trace-keyboard'
import {SpiderTraceLayer} from '@/components/solfeo-kids/spider-trace-layer'
import {useRef,useState,type PointerEvent} from 'react'
import {useTranslation} from '@/components/language-provider'
import {Button} from '@/components/ui/button'
import type {QuestionInputProps} from './input-props'
/** Seven possible guides: students choose the requested five, rather than receiving the answer automatically. */
export function StaffDrawingInput({answer,isGraded,onChange}:QuestionInputProps){
 const {locale}=useTranslation(),es=locale==='es';const [lines,setLines]=useState<number[]>(()=>typeof answer==='string'&&/^[1-7]$/.test(answer)?Array.from({length:Number(answer)},(_,i)=>i):[]),[active,setActive]=useState<{line:number;x:number}|null>(null)
 const drag=useRef<{line:number;pointer:number;x:number}|null>(null);const saved=typeof answer==='string'&&answer!=='';const locked=isGraded||saved
 function move(e:PointerEvent<SVGSVGElement>,start=false){
 if(locked)return;const m=e.currentTarget.getScreenCTM();if(!m)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse())
 if(start){const line=Math.round((p.y-40)/30);if(line<0||line>6||lines.includes(line)||Math.abs(p.y-(40+line*30))>9||Math.abs(p.x-30)>14)return;drag.current={line,pointer:e.pointerId,x:30};e.currentTarget.setPointerCapture(e.pointerId)}
 const d=drag.current;if(!d||d.pointer!==e.pointerId)return
 if(Math.abs(p.y-(40+d.line*30))>12||p.x-d.x>60){drag.current=null;setActive(null);return}
 d.x=Math.max(d.x,Math.min(370,p.x));setActive({line:d.line,x:d.x});if(d.x>=365){setLines(v=>[...v,d.line]);drag.current=null;setActive(null)}
 }
 const addLine=()=>{
  if(locked||drag.current)return
  const line=Array.from({length:7},(_,i)=>i).find(i=>!lines.includes(i))
  if(line!==undefined)setLines(v=>[...v,line])
 }
 return <div className="space-y-3"><p>{es?'Traza las líneas que necesitas de izquierda a derecha. Las guías adicionales son opcionales. Pulsa Terminar al completar el pentagrama.':'Trace the lines you need from left to right. Extra guides are optional. Press Finish when the staff is complete.'}</p>
 {!locked&&<TraceKeyboardHint es={es}/>}
 <svg {...traceKeyboard(!locked&&lines.length<7?addLine:undefined)} viewBox="0 0 400 260" className="mx-auto w-full max-w-lg rounded border bg-background" style={{touchAction:'none'}} onPointerDown={e=>move(e,true)} onPointerMove={e=>move(e)} onPointerUp={()=>{drag.current=null;setActive(null)}} onPointerCancel={()=>{drag.current=null;setActive(null)}} role="group" aria-label={es?'Dibujar pentagrama':'Draw staff'}><SpiderTraceLayer background width={400} height={260}/>{Array.from({length:7},(_,i)=><g key={i}><line x1="30" x2={active?.line===i?active.x:370} y1={40+i*30} y2={40+i*30} stroke="currentColor" strokeWidth="2" opacity={lines.includes(i)||active?.line===i?1:.12}/>{!locked&&!lines.includes(i)&&<circle cx="30" cy={40+i*30} r="4" fill="hsl(var(--primary))"/>}</g>)}<SpiderTraceLayer/></svg><div className="flex flex-wrap gap-2"><Button disabled={isGraded} variant="outline" onClick={()=>{setLines([]);onChange('')}}>{es?'Borrar y repetir':'Clear and retry'}</Button><Button disabled={locked||lines.length===7} variant="outline" onKeyDown={traceSpace(addLine)} onClick={addLine}>{es?'Añadir línea con teclado':'Add line with keyboard'}</Button><Button disabled={isGraded||!lines.length} onClick={()=>onChange(saved?'':(lines.length===5&&Math.max(...lines)-Math.min(...lines)!==4?'uneven':String(lines.length)))}>{saved?(es?'Editar':'Edit'):(es?'Terminar':'Finish')}</Button></div></div>
}
