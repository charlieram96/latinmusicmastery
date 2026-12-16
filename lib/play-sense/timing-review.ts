import type { AttemptStats, EventResult, ExerciseDefinition, ExerciseEvent } from './types'
import { reachedResults } from './bar-results'
import { computeStats } from './scoring'
import { applyRhythmGrade } from './rhythm-grade'

/** The engine fills the rest of a stopped take with misses. Filter only the
 * review, preserving the grading rubric and original attempt for storage. */
export function reviewTake(exercise: ExerciseDefinition, results: EventResult[], stats: AttemptStats, reached: number | null) {
  if (reached == null || reached >= 1) return { results, stats }
  const played = reachedResults(exercise, results, reached)
  const partial = computeStats(played, stats.extraHits, stats.durationSeconds)
  return { results: played, stats: stats.assessment ? applyRhythmGrade(partial) : partial }
}

export interface TimingNote {
  event: ExerciseEvent
  result: EventResult
}

export interface TimingMeasure {
  measure: number
  pass: number
  notes: TimingNote[]
  misses: number
  ok: number
}

export type TimingReview = ReturnType<typeof buildTimingReview>

/** Only include actual judgments. A demo or in-progress review may have
 * reached just part of a bar. Preserve chord notes and separate each pass. */
export function buildTimingReview(exercise: ExerciseDefinition, results: EventResult[]) {
  const size = exercise.events.length
  const groups = new Map<string, TimingMeasure>()
  for (const result of results) {
    const event = exercise.events[result.eventIndex % size]
    if (!event) continue
    const pass = 1 + Math.floor(result.eventIndex / size)
    const key = `${pass}:${event.measure}`
    let group = groups.get(key)
    if (!group) {
      group = { measure: event.measure, pass, notes: [], misses: 0, ok: 0 }
      groups.set(key, group)
    }
    group.notes.push({ event, result })
    if (result.grade === 'miss') group.misses++
    if (result.grade === 'ok') group.ok++
  }
  const measures = [...groups.values()].sort((a,b) => a.pass - b.pass || a.measure - b.measure)
  // Start with the most missed notes, then the most partial-credit notes.
  // Ties stay in musical order. No new grade or timing threshold is inferred.
  let focus = 0
  measures.forEach((group, i) => {
    group.notes.sort((a,b) => a.event.beat - b.event.beat || a.result.eventIndex - b.result.eventIndex)
    const best = measures[focus]
    if (group.misses > best.misses || (group.misses === best.misses && group.ok > best.ok)) focus = i
  })
  return { measures, focus, repeated: exercise.loopCount > 1 }
}
