'use client'
import {PracticeCompletionButton} from './practice-completion-button'
import traceLayout from './trace-layout.module.css'
import {NoteRestChoice} from './note-rest-choice'
import {useState} from 'react'
import {Button} from '@/components/ui/button'
import {useBookTranslation} from './use-book-translation'
import {RhythmValueSymbol} from './rhythm-value-symbol'
import {MeterStaff} from './meter-score'
import {MeterTraceBoard} from './meter-trace-board'
import {ListenExampleCard} from './listen-example-card'
import {useNoteDemonstration} from './use-note-demonstration'
import {rhythmWritingStrokes} from '@/lib/solfeo/rhythm-writing'
import {lessonNote} from '@/lib/solfeo/notes'
import {unitValue,type UnitFigure} from '@/lib/solfeo/metric-unit-routines'
const tasks=[
 {es:'Blanca con puntillo: separa su valor',en:'Dotted half: split its value',meter:[3,4],base:2,options:[[4],[8,8]],help:'La blanca con puntillo equivale a una blanca más una negra, o a una blanca más dos corcheas. Ambas combinaciones llenan 3/4.',helpEn:'A dotted half equals a half plus a quarter, or a half plus two eighths. Both combinations fill 3/4.'},
 {es:'Negra con puntillo: completa 2/4',en:'Dotted quarter: complete 2/4',meter:[2,4],base:4,options:[[8],[16,16]],help:'La negra con puntillo vale una negra más una corchea. Para llenar 2/4, añade una corchea o dos semicorcheas.',helpEn:'A dotted quarter equals a quarter plus an eighth. Add an eighth or two sixteenths to fill 2/4.'},
 {es:'Corchea con puntillo: completa cada tiempo',en:'Dotted eighth: complete each beat',meter:[2,4],base:8,options:[[16]],help:'La corchea con puntillo equivale a tres semicorcheas. Añade una semicorchea para completar un tiempo de negra; repite la combinación para llenar 2/4.',helpEn:'A dotted eighth equals three sixteenths. Add one sixteenth to complete a quarter-note beat; repeat the combination to fill 2/4.'}
]
const names=['Redonda','Blanca','Negra','Corchea','Semicorchea'],english=['Whole','Half','Quarter','Eighth','Sixteenth']
function DottedRoutine({index,onDone}:{index:number;onDone:()=>void}){
 const {es}=useBookTranslation(),task=tasks[index],[choice,setChoice]=useState(0),[traced,setTraced]=useState<number[]>([]),[heard,setHeard]=useState<number[]>([]),[revision,setRevision]=useState(0)
 const [rests,setRests]=useState<Record<number,boolean>>({})
 const demo=useNoteDemonstration({bpm:60,beatsPerBar:task.meter[0]})
 const extra=task.options[choice],ready=traced.length===extra.length
 const base:UnitFigure={denominator:task.base,dot:index!==0},completed=[base,...extra.map((denominator,i)=>({denominator,rest:!!rests[i]}))],bar=index===2?[...completed,...completed]:completed
 const label=(d:number)=>(es?names:english)[Math.log2(d)]
 return <section className="space-y-3 rounded-xl border p-4"><h2 className="text-xl font-semibold">{index+1}. {es?task.es:task.en}</h2><p>{es?task.help:task.helpEn}</p>
 <div className="flex flex-wrap items-center justify-center gap-3 rounded-xl border border-orange-200 p-3"><RhythmValueSymbol index={Math.log2(task.base)} dots={1} rest={false} width={70} height={65}/><span>=</span><RhythmValueSymbol index={Math.log2(task.base)} rest={false} width={70} height={65}/><span>+</span><RhythmValueSymbol index={Math.log2(task.base)+1} rest={false} width={70} height={65}/></div>
 <p>{es?'Elige una combinación para practicar; las opciones ofrecidas son modelos válidos. Traza lo que falta y escucha el compás completo.':'Choose a combination to practise; the offered models are valid. Trace what is missing and hear the complete measure.'}</p>
 <div className="flex flex-wrap justify-center gap-2">{task.options.map((values,i)=><Button key={i} variant={choice===i?'default':'outline'} aria-pressed={choice===i} onClick={()=>{demo.stop();setChoice(i);setRests({});setTraced([]);setRevision(v=>v+1)}}>{values.map(label).join(' + ')} {heard.includes(i)?'✓':''}</Button>)}</div>
 <p>{es?'Traza las figuras que completan el modelo:':'Trace the notes that complete the model:'}</p><div className={traceLayout.grid}>{extra.map((denominator,i)=><div key={`${choice}-${revision}-${i}`}><NoteRestChoice label={`${es?'Figura':'Figure'} ${i+1}`} rest={!!rests[i]} onChange={rest=>{demo.stop();setRests(v=>({...v,[i]:rest}));setTraced(v=>v.filter(n=>n!==i));setHeard(v=>v.filter(n=>n!==choice))}}/><MeterTraceBoard key={String(rests[i])} autoFinish label={`${es?'Traza':'Trace'} ${label(denominator)}`} strokes={rhythmWritingStrokes(Math.log2(denominator),!!rests[i],165,175)} onReset={()=>setTraced(v=>v.filter(n=>n!==i))} onFinish={()=>setTraced(v=>Array.from(new Set([...v,i])))}/></div>)}</div>
 <div className="mx-auto w-full min-w-0"><MeterStaff meter={task.meter} bars={[ready?bar:[base,...extra.map((denominator,i)=>({denominator,rest:!!rests[i]})).filter((_,i)=>traced.includes(i))]]} activeNote={demo.active??undefined}/></div>
 {ready&&<ListenExampleCard bpm={demo.tempo} playing={demo.playing} detail={es?'Negra = 60 · Cuenta previa y metrónomo':'Quarter = 60 · Count-in and metronome'} onClick={()=>{if(demo.playing){demo.stop();return}void demo.play(bar.map((n,i)=>({frequency:n.rest?undefined:lessonNote('G4').frequency,beats:unitValue(n),index:i})),{onComplete:()=>{setHeard(v=>Array.from(new Set([...v,choice])));if(new Set([...heard,choice]).size===task.options.length)onDone()}})}}/>}
 <p role="status">{heard.length}/{task.options.length} {es?'combinaciones trazadas y escuchadas · Sin calificación':'combinations traced and heard · Ungraded'}</p>
 </section>
}
export function DottedWorkshop({onComplete}:{onComplete:()=>void}){
 const {es}=useBookTranslation(),[done,setDone]=useState<number[]>([])
 return <div className="space-y-6">{tasks.map((_,i)=><DottedRoutine key={i} index={i} onDone={()=>setDone(v=>Array.from(new Set([...v,i])))}/>)}<PracticeCompletionButton disabled={done.length!==3} onClick={onComplete}>{es?'Terminar ejercicio de puntillo':'Finish dotted-note practice'}</PracticeCompletionButton></div>
}
