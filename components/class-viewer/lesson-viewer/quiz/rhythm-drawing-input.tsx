'use client'
import {SpiderTraceLayer} from '@/components/solfeo-kids/spider-trace-layer'
import {useEffect,useMemo,useRef,useState,type PointerEvent} from 'react'
import {useTranslation} from '@/components/language-provider'
import {Button} from '@/components/ui/button'
import {drawingGuides,drawingAnswer,readDrawing,type RhythmDrawingGridOptions,type RhythmDrawingOptions} from '@/lib/solfeo/rhythm-drawing'
import {advanceTrace} from '@/lib/solfeo/trace-guide'
import type {QuestionInputProps} from './input-props'
export function RhythmDrawingInput({question,answer,isGraded,onChange,compact=false}:QuestionInputProps&{compact?:boolean}){
 const {locale}=useTranslation(),es=locale==='es',rest=(question.options as RhythmDrawingOptions).rest
 const guides=useMemo(()=>drawingGuides(rest,(question.options as RhythmDrawingOptions).templateIndex,(question.options as RhythmDrawingOptions).allowDot),[rest,question.options])
 const [parts,setParts]=useState(()=>readDrawing(answer).parts),[filled,setFilled]=useState(()=>readDrawing(answer).filled)
 const [pending,setPending]=useState<{id:string;count:number}|null>(null),[hint,setHint]=useState('')
 const drag=useRef<{id:string;count:number;pointer:number}|null>(null)
 const saved=!compact&&typeof answer==='string'&&answer.length>0,locked=isGraded||saved
 useEffect(()=>{if(compact)onChange(parts.length?drawingAnswer(parts,filled):'')},[parts,filled,compact])
 function pointer(e:PointerEvent<SVGSVGElement>,start=false){
  e.preventDefault()
  if(locked)return
  const matrix=e.currentTarget.getScreenCTM();if(!matrix)return
  const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse())
  if(start){
   if(!rest&&parts.includes('head')&&Math.hypot((point.x-110)/1.5,point.y-220)<10){setFilled(v=>!v);return}
   const candidates=guides.filter(g=>!parts.includes(g.id)).map(g=>({g,d:Math.hypot(g.points[0].x-point.x,g.points[0].y-point.y)})).sort((a,b)=>a.d-b.d)
   if(!candidates[0]||candidates[0].d>10){setHint(es?'Comienza en el punto de inicio del trazo que elijas.':'Start at the starting dot of your chosen stroke.');return}
   drag.current={id:candidates[0].g.id,count:0,pointer:e.pointerId};e.currentTarget.setPointerCapture(e.pointerId)
  }
  const active=drag.current;if(!active||active.pointer!==e.pointerId)return
  const guide=guides.find(g=>g.id===active.id)!
  const next=advanceTrace(guide.points,active.count,point,9)
  if(next===null){drag.current=null;setPending(null);return}
  if(next>=guide.points.length-1){setParts(p=>[...new Set([...p,guide.id])]);setPending(null);drag.current=null;setHint('')}
  else{active.count=next;setPending({id:active.id,count:next})}
 }
 const clear=()=>{setParts([]);setFilled(false);setPending(null);drag.current=null;setHint('');onChange('')}
 return <div className="space-y-3 text-left">
  {!compact&&<p className="text-sm">{es?'Traza con el mouse o el dedo solo las partes que necesitas. Todas las posibilidades están en gris; los puntos marcan dónde empezar.':'Trace only the parts you need with your mouse or finger. All alternatives are gray; dots mark where to begin.'} {!rest&&(es?'Toca el centro de la cabeza para rellenarla o vaciarla.':'Tap the center of the head to fill or empty it.')}</p>}
  <svg viewBox="0 0 300 260" role="group" aria-label={es?'Plantilla de escritura musical':'Musical handwriting template'} className="mx-auto w-full max-w-sm rounded-xl border bg-background text-foreground" style={{touchAction:'none',userSelect:'none',WebkitUserSelect:'none'}} onPointerDown={e=>pointer(e,true)} onPointerMove={e=>pointer(e)} onPointerUp={()=>{drag.current=null;setPending(null)}} onPointerCancel={()=>{drag.current=null;setPending(null)}}><SpiderTraceLayer background width={300} height={260}/>
   <g stroke="currentColor" strokeWidth="1" opacity=".22" aria-hidden="true" data-drawing-staff>{[80,120,160,200,240].map(y=><line key={y} x1="12" x2="288" y1={y} y2={y}/>)}</g>
   {guides.map(g=><g key={g.id}>
    <polyline points={g.points.map(p=>`${p.x},${p.y}`).join(' ')} fill={g.id==='head'&&filled?'currentColor':'none'} stroke="currentColor" opacity={parts.includes(g.id)?1:.16} strokeWidth={g.width} strokeLinecap="round" strokeLinejoin="round"/>
    {!locked&&!parts.includes(g.id)&&<circle cx={g.points[0].x} cy={g.points[0].y} r="3" fill="hsl(var(--primary))" opacity=".6"/>}
    {pending?.id===g.id&&<polyline points={g.points.slice(0,pending.count+1).map(p=>`${p.x},${p.y}`).join(' ')} fill="none" stroke="hsl(var(--primary))" strokeWidth={g.width} strokeLinecap="round"/>}
   </g>)}
  <SpiderTraceLayer/></svg>
  {!compact&&<p role="status" className="text-sm">{hint||(saved?(es?'Dibujo guardado. Se evaluará al entregar la respuesta.':'Drawing saved. It will be graded when you submit your answer.'):(es?'Pulsa Terminar cuando hayas completado tu figura.':'Press Finish when your figure is complete.'))}</p>}
  <div className="flex flex-wrap gap-2">
   <Button type="button" variant="outline" disabled={isGraded} onClick={clear}>{es?'Borrar y repetir':'Clear and retry'}</Button>
   {!compact&&<Button type="button" disabled={isGraded||(!saved&&!parts.length)} onClick={()=>onChange(saved?'':drawingAnswer(parts,filled))}>{saved?(es?'Editar dibujo':'Edit drawing'):(es?'Terminar':'Finish')}</Button>}
  </div>
  <details><summary className="cursor-pointer text-sm">{es?'Trazar con la barra espaciadora':'Draw with the spacebar'}</summary>
   <p className="mt-2 text-sm">{es?'Usa Tab para elegir una parte de la figura y pulsa la barra espaciadora para trazarla o quitarla.':'Use Tab to select part of the symbol and press the spacebar to draw or remove it.'}</p>
   <div className="mt-2 flex flex-wrap gap-2">{guides.map(g=><Button type="button" key={g.id} variant="outline" disabled={locked} aria-pressed={parts.includes(g.id)} onClick={()=>setParts(p=>p.includes(g.id)?p.filter(id=>id!==g.id):[...p,g.id])}>{g.id==='dot'?(es?'Puntillo':'Dot'):g.id==='head'?(es?'Cabeza':'Head'):g.id==='stem'?(es?'Plica':'Stem'):g.id.startsWith('flag-')?`${es?'Corchete':'Flag'} ${g.id.split('-')[1]}`:g.id==='whole-rest'?(es?'Trazo bajo la línea':'Stroke below the line'):g.id==='half-rest'?(es?'Trazo sobre la línea':'Stroke above the line'):g.id==='quarter-rest'?(es?'Trazo en zigzag':'Zigzag stroke'):g.id==='rest-stem'?(es?'Trazo inclinado':'Slanted stroke'):`${es?'Gancho':'Hook'} ${g.id.split('-')[2]}`}</Button>)}{!rest&&<Button type="button" variant="outline" disabled={locked||!parts.includes('head')} aria-pressed={filled} onClick={()=>setFilled(v=>!v)}>{es?'Rellenar/vaciar cabeza':'Fill/empty head'}</Button>}</div></details>
 </div>
}

export function RhythmDrawingGridInput({question,answer,isGraded,onChange}:QuestionInputProps){
 const {locale}=useTranslation(),es=locale==='es',options=question.options as RhythmDrawingGridOptions
 const [drafts,setDrafts]=useState<string[]>(()=>{try{const a=JSON.parse(String(answer));if(Array.isArray(a)&&a.length===options.items.length&&a.every(x=>typeof x==='string'))return a}catch{}return options.items.map(()=>'')})
 const saved=typeof answer==='string'&&answer.length>0
 return <div className="space-y-4">
  <p className="text-sm">{es?'En cada casilla, traza solo las partes de la figura indicada. Toca el centro de la cabeza para rellenarla o vaciarla. Las guías grises muestran todas las opciones.':'In each box, trace only the parts of the named note. Tap the head center to fill or empty it. Gray guides show every option.'}</p>
  <div className="grid gap-4" style={{gridTemplateColumns:'repeat(2,minmax(0,1fr))'}}>
   {options.items.map((item,i)=><section key={item.id} className="min-w-0 rounded-xl border p-3" aria-label={item.text}>
    <h5 className="mb-3 text-center text-base font-semibold">{item.text}</h5>
    <RhythmDrawingInput compact question={{...question,id:question.id+'-'+item.id,options:{presentation:'rhythm-drawing',rest:false,answerLabel:item.text}}} answer={drafts[i]} isGraded={isGraded||saved} onChange={v=>setDrafts(previous=>previous[i]===v?previous:previous.map((a,n)=>n===i?String(v):a))}/>
   </section>)}
  </div>
  <p role="status" className="text-sm">{saved?(es?'Los cuatro dibujos están guardados. Se evaluarán al entregar la respuesta.':'All four drawings are saved. They will be graded when you submit your answer.'):(es?'Completa las cuatro casillas y pulsa Terminar.':'Complete all four boxes and press Finish.')}</p>
  <Button type="button" disabled={isGraded||(!saved&&drafts.some(d=>!d))} onClick={()=>onChange(saved?'':JSON.stringify(drafts))}>{saved?(es?'Editar dibujos':'Edit drawings'):(es?'Terminar':'Finish')}</Button>
 </div>
}
