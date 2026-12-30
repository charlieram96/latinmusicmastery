'use client'
import {useReadingWidth} from './use-reading-width'
import {useMemo,useRef,useState} from 'react'
import {MeterTraceBoard} from './meter-trace-board'
import {PracticeCompletionButton} from './practice-completion-button'
import {useBookTranslation} from './use-book-translation'
import {fitTieStaff,symbolModel,traceGroups,completedTracePitchNames,type TraceModel} from '@/lib/solfeo/symbol-tracing'
import {MANUAL_STAFF_MARGIN,MANUAL_STEM_OFFSET,MANUAL_STAFF_WIDTH} from '@/lib/solfeo/staff-display'
import {RhythmHeader,TimeSignature} from './rhythm-staff'
import surface from './notation-surface.module.css'
export function SymbolTraceCard({model:source,onDone,onReset}:{model:TraceModel;onDone:()=>void;onReset:()=>void}){
 const {es}=useBookTranslation()
 const card=useRef<HTMLElement>(null)
 const width=useReadingWidth(card,source.id.startsWith('tie-'))
 const model=useMemo(()=>fitTieStaff(source,width),[source,width])
 const left=MANUAL_STAFF_MARGIN,right=model.width-left
 const clefStudy=model.id.startsWith('clef-')
 const traceEnding=model.id==='final'||model.id==='repeat-end'
 return <article ref={card} className={`${surface.surface} rounded-xl border p-4`} data-symbol-trace={model.id} data-reading-staff>
 <h3 className="text-center text-lg font-semibold text-orange-500">{model.title[es?0:1]}</h3><p className="mx-auto my-3 max-w-xl text-center text-sm">{model.tip[es?0:1]}</p>
 <MeterTraceBoard label={model.title[es?0:1]} strokes={model.strokes} onFinish={onDone} onReset={onReset} autoFinish width={model.width} readingStaff height={model.signature?230:model.strokes.some(s=>s.points.some(p=>p.y>177))?224:200} completedColor="var(--notation-accent)" renderProgress={stage=>{
 const names=completedTracePitchNames(model,stage,es)
 if(!model.signature&&!model.id.includes('sharp')&&!model.id.includes('flat')&&model.id!=='natural')return null
 return <foreignObject x={left} y="165" width={right-left} height="64"><p aria-live="polite" data-trace-pitch-names className="m-0 text-center" style={{color:'var(--notation-accent)',fontSize:12,lineHeight:1.7}}>{names.join(' — ')}</p></foreignObject>
 }}>
 <g fill="currentColor" stroke="currentColor">
 {[80,92,104,116,128].map(y=><path key={y} d={`M${left} ${y}H${right}`} strokeWidth="1" opacity=".65"/>)}
 {clefStudy?<TimeSignature x={122} top={80} meter="4/4"/>:<RhythmHeader left={left} top={80} meter={model.meter}/>}
 {model.bars.map(x=><path key={x} d={`M${x} 80V128`} strokeWidth=".8"/>)}
 {!traceEnding&&<><path d={`M${right-6} 80V128`} strokeWidth="1"/><path d={`M${right} 80V128`} strokeWidth="3"/></>}
 {model.notes.map((note,i)=><g key={i}>
 {note.y>128&&Array.from({length:Math.floor((note.y-128)/12)},(_,j)=><path key={j} d={`M${note.x-14} ${140+j*12}h28`} strokeWidth="1"/>)}
 <text x={note.x} y={note.y} textAnchor="middle" className={surface.music} fontSize="48" stroke="none">{note.open?'\uE0A3':'\uE0A4'}</text>
 <path d={note.stem==='down'?`M${note.x-MANUAL_STEM_OFFSET} ${note.y}v42`:`M${note.x+MANUAL_STEM_OFFSET} ${note.y}V${note.stemTop??note.y-42}`} strokeWidth="1.2"/>
 </g>)}
 </g>
 </MeterTraceBoard>
 </article>
}
export function SymbolTracePractice({group,onComplete}:{group:string;onComplete:()=>void}){
 const {es}=useBookTranslation();const models=useMemo(()=>(traceGroups[group]??[]).map(symbolModel),[group]);const [done,setDone]=useState<string[]>([])
 return <section className="space-y-5">
 <h2 className="text-center text-xl font-semibold">{es?'Escritura musical · todos los signos':'Music handwriting · all markings'}</h2>
 <p className="mx-auto max-w-2xl text-center">{group==='flags'
  ? (es?'Compara los corchetes separados con las barras de unión. El ritmo es el mismo. En los dos primeros compases de 3/4, dos corcheas o cuatro semicorcheas ocupan el primer tiempo y una blanca completa los dos restantes. El último compás lleva una negra y una blanca.':'Compare separate flags with beams. The rhythm stays the same. In the first two bars of 3/4, two eighth notes or four sixteenth notes fill beat one and a half note fills the remaining two beats. The last bar has a quarter note and a half note.')
  : (es?'Traza cada modelo gris con el mouse, el dedo o la barra espaciadora. El trazo completado queda anaranjado. Practica la forma y la colocación de cada signo sin calificación.':'Trace each grey guide with your mouse, finger or the spacebar. Completed strokes remain orange. Practise the shape and placement of each marking without grading.')}</p>
 <p role="status" className="text-center">{done.length} / {models.length} {es?'modelos completados':'models completed'}</p>
 <div className="mx-auto flex w-full min-w-0 flex-col gap-6" style={{maxWidth:MANUAL_STAFF_WIDTH+40}}>{models.map(model=><SymbolTraceCard key={model.id} model={model} onDone={()=>setDone(d=>[...new Set([...d,model.id])])} onReset={()=>setDone(d=>d.filter(id=>id!==model.id))}/>)}</div>
 <div className="mt-5 flex justify-center"><PracticeCompletionButton disabled={done.length!==models.length||!models.length} onClick={onComplete}>{es?'Terminar ejercicio':'Finish exercise'}</PracticeCompletionButton></div>
 </section>
}
