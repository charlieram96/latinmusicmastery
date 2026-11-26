/** The lesson player takes the whole screen: no dashboard rail, header or tab bar. */
const LESSON_PATH = /^\/dashboard\/course\/[^/]+\/class\/[^/]+\/?$/

export function isLessonModePath(
  pathname: string | null | undefined,
  searchParams?: Pick<URLSearchParams, 'get'> | null,
): boolean {
  if (!pathname) return false
  if (LESSON_PATH.test(pathname) || pathname === '/solfeo-preview') return true
  const solfeo = pathname === '/dashboard/course/solfeo-infantil-aplicado' || pathname === '/dashboard/course/solfeo-aplicado'
  return solfeo && Boolean(searchParams?.get('class') || searchParams?.get('module'))
}
