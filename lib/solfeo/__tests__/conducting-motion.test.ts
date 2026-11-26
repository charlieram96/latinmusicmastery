import {describe,it,expect} from 'vitest'
import {conductingPosition} from '../conducting-motion'
import {conductingStrokes} from '../meter-workshop'
describe('audio-clock conducting hand',()=>{
 it.each([2,3,4])('arrives at every numbered %s-beat point exactly on its click',beats=>{
  const paths=conductingStrokes(beats).map(s=>s.points)
  for(let click=0;click<beats*4;click++){
   expect(conductingPosition(paths,click)).toEqual(paths[click%beats].at(-1))
   const before=conductingPosition(paths,click-.00001),target=paths[click%beats].at(-1)!
   expect(Math.hypot(before.x-target.x,before.y-target.y)).toBeLessThan(.01)
  }
  expect(conductingPosition(paths,null)).toEqual(paths[0][0])
 })
 it('starts the binary preparation on the left downward line',()=>{
  const paths=conductingStrokes(2).map(s=>s.points)
  expect(conductingPosition(paths,null)).toEqual(paths[0][0])
  expect(conductingPosition(paths,-2)).toEqual(paths[0][0])
  expect(conductingPosition(paths,-.5).x).toBe(paths[0][0].x)
 })
 it('keeps compound main clicks at bottom and top, with three travel subdivisions',()=>{
  const paths=conductingStrokes(2).map(s=>s.points)
  expect(conductingPosition(paths,null,true)).toEqual(paths[0][0])
  expect(conductingPosition(paths,-2,true)).toEqual(paths[0][0])
  expect(conductingPosition(paths,-.5,true).x).toBe(paths[0][0].x)
  expect(conductingPosition(paths,0,true)).toEqual(paths[0].at(-1))
  expect(conductingPosition(paths,1,true)).toEqual(paths[1].at(-1))
  expect(conductingPosition(paths,1/3,true).y).toBeGreaterThan(conductingPosition(paths,2/3,true).y)
  expect(conductingPosition(paths,1+1/3,true).y).toBeLessThan(conductingPosition(paths,1+2/3,true).y)
 })
 it('honors reduced motion and the final preparation beat',()=>{
  const paths=conductingStrokes(3).map(s=>s.points)
  expect(conductingPosition(paths,-2)).toEqual(paths[0][0])
  expect(conductingPosition(paths,.7,false,true)).toEqual(paths[0].at(-1))
 })
})
