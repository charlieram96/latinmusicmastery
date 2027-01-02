'use client'
import {TraceKeyboardHint,traceKeyboard,traceSpace} from './trace-keyboard'
import {PracticeCompletionButton,usePracticeSegments} from './practice-completion-button'
import {SpiderTraceLayer} from '@/components/solfeo-kids/spider-trace-layer'
import {useMemo,useRef,useState,type PointerEvent} from 'react'
import {useTranslation} from '@/components/language-provider'
import {useLearningMode} from '@/components/learning-mode/store'
import {GardenFrame} from '@/components/solfeo-kids/first-garden'
import {RhythmGlyph} from './rhythm-value-symbol'
import {Button} from '@/components/ui/button'
import {advanceTrace} from '@/lib/solfeo/trace-guide'
import {RHYTHM_GROUPS,rhythmWritingStrokes} from '@/lib/solfeo/rhythm-writing'
import glyphs from '@/lib/solfeo/rhythm-glyphs.json'
import {useBookTranslation} from './use-book-translation'
import s from './ledger-practice.module.css'
export {RHYTHM_GROUPS} from '@/lib/solfeo/rhythm-writing'
export function RhythmWriting({routine,onComplete,sequence,instruction,list=false,restOnly=false}:{routine:number;onComplete:()=>void;sequence?:number[];instruction?:string;list?:boolean;restOnly?:boolean}){
 const {locale}=useTranslation(),es=locale==='es',kids=useLearningMode()==='kids',{t}=useBookTranslation()
 const [stage,setStage]=useState(0),[drawn,setDrawn]=useState(0),[hint,setHint]=useState('')
 const [reaction,setReaction]=useState<{result:'correct'|'wrong';id:number}>()
 const progress=useRef(0),drag=useRef<number|null>(null),serial=useRef(0)
 const values=sequence??RHYTHM_GROUPS[routine]
 const strokes=useMemo(()=>values.flatMap((index,cell)=>(sequence?[restOnly]:[false,true]).flatMap(rest=>{const row=list?cell:sequence?(cell===0?0:1):cell;return rhythmWritingStrokes(index,rest,list?440:sequence?(cell===0?320:cell===1?180:460):(rest?460:180),195+row*240).map(st=>({...st,index,row,rest,cell}))})),[values,sequence,list,restOnly])
 const done=stage>=strokes.length,current=strokes[stage],points=current?.points??[]
 const nextFigure=strokes.findIndex((s,i)=>i>stage&&(s.cell!==current.cell||s.rest!==current.rest))
 const route=usePracticeSegments(stage,nextFigure<0?undefined:nextFigure,to=>{
  drag.current=null;progress.current=0;setDrawn(0);setStage(to);setHint('');setReaction(undefined)
 },onComplete)
 const advance=(next:number)=>{if(next>=points.length-1){drag.current=null;progress.current=0;setDrawn(0);setStage(n=>n+1);setHint('');if(stage===strokes.length-1&&!route.omitted.size)setReaction({result:'correct',id:++serial.current})}else{progress.current=next;setDrawn(next)}}
 const keyboardStroke=()=>{if(current&&drag.current===null)advance(points.length-1)}
 const pointer=(e:PointerEvent<SVGSVGElement>,start=false)=>{
  if(!current||(!start&&drag.current!==e.pointerId))return
  const matrix=e.currentTarget.getScreenCTM();if(!matrix)return
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse())
  if(start){if(Math.hypot(p.x-points[progress.current].x,p.y-points[progress.current].y)>12){setHint(es?'Empieza en el punto naranja.':'Start at the orange dot.');return}e.currentTarget.setPointerCapture(e.pointerId);drag.current=e.pointerId}
  const next=advanceTrace(points,progress.current,p,10)
  if(next===null){drag.current=null;setHint(es?'Vuelve al punto naranja y sigue la guía despacio.':'Return to the orange dot and follow the guide slowly.');setReaction({result:'wrong',id:++serial.current});return}setHint('');advance(next)
 }
 const title=list?(es?'Practica tu escritura musical':'Practice your musical handwriting'):sequence?(es?'Dibuja duraciones equivalentes':'Draw equivalent durations'):(es?'Dibuja las figuras y sus silencios':'Draw notes and their rests')
 const reset=()=>{route.reset();setStage(0);setDrawn(0);progress.current=0;drag.current=null;setHint('');setReaction(undefined)}
 const parts=es?{head:'Cabeza: un óvalo',stem:'Plica: una raya',flag:'Corchete: un trazo curvo',rest:'Silencio: sigue el trazo'}:{head:'Head: one oval',stem:'Stem: one line',flag:'Flag: one curved stroke',rest:'Rest: follow the stroke'}
 const board=<div className={s.body}><h3>{values.map(i=>t(glyphs[i].name)).join(' · ')}</h3>
 {instruction&&<p><strong>{instruction}</strong></p>}
 <p>{sequence?(es?'Usa el mouse o el dedo: un óvalo para la cabeza y una raya para la plica.':'Use your mouse or finger: one oval for the head and one line for the stem.') : es?'Dibuja cada figura y su silencio, de izquierda a derecha. Un solo óvalo para cada cabeza; después la plica y los corchetes. No hay que repasar bordes ni colorear.':'Draw each note and its rest from left to right. One oval for each head, then the stem and flags. No outline tracing or coloring is needed.'}</p>
 <p className={s.task}>{done&&route.omitted.size?(es?'Fin del recorrido':'End of sequence'):done?(es?'¡Rutina completada!':'Routine complete!'):current?`${t(glyphs[current.index].name)} · ${parts[current.part]} · ${stage+1}/${strokes.length}`:''}</p>
 <TraceKeyboardHint es={es}/>
 <div data-drawing-board className={s.viewport}><svg {...traceKeyboard(current?keyboardStroke:undefined)} className={s.board} style={{maxWidth:list?700:undefined,marginInline:list?'auto':undefined,maxHeight:list?'none':values.length===1?320:480}} viewBox={`0 0 640 ${list?values.length*240+20:values.length===1?260:500}`} role="group" aria-label={title} onPointerDown={e=>pointer(e,true)} onPointerMove={e=>pointer(e)} onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}} onLostPointerCapture={()=>{drag.current=null}}><SpiderTraceLayer background width={640} height={500}/>
 {values.map((index,cell)=>{const row=list?cell:sequence?(cell===0?0:1):cell;return <g key={cell}><text x={list?320:sequence?(cell===0?320:cell===1?180:460):180} y={35+row*240} textAnchor="middle" fontSize="19" fill="currentColor">{t(glyphs[index].name)}</text>{list&&<RhythmGlyph index={index} x={150} y={195+row*240} size={112} rest={restOnly} centerHead/>}{!sequence&&<text x="460" y={35+row*240} textAnchor="middle" fontSize="19" fill="currentColor">{es?'Su silencio':'Its rest'}</text>}{!sequence&&index<2&&<line x1="415" x2="505" y1={195+row*240+(index===0?-7:7)} y2={195+row*240+(index===0?-7:7)} stroke="currentColor" opacity=".4"/>}</g>})}
 <line x1="320" x2="320" y1={list?55:sequence?280:45} y2={list?values.length*240:values.length===1?240:480} stroke="currentColor" opacity=".15"/>
 {sequence&&!list&&<text x="320" y="270" textAnchor="middle" fontSize="26" fill="currentColor">=</text>}
 {!sequence&&values.length>1&&<line x1="35" x2="605" y1="255" y2="255" stroke="currentColor" opacity=".15"/>}
 {strokes.map((st,i)=><polyline key={i} points={st.points.map(p=>`${p.x},${p.y}`).join(' ')} fill={st.fill&&i<stage&&!route.omitted.has(i)?'currentColor':'none'} stroke={i<stage&&!route.omitted.has(i)?'currentColor':'#a2aab0'} strokeWidth={st.width} strokeLinecap="round" strokeLinejoin="round" opacity={i<stage&&!route.omitted.has(i)?1:.25}/>)}
 {current&&<><polyline points={points.map(p=>`${p.x},${p.y}`).join(' ')} fill="none" stroke="hsl(var(--primary))" strokeWidth="11" opacity=".2"/><polyline points={points.slice(0,drawn+1).map(p=>`${p.x},${p.y}`).join(' ')} fill="none" stroke="hsl(var(--primary))" strokeWidth={current.width} strokeLinecap="round"/><circle cx={points[drawn]?.x} cy={points[drawn]?.y} r="5" fill="hsl(var(--primary))"/></>}
 <SpiderTraceLayer/></svg></div>
 <p role="status">{hint||(done&&route.omitted.size?(es?'Quedan figuras sin practicar.':'Some figures were skipped.'):done?(es?'¡Trazo completado! Compara los valores; puedes repetir o continuar.':'Tracing complete! Compare the values; repeat or continue.'):(es?'Mantén presionado y sigue el punto. Puedes soltar y retomar. Las cabezas negras se rellenan automáticamente.':'Hold and follow the dot. You may release and resume. Filled noteheads fill automatically.'))}</p>
 <div className={s.actions}><Button variant="outline" onClick={reset}>{es?'Limpiar y repetir':'Clear and repeat'}</Button>{current&&<Button variant="outline" onKeyDown={traceSpace(keyboardStroke)} onClick={()=>advance(Math.min(points.length-1,progress.current+8))}>{es?'Avanzar trazo con teclado':'Advance trace with keyboard'}</Button>}<PracticeCompletionButton disabled={!done} onClick={route.finish} onSkip={route.skip}>{es?'Continuar':'Continue'} →</PracticeCompletionButton></div></div>
 return kids?<GardenFrame title={title} reaction={reaction} detail={es?'El taller de Corcheita':'Corcheita’s workshop'} mascotMessage={es?'Un óvalo, una rayita… ¡vamos paso a paso!':'One oval, one little line… one step at a time!'}>{board}</GardenFrame>:<section className={s.frame}><h2>{title}</h2>{board}</section>
}
export const rhythmPractices=RHYTHM_GROUPS.map((_,routine)=>function Routine(props:{onComplete:()=>void}){return <RhythmWriting key={routine} routine={routine} {...props}/>})
