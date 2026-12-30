'use client'
import {TraceKeyboardHint,traceKeyboard,traceSpace} from './trace-keyboard'
import {PracticeCompletionButton} from './practice-completion-button'
import traceLayout from './trace-layout.module.css'
import {useLearningMode} from '@/components/learning-mode/store'
import {ConductingCompanion,ConductingInvitation,SpiderWebBackdrop} from '@/components/solfeo-kids/conducting-companion'
import {StrokeArrow} from './conducting-arrows'
import {useLayoutEffect,useRef,useState,type ReactNode,type PointerEvent} from 'react'
import {advanceTrace} from '@/lib/solfeo/trace-guide'
import type {WritingStroke} from '@/lib/solfeo/rhythm-writing'
import {Button} from '@/components/ui/button'
import {useBookTranslation} from './use-book-translation'
import {staffSize} from '@/lib/solfeo/staff-display'
export function MeterTraceBoard({strokes,children,onFinish,onSkip,height=230,width=400,readingStaff=false,label,onReset,arrows=false,lineCap='round',autoFinish=false,completedColor='currentColor',renderProgress}:{strokes:WritingStroke[];children?:ReactNode;onFinish:()=>void;onSkip?:()=>void;onReset?:()=>void;height?:number;width?:number;readingStaff?:boolean;label:string;arrows?:boolean;lineCap?:'round'|'butt';autoFinish?:boolean;completedColor?:string;renderProgress?:(completedStrokes:number)=>ReactNode}){
 const dragOffset=useRef({x:0,y:0})
 const kids=useLearningMode()==='kids'
 const {es}=useBookTranslation();const [stage,setStage]=useState(0),[at,setAt]=useState(0),[hint,setHint]=useState('');const progress=useRef(0),pointer=useRef<number|null>(null),pendingFinish=useRef(false)
 const current=strokes[stage],done=stage===strokes.length
 const viewport=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{
  const frame=viewport.current
  if(!readingStaff||!frame||!current||!frame.clientWidth)return
  // Reveal the whole next stroke on small screens, never move a stroke mid-drag.
  const xs=current.points.map(p=>p.x)
  const left=Math.min(...xs)-26,right=Math.max(...xs)+26
  if(frame.scrollWidth<=frame.clientWidth)return
  if(stage===0&&current.points[0].x+26<=frame.clientWidth)frame.scrollLeft=0
  else if(right-left>frame.clientWidth)frame.scrollLeft=current.points[0].x-45
  else if(left<frame.scrollLeft||right>frame.scrollLeft+frame.clientWidth)frame.scrollLeft=left-24
 },[readingStaff,stage,current])
 const advance=(n:number,deferFinish=false)=>{if(!current)return;if(n>=current.points.length-1){pointer.current=null;progress.current=0;setAt(0);setStage(v=>v+1);if(autoFinish&&stage+1===strokes.length){if(deferFinish)pendingFinish.current=true;else onFinish()}}else{progress.current=n;setAt(n)}}
 const release=()=>{
  // On a phone a tie may span more than one viewport. Let the student
  // lift the finger, bring the anchor back into view and resume there.
  const frame=viewport.current
  const point=current?.points[progress.current]
  if(pointer.current!==null&&frame&&point&&frame.scrollWidth>frame.clientWidth){
   if(point.x>frame.scrollLeft+frame.clientWidth-36)frame.scrollLeft=point.x-45
   else if(point.x<frame.scrollLeft+36)frame.scrollLeft=point.x-frame.clientWidth+45
  }
  pointer.current=null;if(pendingFinish.current){pendingFinish.current=false;onFinish()}}
 function move(e:PointerEvent<SVGSVGElement>,start=false){
  if(!current||(!start&&pointer.current!==e.pointerId))return
  const matrix=e.currentTarget.getScreenCTM();if(!matrix)return;let p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse())
  const anchor=current.points[progress.current]
  if(start)dragOffset.current=kids&&Math.abs(p.x-anchor.x)<=20&&p.y>=anchor.y-29&&p.y<=anchor.y+13?{x:p.x-anchor.x,y:p.y-anchor.y}:{x:0,y:0}
  p=new DOMPoint(p.x-dragOffset.current.x,p.y-dragOffset.current.y)
  if(start){if(Math.hypot(p.x-current.points[progress.current].x,p.y-current.points[progress.current].y)>15){setHint(es?'Comienza en el punto naranja.':'Start at the orange dot.');return}e.preventDefault();pointer.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId)}
  const next=advanceTrace(current.points,progress.current,p,15)
  if(next===null){pointer.current=null;setHint(es?'Retoma desde el punto naranja, sin saltar el recorrido.':'Resume at the orange dot without skipping the path.');return}setHint('');advance(next,true)
 }
 const keyboardStroke=()=>{
  if(!current||pointer.current!==null||pendingFinish.current)return
  setHint('');advance(current.points.length-1)
 }
 const drawing= <svg {...traceKeyboard(done?undefined:keyboardStroke)} data-standard-staff={readingStaff||undefined} viewBox={`0 0 ${width} ${height}`} style={{touchAction:readingStaff?'pan-x pan-y':'none',userSelect:'none',WebkitUserSelect:'none',width:'100%',height:'auto',maxHeight:'none',maxWidth:width>400?width:undefined,...(readingStaff?staffSize(width):{})}} className={`meter-trace mx-auto max-w-xl rounded-xl bg-background ${readingStaff?'inset-ring inset-ring-border':'border'}`} role="group" aria-label={label} onMouseDown={e=>e.preventDefault()} onDragStart={e=>e.preventDefault()} onPointerDown={e=>move(e,true)} onPointerMove={e=>move(e)} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
 {kids&&<SpiderWebBackdrop width={width} height={height}/>}
 {children}{strokes.map((st,i)=><polyline key={i} points={st.points.map(p=>`${p.x},${p.y}`).join(' ')} fill={st.fill&&i<stage?completedColor:'none'} stroke={i<stage?completedColor:'currentColor'} strokeWidth={st.width} strokeLinecap={lineCap} strokeLinejoin="round" opacity={i<stage?1:readingStaff?.34:.16}/>)}
 {arrows&&strokes.map((st,i)=><g key={i} opacity={i<stage?1:.35}><StrokeArrow stroke={st}/></g>)}
 {current&&<><polyline points={current.points.slice(0,at+1).map(p=>`${p.x},${p.y}`).join(' ')} fill="none" stroke="hsl(var(--primary))" strokeWidth={current.width} strokeLinecap={lineCap}/>{!kids&&<circle cx={current.points[at].x} cy={current.points[at].y} r="5" fill="hsl(var(--primary))"/>}</>}
 {kids&&<ConductingCompanion {...(current?.points[at]??strokes.at(-1)?.points.at(-1)??{x:200,y:30})}/>}
 {renderProgress?.(stage)}
 {readingStaff&&current&&<circle cx={current.points[at].x} cy={current.points[at].y} r={kids?30:20} fill="transparent" style={{touchAction:'none'}}/>}
 </svg>
 return <div className={traceLayout.board} style={width>400||readingStaff?{maxWidth:width}:undefined}>{kids&&<ConductingInvitation es={es}/>}<p className="text-sm">{autoFinish?(es?'Sigue los trazos con mouse o dedo desde el punto naranja. Al completar el dibujo se guarda automáticamente.':'Trace with your mouse or finger from the orange dot. The completed drawing is saved automatically.'):(es?'Sigue los trazos con mouse o dedo. Puedes soltar y retomar; después pulsa Terminar.':'Follow the strokes with your mouse or finger. Release and resume as needed, then press Finish.')}<TraceKeyboardHint es={es}/></p>
 {readingStaff?<div ref={viewport} data-staff-viewport role="region" aria-label={label}>{drawing}</div>:drawing}
 <style>{'.meter-trace{height:auto!important;max-height:none!important}'}</style>
 <p role="status">{hint||`${stage} / ${strokes.length} ${es?'trazos':'strokes'}`}</p>
 <div className={traceLayout.actions}><Button variant="outline" onClick={()=>{pointer.current=null;progress.current=0;setStage(0);setAt(0);setHint('');onReset?.()}}>{es?'Borrar y repetir':'Clear and repeat'}</Button><Button variant="outline" disabled={done} onKeyDown={traceSpace(keyboardStroke)} onClick={()=>advance(Math.min(current.points.length-1,progress.current+24))}>{es?'Avanzar trazo con teclado':'Advance trace with keyboard'}</Button>{!autoFinish&&<PracticeCompletionButton onSkip={onSkip} disabled={!done} onClick={onFinish}>{es?'Terminar':'Finish'}</PracticeCompletionButton>}</div></div>
}
