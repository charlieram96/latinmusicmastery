'use client'

import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react'
import { createLearningStore, serverSnapshot } from '@/lib/courses/learning-store'
import type { Position, Update } from '@/lib/courses/learning-progress'
import { PracticeLocation, PracticeLogProvider } from './practice-log'
import { observeFocus } from '@/lib/courses/focus-clock'

type Store = ReturnType<typeof createLearningStore>
const Student = createContext<Store | null>(null)
export const Recorder = createContext<((event: Update) => void) | null>(null)
const noop = () => () => {}

// Only the authenticated student layout supplies a store. Shared authoring surfaces have no sink.
export function LearningProgressProvider({ userId, children }: { userId: string; children: ReactNode }) {
  const [store] = useState(() => createLearningStore(userId))
  useEffect(() => store.connect(), [store])
  return <Student.Provider value={store}><PracticeLogProvider userId={userId}>{children}</PracticeLogProvider></Student.Provider>
}

export function useJournal() {
  const store = useContext(Student)
  const snapshot = useSyncExternalStore(store?.subscribe ?? noop, store?.snapshot ?? serverSnapshot, serverSnapshot)
  return { ...snapshot, enabled: !!store }
}

export const useRecorder = () => useContext(Recorder)

export function useLearningSession(position: Position | null) {
  const store = useContext(Student)
  // Parent players rerender on every beat. Restart only on a real location/completion change.
  const signature = position && store ? JSON.stringify(position) : null
  const record = useMemo(() => {
    if (!store || !signature) return null
    const location: Position = JSON.parse(signature)
    return (event: Update) => store.dispatch(location, event)
  }, [store, signature])
  useEffect(() => {
    if (!record) return
    record({ type: 'visit' })
    return observeFocus((day, ms) => record({ type: 'time', day, ms }))
  }, [record])
  return record
}

export function LearningSession({ position, children }: { position: Position | null; children: ReactNode }) {
  const record = useLearningSession(position)
  return <PracticeLocation.Provider value={position ? {course:position.course, lesson:position.lesson, item:position.current} : undefined}>
    <Recorder.Provider value={record}>{children}</Recorder.Provider>
  </PracticeLocation.Provider>
}
