import { z } from 'zod'
import type { AttemptStats, ExerciseDefinition } from './types'
import type { TimingReview } from './timing-review'

const reasons = ['pulse','timing','aim','space','steady','input'] as const
export type Plan = {
  reason: typeof reasons[number]
  measure: number
  repeats: number
  bpm: number
  scale: number
}

const takeSchema = z.object({
  id: z.string().max(200), title: z.string().max(400), instrument: z.string().max(40),
  at: z.number().nonnegative().max(8640000000000000), bpm: z.number().positive(),
  accuracy: z.number().min(0).max(100), spread: z.number().nonnegative().nullable(),
  played: z.number().int().nonnegative(), missed: z.number().int().nonnegative(),
  location: z.object({ course:z.string(), lesson:z.string(), item:z.string() }).optional(),
  plan: z.object({ reason:z.enum(reasons), measure:z.number().int().positive(), repeats:z.number().int().positive(), bpm:z.number().positive(), scale:z.number().positive() }),
})
export type PracticeTake = z.infer<typeof takeSchema>
export const takeHistory = z.array(takeSchema).max(240)

// An early and a late hit do not cancel out. Use the population standard
// deviation of credited offsets, distinct from the scorer's average bias.
export function timingSpread(review: TimingReview) {
  const offsets = review.measures.flatMap(m => m.notes.flatMap(({result:r}) =>
    r.grade !== 'miss' && r.offsetMs != null && Number.isFinite(r.offsetMs) ? [r.offsetMs] : []))
  if (offsets.length < 2) return null
  const mean = offsets.reduce((sum,x) => sum + x,0) / offsets.length
  return Math.round(Math.sqrt(offsets.reduce((sum,x) => sum + (x - mean) ** 2,0) / offsets.length) * 10) / 10
}

export function practicePlan(exercise: ExerciseDefinition, stats: AttemptStats, review: TimingReview): Plan | null {
  const target = review.measures[review.focus]
  if (!target) return null
  const { measure, notes, misses } = target
  const hits = notes.length - misses
  const offTarget = notes.filter(({result:r}) => r.surfaceCorrect === false || (r.pitchCorrect === false && r.offsetMs != null)).length
  const lessPrecise = notes.filter(({result:r}) => r.grade !== 'miss' && r.grade !== 'perfect' && r.timing && r.timing !== 'on_time').length
  const count = stats.perfectCount + stats.goodCount + stats.okCount + stats.missCount
  const reason = stats.rhythm?.detected === 0 ? 'input'
    : offTarget && offTarget >= misses / 2 ? 'aim'
    : misses > 0 ? 'pulse' : stats.extraHits > count * .08 ? 'space'
    : target.ok || lessPrecise > hits / 4 ? 'timing' : 'steady'
  const [scale, repeats] = reason === 'steady' || reason === 'input' ? [1,2]
    : misses / notes.length >= .25 ? [.75,4] : reason === 'timing' ? [.9,3] : [.85,3]
  const seconds = exercise.grid?.secPerQN[measure - 1]
  return { reason, measure, scale, repeats, bpm: Math.max(1,Math.round((seconds ? 60 / seconds : exercise.bpm) * scale)) }
}

/** A self-contained rehearsal. Never submit a drill as the original song. */
export function practiceExcerpt(source: ExerciseDefinition, plan: Plan): ExerciseDefinition {
  const index = plan.measure - 1
  const events = source.events.filter(e => e.measure === plan.measure).map(e => ({ ...e, measure:1 }))
  const grid = source.grid
  const barGrid = grid && {
    measureStartSec: [0,(grid.measureStartSec[index+1] - grid.measureStartSec[index]) / plan.scale],
    measureStartQN: [0,grid.measureStartQN[index+1] - grid.measureStartQN[index]],
    secPerQN: [grid.secPerQN[index] / plan.scale], beatQN:[grid.beatQN[index]],
  }
  return { ...source, id:'practice:' + source.id, bpm:barGrid ? 60 / barGrid.secPerQN[0] : source.bpm * plan.scale,
    audioUrl:undefined, grid:barGrid, measures:1, loopCount:plan.repeats, events }
}

export function summarizePractice(history: PracticeTake[]) {
  const groups = new Map<string, PracticeTake[]>()
  for (const take of history) {
    const key = JSON.stringify([take.instrument, take.id, take.location])
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(take)
  }
  return [...groups.values()].map(group => {
    const takes = [...group].sort((a,b) => b.at - a.at)
    const latest = takes[0]
    const recent = takes.slice(0,3)
    const average = recent.reduce((sum,t) => sum+t.accuracy,0)/recent.length
    const secure = recent.length === 3 && recent.every(t => t.accuracy >= 90 && t.bpm === latest.bpm && t.plan.reason !== 'input')
    const previous = takes.slice(1).find(t => t.bpm === latest.bpm)
    return { takes, latest, average, secure, delta:previous ? latest.accuracy - previous.accuracy : null }
  }).sort((a,b) => Number(a.secure) - Number(b.secure) || a.average - b.average || b.latest.at - a.latest.at)
}
