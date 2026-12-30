import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'
import type { Locale } from '@/lib/i18n'
import type { BrowseCourse } from '@/app/dashboard/courses/courses-view'
import { localizeCourse } from '@/lib/i18n/localize'
import { SOLFEO_ID, SOLFEO_ROUTE, visibleSolfeoSections } from '@/lib/solfeo/hybrid'
import { usesLocalSolfeo, readLocalSolfeo } from '@/lib/courses/local-solfeo-draft'
import { classHref, moduleOverviewHref } from '@/lib/courses/structure'
import { getSolfeoPlan } from '@/lib/subscriptions'
import { hasPaidAccess, previewClasses } from '@/lib/payments/solfeo'
import { catalogEntries, presentedCourse, type SearchDirectory, type SearchEntry } from './catalog-search'

interface CourseRow {
  id: string
  slug: string | null
  title: string
  description: string | null
  thumbnail_url: string | null
  instrument: string | null
  difficulty: string | null
  is_fundamentals: boolean | null
  created_at: string | null
  teacher_name: string | null
  musical_style: { name: string; country: { name: string } | null } | null
  teacher: { id: string; name: string; instrument: string | null; image_url: string | null } | null
  course_sections: { classes: { id: string }[] | null }[] | null
}

// The header and Explore courses must expose the same public catalog, including
// the file-backed Solfeo entry. A search does not need to load its cover or count.
export async function courseCatalog(
  supabase: SupabaseClient<Database>, locale: Locale,
  {admin = false, solfeoAccess = admin, forSearch = false}: {admin?: boolean; solfeoAccess?: boolean; forSearch?: boolean},
) {
  // Every published course; filtering happens client-side so it is instant.
  const { data, error } = await supabase
    .from('courses')
    .select(
      `
      id, slug, title, title_es, description, description_es, thumbnail_url, instrument,
      difficulty, is_fundamentals, created_at, teacher_name,
      musical_style:musical_styles(name, name_es, country:countries(name, name_es, slug)),
      teacher:teachers(id, name, instrument, instrument_es, image_url),
      course_sections(classes(id))
    `
    )
    .eq('is_published', true)
    .order('created_at', { ascending: false })

  if (error && !forSearch) throw error
  const rows = (data ?? []) as unknown as CourseRow[]
  for (const c of rows) localizeCourse(c as unknown as Record<string, unknown>, locale)

  const courses: BrowseCourse[] = rows.map((c) => ({
    unlocked: c.id === SOLFEO_ID ? solfeoAccess : admin,
    id: c.id,
    slug: c.slug,
    title: c.title,
    description: c.description,
    thumbnailUrl: c.thumbnail_url,
    instrument: c.instrument,
    styleName: c.musical_style?.name ?? null,
    countryName: c.musical_style?.country?.name ?? null,
    difficulty: c.difficulty,
    isFundamentals: !!c.is_fundamentals,
    lessons: (c.course_sections ?? []).reduce((acc, s) => acc + (s.classes?.length ?? 0), 0),
    teacherName: c.teacher?.name ?? c.teacher_name ?? null,
    teacherImage: c.teacher?.image_url ?? null,
    createdAt: c.created_at,
  }))

  if (await usesLocalSolfeo(SOLFEO_ID)) {
    const draft = forSearch ? undefined : await readLocalSolfeo()
    const existing = courses.findIndex(c => c.id === SOLFEO_ID)
    if (existing !== -1) courses.splice(existing, 1)
    courses.unshift({
      unlocked: solfeoAccess,
      id: SOLFEO_ID, slug: null, title: 'Solfeo Aplicado',
      href: SOLFEO_ROUTE,
      description: (locale === 'es' ? draft?.description_es : draft?.description) ?? null,
      thumbnailUrl: draft?.thumbnail_url ?? '/local-course-assets/solfeo-aplicado-cover.png',
      instrument: 'Theoretical', styleName: locale === 'es' ? 'Teoría musical' : 'Music theory',
      countryName: null, difficulty: 'beginner', isFundamentals: true,
      lessons: draft?.sections.reduce((total, section) => total + section.classes.length, 0) ?? 0,
      teacherName: 'Raffy Pérez', teacherImage: null, createdAt: '2026-10-06T00:00:00Z',
    })
  }

  return {courses, incomplete: !!error}
}

type TitleRow = {id: string; title: string; title_es: string | null}
type Section = TitleRow & {classes: TitleRow[]}

/** Never send lesson content or a locked title to the header. The Solfeo
 * outline has synthetic is_free flags. Only the course’s actual preview IDs count. */
export function outlineEntries(course: BrowseCourse, sections: Section[], authorized: boolean, locale: Locale, kids: boolean) {
  const solfeo = course.id === SOLFEO_ID
  if (!solfeo && !authorized) return []
  const preview = !authorized ? previewClasses(sections) : null
  const label = (row: TitleRow) => locale === 'es' && row.title_es ? row.title_es : row.title
  const localized = sections.map(section => ({
    id: section.id, title: label(section),
    classes: section.classes.map(lesson => ({id: lesson.id, title: label(lesson)})),
  }))
  const visible = solfeo ? visibleSolfeoSections(localized, kids) : localized
  const entries: SearchEntry[] = []
  for (const section of visible) {
    const key = encodeURIComponent(course.slug || course.id)
    const ear = section.id === 'local-solfeo-kids-m14'
    const moduleTitle = ear ? (locale === 'es' ? 'Módulo 11 · ' : 'Module 11 · ') + section.title : section.title
    if (authorized) entries.push({type: 'module', title: moduleTitle, subtitle: course.title,
      href: solfeo ? SOLFEO_ROUTE + '?module=' + section.id : moduleOverviewHref(key, section.id)})
    for (const [index, lesson] of section.classes.entries()) {
      if (preview && !preview.has(lesson.id)) continue
      const number = ear ? '11.' + (index + 1) : section.id === 'local-solfeo-kids-m11' ? '10.' + (index + 1) : ''
      const title = number && !lesson.title.startsWith(number) ? number + ' · ' + lesson.title : lesson.title
      entries.push({type: 'lesson', title, subtitle: course.title + (authorized ? ' · ' + moduleTitle : ''),
        href: solfeo ? SOLFEO_ROUTE + '?class=' + lesson.id : classHref(key, lesson.id)})
    }
  }
  return entries
}

export async function searchDirectory(client: SupabaseClient<Database>, userId: string, locale: Locale, kids: boolean): Promise<SearchDirectory> {
  const [profile, catalog] = await Promise.all([
    client.from('profiles').select('is_admin').eq('id', userId).single(),
    courseCatalog(client, locale, {forSearch: true}),
  ])
  const admin = profile.data?.is_admin === true
  const courses = catalog.courses.map(course => presentedCourse(course, kids, locale))
  const entries = catalogEntries(courses, locale)
  const solfeo = courses.find(c => c.id === SOLFEO_ID && c.href === SOLFEO_ROUTE)
  // The current release keeps other course interiors admin-only.
  const others = courses.filter(c => admin && c.id !== SOLFEO_ID && c.lessons > 0)
  const [regular, special] = await Promise.allSettled([
    (async () => {
      if (!others.length) return []
      const {data, error} = await client.from('course_sections')
        .select('id,course_id,title,title_es,classes(id,title,title_es)')
        .in('course_id', others.map(c => c.id)).order('order_index')
      if (error) throw error
      return others.flatMap(course => outlineEntries(course,
        (data ?? []).filter(s => s.course_id === course.id), admin, locale, kids))
    })(),
    (async () => {
      if (!solfeo) return []
      const {readKidsOutline} = await import('@/lib/solfeo-kids/local-course')
      const [outline, plan] = await Promise.all([readKidsOutline(), admin ? null : getSolfeoPlan(client, userId)])
      if (plan?.error) throw plan.error
      return outlineEntries(solfeo, outline.sections, admin || hasPaidAccess(plan?.data), locale, kids)
    })(),
  ])
  if (regular.status === 'fulfilled') entries.push(...regular.value)
  if (special.status === 'fulfilled') entries.push(...special.value)
  return {entries, incomplete: catalog.incomplete || !!profile.error || regular.status === 'rejected' || special.status === 'rejected'}
}
