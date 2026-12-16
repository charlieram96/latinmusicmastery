import { describe, expect, it } from 'vitest'
import { makeDemoExercise } from '../demo-exercises'
import { buildTimingReview, reviewTake } from '../timing-review'
import { computeStats } from '../scoring'
import { applyRhythmGrade } from '../rhythm-grade'
import type { EventResult } from '../types'

const phrase = makeDemoExercise('piano')
const result = (eventIndex: number, grade: EventResult['grade'] = 'perfect'): EventResult =>
  ({ eventIndex, grade, timing: grade === 'miss' ? null : 'on_time', offsetMs: grade === 'miss' ? null : 0, onsetEnergy: null })

describe('timing review', () => {
  it('keeps passes distinct and jumps to the pass and measure with the most misses', () => {
    const take = [result(0, 'miss'), result(8), result(32, 'miss'), result(33, 'miss'), result(34)]
    const review = buildTimingReview(phrase, take)
    expect(review.measures.map(m => [m.pass, m.measure, m.misses])).toEqual([[1,1,1],[1,2,0],[2,1,2]])
    expect(review.focus).toBe(2)
    expect(review.measures[2].notes[2].event.expectedPitch).toBe(67)
  })
  it('shows simultaneous notes in a stable order even for an unsorted score', () => {
    const events = [phrase.events[3], phrase.events[0], { ...phrase.events[1], beat: 1 }]
    const take = [result(2), result(0, 'ok'), result(1)]
    const { measures } = buildTimingReview({ ...phrase, events }, take)
    expect(measures[0].notes.map(n => n.result.eventIndex)).toEqual([1,2,0])
    expect(take.map(r => r.eventIndex)).toEqual([2,0,1])
  })
  it('breaks ties with partial credit then musical order and skips ungraded measures', () => {
    const review = buildTimingReview(phrase, [result(24, 'ok'), result(16, 'ok'), result(0)])
    expect(review.measures.map(m => m.measure)).toEqual([1,3,4])
    expect(review.focus).toBe(1)
    expect(buildTimingReview(phrase, []).measures).toEqual([])
  })
  it('filters unreached notes for a stopped take without changing the stored results or rubric', () => {
    const take = [result(0, 'ok'), result(1, 'miss'), result(2, 'miss')]
    const stats = applyRhythmGrade(computeStats(take, 0, .2))
    const partial = reviewTake(phrase, take, stats, .2 / 38.4)
    expect(partial.results).toEqual([take[0]])
    expect(partial.stats.accuracy).toBe(75)
    expect(stats.accuracy).toBe(25)
    expect(reviewTake(phrase, take, stats, null).stats).toBe(stats)
    expect(reviewTake(phrase, take, stats, 1).results).toBe(take)
  })
  it('excludes rejected strikes from average timing and recent timing, keeping credit intact', () => {
    const take: EventResult[] = [
      { ...result(0, 'good'), offsetMs: -68, timing: 'early' },
      { ...result(1, 'miss'), offsetMs: 43, timing: 'late', surfaceCorrect: false },
      { ...result(2, 'miss'), offsetMs: -43, timing: 'early', pitchCorrect: false },
      { ...result(3, 'miss'), offsetMs: 0, timing: 'on_time', pitchCorrect: false },
    ]
    expect(computeStats(take, 0, 1)).toMatchObject({ avgOffsetMs: -68, tempoDriftMs: -68, accuracy: 25, missCount: 3 })
    expect(computeStats(take.slice(1), 0, 1)).toMatchObject({ avgOffsetMs: 0, tempoDriftMs: 0 })
  })
})
