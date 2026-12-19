'use client'
import {PracticeCompletionButton,PracticeCompletionReminder} from './practice-completion-button'
import {useMemo,useState} from 'react'
import type {PracticeActivity} from '@/lib/solfeo/activity-catalog'
import {meterConfig,measureValue,valueOf,meterDigitStrokes,polyStroke,strokeLine,conductingStrokes} from '@/lib/solfeo/meter-workshop'
import {conductingRoutes} from '@/lib/solfeo/conducting-assessment'
import {rhythmWritingStrokes} from '@/lib/solfeo/rhythm-writing'
import {MeterTraceBoard} from './meter-trace-board'
import {MeterStaff,type MeterNote} from './meter-score'
import {Button} from '@/components/ui/button'
import {RhythmGlyph,RhythmValueSymbol} from './rhythm-value-symbol'
import {useBookTranslation} from './use-book-translation'
import {useLearningMode} from '@/components/learning-mode/store'
import {GardenFrame} from '@/components/solfeo-kids/first-garden'
import {ConductingLabels} from './conducting-arrows'
import {ConductingModel} from './meter-lesson'
function EquivalenceSequence({cut,es,onFinish,onReset}:{cut:boolean;es:boolean;onFinish:()=>void;onReset:()=>void}){
 const digit=cut?2:4
 const curve=polyStroke(Array.from({length:101},(_,i)=>{
  const angle=(-50-i*2.6)*Math.PI/180
  return [50+16*Math.cos(angle),60+21*Math.sin(angle)]
 }))
 const digits=meterDigitStrokes([digit,digit]).map(stroke=>({...stroke,width:2.5,points:stroke.points.map(p=>({x:238+(p.x-170)*.32,y:35+(p.y-20)*.32}))}))
 const strokes=[curve,...(cut?[strokeLine(50,33,50,87)]:[]),...digits]
 const title=cut?(es?'Compás partido (𝄵) → 2/2':'Cut time (𝄵) → 2/2'):(es?'Compasillo (C) → 4/4':'Common time (C) → 4/4')
 return <section><h3 className="text-center font-bold text-orange-500">{title}</h3>
 <MeterTraceBoard autoFinish width={440} height={115} label={title} strokes={strokes} onFinish={onFinish} onReset={onReset}>
 <g fill="none" stroke="currentColor" opacity=".55">{[34,47,60,73,86].map(y=><path key={y} d={`M12 ${y}H425`}/>)}{[118,219,322,420,425].map(x=><path key={x} d={`M${x} 34V86`} strokeWidth={x===425?4:1}/>)}</g>
 {[90,170,291,374].map((x,i)=><g key={x}><text x={x} y="108" textAnchor="middle" fill="currentColor" fontSize="12">{i+1}</text><RhythmGlyph index={0} x={x} y={60} size={40} centerHead/></g>)}
 </MeterTraceBoard></section>
}
export function MeterWorkshop({activity,onComplete}:{activity:PracticeActivity;onComplete:()=>void}){
 const {es}=useBookTranslation(),kids=useLearningMode()==='kids',config=meterConfig(activity)
 const [reminderOpen,setReminderOpen]=useState(false)
 const [routineKey,setRoutineKey]=useState(0)
 const [curvedThree,setCurvedThree]=useState(false)
 const [bars,setBars]=useState<MeterNote[][]>(()=>Array.from({length:config.measures},()=>[])),[selected,setSelected]=useState(0),[pending,setPending]=useState<MeterNote|null>(null),[signature,setSignature]=useState(false),[finished,setFinished]=useState(false),[cycle,setCycle]=useState(0),[attempt,setAttempt]=useState(0),[practised,setPractised]=useState<number[]>([])
 const capacity=measureValue(config.meter),used=bars[selected].reduce((sum,n)=>sum+valueOf(n.denominator),0),complete=bars.every(b=>Math.abs(b.reduce((s,n)=>s+valueOf(n.denominator),0)-capacity)<.0001)
 const lineGuides=useMemo(()=>Array.from({length:config.measures},(_,i)=>{const row=Math.floor(i/4),col=i%4;return strokeLine(95+col*90,40+row*120,95+col*90,100+row*120)}).concat(strokeLine(108+(config.measures-1)%4*90,40+Math.floor((config.measures-1)/4)*120,108+(config.measures-1)%4*90,100+Math.floor((config.measures-1)/4)*120,7)),[config.measures])
 const currentMeter=[[2,4],[3,4],[4,4],[6,8]][cycle],beats=currentMeter[0]===6?2:currentMeter[0]
 const skipModel=config.mode==='conduct'&&cycle<3?()=>setCycle(cycle+1):undefined
 const nextBar=()=>{setSelected(v=>v+1);setPending(null)}
 const skipBar=config.mode==='compose'&&selected<bars.length-1?nextBar:undefined
 const missingModels=[[2,4],[3,4],[4,4],[6,8]].filter((_,i)=>!practised.includes(i)).map(m=>m.join('/'))
 const reminder=es?`Termina los cuatro modelos. Faltan: ${missingModels.join(', ')}.`:`Finish all four models. Remaining: ${missingModels.join(', ')}.`
 const board=<div className="space-y-5 rounded-2xl border bg-background/80 p-4">
 {config.mode==='equivalence'?<><p>{es?activity.instruction_es:activity.instruction}</p>{[false,true].map((cut,i)=><EquivalenceSequence key={attempt+'-'+i} cut={cut} es={es} onFinish={()=>setPractised(prev=>Array.from(new Set([...prev,i])))} onReset={()=>setPractised(prev=>prev.filter(n=>n!==i))}/>)}</>:config.mode==='compose'?<>
 <p>{es?`${config.meter.join('/')} · Completa ${config.measures} compases. El número inferior identifica la figura; el superior indica cuántas de ese valor caben.`:`${config.meter.join('/')} · Complete ${config.measures} measures. The bottom number identifies the note; the top gives the quantity.`}</p>
 <p>{es?'Primero traza la cifra de compás. Después selecciona cada compás del pentagrama, elige notas o silencios y trázalos para completarlo. Todo se guarda aquí; pulsa Terminar solo cuando hayas completado la cifra y todos los compases.':'First trace the time signature. Then select each measure on the staff, choose notes or rests and trace them to fill it. Everything stays here; press Finish only after completing the signature and every measure.'}</p>
 <h3 className="font-semibold">{es?'1. Traza la cifra de compás':'1. Trace the time signature'} {signature?'✓':''}</h3>
 <MeterTraceBoard key={`signature-${routineKey}`} autoFinish strokes={meterDigitStrokes(config.meter)} label={es?'Escribe la cifra de compás':'Write the time signature'} onReset={()=>setSignature(false)} onFinish={()=>setSignature(true)}/>
 <h3 className="font-semibold">{es?'2. Completa los compases':'2. Fill the measures'}</h3>
 <p>{es?`Compás ${selected+1}: valor escrito ${used*config.meter[1]/4} de ${config.meter[0]} figuras de referencia. Elige una figura y trázala.`:`Measure ${selected+1}: ${used*config.meter[1]/4} of ${config.meter[0]} reference values. Choose a note value and trace it.`}</p>
 <div className="flex flex-wrap gap-2">{[1,2,4,8,16].flatMap(d=>[false,true].map(rest=><Button key={`${d}-${rest}`} variant="outline" className="h-auto flex-col p-2" disabled={!signature||valueOf(d)>capacity-used+.0001||!!pending} onClick={()=>setPending({denominator:d,rest})}><RhythmValueSymbol index={Math.log2(d)} rest={rest} width={48} height={36}/><span className="text-xs">{rest?(es?'Silencio':'Rest'):(es?'Nota':'Note')} 1/{d}</span></Button>))}</div>
 {pending&&<MeterTraceBoard autoFinish key={`${selected}-${bars[selected].length}-${pending.denominator}-${pending.rest}-${attempt}`} strokes={rhythmWritingStrokes(Math.log2(pending.denominator),!!pending.rest,190,175)} label={es?'Traza la figura elegida':'Trace the selected figure'} onFinish={()=>{setBars(v=>v.map((b,i)=>i===selected?[...b,pending]:b));setPending(null)}}/>}
 <MeterStaff meter={config.meter} bars={bars} activeBar={selected} onBar={i=>{setSelected(i);setPending(null)}}/>
 <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={()=>{setBars(v=>v.map((b,i)=>i===selected?b.slice(0,-1):b));setPending(null);setAttempt(v=>v+1)}}>{es?'Deshacer última figura':'Undo last note'}</Button><Button variant="outline" onClick={()=>{setBars(v=>v.map((b,i)=>i===selected?[]:b));setPending(null)}}>{es?'Vaciar este compás':'Clear this measure'}</Button>{!skipBar?<Button disabled>{es?'Practicar el siguiente compás':'Practise the next measure'}</Button>:<PracticeCompletionButton disabled={used<capacity-.0001} onSkip={skipBar} onClick={skipBar}>{es?'Practicar el siguiente compás':'Practise the next measure'}</PracticeCompletionButton>}</div>
 </>:config.mode==='barlines'?<>
 <p>{es?'Las guías grises muestran dónde terminar cada compás. Recorre primero las líneas finas y al final añade el trazo grueso de cierre.':'The grey guides show where each measure ends. Trace the thin lines first, then add the thick closing stroke at the end.'}</p>
 <MeterTraceBoard key={attempt} lineCap="butt" strokes={lineGuides} height={Math.ceil(config.measures/4)*120+20} label={es?'Dibuja las líneas divisorias y la doble barra final':'Draw barlines and the final barline'} onReset={()=>setFinished(false)} onFinish={()=>setFinished(true)}>{Array.from({length:Math.ceil(config.measures/4)},(_,r)=><g key={r} stroke="currentColor" opacity=".3">{[40,55,70,85,100].map(y=><line key={y} x1="5" x2={r===Math.ceil(config.measures/4)-1?111.5+(config.measures-1)%4*90:365} y1={y+r*120} y2={y+r*120}/>)}</g>)}</MeterTraceBoard>
 </>:<>
 <div className="flex flex-wrap justify-center gap-2" aria-label={es?'Cuatro modelos de marcación':'Four conducting models'}>{[[2,4],[3,4],[4,4],[6,8]].map((m,i)=><Button key={i} variant={cycle===i?'default':'outline'} onClick={()=>setCycle(i)}>{m.join('/')} {practised.includes(i)?'✓':''}</Button>)}</div><p className="text-center">{es?'Practica los cuatro modelos, uno por uno.':'Practise all four models, one at a time.'} {practised.length}/4</p><ConductingModel meter={currentMeter}/>
 {beats===3&&<div className="flex flex-wrap gap-2" aria-label={es?'Variantes válidas de 3/4':'Valid 3/4 variants'}>{[false,true].map(curved=><Button key={String(curved)} variant={curvedThree===curved?'default':'outline'} onClick={()=>setCurvedThree(curved)}>{curved?(es?'Curva hacia la derecha':'Curve to the right'):(es?'Recta hacia la derecha':'Straight to the right')}</Button>)}</div>}
 <MeterTraceBoard onSkip={skipModel} key={`${cycle}-${attempt}-${curvedThree}`} arrows strokes={beats===3&&curvedThree?['top-bottom','bottom-right-four','right-top-four'].map(id=>conductingRoutes.find(r=>r.id===id)!.stroke):conductingStrokes(beats)} label={es?'Traza la marcación con la mano derecha':'Trace the right-hand conducting pattern'} onFinish={()=>{const next=Array.from(new Set([...practised,cycle]));setPractised(next);setFinished(next.length===4);setReminderOpen(next.length<4)}}><ConductingLabels beats={beats} curvedThree={curvedThree} compound={currentMeter[0]===6}/></MeterTraceBoard>
 </>}
 <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={()=>{setRoutineKey(v=>v+1);setAttempt(v=>v+1);setFinished(false);setPractised([]);setCycle(0);setBars(Array.from({length:config.measures},()=>[]));setSignature(false);setPending(null);setSelected(0)}}>{es?'Repetir rutina':'Repeat routine'}</Button><PracticeCompletionButton onSkip={skipModel??skipBar} reminder={config.mode==='conduct'?reminder:undefined} disabled={config.mode==='equivalence'?practised.length!==2:config.mode==='compose'?(!signature||!complete||!!pending):!finished} onClick={onComplete}>{config.mode==='compose'?(es?'Terminar':'Finish'):(es?'Continuar':'Continue')} →</PracticeCompletionButton></div>
 <PracticeCompletionReminder onSkip={skipModel} open={reminderOpen} onOpenChange={setReminderOpen} detail={reminder}/>
 <p className="text-sm">{es?'Práctica sin calificación: compara tus trazos con el modelo y repite con calma.':'Ungraded practice: compare your strokes with the model and repeat at your own pace.'}</p>
 </div>
 return kids?<GardenFrame title={es?activity.title_es:activity.title} detail={es?'El taller de los compases':'The measure workshop'} mascotMessage={es?'Vamos paso a paso. ¡Puedes borrar y volver a practicar!':'One step at a time. You can erase and practise again!'}>{board}</GardenFrame>:board
}
