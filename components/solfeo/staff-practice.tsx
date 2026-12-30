'use client'
import {TraceKeyboardHint,traceKeyboard,traceSpace} from './trace-keyboard'
import {useState} from 'react'
import { HumanVoicePlaceholder } from './human-voice-placeholder'
import {Spider} from '@/components/course/illustrations/garden'

import { useAchievementReturnState } from '@/hooks/use-achievement-return-state'
import {useTranslation} from '@/components/language-provider'
import {useLearningMode} from '@/components/learning-mode/store'
import {GardenFrame} from '@/components/solfeo-kids/first-garden'
import {Button} from '@/components/ui/button'
import s from './staff-practice.module.css'

const lineOrder=[0,2,4,1,3]
const colors=['#e96c71','#59ae83','#6d9ed8','#bc8bda']
export function StaffPractice({onComplete}:{onComplete:()=>void}){
 const [spiderX,setSpiderX]=useState(0)
 const {locale}=useTranslation(),es=locale==='es',kids=useLearningMode()==='kids'
 const [step,setStep]=useAchievementReturnState('staff-practice:step',0),[drawn,setDrawn]=useAchievementReturnState('staff-practice:drawn',0)
 const [marked,setMarked]=useAchievementReturnState<number[]>('staff-practice:marked',[]),[painted,setPainted]=useAchievementReturnState<number[]>('staff-practice:painted',[])
 const titles=es?['Dibuja las cinco líneas','Señala las líneas','Colorea los cuatro espacios']:['Draw the five lines','Mark the lines','Color the four spaces']
 const instructions=es?[
  'Traza cada línea de izquierda a derecha con el dedo o el ratón. También puedes pulsar «Dibujar línea». Empieza abajo y cuenta hasta cinco.',
  'Toca las líneas 1, 3 y 5; después, las líneas 2 y 4. Solo se ilumina la siguiente línea de ese orden y aparece su número. Cuenta de abajo hacia arriba para encontrarla.',
  'Toca cada espacio para colorearlo: 1 rojo, 2 verde, 3 azul y 4 violeta. Observa cómo cada espacio queda entre dos líneas.'
 ]:[
  'Trace each line from left to right with your finger or mouse. You can also press “Draw line”. Start at the bottom and count to five.',
  'Tap lines 1, 3 and 5; then lines 2 and 4. Only the next line in that order lights up and reveals its number. Count from bottom to top to find it.',
  'Tap each space to color it: 1 red, 2 green, 3 blue and 4 purple. Notice how each space lies between two lines.'
 ]
 const reset=()=>{setDrawn(0);setMarked([]);setPainted([]);setStep(0)}
 const toggle=(n:number)=>setMarked(v=>lineOrder[v.length]===n?[...v,n]:v)
 const draw=()=>{setSpiderX(0);setDrawn(n=>Math.min(5,n+1))}
 const guidance=<p>{es?'Practica a tu ritmo. Puedes volver a dibujar y colorear las veces que quieras.':'Practice at your own pace. Draw and color again as often as you like.'}</p>
 const steps=<div className={s.steps} aria-label={es?'Rutinas de práctica':'Practice routines'}>{titles.map((title,i)=><button key={title} aria-current={step===i?'step':undefined} onClick={()=>setStep(i)}><span>{i+1}</span> {title}</button>)}</div>
 const actions=<div className={s.actions}><Button variant="outline" disabled={step===0} onClick={()=>setStep(n=>n-1)}>← {es?'Rutina anterior':'Previous routine'}</Button><span>{es?'Rutina':'Routine'} {step+1} / {titles.length}</span><Button onClick={()=>step<2?setStep(n=>n+1):onComplete()}>{step<2?(es?'Siguiente rutina':'Next routine'):(es?'Terminar práctica e ir al quiz':'Finish practice and open quiz')} →</Button></div>
 const board=<div className={s.practice}>

  <h3>{titles[step]}</h3><p>{instructions[step]}</p>
  {step===0&&<TraceKeyboardHint es={es}/>}
  <div {...traceKeyboard(step===0&&drawn<5?draw:undefined)} className={s.board} aria-label={es?'Pentagrama de práctica':'Practice staff'}>
   {step===2&&Array.from({length:4},(_,i)=><button key={`space-${i}`} className={s.space} style={{bottom:`${18+i*16}%`,background:painted.includes(i)?colors[i]:'transparent'}} aria-label={es?`Colorear espacio ${i+1}`:`Color space ${i+1}`} aria-pressed={painted.includes(i)} onClick={()=>setPainted(v=>v.includes(i)?v:[...v,i])}><span>{i+1}</span></button>)}
   {Array.from({length:5},(_,i)=><div key={i} className={s.lineRow} style={{bottom:`${18+i*16}%`}}>
    {(step!==1||marked.includes(i))&&<span className={s.number}>{i+1}</span>}
    {step===1?<button className={s.lineButton} aria-label={es?`Señalar línea ${i+1}`:`Mark line ${i+1}`} aria-pressed={marked.includes(i)} onClick={()=>toggle(i)}><i data-marked={marked.includes(i)}/></button>:<i className={s.line} data-visible={step!==0||i<drawn}/>}
   </div>)}
   {step===0&&drawn<5&&<div className={s.trace} style={{bottom:`calc(${18+drawn*16}% - 20px)`}} aria-hidden="true" onPointerDown={e=>{if(e.clientX-e.currentTarget.getBoundingClientRect().left>e.currentTarget.clientWidth*.2)return;e.currentTarget.setPointerCapture(e.pointerId);e.currentTarget.dataset.tracing='true'}} onPointerMove={e=>{if(kids&&e.currentTarget.dataset.tracing==='true')setSpiderX(Math.max(0,Math.min(e.currentTarget.clientWidth-32,e.clientX-e.currentTarget.getBoundingClientRect().left)))}} onPointerUp={e=>{const target=e.currentTarget;if(target.dataset.tracing==='true'&&e.clientX-target.getBoundingClientRect().left>target.clientWidth*.8)draw();delete target.dataset.tracing}} onPointerCancel={e=>{delete e.currentTarget.dataset.tracing}}><span style={kids?{transform:`translateX(${spiderX}px)`,background:'transparent'}:undefined}>{kids?<Spider width="36" height="36"/>:'→'}</span></div>}
  </div>
  <p className={s.status} role="status">{step===0?(es?`${drawn} de 5 líneas dibujadas`:`${drawn} of 5 lines drawn`):step===1?(es?`${marked.length} líneas iluminadas`:`${marked.length} highlighted lines`):(es?`${painted.length} de 4 espacios coloreados`:`${painted.length} of 4 spaces colored`)}</p>
  <div className={s.actions}>{step===0&&<Button onKeyDown={traceSpace(draw)} onClick={draw} disabled={drawn===5}>{es?(drawn===5?'Cinco líneas dibujadas':`Dibujar línea ${drawn+1}`):(drawn===5?'Five lines drawn':`Draw line ${drawn+1}`)}</Button>}<Button variant="outline" onClick={reset}>{es?'Limpiar dibujos':'Clear drawings'}</Button></div>
  {kids&&guidance}

 </div>
 return kids?<GardenFrame scene="routine" tools={actions} title={es?'El taller de las líneas':'The line workshop'} detail={es?'Dibuja, señala y colorea conmigo.':'Draw, mark and color with me.'} mascotMessage={es?'Las líneas y los espacios se cuentan desde abajo. ¡Explora y practica todas las veces que quieras!':'Count lines and spaces from the bottom. Explore and practice as often as you like!'}>{steps}{board}</GardenFrame>:<section data-staff-workshop className={s.frame}><header><small>{es?'PRÁCTICA · PENTAGRAMA, LÍNEAS Y ESPACIOS':'PRACTICE · STAFF, LINES AND SPACES'}</small><h2>{es?'Dibuja, señala y colorea':'Draw, mark and color'}</h2>{guidance}{steps}<HumanVoicePlaceholder/></header>{board}<footer>{actions}</footer></section>
}
