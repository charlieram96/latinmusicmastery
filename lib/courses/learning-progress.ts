import { z } from 'zod'
import { computeStreaks, shiftDateKey } from '@/lib/dashboard/streak'
import { SOLFEO_ID, SOLFEO_ROUTE } from '@/lib/solfeo/hybrid'

// The journal is descriptive only. It must never grant access, grades, or rewards.
const id = z.string().regex(/^[a-zA-Z0-9_:-]{1,150}$/).refine(s => !Object.hasOwn(Object.prototype, s))
const count = z.number().int().nonnegative()
const percent = z.number().min(0).max(100)
const attempt = z.object({
  item: id, kind: z.enum(['questions', 'performance']), count: count.positive(),
  best: percent, last: percent, at: count,
  history: z.array(z.object({ at: count, score: percent })).max(12),
})
export const recordSchema = z.object({
  course: id, lesson: id, title: z.string().max(600),
  items: z.array(id).nonempty(), types: z.array(z.string().regex(/^[A-Z_]{1,64}$/)).optional(),
  current: id, lastVisit: count,
  pages: count, page: count, seen: z.array(count),
  completed: z.array(id), results: z.array(attempt),
  daily: z.record(z.iso.date(), count),
}).refine(r => r.items.includes(r.current) && new Set(r.items).size === r.items.length
  && (!r.types || r.types.length === r.items.length)
  && r.results.every(result => r.items.includes(result.item))
  && r.completed.every(item => r.items.includes(item)) && new Set(r.completed).size === r.completed.length
  && r.page < Math.max(1, r.pages) && r.seen.every(p => p < r.pages) && new Set(r.seen).size === r.seen.length)

export type ClassRecord = z.infer<typeof recordSchema>
export type Journal = Record<string, ClassRecord>
export type Position = Pick<ClassRecord, 'course' | 'lesson' | 'title' | 'current' | 'items' | 'types'> & {
  page?: number
  pages?: number
  // The existing server completion state is authoritative for instrument courses.
  confirmed?: string[]
}
export type Update =
  | { type: 'visit' }
  | { type: 'practice' }
  | { type: 'score'; kind: 'questions' | 'performance'; score: number }
  | { type: 'time'; day: string; ms: number }

export const recordKey = (course: string, lesson: string) => course + '/' + lesson
export function localDay(now: number) {
  const date = new Date(now)
  return new Date(now - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

export function updateRecord(old: ClassRecord | undefined, position: Position, update: Update, now: number): ClassRecord | undefined {
  const { course, lesson, title, items, current, page = 0, pages = 0, confirmed } = position
  // A delayed flush from a different tab must not move the bookmark.
  if (update.type === 'time') {
    if (!old || update.ms <= 0) return old
    const daily = { ...old.daily, [update.day]: (old.daily[update.day] ?? 0) + update.ms }
    if (Object.keys(daily).length > 366) delete daily[Object.keys(daily).sort()[0]]
    return { ...old, daily }
  }
  if (!items.includes(current)) return old
  const local = course === SOLFEO_ID
  const seen = new Set(old?.pages === pages ? old.seen : [])
  const done = new Set(local ? old?.completed : confirmed)
  if (local && current === 'lesson' && pages > 0 && update.type === 'visit') seen.add(page)
  if (local && pages > 0) {
    if (seen.size === pages && pages > 1) done.add('lesson')
    else done.delete('lesson')
  }
  if (local && update.type === 'practice' && current.startsWith('practice:')) done.add(current)
  let results = old?.results.filter(result => items.includes(result.item)) ?? []
  if (update.type === 'score') {
    const { kind, score } = update
    if (!Number.isFinite(score) || score < 0 || score > 100) return old
    // Finished means submitted. Passing and first-answer credit still belong to the quiz engine.
    if (local && kind === 'questions' && (current === 'quiz' || current === 'exam')) done.add(current)
    const previous = results.find(r => r.item === current && r.kind === kind)
    results = [{
      item: current, kind, count: (previous?.count ?? 0) + 1, best: Math.max(score, previous?.best ?? 0),
      last: score, at: now, history: [...(previous?.history ?? []), { at: now, score }].slice(-12),
    }, ...results.filter(r => r !== previous)]
  }
  // Selecting an exercise resets the reader's UI to its cover. Preserve its independent bookmark.
  const bookmark = current !== 'lesson' && old?.pages === pages ? old.page : page
  return {
    course, lesson, title, items, types: position.types, current, lastVisit: now, page: bookmark, pages, seen: [...seen],
    completed: items.filter(item => done.has(item)), results, daily: old?.daily ?? {},
  }
}

export function courseRecords(journal: Journal, course: string) {
  return Object.values(journal).filter(r => r.course === course).sort((a, b) => b.lastVisit - a.lastVisit)
}

export function weeklyActivity(records: ClassRecord[], today: string) {
  const daily: Record<string, number> = {}
  for (const r of records) {
    for (const [day, ms] of Object.entries(r.daily)) daily[day] = (daily[day] ?? 0) + ms
  }
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = shiftDateKey(today, i - 6)
    return { day, ms: daily[day] ?? 0 }
  })
  const days = Object.keys(daily).filter(day => daily[day] >= 60000)
  return { week, total: week.reduce((sum, d) => sum + d.ms, 0), streak: computeStreaks(days, today) }
}

export function activityHref(record: ClassRecord, item = record.current, page = record.page) {
  const { course, lesson } = record
  if (course === SOLFEO_ID) {
    const query = new URLSearchParams({ class: lesson, activity: item })
    if (item === 'lesson') query.set('page', String(page + 1))
    return SOLFEO_ROUTE + '?' + query
  }
  return `/dashboard/course/${encodeURIComponent(course)}/class/${encodeURIComponent(lesson)}?itemId=${encodeURIComponent(item)}`
}

export function nextActivity(record: ClassRecord) {
  const remaining = record.items.filter(item => !record.completed.includes(item))
  const item = remaining.includes(record.current) ? record.current : remaining[0]
  if (!item) return null
  const missing = item === 'lesson' && (record.page === record.pages - 1 || !record.seen.includes(record.page))
    ? Array.from({ length: record.pages }, (_, i) => i).find(page => !record.seen.includes(page)) : undefined
  return activityHref(record, item, missing ?? record.page)
}

export function projectSolfeo<T extends { classes: { id: string; totalItems: number; completedItems: number }[] }>(
  sections: T[], journal: Journal,
): T[] {
  return sections.map(section => {
    const classes = section.classes.map(row => {
      const record = journal[recordKey(SOLFEO_ID, row.id)]
      return record ? { ...row, completedItems: record.completed.length, totalItems: record.items.length } : row
    })
    return { ...section, classes, totalItems: classes.reduce((n, c) => n + c.totalItems, 0),
      completedItems: classes.reduce((n, c) => n + c.completedItems, 0) }
  })
}

// Weight classes equally. An authored practice can expand to several exercises when opened.
export function solfeoOverview(classes: { id: string; href?: string; completedItems: number; totalItems: number }[], journal: Journal) {
  const rows = classes.filter(row => row.totalItems > 0)
  const history = courseRecords(journal, SOLFEO_ID).filter(r => rows.some(row => row.id === r.lesson))
  const recent = history[0]
  const index = rows.findIndex(row => row.id === recent?.lesson)
  const unfinished = (row: typeof rows[number]) => row.completedItems < row.totalItems
  const target = rows.slice(Math.max(0, index)).find(unfinished) ?? rows.find(unfinished)
  const saved = target && journal[recordKey(SOLFEO_ID, target.id)]
  const total = rows.reduce((sum, row) => sum + row.totalItems, 0)
  const done = rows.reduce((sum, row) => sum + row.completedItems, 0)
  const fraction = rows.reduce((sum, row) => sum + row.completedItems / row.totalItems, 0) / (rows.length || 1)
  const percent = done === 0 ? 0 : done === total ? 100 : Math.min(99.9, Math.max(0.1, Math.round(fraction * 1000) / 10))
  return { target, started: !!recent, href: saved ? nextActivity(saved) ?? target?.href : target?.href, total, done, percent }
}

// A suggestion only. Never reinterpret a score as a pass, fail, or prerequisite.
export function practiceSuggestion(records: ClassRecord[]) {
  return records.flatMap(record => record.results.map(result => ({ record, result })))
    .filter(({ result }) => result.last < 100)
    .sort((a, b) => a.result.last - b.result.last || b.result.at - a.result.at)[0]
}
