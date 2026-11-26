import {describe,it,expect} from 'vitest'
import {conductingRoutes,isConductingAnswer} from '../conducting-assessment'
import {startConductingTrace,moveConductingTrace,completedConductingTrace} from '../conducting-trace'
import {conductingStrokes} from '../meter-workshop'
describe('conducting junctions',()=>{
 it('can trace every offered arrow including both directions at shared starts',()=>{
  for(const r of conductingRoutes){
   let previous=r.stroke.points[0],candidates=startConductingTrace(previous)
   for(let i=16;i<r.stroke.points.length;i+=16){
    const point=r.stroke.points[i];candidates=moveConductingTrace(candidates,previous,point);previous=point
    expect(candidates.some(c=>c.id===r.id),r.id).toBe(true)
   }
   candidates=moveConductingTrace(candidates,previous,r.stroke.points.at(-1)!)
   expect(candidates.find(c=>c.id===r.id)?.at,r.id).toBeGreaterThanOrEqual(r.stroke.points.length-3)
   expect(completedConductingTrace(candidates),r.id).toBe(r.id)
  }
 })
 it.each([3,4])('connects and records a continuous %s/4 without choosing the upward alternative at the junction',(beats)=>{
  const ids=beats===3?['top-bottom','bottom-right','right-top']:['top-bottom','bottom-left','left-right','right-top-four'];const recorded:string[]=[]
  let point=conductingRoutes.find(r=>r.id===ids[0])!.stroke.points[0]
  let candidates=startConductingTrace(point)
  for(const id of ids){
   const route=conductingRoutes.find(r=>r.id===id)!
   for(let i=0;i<route.stroke.points.length;i+=8){const next=route.stroke.points[i];candidates=moveConductingTrace(candidates,point,next);point=next}
   const end=route.stroke.points.at(-1)!;candidates=moveConductingTrace(candidates,point,end);point=end
   recorded.push(completedConductingTrace(candidates)!)
   candidates=startConductingTrace(point)
  }
  expect(recorded).toEqual(ids)
  expect(isConductingAnswer(JSON.stringify(recorded),`${beats}/4`)).toBe(true)
  const strokes=conductingStrokes(beats)
  for(let i=1;i<beats;i++){const a=strokes[i-1].points.at(-1)!,b=strokes[i].points[0];expect(Math.hypot(a.x-b.x,a.y-b.y)).toBeLessThanOrEqual(4)}
 })
})
