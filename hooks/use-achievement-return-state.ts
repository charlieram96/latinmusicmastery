'use client'
import { useEffect, useState, type Dispatch, type SetStateAction } from 'react'
import { ACHIEVEMENT_RETURN_KEY, CAPTURE_ACHIEVEMENT_RETURN, readAchievementReturn, type AchievementReturn } from '@/lib/navigation/achievement-return'

/** Preserve activity state only for an explicit trip to Logros, not normal lesson navigation. */
export function useAchievementReturnState<T>(key: string, initial: T | (() => T)): [T, Dispatch<SetStateAction<T>>] {
  const [state, setState] = useState(initial)
  useEffect(() => {
    const saved = readAchievementReturn()
    if (!saved?.pending || saved.href !== location.pathname + location.search + location.hash || !(key in saved.states)) return
    setState(saved.states[key] as T)
    delete saved.states[key]
    try { sessionStorage.setItem(ACHIEVEMENT_RETURN_KEY, JSON.stringify(saved)) } catch { /* Storage may be unavailable. */ }
  }, [key])
  useEffect(() => {
    const capture = (event: Event) => { (event as CustomEvent<AchievementReturn>).detail.states[key] = state }
    window.addEventListener(CAPTURE_ACHIEVEMENT_RETURN, capture)
    return () => window.removeEventListener(CAPTURE_ACHIEVEMENT_RETURN, capture)
  }, [key, state])
  return [state, setState]
}
