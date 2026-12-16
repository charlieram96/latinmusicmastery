import { describe, expect, it } from 'vitest'
import { makeDemoExercise } from '../demo-exercises'
import { buildTimingReview } from '../timing-review'
import { computeStats } from '../scoring'
import { practicePlan, practiceExcerpt, timingSpread, summarizePractice, takeHistory, type PracticeTake } from '../practice'
import type { EventResult } from '../types'

const source = makeDemoExercise('piano')
const notes:EventResult[] = [-20,20,null,null].map((offsetMs,i) => ({
  eventIndex:8*i,offsetMs,grade:offsetMs===null?'miss':'perfect',timing:null,onsetEnergy:null
}))
const review = buildTimingReview(source,notes)
const stats = computeStats(notes,0,8)
const plan = practicePlan(source,stats,review)!
const sample:PracticeTake = {id:'a',title:'A',instrument:'piano',at:1,bpm:100,accuracy:90,spread:20,played:2,missed:2,plan}
describe('practice',()=>{
  it('chooses the earliest weak bar and slows it without mutating the song',()=>{
    expect(plan).toMatchObject({measure:3,repeats:4,scale:.75,reason:'pulse'})
    const drill = practiceExcerpt({...source,audioUrl:'original'},plan)
    expect(drill).toMatchObject({measures:1,loopCount:4,bpm:source.bpm*.75})
    expect(drill.events.every(e=>e.measure===1)).toBe(true)
    expect(drill.events.length).toBe(8)
    expect(drill.id).not.toBe(source.id)
    expect(drill.audioUrl).toBeUndefined()
    expect(source.events[16].measure).toBe(3)
  })
  it('preserves the meter and scales the local tempo of a variable grid',()=>{
    const grid={measureStartSec:[0,2,4,7,9],measureStartQN:[0,4,8,11,15],beatQN:[1,1,1,1],secPerQN:[.5,.5,1,.5]}
    const drill=practiceExcerpt({...source,grid},plan)
    expect(drill.grid).toMatchObject({measureStartSec:[0,4],measureStartQN:[0,3]})
    expect(drill.bpm).toBe(45)
  })
  it('excludes misses and never reports consistency for a single strike',()=>{
    expect(timingSpread(review)).toBe(20)
    expect(timingSpread(buildTimingReview(source,notes.slice(1)))).toBeNull()
    expect(practicePlan(source,stats,buildTimingReview(source,[]))).toBeNull()
  })
  it('compares accuracy at the same tempo, groups by instrument and requires three consecutive scores',()=>{
    const takes=[sample,{...sample,at:2,bpm:80},{...sample,at:3,accuracy:95}]
    const groups=summarizePractice([...takes,{...sample,instrument:'conga'}])
    expect(groups).toHaveLength(2)
    expect(groups[1]).toMatchObject({secure:false,delta:5})
    expect(summarizePractice([sample,{...sample,at:2},{...sample,at:3}])[0].secure).toBe(true)
    expect(takeHistory.safeParse([{...sample,accuracy:110}]).success).toBe(false)
  })
})
