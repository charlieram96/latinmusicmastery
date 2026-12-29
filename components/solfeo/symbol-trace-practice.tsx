'use client'
import {useMemo,useState} from 'react'
import {MeterTraceBoard} from './meter-trace-board'
import {PracticeCompletionButton} from './practice-completion-button'
import {useBookTranslation} from './use-book-translation'
import {symbolModel,traceGroups,completedTracePitchNames,type TraceModel} from '@/lib/solfeo/symbol-tracing'
import surface from './notation-surface.module.css'
export function SymbolTraceCard({model,onDone,onReset}:{model:TraceModel;onDone:()=>void;onReset:()=>void}){
 const {es}=useBookTranslation()
 return <article className={`${surface.surface} rounded-xl border p-4`} data-symbol-trace={model.id}>
 <h3 className="text-center text-lg font-semibold text-orange-500">{model.title[es?0:1]}</h3><p className="mx-auto my-3 max-w-xl text-center text-sm">{model.tip[es?0:1]}</p>
 <div className="overflow-x-auto" role="region" tabIndex={0} aria-label={model.title[es?0:1]}><style>{`@font-face{font-family:Bravura;src:url('/fonts/notation/bravura.woff2') format('woff2');font-display:swap}[data-symbol-trace] .meter-trace{min-width:520px;max-width:none}[data-symbol-trace] div:has(>.meter-trace){max-width:720px;min-width:520px}`}</style><MeterTraceBoard label={model.title[es?0:1]} strokes={model.strokes} onFinish={onDone} onReset={onReset} autoFinish height={240} completedColor="var(--notation-accent)" renderProgress={stage=>{
 const names=completedTracePitchNames(model,stage,es)
 return <foreignObject x="16" y="165" width="366" height="64"><p aria-live="polite" data-trace-pitch-names className="m-0 text-center" style={{color:'var(--notation-accent)',fontSize:12,lineHeight:1.7}}>{names.join(' — ')}</p></foreignObject>
 }}>
 <g fill="currentColor" stroke="currentColor">
 {[80,92,104,116,128].map(y=><path key={y} d={`M16 ${y}H382`} strokeWidth=".7" opacity=".65"/>)}
 {!model.id.startsWith('clef-')&&<text x="20" y="116" fontFamily="Bravura" fontSize="48" stroke="none">{'\uE050'}</text>}
 {model.meter&&<g aria-label={model.meter} fontFamily="Bravura" fontSize="48" textAnchor="middle" stroke="none">
 {model.meter.split('/').map((digit,row)=><text key={row} x="65" y={92+24*row}>{String.fromCharCode(0xe080+Number(digit))}</text>)}
 </g>}
 {model.bars.map(x=><path key={x} d={`M${x} 80V128`} strokeWidth=".8"/>)}
 <path d="M376 80V128M382 80V128" strokeWidth="1"/><path d="M382 80V128" strokeWidth="3"/>
 {model.notes.map((note,i)=><g key={i}>
 {note.y>128&&Array.from({length:Math.floor((note.y-128)/12)},(_,j)=><path key={j} d={`M${note.x-10} ${140+j*12}h20`} strokeWidth="1"/>)}
 <ellipse cx={note.x} cy={note.y} rx="5.5" ry="3.8" transform={`rotate(-18 ${note.x} ${note.y})`} fill={note.open?'none':'currentColor'} strokeWidth="1.5"/>
 <path d={note.stem==='down'?`M${note.x-5} ${note.y}v30`:`M${note.x+5} ${note.y}V${note.stemTop??note.y-30}`} strokeWidth="1.2"/>
 </g>)}
 </g>
 </MeterTraceBoard></div>
 </article>
}
export function SymbolTracePractice({group,onComplete}:{group:string;onComplete:()=>void}){
 const {es}=useBookTranslation();const models=useMemo(()=>(traceGroups[group]??[]).map(symbolModel),[group]);const [done,setDone]=useState<string[]>([])
 return <section className="space-y-5">
 <style>{`@font-face{font-family:Bravura;src:url('/fonts/notation/bravura.woff2') format('woff2');font-display:swap}`}</style>
 <h2 className="text-center text-xl font-semibold">{es?'Escritura musical · todos los signos':'Music handwriting · all markings'}</h2>
 <p className="mx-auto max-w-2xl text-center">{group==='flags'
  ? (es?'Compara los corchetes separados con las barras de unión. El ritmo es el mismo. En los dos primeros compases de 3/4, dos corcheas o cuatro semicorcheas ocupan el primer tiempo y una blanca completa los dos restantes. El último compás lleva una negra y una blanca.':'Compare separate flags with beams. The rhythm stays the same. In the first two bars of 3/4, two eighth notes or four sixteenth notes fill beat one and a half note fills the remaining two beats. The last bar has a quarter note and a half note.')
  : (es?'Traza cada modelo gris con el mouse o el dedo. El trazo completado queda anaranjado. Son fragmentos de escritura: practica la forma y la colocación de cada signo, sin calificación.':'Trace each grey guide with your mouse or finger. Completed strokes remain orange. These handwriting fragments practise each marking’s shape and placement, without grading.')}</p>
 <p role="status" className="text-center">{done.length} / {models.length} {es?'modelos completados':'models completed'}</p>
 <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">{models.map(model=><SymbolTraceCard key={model.id} model={model} onDone={()=>setDone(d=>[...new Set([...d,model.id])])} onReset={()=>setDone(d=>d.filter(id=>id!==model.id))}/>)}</div>
 <div className="mt-5 flex justify-center"><PracticeCompletionButton disabled={done.length!==models.length||!models.length} onClick={onComplete}>{es?'Terminar ejercicio':'Finish exercise'}</PracticeCompletionButton></div>
 </section>
}
