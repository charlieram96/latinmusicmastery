'use client'
import {TraceKeyboardHint,traceKeyboard,traceSpace} from './trace-keyboard'
import {PracticeCompletionButton,usePracticeSegments} from './practice-completion-button'
import {SpiderTraceLayer} from '@/components/solfeo-kids/spider-trace-layer'
import {useEffect,useRef,useState,type PointerEvent} from 'react'
import {useTranslation} from '@/components/language-provider'
import {useLearningMode} from '@/components/learning-mode/store'
import {GardenFrame} from '@/components/solfeo-kids/first-garden'
import {Button} from '@/components/ui/button'
import {TREBLE_CLEF_PATH} from './treble-clef-path'
import {advanceTrace,type TracePoint} from '@/lib/solfeo/trace-guide'
import {lessonNote} from '@/lib/solfeo/notes'
import {useNoteDemonstration} from './use-note-demonstration'
import s from './clef-practice.module.css'

const traceRounds=3
const traceSpacing=220
function ClefRoutine({routine,onComplete}:{routine:number;onComplete:()=>void}){
 const {locale}=useTranslation(),es=locale==='es',kids=useLearningMode()==='kids'
 const path=useRef<SVGPathElement>(null),samples=useRef<TracePoint[]>([]),progress=useRef(0),drag=useRef(false)
 const [drawn,setDrawn]=useState(0),[dots,setDots]=useState(0),[count,setCount]=useState(0),[hint,setHint]=useState('')
 const [reaction,setReaction]=useState<{result:'correct'|'wrong';id:number}>()
 const sound=useNoteDemonstration({metronome:false,countInBars:0})
 const titles=es?['Traza la clave de Sol','Coloca las referencias de Sol','Recorre las notas del pentagrama']:['Trace the treble clef','Place the G references','Follow the notes on the staff']
 useEffect(()=>{const p=path.current;if(!p)return;const length=p.getTotalLength();samples.current=Array.from({length:Math.ceil(length)+1},(_,i)=>p.getPointAtLength(Math.min(i,length)))},[])
 const done=routine===0?drawn>=samples.current.length-1&&drawn>0&&dots===2:routine===1?count===3:count===17
 const round=count+1
 const clearStroke=()=>{progress.current=0;drag.current=false;setDrawn(0);setDots(0);setHint('');setReaction(undefined)}
 const nextGroup=routine===0?(round<traceRounds?round:undefined):routine!==2?undefined:count<5?5:count<9?9:undefined
 const route=usePracticeSegments(count,nextGroup,to=>{
  sound.stop()
  if(routine===0)clearStroke()
  setCount(to)
  setHint('')
 },onComplete)
 const reminder=routine===0&&round<traceRounds
  ?(es?'Si pasas por alto este trazo, seguirás con el siguiente.':'If you skip this tracing, you will continue with the next one.')
  :routine!==2?undefined:nextGroup===5
  ?(es?'Si pasas por alto las líneas, seguirás con los espacios.':'Skip the lines to practise the spaces next.')
  :nextGroup===9
   ?(es?'Si pasas por alto los espacios, seguirás con la escala de Do4 a Do5.':'Skip the spaces to practise the scale from C4 to C5 next.')
   :(es?'La escala es la última rutina de este ejercicio.':'The scale is the last routine in this exercise.')
 const reset=()=>{
  if(routine!==0 || done){route.reset();setCount(0)}
  clearStroke()
  sound.stop()
 }
 const placeDot=(i:number)=>{
  if(i!==dots)return
  if(i===1 && round<traceRounds){
   clearStroke()
   setCount(round)
   setHint(es?'Trazo completado. Sigue con la siguiente clave.':'Trace complete. Move to the next clef.')
  }else setDots(i+1)
 }
 const pointer=(e:PointerEvent<SVGSVGElement>,start=false)=>{
  if(routine!==0||dots>0||(!start&&!drag.current)||e.isPrimary===false)return
  const matrix=e.currentTarget.getScreenCTM();if(!matrix)return
  const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse())
  const p={x:point.x-count*traceSpacing,y:point.y}
  if(start){if(Math.hypot(p.x-(samples.current[progress.current]?.x??268),p.y-(samples.current[progress.current]?.y??240))>14)return;e.currentTarget.setPointerCapture(e.pointerId);drag.current=true}
  const next=advanceTrace(samples.current,progress.current,p)
  if(next===null){drag.current=false;setReaction({result:'wrong',id:Date.now()});setHint(es?'Vuelve al punto naranja y continúa por la guía.':'Return to the orange dot and follow the guide.');return}
  if(next===samples.current.length-1&&progress.current!==next)setReaction({result:'correct',id:Date.now()});progress.current=next;setDrawn(next);setHint('')
 }
 const traceDone=drawn>0&&drawn>=samples.current.length-1
 const keyboardStroke=()=>{
  if(drag.current||done||routine!==0)return
  if(traceDone){placeDot(dots);return}
  const end=samples.current.length-1
  if(end>0){progress.current=end;setDrawn(end);setHint('')}
 }
 const target=samples.current[drawn]??{x:268,y:240}
 const notes=[['E4','Mi4',270],['G4','Sol4',240],['B4','Si4',210],['D5','Re5',180],['F5','Fa5',150],['F4','Fa4',255],['A4','La4',225],['C5','Do5',195],['E5','Mi5',165],['C4','Do4',300],['D4','Re4',285],['E4','Mi4',270],['F4','Fa4',255],['G4','Sol4',240],['A4','La4',225],['B4','Si4',210],['C5','Do5',195]] as const
 const group=count<5?notes.slice(0,5):count<9?notes.slice(5,9):notes.slice(9)
 const offset=count<5?0:count<9?5:9
 const play=(name:string)=>void sound.play([{pitch:name,frequency:lessonNote(name).frequency,beats:1,index:0}],{preview:true})
 const board=<div className={s.body}>
  {routine===0&&<strong aria-live="polite">{es?`Trazo ${round} de ${traceRounds}`:`Tracing ${round} of ${traceRounds}`}</strong>}
  <p>{routine===0?(es?'Traza las tres claves de izquierda a derecha. Empieza en el punto naranja y sigue la guía. Al terminar cada clave, toca sus dos puntos de referencia.':'Trace all three clefs from left to right. Start at the orange dot and follow the guide. Tap the two reference dots after each clef.'):routine===1?(es?'Señala la segunda línea; coloca los dos puntos de referencia y luego la nota Sol4 en esa línea. Sigue las zonas naranjas.':'Mark the second line, place its two reference dots, then place G4 on that line. Follow the orange areas.'):(es?'Toca y nombra las notas de izquierda a derecha: primero las líneas, después los espacios y finalmente de Do4 a Do5. La siguiente nota está señalada.':'Tap and name notes from left to right: lines, spaces, then C4 to C5. The next note is highlighted.')}</p>
  {routine===0&&<TraceKeyboardHint es={es}/>}
  <svg {...traceKeyboard(routine===0&&!done?keyboardStroke:undefined)} role="group" className={s.board} viewBox={routine===0?'138 80 700 270':'100 80 700 270'} aria-label={titles[routine]} onPointerDown={e=>pointer(e,true)} onPointerMove={e=>pointer(e)} onPointerUp={()=>{drag.current=false}} onPointerCancel={()=>{drag.current=false}}><SpiderTraceLayer background width={routine===0?838:800} height={350}/>
   {[150,180,210,240,270].map(y=><line key={y} x1={routine===0?158:120} x2={routine===0?818:780} y1={y} y2={y} stroke={routine===1&&y===240&&count>0?'#f58213':'currentColor'} strokeWidth="1.5"/>)}
   {routine!==0?<path d={TREBLE_CLEF_PATH} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>:
    Array.from({length:traceRounds},(_,index)=>{
     const current=index===count
     const completed=index<count && !route.omitted.has(index)
     return <g key={index} transform={'translate('+index*traceSpacing+' 0)'} data-clef-trace={index+1}
       data-complete={completed || (current && done)} aria-current={current?'step':undefined}>
       <path d="M378 150V270" stroke="currentColor" strokeWidth={index===traceRounds-1?4:1.5}/>
       {index===traceRounds-1&&<path d="M371 150V270" stroke="currentColor" strokeWidth="1.5"/>}
       <path ref={index===0?path:undefined} d={TREBLE_CLEF_PATH} fill="none" stroke="currentColor"
         strokeOpacity={current ? .3 : .16} strokeWidth="18" strokeLinecap="round"/>
       {(current||completed)&&<path d={TREBLE_CLEF_PATH} fill="none" stroke="#f58213" strokeWidth="4"
         strokeDasharray={current?drawn+' 2000':undefined} strokeLinecap="round"/>}
       {current&&!traceDone&&<circle cx={target.x} cy={target.y} r="7" fill="#f58213"/>}
       {completed&&[225,255].map(y=><circle key={y} cx="324" cy={y} r="4" fill="#f58213"/>)}
       {current&&traceDone&&[225,255].map((y,i)=>
        <g key={y} role="button" tabIndex={0} aria-label={es?'Colocar punto '+(i+1):'Place dot '+(i+1)}
          onClick={()=>placeDot(i)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();placeDot(i)}}}>
          <rect x="280" y={i===0?158:240} width="88" height="82" fill="transparent"/>
          <circle cx="324" cy={y} r="14" fill="transparent" stroke="#f58213" strokeDasharray="3 3"/>
          <circle cx="324" cy={y} r="4" fill={dots>i?'#f58213':'transparent'}/>
        </g>)}
     </g>
    })}
   {routine===1&&<><g role="button" tabIndex={0} aria-label={es?'Señalar segunda línea':'Mark second line'} onClick={()=>{if(count===0)setCount(1)}} onKeyDown={e=>{if(e.key==='Enter'&&count===0)setCount(1)}}><rect x="360" y="228" width="380" height="24" fill={count===0?'#ff9b2333':'transparent'} /></g>{count>=1&&<g role="button" tabIndex={0} aria-label={es?'Colocar puntos de referencia':'Place reference dots'} onClick={()=>{if(count===1)setCount(2)}} onKeyDown={e=>{if(e.key==='Enter'&&count===1)setCount(2)}}><rect x="305" y="208" width="40" height="65" fill="transparent"/>{[225,255].map(y=><circle key={y} cx="324" cy={y} r="7" fill={count>=2?'#f58213':'#d9cfbf'}/>)}</g>}{count>=2&&<g role="button" tabIndex={0} aria-label={es?'Colocar Sol4':'Place G4'} onClick={()=>{setCount(3);play('G4')}} onKeyDown={e=>{if(e.key==='Enter'){setCount(3);play('G4')}}}><circle cx="550" cy="240" r="22" fill="transparent"/><ellipse cx="550" cy="240" rx="15" ry="10" fill={count>=3?'#f58213':'#ff9b2333'} transform="rotate(-20 550 240)"/></g>}</>}
   {routine===2&&group.map(([pitch,label,y],i)=><g key={`${offset}-${pitch}`} role="button" tabIndex={0} aria-label={`${es?label:pitch}`} onClick={()=>{if(offset+i===count){play(pitch);setCount(n=>n+1)}}} onKeyDown={e=>{if((e.key==='Enter'||e.key===' ')&&offset+i===count){e.preventDefault();play(pitch);setCount(n=>n+1)}}}><rect x={363+i*48} y={y-20} width="40" height={355-y} fill="transparent"/>{y===300&&<line x1={365+i*48} x2={401+i*48} y1={300} y2={300} stroke="currentColor"/>}<circle cx={383+i*48} cy={y} r="19" fill={offset+i===count?'#ff9b2344':'transparent'}/><ellipse cx={383+i*48} cy={y} rx="10" ry="7" fill={offset+i<count?'#f58213':'currentColor'} transform={`rotate(-20 ${383+i*48} ${y})`}/><text x={383+i*48} y="333" textAnchor="middle" fontSize="12">{es?label:pitch}</text></g>)}
  <SpiderTraceLayer/></svg>
  <p role="status">{hint||(routine===2&&route.omitted.size>0
   ?`${done?(es?'Fin del recorrido':'End of sequence'):count<9?(es?'Espacios':'Spaces'):(es?'Escala':'Scale')} · ${route.performed} / 17 ${es?'notas practicadas':'notes practised'}`
   :done&&routine===0&&route.omitted.size?(es?'Fin del recorrido. Claves practicadas: ':'End of sequence. Clefs practised: ')+(route.performed+1)+' / 3'
   :done?(es?'Rutina completada. Puedes repetirla a tu ritmo.':'Routine complete. Repeat at your own pace.'):(routine===0?`${Math.round(drawn/Math.max(1,samples.current.length-1)*100)}%`:routine===2?`${count} / 17`:''))}</p>
  {routine<2&&<p className={s.caption}>{es?'Los dos puntos son guías de la segunda línea; no forman parte de la clave de Sol convencional.':'The two dots guide you to the second line; they are not part of the conventional treble clef.'}</p>}
  <div className={s.actions}>
   {routine===0&&!traceDone&&<Button variant="outline" onKeyDown={traceSpace(keyboardStroke)} onClick={()=>{const n=Math.min(samples.current.length-1,progress.current+20);progress.current=n;setHint('');setDrawn(n)}}>{es?'Avanzar trazo con teclado':'Advance trace with keyboard'}</Button>}
   {routine===1&&count<3&&<Button onClick={()=>{setCount(n=>n+1);if(count===2)play('G4')}}>{(es?['Señalar segunda línea','Colocar los dos puntos','Colocar y escuchar Sol4']:['Mark second line','Place the two dots','Place and hear G4'])[count]}</Button>}
   <Button variant="outline" onClick={reset}>{es?'Limpiar y repetir':'Clear and repeat'}</Button><PracticeCompletionButton disabled={!done} onClick={route.finish} onSkip={route.skip} reminder={reminder}>{es?'Continuar':'Continue'} →</PracticeCompletionButton>
  </div>
 </div>
 return kids?<GardenFrame reaction={reaction} title={titles[routine]} detail={es?'El taller de la clave de Sol':'Treble clef workshop'} mascotMessage={es?'Sigue la guía paso a paso. ¡Practiquemos juntos!':'Follow the guide step by step. Let’s practice together!'}>{board}</GardenFrame>:<section className={s.frame}><h2>{titles[routine]}</h2>{board}</section>
}
function Trace(props:{onComplete:()=>void}){return <ClefRoutine routine={0} {...props}/>}
function References(props:{onComplete:()=>void}){return <ClefRoutine routine={1} {...props}/>}
function Notes(props:{onComplete:()=>void}){return <ClefRoutine routine={2} {...props}/>}
export const clefPractices=[Trace,References,Notes]
