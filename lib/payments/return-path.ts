import { SOLFEO_ROUTE } from '@/lib/solfeo/hybrid'

export const RETURN_COOKIE = 'lmm_course_return'

/** Only these two destinations can be restored after signing in. */
export function courseReturnPath(path?: string) {
  return path === SOLFEO_ROUTE || path === '/dashboard/subscribe' ? path : '/dashboard'
}
