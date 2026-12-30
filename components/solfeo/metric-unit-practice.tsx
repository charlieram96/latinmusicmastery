'use client'
import {useSubdivision,SubdivisionStaff} from '@/components/solfeo/subdivision-control'
import {useContext} from 'react'
import {PracticeCompletionButton,PracticeSkipContext} from './practice-completion-button'
import traceLayout from './trace-layout.module.css'
import {NoteRestChoice} from './note-rest-choice'
import {useState} from 'react'
import {UnitExploration,UnitComposer} from './unit-exploration'
import {unitRoutines,unitDirections,unitValue,completeUnitBar,type UnitFigure} from '@/lib/solfeo/metric-unit-routines'
import type {PracticeActivity} from '@/lib/solfeo/activity-catalog'
import {rhythmWritingStrokes} from '@/lib/solfeo/rhythm-writing'
import {strokeLine} from '@/lib/solfeo/meter-workshop'
import {lessonNote} from '@/lib/solfeo/notes'
import {MeterTraceBoard} from './meter-trace-board'
import {MeterStaff} from './meter-score'
import {useNoteDemonstration} from './use-note-demonstration'
import {ListenExampleCard} from './listen-example-card'
import {useBookTranslation} from './use-book-translation'
import {Button} from '@/components/ui/button'
import {useLearningMode} from '@/components/learning-mode/store'
import {GardenFrame} from '@/components/solfeo-kids/first-garden'
function unitRowDescription(notes:UnitFigure[],meter:number[],es:boolean){
 const total=notes.reduce((sum,n)=>sum+unitValue(n),0),capacity=meter[0]*4/meter[1],compound=meter[0]===6
 const figure=notes[0],names=es?['redonda','blanca','negra','corchea']:['whole note','half note','quarter note','eighth note']
 const name=names[Math.log2(figure.denominator)]+(figure.dot?(es?' con puntillo':' (dotted)'):'')
 if(total===capacity){
  if(notes.length===1)return es?`La ${name} representa la unidad de compás en ${meter.join('/')}: llena el compás completo y equivale a ${total} negras.`:`The ${name} is the measure unit in ${meter.join('/')}: it fills the complete measure and equals ${total} quarter notes.`
  return es?`Estas figuras juntas llenan un compás completo de ${meter.join('/')}. Traza cada figura y escucha la combinación.`:`Together these notes fill a complete ${meter.join('/')} measure. Trace each note and listen to the combination.`
 }
 if(total===(compound?1.5:1))return es?`La ${name} representa un tiempo en ${meter.join('/')}. Traza las ${compound?2:meter[0]} figuras, una por una. Cada figura terminada aparece abajo hasta completar el compás.`:`The ${name} represents one beat in ${meter.join('/')}. Trace all ${compound?2:meter[0]} notes one by one. Each completed note appears below until the measure is full.`
 return es?`La ${name} representa una subdivisión del tiempo en ${meter.join('/')}: ${compound?'tres':'dos'} de estas figuras completan un tiempo. Traza las ${capacity/.5} corcheas, una por una. Cada corchea terminada se añade al pentagrama de abajo.`:`The ${name} represents one beat division in ${meter.join('/')}: ${compound?'three':'two'} of these notes complete a beat. Trace all ${capacity/.5} eighths one by one. Each completed eighth is added to the staff below.`
}
export function UnitRow({notes,meter,label,trace,onDone,onUndone}:{notes:UnitFigure[];meter:number[];label:string;trace:boolean;onDone:()=>void;onUndone:()=>void}){
 const {es}=useBookTranslation(),compound=meter[0]===6,unit=compound?1.5:1
 const [rests,setRests]=useState<Record<number,boolean>>({})
 const fullBar=completeUnitBar(notes,meter).map((n,i)=>({...n,rest:rests[i]??!!n.rest}))
 const subdivision=useSubdivision(es,compound)
 const demo=useNoteDemonstration({bpm:60/unit,beatsPerBar:compound?2:meter[0],subdivide:subdivision.subdivide})
 const [done,setDone]=useState<number[]>([]),[key,setKey]=useState(0)
 const visibleNotes=trace?fullBar.filter((_,i)=>done.includes(i)):fullBar
 const complete=!trace||done.length===fullBar.length
 return <section className="space-y-3 rounded-xl border bg-background/80 p-4"><h3 className="font-semibold">{label}</h3>
 {trace&&<><p>{unitRowDescription(notes,meter,es)}</p><p>{es?'Elige nota o silencio equivalente en cada cuadro. El silencio conserva la duración; durante él escucharás solo el metrónomo.':'Choose a note or equivalent rest in each box. A rest keeps its duration; only the metronome sounds during it.'}</p><div className={traceLayout.grid}>{fullBar.map((n,i)=><div key={`${key}-${i}`}><p className="font-medium">{es?'Figura':'Note'} {i+1} / {fullBar.length}</p><NoteRestChoice label={es?`Figura ${i+1}`:`Figure ${i+1}`} rest={!!n.rest} onChange={rest=>{demo.stop();setRests(v=>({...v,[i]:rest}));setDone(v=>v.filter(x=>x!==i));onUndone()}}/><MeterTraceBoard key={String(n.rest)} autoFinish label={es?`Traza figura ${i+1}${n.dot?' y puntillo':''}`:`Trace note ${i+1}${n.dot?' and dot':''}`} strokes={[...rhythmWritingStrokes(Math.log2(n.denominator),!!n.rest,165,175),...(n.dot?[strokeLine(207,170,209,170,9)]:[])]} onReset={()=>{demo.stop();setDone(d=>d.filter(x=>x!==i));onUndone()}} onFinish={()=>{const next=Array.from(new Set([...done,i]));setDone(next);if(next.length===fullBar.length)onDone()}}/>{done.includes(i)&&<p>{es?'Trazo completado. Puedes repetirlo.':'Drawing complete. You can repeat it.'}</p>}</div>)}</div><Button variant="outline" onClick={()=>{demo.stop();setDone([]);setKey(k=>k+1);onUndone()}}>{es?'Repetir estos trazos':'Repeat these drawings'}</Button></>}
 <SubdivisionStaff control={subdivision.control(demo.playing)}><div className="mx-auto w-full min-w-0"><MeterStaff meter={meter} bars={[visibleNotes]} activeNote={demo.active??undefined} onNote={i=>void demo.play([{frequency:visibleNotes[i].rest?undefined:lessonNote('G4').frequency,beats:unitValue(visibleNotes[i])/unit,index:i}],{preview:true})}/></div></SubdivisionStaff>
 <p role="status">{es?`${visibleNotes.length} de ${fullBar.length} figuras en el pentagrama`:`${visibleNotes.length} of ${fullBar.length} notes on the staff`}</p>
 {complete?<ListenExampleCard bpm={demo.tempo} playing={demo.playing} onClick={()=>{if(demo.playing){demo.stop();return}void demo.play(fullBar.map((n,i)=>({frequency:n.rest?undefined:lessonNote('G4').frequency,beats:unitValue(n)/unit,index:i})),{onComplete:trace?undefined:onDone})}} detail={(compound?'♩.':'♩')+' = '+demo.tempo+' · '+(es?(compound?'Clic en los dos tiempos de negra con puntillo':'Sigue el metrónomo'):(compound?'Click on both dotted-quarter beats':'Follow the metronome'))}/> :<p>{es?'Completa todas las figuras para escuchar el compás.':'Complete every note to hear the measure.'}</p>}
 </section>
}
export function MetricUnitPractice({activity,onComplete,completionLabel}:{activity:PracticeActivity;onComplete:()=>void;completionLabel?:string}){
 const {es}=useBookTranslation(),kids=useLearningMode()==='kids',r=unitRoutines[activity.routine]??unitRoutines[0],d=unitDirections[activity.routine]??unitDirections[0]
 const [done,setDone]=useState<string[]>([]),[key,setKey]=useState(0),[model,setModel]=useState(0)
 const meter=activity.routine===4?(model===0?[4,4]:[2,4]):r.meter
 const rows:UnitFigure[][]=activity.routine===4?[[{denominator:model===0?1:2}],[{denominator:4}],[{denominator:8}]]:activity.routine===5?[[{denominator:2,dot:true}],[{denominator:2},{denominator:4}],[{denominator:4},{denominator:4},{denominator:4}]]:activity.routine===6?[...r.rows,[{denominator:4,dot:true},{denominator:8},{denominator:8},{denominator:8}]]:r.rows
 const labels=es?['Unidad de compás: la figura que llena el compás','Unidad de tiempo: repítela hasta completar el compás','Unidad de subdivisión: completa el compás con corcheas','Un tiempo completo + otro dividido en tres']:['Measure unit: the note filling the measure','Beat unit: repeat it to fill the measure','Division unit: fill the measure with eighths','One whole beat + one beat split into three']
 const total=activity.routine===4?6:rows.length
 const traceContent=<div className="space-y-5">
 {activity.routine===4&&<div className="flex justify-center gap-3">{['4/4','2/4'].map((m,i)=><Button key={m} variant={model===i?'default':'outline'} onClick={()=>setModel(i)}>{m}</Button>)}</div>}
 <p>{es?(activity.routine===5?'Cada versión llena un compás de 3/4. La unidad de tiempo sigue siendo una negra.':`Trabaja en ${meter.join('/')}. Traza la figura de cada unidad y escucha cómo se repite hasta completar el compás.`):(activity.routine===5?'Every version fills a 3/4 measure. One quarter remains the beat unit.':`Work in ${meter.join('/')}. Trace each unit and hear it repeated to fill the measure.`)}</p>
 {rows.map((notes,i)=><UnitRow key={`${key}-${model}-${i}`} notes={notes} meter={meter} trace label={activity.routine===5?(es?['Una blanca con puntillo','Una blanca + una negra','Tres negras'][i]:['One dotted half','One half + one quarter','Three quarters'][i]):labels[i]} onDone={()=>setDone(v=>Array.from(new Set([...v,`${model}-${i}`])))} onUndone={()=>setDone(v=>v.filter(x=>x!==`${model}-${i}`))}/>)}
 <p>{done.length} / {total} {es?'dibujos practicados · Sin calificación':'drawings practised · Ungraded'}</p><div className="flex gap-3"><Button variant="outline" onClick={()=>{setKey(k=>k+1);setDone([]);setModel(0)}}>{es?'Repetir rutina':'Repeat routine'}</Button><PracticeCompletionButton onSkip={activity.routine===4&&model===0?()=>setModel(1):undefined} disabled={done.length!==total} onClick={onComplete}>{completionLabel??(es?'Terminar':'Finish')}</PracticeCompletionButton></div></div>
 const content=activity.routine<4?<UnitExploration routine={activity.routine} onComplete={onComplete} completionLabel={completionLabel}/>:activity.routine===7?<UnitComposer onComplete={onComplete} completionLabel={completionLabel}/>:traceContent
 return kids?<GardenFrame title={es?d[0]:d[1]} detail={es?'Explora las duraciones':'Explore durations'} mascotMessage={es?'¡Prueba, escucha y vuelve a transformar!':'Try, listen and transform again!'}>{content}</GardenFrame>:content
}

export function MetricUnitPair({activity,onComplete}:{activity:PracticeActivity;onComplete:()=>void}){
 const {es}=useBookTranslation(),[done,setDone]=useState<number[]>([])
 const skipExercise=useContext(PracticeSkipContext)
 if(activity.routine===1)return <SeparateMeterPractice onComplete={onComplete}/>
 return <div className="space-y-10">{[0,1].map(offset=>{const routine=activity.routine*2+offset,d=unitDirections[routine];return <section key={routine} id={"practice-part-"+(offset+1)} tabIndex={-1} className="space-y-4 border-t pt-6" aria-label={es?d[0]:d[1]}><header><p className="text-sm font-semibold text-orange-600">{es?'Parte':'Part'} {offset+1} / 2 {done.includes(offset)?'✓':''}</p><h2 className="text-xl font-semibold">{es?d[0]:d[1]}</h2><p>{es?d[2]:d[3]}</p></header><PracticeSkipContext.Provider value={offset===0?()=>document.getElementById("practice-part-2")?.focus():skipExercise}><MetricUnitPractice activity={{...activity,routine}} completionLabel={done.includes(offset)?(es?'Parte completada':'Part complete'):(es?'Completar esta parte':'Complete this part')} onComplete={()=>setDone(v=>Array.from(new Set([...v,offset])))}/></PracticeSkipContext.Provider></section>})}<PracticeCompletionButton disabled={done.length!==2} onClick={onComplete}>{es?'Terminar ejercicio':'Finish exercise'}</PracticeCompletionButton></div>
}

export function SeparateMeterPractice({onComplete,compoundOnly=false}:{onComplete:()=>void;compoundOnly?:boolean}){
 const {es}=useBookTranslation(),[page,setPage]=useState(0),[done,setDone]=useState<number[]>(compoundOnly?[0]:[])
 const complete=(part:number)=>setDone(v=>Array.from(new Set([...v,part])))
 return <div className="space-y-6">
 <div hidden={page!==0} className="space-y-10">
 <section hidden={compoundOnly} className="space-y-4" aria-label="3/4"><h2 className="text-xl font-semibold">{es?'1. El compás de 3/4 completo':'1. A complete 3/4 measure'}</h2><p>{es?unitDirections[2][2]:unitDirections[2][3]}</p><PracticeSkipContext.Provider value={()=>document.getElementById("practice-68")?.focus()}><UnitExploration routine={2} visible={page===0&&!compoundOnly} onComplete={()=>complete(0)} completionLabel={es?'Completar práctica de 3/4':'Complete 3/4 practice'}/></PracticeSkipContext.Provider></section>
 <section className="space-y-4 border-t pt-6" aria-label="6/8" tabIndex={-1} id="practice-68"><h2 className="text-xl font-semibold">{es?'El compás de 6/8 completo':'A complete 6/8 measure'}</h2><p>{es?'Empieza por la unidad de compás; después descubre sus dos tiempos y las tres subdivisiones de cada tiempo.':'Start with the measure unit, then discover its two beats and the three divisions of each beat.'}</p><PracticeSkipContext.Provider value={()=>setPage(1)}><UnitExploration routine={3} compoundStudy visible={page===0} onComplete={()=>complete(1)} completionLabel={es?'Completar práctica de 6/8':'Complete 6/8 practice'}/></PracticeSkipContext.Provider></section>
 </div>
 <div hidden={page!==1} className="space-y-4"><h2 className="text-xl font-semibold">{es?'3. Compara 3/4 y 6/8: la misma duración, otro pulso':'3. Compare 3/4 and 6/8: same duration, different beat'}</h2><p>{es?'Ahora que has practicado cada compás por separado, alterna ambos. Con la misma duración de corchea, compara tres grupos de dos con dos grupos de tres.':'Now that you have practised each meter separately, alternate them. Keeping the same eighth-note duration, compare three groups of two with two groups of three.'}</p><UnitExploration routine={3} visible={page===1} onComplete={()=>complete(2)} completionLabel={es?'Completar comparación':'Complete comparison'}/></div>
 <nav aria-label={es?'Páginas del ejercicio':'Exercise pages'} className="flex flex-wrap items-center justify-center gap-4"><Button variant="outline" disabled={page===0} onClick={()=>setPage(0)}>{es?'Página anterior':'Previous page'}</Button><span>{es?'Página':'Page'} {page+1} / 2</span>{page===1?<Button disabled>{es?'Comparar 3/4 y 6/8 →':'Compare 3/4 and 6/8 →'}</Button>:<PracticeCompletionButton disabled={!done.includes(0)||!done.includes(1)} onSkip={()=>setPage(1)} onClick={()=>setPage(1)}>{es?'Comparar 3/4 y 6/8 →':'Compare 3/4 and 6/8 →'}</PracticeCompletionButton>}</nav>
 {page===0&&<p className="text-center text-sm">{es?'Completa las prácticas de esta página para pasar a la comparación.':'Complete both separate practices before moving to the comparison.'}</p>}
 {page===1&&<PracticeCompletionButton disabled={done.length!==3} onClick={onComplete}>{es?'Terminar ejercicio':'Finish exercise'}</PracticeCompletionButton>}
 </div>
}
