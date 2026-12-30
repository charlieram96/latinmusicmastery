import type { Locale } from '@/lib/i18n'
import { instrumentLabel } from '@/lib/i18n/instruments'
import { SOLFEO_ID, solfeoPresentation } from '@/lib/solfeo/hybrid'
import type { PosterCourse } from '@/components/dashboard/course-poster'

export type ResultKind = 'course' | 'module' | 'lesson' | 'teacher' | 'style' | 'instrument'
export interface SearchEntry {
  type: ResultKind
  title: string
  href: string
  subtitle?: string
  aliases?: string
}
export interface SearchDirectory { entries: SearchEntry[]; incomplete: boolean }

export function searchText(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ').trim()
}

export function catalogTerms(course: PosterCourse, locale: Locale) {
  const names = course.id === SOLFEO_ID
    ? ['Solfeo Aplicado', 'Applied Solfege', 'Teórico', 'Teoría musical', 'Music theory']
    : []
  return [course.title, ...names, course.styleName, course.instrument, instrumentLabel(course.instrument, locale),
    instrumentLabel(course.instrument, 'es'), course.teacherName, course.countryName].filter(Boolean).join(' ')
}

export function matchesCatalog(course: PosterCourse, query: string, locale: Locale) {
  const terms = searchText(catalogTerms(course, locale))
  return searchText(query).split(' ').every(word => terms.includes(word))
}

export function presentedCourse<T extends PosterCourse>(course: T, kids: boolean, locale: Locale) {
  return course.id === SOLFEO_ID ? {...course, ...solfeoPresentation(kids, locale === 'es')} : course
}

export function catalogEntries(courses: PosterCourse[], locale: Locale) {
  const entries = new Map<string, SearchEntry>()
  for (const course of courses) {
    const instrument = instrumentLabel(course.instrument, locale)
    const href = course.href ?? '/dashboard/course/' + encodeURIComponent(course.slug || course.id)
    entries.set(href, {type: 'course', title: course.title, href, aliases: catalogTerms(course, locale),
      subtitle: [instrument, course.teacherName].filter(Boolean).join(' · ')})
    for (const [type, value] of [['instrument', course.instrument], ['teacher', course.teacherName], ['style', course.styleName]] as const) {
      if (!value) continue
      const url = '/dashboard/courses?' + new URLSearchParams({[type]: value})
      entries.set(url, {type, href: url, title: type === 'instrument' ? instrument : value,
        aliases: type === 'instrument' ? value + ' ' + instrumentLabel(value, 'es') : undefined})
    }
  }
  return [...entries.values()]
}

// Rank direct hits before context matches. A course name alone should not
// return a copy of every class in that course.
export function findEntries(entries: SearchEntry[], query: string) {
  const normalized = searchText(query)
  if (!normalized) return []
  const words = normalized.split(' ')
  const hits = entries.flatMap(entry => {
    const title = searchText(entry.title)
    const terms = searchText(entry.title + ' ' + (entry.aliases ?? ''))
    const inTitle = words.some(word => terms.includes(word))
    if (!inTitle) return []
    const context = terms + ' ' + searchText(entry.subtitle ?? '')
    if (!words.every(word => context.includes(word))) return []
    const rank = title === normalized || title.startsWith(normalized + ' ·') ? 0
      : title.startsWith(normalized) ? 1 : title.includes(normalized) ? 2
      : words.every(word => terms.includes(word)) ? 3 : 4
    return [{entry, rank}]
  }).sort((a,b) => a.rank - b.rank)
  const groups = new Map<ResultKind, SearchEntry[]>()
  for (const {entry} of hits) {
    const group = groups.get(entry.type) ?? []
    if (group.length < 8) group.push(entry)
    groups.set(entry.type, group)
  }
  return [...groups.values()].flat()
}
