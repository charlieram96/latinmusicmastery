'use client'
import {useLearningMode} from '@/components/learning-mode/store'
import {ConductingCompanion,ConductingInvitation,SpiderWebBackdrop} from '@/components/solfeo-kids/conducting-companion'
import {useAchievementReturnState} from '@/hooks/use-achievement-return-state'
import {useRef,useState,type PointerEvent} from 'react'
import {conductingRoutes,conductingDots} from '@/lib/solfeo/conducting-assessment'
import {startConductingTrace,moveConductingTrace,completedConductingTrace,type ConductingCandidate} from '@/lib/solfeo/conducting-trace'
import {StrokeArrow} from './conducting-arrows'
import {useBookTranslation} from './use-book-translation'
import {Button} from '@/components/ui/button'
export function ConductingAssessmentBoard({questionId,answer,isGraded,onChange}:{questionId:string;answer:unknown;isGraded:boolean;onChange:(value:string)=>void}){
 const dragOffset=useRef({x:0,y:0})
 const {es}=useBookTranslation(),kids=useLearningMode()==='kids'
 const [companion,setCompanion]=useState({x:200,y:30})
 const [paths,setPaths]=useAchievementReturnState<string[]>(`conducting-draft-shared-lines:${questionId}`,()=>{try{return typeof answer==='string'?JSON.parse(answer):[]}catch{return []}})
 const [route,setRoute]=useState(''),[progress,setProgress]=useState(0),[hint,setHint]=useState(''),[keyboard,setKeyboard]=useState('')
 const gesture=useRef<{candidates:ConductingCandidate[];point:{x:number;y:number};pointer:number}|null>(null)
 const names:Record<string,string>=es?{top:'arriba',bottom:'abajo',left:'izquierda',right:'derecha'}:{top:'top',bottom:'bottom',left:'left',right:'right'}
 const label=(r:typeof conductingRoutes[number])=>`${names[r.from]} → ${names[r.to]}${r.compound?(es?' · tres puntos':' · three dots'):''}`
 const record=(id:string)=>{const end=conductingRoutes.find(r=>r.id===id)?.stroke.points.at(-1)??conductingDots.find(d=>d.id===id);if(end)setCompanion({x:end.x,y:end.y});setPaths(old=>[...old,id]);onChange('');setRoute('');setProgress(0);setHint('')}
 function move(e:PointerEvent<SVGSVGElement>,start=false){
  e.preventDefault()
  if(isGraded)return
  const matrix=e.currentTarget.getScreenCTM();if(!matrix)return
  let point=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse())
  if(start)dragOffset.current=kids&&Math.abs(point.x-companion.x)<=20&&point.y>=companion.y-29&&point.y<=companion.y+13?{x:point.x-companion.x,y:point.y-companion.y}:{x:0,y:0}
  point=new DOMPoint(point.x-dragOffset.current.x,point.y-dragOffset.current.y)
  if(start){
   const dot=conductingDots.find(d=>Math.hypot(point.x-d.x,point.y-d.y)<=8)
   if(dot){record(dot.id);return}
   const candidates=startConductingTrace(point)
   if(!candidates.length){setHint(es?'Inicia en el comienzo de la flecha que elijas.':'Start at the beginning of the arrow you choose.');return}
   gesture.current={candidates,point,pointer:e.pointerId};e.currentTarget.setPointerCapture(e.pointerId)
  }
  const active=gesture.current;if(!active||active.pointer!==e.pointerId)return
  const next=moveConductingTrace(active.candidates,active.point,point)
  if(!next.length){gesture.current=null;setRoute('');setHint(es?'Trazo incompleto: vuelve a recorrer la flecha elegida.':'Incomplete stroke: trace your chosen arrow again.');return}
  active.candidates=next;active.point=point
  setRoute(next[0].id);setProgress(next[0].at);setHint('');setCompanion(conductingRoutes.find(r=>r.id===next[0].id)!.stroke.points[next[0].at])
  const completed=completedConductingTrace(next)
  if(completed){
   record(completed)
   // Keep the same pointer captured so joined gestures can be drawn continuously.
   gesture.current={candidates:startConductingTrace(point),point,pointer:e.pointerId}
  }
 }

 const cancel=()=>{gesture.current=null;setRoute('');setProgress(0)}
 return <div className="space-y-3">
  {kids&&<ConductingInvitation es={es}/>}
  <p>{es?'Desde la perspectiva de tu mano derecha, traza las flechas que correspondan al compás solicitado, en el orden que decidas. Hay rutas en ambos sentidos; no necesitas usarlas todas. Los puntos junto a las líneas verticales se pueden tocar para indicar subdivisiones; no es necesario tocarlos en todos los compases.':'From your own right-hand perspective, trace the arrows for the requested meter in your chosen order. Routes go both ways; you do not need to use them all. Tap the dots beside the vertical lines to indicate subdivisions; not every meter needs them.'}</p>
  <svg viewBox="0 0 400 230" role="group" aria-label={es?'Rutas de marcación sin numeración':'Unnumbered conducting routes'} className="mx-auto max-w-xl rounded-xl border bg-background" style={{width:'100%',height:'auto',touchAction:'none',userSelect:'none',WebkitUserSelect:'none',maxHeight:'none'}} onMouseDown={e=>e.preventDefault()} onDragStart={e=>e.preventDefault()} onPointerDown={e=>move(e,true)} onPointerMove={e=>move(e)} onPointerUp={cancel} onPointerCancel={cancel} onLostPointerCapture={cancel}>
   {kids&&<SpiderWebBackdrop/>}
   {conductingRoutes.map(r=><g key={r.id} opacity={paths.includes(r.id)?1:.25} className={paths.includes(r.id)?'text-primary':''}><polyline points={r.stroke.points.map(p=>`${p.x},${p.y}`).join(' ')} stroke="currentColor" strokeWidth="2" fill="none"/><StrokeArrow stroke={r.stroke}/></g>)}
   {conductingDots.map(dot=><circle key={dot.id} cx={dot.x} cy={dot.y} r="4" fill={paths.includes(dot.id)?'hsl(var(--primary))':'currentColor'} opacity={paths.includes(dot.id)?1:.5} />)}
   {route&&<polyline points={conductingRoutes.find(r=>r.id===route)!.stroke.points.slice(0,progress+1).map(p=>`${p.x},${p.y}`).join(' ')} stroke="hsl(var(--primary))" strokeWidth="4" fill="none"/>}
   {kids&&<ConductingCompanion {...companion}/>}
  </svg>
  <p role="status">{hint||`${paths.length} ${es?'acciones registradas':'actions recorded'}`}</p>
  {paths.length>0&&<p className="text-sm">{es?'Tu recorrido: ':'Your route: '}{paths.map(id=>(conductingRoutes.find(r=>r.id===id)?label(conductingRoutes.find(r=>r.id===id)!):(es?'punto de subdivisión':'subdivision dot'))).join(' / ')}</p>}
  {!isGraded&&<><details><summary className="cursor-pointer text-sm text-primary">{es?'Elegir movimientos con teclado':'Choose movements with the keyboard'}</summary>
   <p className="mt-2 text-sm">{es?'Elige el movimiento, usa Tab para ir a «Añadir movimiento» y pulsa la barra espaciadora para trazarlo.':'Choose a movement, use Tab to reach “Add movement” and press the spacebar to draw it.'}</p>
   <div className="mt-2 flex flex-wrap gap-2"><label className="flex items-center gap-2">{es?'Movimiento':'Movement'}<select className="rounded border bg-background p-2" value={keyboard} onChange={e=>setKeyboard(e.target.value)}><option value="">{es?'Elige una dirección':'Choose a direction'}</option>{conductingRoutes.map(r=><option key={r.id} value={r.id}>{label(r)}</option>)}{conductingDots.map(dot=><option key={dot.id} value={dot.id}>{es?'Punto':'Dot'} {dot.x===185?(es?'izquierdo':'left'):(es?'derecho':'right')} · {dot.y===65?(es?'superior':'upper'):dot.y===110?(es?'central':'middle'):(es?'inferior':'lower')}</option>)}</select></label><Button variant="outline" disabled={!keyboard} onClick={()=>record(keyboard)}>{es?'Añadir movimiento':'Add movement'}</Button></div></details>
  <div className="flex flex-wrap gap-2"><Button variant="outline" disabled={!paths.length} onClick={()=>{setPaths(p=>p.slice(0,-1));onChange('');cancel()}}>{es?'Deshacer trazo':'Undo stroke'}</Button><Button variant="outline" onClick={()=>{setPaths([]);onChange('');cancel();setHint('');setCompanion({x:200,y:30})}}>{es?'Borrar y repetir':'Clear and repeat'}</Button><Button disabled={!paths.length} onClick={()=>onChange(JSON.stringify(paths))}>{es?'Terminar':'Finish'}</Button></div></>}
  {Boolean(answer)&&!isGraded&&<p>{es?'Recorrido entregado. Pulsa Comprobar respuesta para evaluarlo.':'Route submitted. Press Check answer to assess it.'}</p>}
 </div>
}
