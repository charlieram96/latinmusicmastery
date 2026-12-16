'use client'

import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { buildTimingReview } from '@/lib/play-sense/timing-review'
import { practicePlan, takeHistory, timingSpread, type PracticeTake } from '@/lib/play-sense/practice'
import type { ExerciseDefinition, EventResult, AttemptStats } from '@/lib/play-sense/types'
import { finishedExercise } from '@/lib/courses/lesson-completion'

const empty = { takes: [] as PracticeTake[], temporary: false }
function createLog(user: string) {
  const key = 'lmm:playsense:history:1:' + user
  let value = empty
  const listeners = new Set<() => void>()
  function publish(takes: PracticeTake[], temporary = false) {
    value = {takes, temporary}
    listeners.forEach(fn => fn())
  }
  function read() {
    const raw = localStorage.getItem(key)
    if (!raw) return []
    const parsed = takeHistory.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : []
  }
  return {
    snapshot: () => value,
    subscribe(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn) } },
    connect() {
      const sync = (event?: StorageEvent) => {
        if (value.temporary || (event?.key && event.key !== key)) return
        try { publish(read()) } catch { publish(value.takes,true) }
      }
      sync()
      window.addEventListener('storage',sync)
      return () => window.removeEventListener('storage',sync)
    },
    add(take: PracticeTake) {
      let takes = value.takes
      let temporary = value.temporary
      if (!temporary) try { takes = read() } catch { temporary = true }
      const next = [take,...takes].slice(0,240)
      if (!takeHistory.safeParse(next).success) return
      if (!temporary) try { localStorage.setItem(key,JSON.stringify(next)) } catch { temporary = true }
      publish(next,temporary)
    },
  }
}
const Log = createContext<ReturnType<typeof createLog> | null>(null)
export const PracticeLocation = createContext<PracticeTake['location']>(undefined)
export function PracticeLogProvider({ userId, children }: {userId:string; children:ReactNode}) {
  const [log] = useState(() => createLog(userId))
  useEffect(() => log.connect(),[log])
  return <Log.Provider value={log}>{children}</Log.Provider>
}
const blank = () => empty
const noop = () => () => {}
export function usePracticeLog() {
  const log = useContext(Log)
  return useSyncExternalStore(log?.subscribe ?? noop,log?.snapshot ?? blank,blank)
}
export function useCompletedTake(session: {
  sessionState:string; playheadProgress:number; attemptStats:AttemptStats|null; exercise:ExerciseDefinition|null; eventResults:EventResult[]
}, preview:boolean) {
  const log = useContext(Log)
  const location = useContext(PracticeLocation)
  const recorded = useRef(false)
  const {sessionState, playheadProgress, attemptStats:stats, exercise, eventResults} = session
  useEffect(() => {
    if (sessionState !== 'results') recorded.current = false
    if (!log || !exercise || !stats || recorded.current || !finishedExercise(sessionState,playheadProgress,preview)) return
    const review = buildTimingReview(exercise,eventResults)
    const plan = practicePlan(exercise,stats,review)
    if (!plan) return
    recorded.current = true
    log.add({id:exercise.id,title:exercise.title.slice(0,400),instrument:exercise.instrument,at:Date.now(),
      bpm:Math.round(exercise.bpm),accuracy:stats.accuracy,spread:timingSpread(review),
      played:stats.perfectCount+stats.goodCount+stats.okCount,missed:stats.missCount,plan,location})
  },[exercise,stats,eventResults,sessionState,playheadProgress,log,location,preview])
}
