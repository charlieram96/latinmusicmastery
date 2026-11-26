import {conductingRoutes} from './conducting-assessment'
import {advanceTrace,type TracePoint} from './trace-guide'
export type ConductingCandidate={id:string;at:number;distance:number}
export function startConductingTrace(point:TracePoint):ConductingCandidate[]{
 return conductingRoutes.flatMap(r=>{
  const p=r.stroke.points[0],distance=Math.hypot(point.x-p.x,point.y-p.y)
  return distance<=14?[{id:r.id,at:0,distance}]:[]
 })
}
/** Follow every plausible outgoing path until the student's motion disambiguates it.
 * Interpolating pointer samples handles fast mouse/touch motion without skipping corners. */
export function moveConductingTrace(candidates:ConductingCandidate[],from:TracePoint,to:TracePoint){
 const steps=Math.max(1,Math.ceil(Math.hypot(to.x-from.x,to.y-from.y)/5))
 let next=candidates
 for(let i=1;i<=steps;i++){
  const point={x:from.x+(to.x-from.x)*i/steps,y:from.y+(to.y-from.y)*i/steps}
  next=next.flatMap(candidate=>{
   const points=conductingRoutes.find(r=>r.id===candidate.id)!.stroke.points
   const at=advanceTrace(points,candidate.at,point,12)
   if(at===null)return []
   const p=points[at]
   return [{id:candidate.id,at,distance:Math.hypot(point.x-p.x,point.y-p.y)}]
  })
 }
 return next.sort((a,b)=>a.distance-b.distance)
}
export function completedConductingTrace(candidates:ConductingCandidate[]){
 return candidates.find(c=>c.at>=conductingRoutes.find(r=>r.id===c.id)!.stroke.points.length-3)?.id
}
