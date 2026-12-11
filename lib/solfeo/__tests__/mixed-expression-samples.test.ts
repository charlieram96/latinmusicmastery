import {describe,it,expect} from 'vitest'
import {mixedExpressionSample} from '../mixed-expression-samples'
describe('mixed expression demonstrations',()=>{
 it('keeps six complete four-measure melodies with matching sound and pulse clocks',()=>{
  for(let i=0;i<6;i++){
   const {score}=mixedExpressionSample(i)
   expect(score.pulses).toHaveLength(16)
   expect(score.events).toHaveLength(16)
   score.events.forEach((note,j)=>{
    expect(note.frequency).toBeGreaterThan(0)
    expect(note.start).toBe(score.pulses![j].start)
   })
   const last=score.pulses![15]
   expect(score.duration).toBeCloseTo(last.start+last.beatSeconds!)
  }
 })
 it('demonstrates overlapping terms without inventing fixed differences',()=>{
  expect(mixedExpressionSample(0)).toEqual(mixedExpressionSample(1))
  expect(mixedExpressionSample(0)).toEqual(mixedExpressionSample(3))
  const fade=mixedExpressionSample(0)
  expect(fade.gains[15]).toBeLessThan(fade.gains[0])
  expect(fade.tempos[15]).toBeLessThan(fade.tempos[0])
 })
 it('contrasts gradual and considerable crescendos at the same tempo and duration',()=>{
  const gradual=mixedExpressionSample(4),much=mixedExpressionSample(5)
  expect(gradual.tempos.every(bpm=>bpm===90)).toBe(true)
  expect(gradual.tempos).toEqual(much.tempos)
  expect(gradual.score.duration).toBe(much.score.duration)
  expect(much.gains[15]).toBeGreaterThan(gradual.gains[15])
 })
})
