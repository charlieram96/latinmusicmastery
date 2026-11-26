import {conductingStrokes} from '../meter-workshop'
import {describe,it,expect} from 'vitest'
import {conductingRoutes,conductingDots,conductingAnswers,isConductingAnswer} from '../conducting-assessment'
import {advanceTrace} from '../trace-guide'
describe('independent conducting assessment',()=>{
 it('returns the fourth 4/4 gesture to the downstroke origin, including the quiz route',()=>{
  const four=conductingStrokes(4)
  expect(four[3].points.at(-1)).toEqual(four[0].points[0])
  expect(conductingRoutes.find(r=>r.id==='right-top-four')!.stroke.points.at(-1)).toEqual(four[0].points[0])
  expect(four[3].points.at(-1)).not.toEqual(conductingStrokes(2)[1].points.at(-1))
 })
 it('accepts exactly the ordered directions for all four meters',()=>{
  for(const [meter,routes] of Object.entries(conductingAnswers)){
   expect(isConductingAnswer(JSON.stringify(routes),meter)).toBe(true)
   expect(isConductingAnswer(JSON.stringify([...routes].reverse()),meter)).toBe(false)
   expect(isConductingAnswer(JSON.stringify(routes.slice(1)),meter)).toBe(false)
   expect(isConductingAnswer(JSON.stringify([...routes,routes[0]]),meter)).toBe(false)
  }
 })
 it('rejects a mirrored 3/4 and distinguishes subdivided 6/8 from 2/4',()=>{
  expect(isConductingAnswer(JSON.stringify(['top-bottom','bottom-left-three','left-top-three']),'3/4')).toBe(false)
  expect(isConductingAnswer(JSON.stringify(conductingAnswers['2/4']),'6/8')).toBe(false)
  expect(isConductingAnswer('3/4','3/4')).toBe(false)
  expect(isConductingAnswer(JSON.stringify(['top-bottom','bottom-right-four','reverse-left-right','left-top-four']),'4/4')).toBe(false)
  expect(isConductingAnswer(JSON.stringify(['top-bottom','bottom-left','left-top-four']),'3/4')).toBe(false)
 })
 it('requires all six dots for 6/8 on the shared two-beat lines',()=>{
  const moves=['top-bottom','bottom-top'];const dots=conductingDots.map(d=>d.id)
  expect(isConductingAnswer(JSON.stringify([...moves,...dots]),'6/8')).toBe(true)
  expect(isConductingAnswer(JSON.stringify([...moves,...dots.slice(1)]),'6/8')).toBe(false)
  expect(isConductingAnswer(JSON.stringify([...moves,...dots]),'2/4')).toBe(false)
  expect(isConductingAnswer(JSON.stringify([...moves,...dots.slice(1),dots[1]]),'6/8')).toBe(false)
 })
 it('offers both directions between all positions and continuous trace paths',()=>{
  expect(conductingRoutes).toHaveLength(22)
  for(const r of conductingRoutes){
   if(!r.compound)expect(conductingRoutes.some(other=>other.from===r.to&&other.to===r.from&&!other.compound)).toBe(true)
   let at=0
   for(let i=0;i<r.stroke.points.length;i+=8){const next=advanceTrace(r.stroke.points,at,r.stroke.points[i],14);expect(next).not.toBeNull();at=next!}
  }
 })
})

it('accepts both rightward 3/4 variants, retaining the required three directions',()=>{
 for(const outward of ['bottom-right','bottom-right-four'])
  for(const upward of ['right-top','right-top-four'])
   expect(isConductingAnswer(JSON.stringify(['top-bottom',outward,upward]),'3/4')).toBe(true)
 expect(isConductingAnswer(JSON.stringify(['top-bottom','bottom-right-four','right-top-four']),'3')).toBe(true)
 for(const invalid of [
  ['top-bottom','bottom-left-three','left-top-three'],
  ['top-bottom','bottom-right-four','reverse-right-top-four'],
  ['top-bottom','bottom-right-four','right-top-four','top-bottom'],
 ])expect(isConductingAnswer(JSON.stringify(invalid),'3/4')).toBe(false)
 expect(isConductingAnswer(JSON.stringify(['top-bottom','bottom-right-four','right-top-four']),'4/4')).toBe(false)
})
