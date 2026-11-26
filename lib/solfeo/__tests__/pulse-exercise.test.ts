import {describe,it,expect} from 'vitest'
import {gradeSingleOnset} from '@/lib/play-sense/scoring'
import {readFileSync} from 'node:fs'
import {pulseExercise,pulseReferenceSeconds,pulseReturnSeconds} from '../pulse-exercise'
import {generateExpectedTimestamps,getExerciseDuration,getSessionCountInSeconds} from '@/lib/play-sense/exercise-utils'
import type {ScoreDocument} from '@/components/playsense-studio/shared/score-model/types'
const store=JSON.parse(readFileSync('local-artifacts/solfeo-course/studio.json','utf8'))
const score:ScoreDocument=store.sections.find((s:{id:string})=>s.id==='local-solfeo-section-pulse-eight-bars').score

describe('Pulse practice uses the authored score clock',()=>{
 it('keeps eight measures but only grades 24 claps after two reference measures',()=>{
  const ex=pulseExercise(score)
  expect(ex.measures).toBe(8);expect(ex.bpm).toBe(80);expect(ex.events).toHaveLength(24)
  expect(ex.events[0].measure).toBe(3);expect(ex.events.at(-1)?.measure).toBe(8)
  expect(ex.events.every(e=>e.expectedPitch===undefined&&e.instrument==='clave')).toBe(true)
  expect(pulseReferenceSeconds(ex)).toBe(6)
  expect(pulseReturnSeconds(ex)).toBe(21)
  expect(getExerciseDuration(ex)).toBe(24)
  expect(getSessionCountInSeconds(ex,0)).toBe(0)
  const hits=generateExpectedTimestamps(ex)
  expect(hits).toHaveLength(24)
  expect(hits[0].timestamp).toBe(6);expect(hits.at(-1)?.timestamp).toBe(23.25)
  expect(gradeSingleOnset(3,.7,hits,new Set(),'beginner')).toBeNull()
  const matched=new Set<number>()
  for(const hit of hits){
   const result=gradeSingleOnset(hit.timestamp+.085,.7,hits,matched,'beginner',.085)
   expect(result?.grade).toBe('perfect')
   expect(result?.offsetMs).toBeCloseTo(0)
   matched.add(result!.eventIndex)
  }
  expect(matched.size).toBe(24)
 })
})
