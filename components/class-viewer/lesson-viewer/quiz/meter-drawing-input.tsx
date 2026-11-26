'use client'
import {ConductingAssessmentBoard} from '@/components/solfeo/conducting-assessment-board'
import {useState} from 'react'
import {useBookTranslation} from '@/components/solfeo/use-book-translation'
import {MeterTraceBoard} from '@/components/solfeo/meter-trace-board'
import {meterDigitStrokes,conductingStrokes,strokeLine,type MeterDrawingOptions} from '@/lib/solfeo/meter-workshop'
import type {QuestionInputProps} from './input-props'
import {Button} from '@/components/ui/button'
export function MeterDrawingInput({question,answer,isGraded,onChange}:QuestionInputProps){
 const {es}=useBookTranslation(),options=question.options as MeterDrawingOptions,mode=options.mode
 const [top,setTop]=useState(2),[bottom,setBottom]=useState(4),[bar,setBar]=useState('single'),[pattern,setPattern]=useState('2/4')
 const beats=pattern==='6/8'?2:Number(pattern[0])
 const value=mode==='signature'?`${top}/${bottom}`:mode==='barline'?bar:options.meterChoices?pattern:String(beats)
 const strokes=mode==='signature'?meterDigitStrokes([top,bottom]):mode==='conduct'?conductingStrokes(beats):[strokeLine(180,45,180,165),...(bar==='single'?[]:[strokeLine(195,45,195,165,bar==='final'?8:3)])]
 if(mode==='conduct')return <ConductingAssessmentBoard key={question.id} questionId={question.id} answer={answer} isGraded={isGraded} onChange={onChange}/>
 if(answer||isGraded)return <div className="space-y-3"><p>{es?'Dibujo entregado':'Drawing submitted'}: {String(answer||'—')}</p>{!isGraded&&<Button variant="outline" onClick={()=>onChange('')}>{es?'Editar dibujo':'Edit drawing'}</Button>}</div>
 return <div className="space-y-4"><p>{es?'Elige los elementos que necesitas y trázalos. Solo se evalúa al enviar tu respuesta.':'Choose the elements you need and trace them. Your answer is assessed only after submission.'}</p>
 {mode==='signature'?<div className="flex flex-wrap gap-3">{[true,false].map(upper=><label key={String(upper)} className="flex items-center gap-2">{upper?(es?'Arriba':'Top'):(es?'Abajo':'Bottom')}<select value={upper?top:bottom} onChange={e=>(upper?setTop:setBottom)(Number(e.target.value))} className="rounded border bg-background p-2">{(upper?[2,3,4,6]:[1,2,4,8]).map(n=><option key={n}>{n}</option>)}</select></label>)}</div>:mode==='barline'?<label className="flex flex-wrap items-center gap-2">{es?'Modelo para trazar':'Tracing model'}<select value={bar} onChange={e=>setBar(e.target.value)} className="rounded border bg-background p-2"><option value="single">│</option><option value="double">││</option><option value="final">│▌</option></select></label>:<label className="flex items-center gap-2">{es?'Compás para trazar':'Meter to trace'}<select value={pattern} onChange={e=>setPattern(e.target.value)} className="rounded border bg-background p-2">{['2/4','3/4','4/4','6/8'].map(n=><option key={n}>{n}</option>)}</select></label>}
 <MeterTraceBoard lineCap={mode==='barline'?'butt':'round'} key={pattern+value} strokes={strokes} label={es?'Dibujo musical de evaluación':'Assessed music drawing'} onFinish={()=>onChange(value)}><g stroke="currentColor" opacity=".2">{[45,75,105,135,165].map(y=><line key={y} x1="25" x2="375" y1={y} y2={y}/>)}</g></MeterTraceBoard></div>
}
