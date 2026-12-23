import { SOLFEO_ID } from '@/lib/solfeo/hybrid'
import { recordKey, type ClassRecord, type Journal } from './learning-progress'

// 3.3 formerly had eight exercises followed by its own dictation and quiz.
// Keep that dictation in 3.3. The new 3.11 dictation starts unattempted.
export function moveIntervalProgress(records: Journal, save: (key: string, value: ClassRecord) => void) {
  for (const prefix of ['local-solfeo-kids-', 'local-solfeo-']) {
    const from = recordKey(SOLFEO_ID, prefix + 'm03-c03')
    const lesson = prefix + 'm03-c16'
    const to = recordKey(SOLFEO_ID, lesson)
    const source = records[from]
    if (!source?.items.includes('practice:8') || !source.items.includes('quiz')) continue
    const old = records[to]
    const moves = (id: string) => id === 'quiz' || /^practice:[0-7]$/.test(id)
    const follow = moves(source.current) && source.lastVisit > (old?.lastVisit ?? 0)
    const completed = source.completed.filter(moves)
    if (old || follow || completed.length || source.results.length) {
      const target: ClassRecord = {
        course: SOLFEO_ID, lesson,
        title: old?.title ?? (/unísono/i.test(source.title) ? '3.11 · Intervalos de octavas' : '3.11 · Intervals of an octave'),
        items: source.items, current: follow ? source.current : old?.current ?? 'lesson',
        lastVisit: Math.max(old?.lastVisit ?? 0, source.lastVisit),
        pages: old?.pages ?? 8, page: old?.page ?? 0, seen: old?.seen ?? [], daily: old?.daily ?? {},
        completed: [...new Set([...(old?.completed ?? []), ...completed])],
        results: old?.results.length ? old.results : source.results.filter(r => moves(r.item)),
      }
      // Save the receiving class first so a storage failure cannot lose the original.
      save(to, target)
      records[to] = target
    }
    const remaining: ClassRecord = {
      ...source, items: ['lesson', 'practice:0'], current: source.current === 'practice:8' ? 'practice:0' : 'lesson',
      completed: source.completed.filter(id => !moves(id)).map(id => id === 'practice:8' ? 'practice:0' : id),
      results: source.results.filter(r => !moves(r.item)).map(r => ({...r, item:r.item === 'practice:8' ? 'practice:0' : r.item})),
      types: undefined,
    }
    save(from, remaining)
    records[from] = remaining
  }
}
