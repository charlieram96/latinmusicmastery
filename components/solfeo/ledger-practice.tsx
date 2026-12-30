'use client'
import {TraceKeyboardHint,traceKeyboard,traceSpace} from './trace-keyboard'
import {staffDisplayWidth,staffSize} from '@/lib/solfeo/staff-display'
import {PracticeCompletionButton,usePracticeRounds} from './practice-completion-button'
import {SpiderTraceLayer} from '@/components/solfeo-kids/spider-trace-layer'
import {useRef,useState,type PointerEvent} from 'react'
import {useTranslation} from '@/components/language-provider'
import {useLearningMode} from '@/components/learning-mode/store'
import {GardenFrame} from '@/components/solfeo-kids/first-garden'
import {Button} from '@/components/ui/button'
import {advanceTrace} from '@/lib/solfeo/trace-guide'
import {LEDGER_PRACTICE_NOTES,ledgerY,ledgerSteps,lineTrace,noteTrace,ledgerNoteAt} from '@/lib/solfeo/ledger-practice'
import {lessonNote} from '@/lib/solfeo/notes'
import {useNoteDemonstration} from './use-note-demonstration'
import {RhythmHeader} from './rhythm-staff'
import s from './ledger-practice.module.css'

export function LedgerRoutine({routine,onComplete}:{routine:number;onComplete:()=>void}){
 const {locale}=useTranslation(),es=locale==='es',kids=useLearningMode()==='kids'
 const [stage,setStage]=useState(0),[target,setTarget]=useState(0),[drawn,setDrawn]=useState(0),[hint,setHint]=useState('')
 const [reaction,setReaction]=useState<{result:'correct'|'wrong';id:number}>()
 const progress=useRef(0),drag=useRef<number|null>(null),serial=useRef(0)
 const sound=useNoteDemonstration({metronome:false,countInBars:0})
 const [free,setFree]=useState(false),[placed,setPlaced]=useState(false),[position,setPosition]=useState({x:350,step:-2})
 const note=free?ledgerNoteAt(position.step):LEDGER_PRACTICE_NOTES[target]
 const center=free?position.x:350
 const steps=routine===0?[-2,-4]:routine===1?[10,12,14]:ledgerSteps(note.step)
 const done=stage>=steps.length+(routine===2?1:0)
 const drawingHead=routine===2&&stage===steps.length
 const points=drawingHead?noteTrace(ledgerY(note.step),center):lineTrace(ledgerY(steps[Math.min(stage,steps.length-1)]),center)
 const titles=es?['Traza las líneas adicionales inferiores','Traza las líneas adicionales superiores','Escribe notas con líneas adicionales']:['Draw ledger lines below','Draw ledger lines above','Write notes with ledger lines']
 const direction=routine===0||(routine===2&&note.step<0)?(es?'inferior':'below'):(es?'superior':'above')
 const ordinals=es?['Primera','Segunda','Tercera','Cuarta']:['First','Second','Third','Fourth']
 const label=(i:number)=>es?`${ordinals[i]} línea adicional ${direction}`:`${ordinals[i]} ledger line ${direction}`
 const reset=()=>{progress.current=0;drag.current=null;setDrawn(0);setStage(0);setHint('');setReaction(undefined);sound.stop()}
 const {skip,advance:nextNote}=usePracticeRounds(routine===2&&target<LEDGER_PRACTICE_NOTES.length-1?()=>{reset();setTarget(n=>n+1)}:undefined,onComplete)
 const finish=()=>{
  drag.current=null;progress.current=0;setDrawn(0);setStage(n=>n+1);setHint('');setReaction({result:'correct',id:++serial.current})
  if(drawingHead)void sound.play([{pitch:note.pitch,frequency:lessonNote(note.pitch).frequency,beats:1.5,index:0}],{preview:true})
 }
 const advance=(next:number)=>{if(next===points.length-1){finish();return}progress.current=next;setDrawn(next)}
 const pointer=(e:PointerEvent<SVGSVGElement>,start=false)=>{
  if((done&&!(free&&!placed))||(!start&&drag.current!==e.pointerId))return
  const matrix=e.currentTarget.getScreenCTM();if(!matrix)return
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse())
  if(start&&free&&!placed){setPosition({x:Math.max(170,Math.min(560,p.x)),step:Math.max(-5,Math.min(14,Math.round((220-p.y)/10)))});setPlaced(true);return}
  if(start){if(Math.hypot(p.x-points[progress.current].x,p.y-points[progress.current].y)>10){setHint(es?'Empieza en el punto naranja.':'Start at the orange dot.');return}e.currentTarget.setPointerCapture(e.pointerId);drag.current=e.pointerId}
  const next=advanceTrace(points,progress.current,p,9)
  if(next===null){drag.current=null;setHint(es?'Retoma el punto naranja y sigue la guía despacio.':'Return to the orange dot and slowly follow the guide.');setReaction({result:'wrong',id:++serial.current});return}
  setHint('');advance(next)
 }
 const keyboardStroke=()=>{if(drag.current===null&&!done&&(!free||placed))finish()}
 const board=<div className={s.body}>
  {routine===2&&<div className={s.actions}><Button variant={free?'outline':'default'} onClick={()=>{reset();setFree(false)}}>{es?'Secuencia guiada':'Guided sequence'}</Button><Button variant={free?'default':'outline'} onClick={()=>{reset();setFree(true);setPlaced(false)}}>{es?'Escritura libre':'Free writing'}</Button></div>}
  <p>{free?(es?'Toca cualquier línea o espacio para elegir la posición. Después dibuja sus líneas adicionales y la cabeza de la nota siguiendo la guía.':'Tap any line or space to choose a position. Then trace its ledger lines and notehead.'):routine===2?(es?'Sigue la secuencia: dibuja cada línea corta desde el borde del pentagrama hacia afuera; después traza la cabeza de la nota.':'Follow the sequence: draw each short ledger line outward from the staff, then trace the notehead.'):(es?`Traza ${routine===0?'dos':'tres'} líneas cortas, de izquierda a derecha. Empieza por la más cercana al pentagrama y sigue el punto naranja.`:`Draw ${routine===0?'two':'three'} short lines from left to right. Start nearest the staff and follow the orange dot.`)}</p>
  {routine===2&&(!free||placed)&&<h3>{es?`Escribe ${note.label}`:`Write ${note.pitch}`} {!free&&<small>{target+1} / {LEDGER_PRACTICE_NOTES.length}</small>}</h3>}
  {free&&!placed&&<label className={s.freeSelect}>{es?'O elige una nota:':'Or choose a note:'} <select aria-label={es?'Elegir nota libre':'Choose free note'} defaultValue="" onChange={e=>{setPosition({x:350,step:Number(e.target.value)});setPlaced(true)}}><option value="" disabled>{es?'Seleccionar':'Select'}</option>{Array.from({length:20},(_,i)=>ledgerNoteAt(i-5)).map(n=><option key={n.pitch} value={n.step}>{es?n.label:n.pitch}</option>)}</select></label>}
  <p className={s.task}>{free&&!placed?(es?'Elige dónde escribir tu nota':'Choose where to write your note'):done?(es?'¡Trazo completado!':'Drawing complete!'):drawingHead?(es?`Traza la redonda de ${note.label}`:`Trace the whole note ${note.pitch}`):label(stage)}</p>
  {(!free||placed)&&<TraceKeyboardHint es={es}/>}
  <div data-staff-viewport className={s.viewport} tabIndex={0} {...traceKeyboard(!done&&(!free||placed)?keyboardStroke:undefined)} role="region" aria-label={es?'Pentagrama para dibujar; desliza horizontalmente si es necesario':'Drawing staff; scroll horizontally if needed'}>
   <svg data-standard-staff className={s.board} style={{...staffSize(staffDisplayWidth(640,20)),minWidth:staffDisplayWidth(640,20)}} viewBox="0 0 640 365" role="group" aria-label={titles[routine]} onPointerDown={e=>pointer(e,true)} onPointerMove={e=>pointer(e)} onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}} onLostPointerCapture={()=>{drag.current=null}}><SpiderTraceLayer background width={640} height={365}/>
    {[140,160,180,200,220].map(y=><line key={y} x1="30" x2="610" y1={y} y2={y} stroke="currentColor" strokeOpacity=".45" strokeWidth="1.3"/>)}
    <RhythmHeader left={30} top={140} space={20}/>
    {steps.map((step,i)=>i<stage?<g key={step}><line x1={center-36} x2={center+36} y1={ledgerY(step)} y2={ledgerY(step)} stroke="#f58213" strokeWidth="2.5"/><text textAnchor={center>380?'end':'start'} x={center>380?center-50:center+55} y={ledgerY(step)+4} fontSize="12">{label(i)}</text></g>:null)}
    {!done&&(!free||placed)&&<><polyline points={points.map(p=>`${p.x},${p.y}`).join(' ')} fill="none" stroke="#b9a58b" strokeWidth="12" strokeOpacity=".3" strokeLinecap="round"/><polyline points={points.slice(0,drawn+1).map(p=>`${p.x},${p.y}`).join(' ')} fill="none" stroke="#f58213" strokeWidth="3" strokeLinecap="round"/><circle cx={points[drawn].x} cy={points[drawn].y} r="5" fill="#f58213"/></>}
    {routine===2&&done&&<ellipse cx={center} cy={ledgerY(note.step)} rx="16" ry="10" stroke="currentColor" strokeWidth="3" fill="none"/>}
   <SpiderTraceLayer/></svg>
  </div>
  <p role="status">{hint||(done?(es?'Puedes repetir el dibujo o continuar.':'Repeat the drawing or continue.'):(es?'Mantén presionado y arrastra. Puedes levantar el dedo o el mouse y retomar el punto naranja.':'Press and drag. You can lift your finger or mouse and resume at the orange dot.'))}</p>
  <p className={s.detail}>{routine===2&&note.step%2!==0&&(note.step<0||note.step>8)?(es?'Esta nota va en un espacio adicional: la cabeza queda entre las líneas, no atravesada por ellas.':'This note belongs in an additional space: its head sits between the lines.'):(es?'Las líneas adicionales son cortas y mantienen la misma separación que las cinco líneas del pentagrama.':'Ledger lines are short and keep the same spacing as the five staff lines.')}</p>
  <div className={s.actions}>
   {!done&&(!free||placed)&&<Button variant="outline" onKeyDown={traceSpace(keyboardStroke)} onClick={()=>advance(Math.min(points.length-1,progress.current+6))}>{es?'Avanzar trazo con teclado':'Advance trace with keyboard'}</Button>}
   <Button variant="outline" onClick={()=>{reset();if(free)setPlaced(false)}}>{es?'Limpiar dibujo':'Clear drawing'}</Button>
   {free?<Button disabled={!placed||!done} onClick={()=>{reset();setPlaced(false)}}>{es?'Escribir otra nota':'Write another note'}</Button>:<PracticeCompletionButton disabled={!done} onClick={nextNote} onSkip={skip}>{routine===2&&target<LEDGER_PRACTICE_NOTES.length-1?(es?'Siguiente nota':'Next note'):(es?'Continuar':'Continue')} →</PracticeCompletionButton>}
  </div>
 </div>
 return kids?<GardenFrame title={titles[routine]} reaction={reaction} detail={es?'El taller de las líneas adicionales':'Ledger-line workshop'} mascotMessage={es?'Dibuja conmigo: líneas cortitas, un paso a la vez.':'Draw with me: short lines, one step at a time.'}>{board}</GardenFrame>:<section className={s.frame}><h2>{titles[routine]}</h2>{board}</section>
}
function Lower(props:{onComplete:()=>void}){return <LedgerRoutine routine={0} {...props}/>}
function Upper(props:{onComplete:()=>void}){return <LedgerRoutine routine={1} {...props}/>}
function Notes(props:{onComplete:()=>void}){return <LedgerRoutine routine={2} {...props}/>}
export const ledgerPractices=[Lower,Upper,Notes]
