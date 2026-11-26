/** Tab-local round trip; never accept an external return destination. */
export const ACHIEVEMENT_RETURN_KEY = 'lmm:achievement-return:v1'
export const CAPTURE_ACHIEVEMENT_RETURN = 'lmm:capture-achievement-return'
export type AchievementReturn = { href: string; pending?: boolean; states: Record<string, unknown> }
export function safeReturnHref(href: unknown): href is string {
  return typeof href === 'string' && /^\/(?:dashboard(?:\/|\?|$)|solfeo-preview(?:\?|$))/.test(href) && !href.startsWith('/dashboard/achievements')
}
export function readAchievementReturn(): AchievementReturn | null {
  try {
    const value = JSON.parse(sessionStorage.getItem(ACHIEVEMENT_RETURN_KEY) || 'null')
    return value && safeReturnHref(value.href) && value.states && typeof value.states === 'object' ? value : null
  } catch { return null }
}
