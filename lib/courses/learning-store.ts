import { moveIntervalProgress } from './interval-progress'
import { recordKey, recordSchema, updateRecord, type Journal, type Position, type Update } from './learning-progress'

const empty = { records: {} as Journal, temporary: false }
export const serverSnapshot = () => empty

/** One key per class. Other tabs can update unrelated classes without overwriting each other. */
export function createLearningStore(user: string) {
  const prefix = 'lmm:learning:v1:' + user + ':'
  let snapshot = empty
  let started = false
  const listeners = new Set<() => void>()
  function publish(records: Journal, temporary = snapshot.temporary) {
    snapshot = { records, temporary }
    listeners.forEach(fn => fn())
  }
  function read(key: string) {
    const raw = localStorage.getItem(prefix + key)
    if (!raw) return
    try {
      const result = recordSchema.safeParse(JSON.parse(raw))
      if (result.success && recordKey(result.data.course, result.data.lesson) === key) return result.data
    } catch { /* Corrupt entries do not invalidate other lessons. */ }
  }
  function start() {
    if (started) return
    started = true
    const records: Journal = {}
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const name = localStorage.key(i)
        if (!name?.startsWith(prefix)) continue
        const key = name.slice(prefix.length)
        const record = read(key)
        if (record) records[key] = record
      }
      moveIntervalProgress(records, (key, record) => localStorage.setItem(prefix + key, JSON.stringify(record)))
      publish(records)
    } catch { publish(records, true) }
  }
  function sync(event: StorageEvent) {
    if (snapshot.temporary) return
    if (event.key === null) { publish({}); return }
    if (!event.key.startsWith(prefix)) return
    const key = event.key.slice(prefix.length)
    const records = { ...snapshot.records }
    try {
      const record = read(key)
      if (record) records[key] = record
      else delete records[key]
      publish(records)
    } catch { publish(records, true) }
  }
  function dispatch(position: Position, event: Update) {
    start()
    const key = recordKey(position.course, position.lesson)
    let old = snapshot.records[key]
    let temporary = snapshot.temporary
    if (!temporary) {
      try { old = read(key) ?? old } catch { temporary = true }
    }
    const record = updateRecord(old, position, event, Date.now())
    if (!record || record === old) return
    if (!temporary) {
      try { localStorage.setItem(prefix + key, JSON.stringify(record)) } catch { temporary = true }
    }
    publish({ ...snapshot.records, [key]: record }, temporary)
  }
  return {
    dispatch, snapshot: () => snapshot,
    subscribe(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn) } },
    connect() {
      start()
      window.addEventListener('storage', sync)
      return () => window.removeEventListener('storage', sync)
    },
  }
}
