import { SOLFEO_ID, kidsContentId } from '@/lib/solfeo/hybrid'
import { BASE_MONTHLY_CENTS } from './billing'
import { formatCents } from './pricing-types'

// This is a reserved billing key. The catalogue's "Theoretical" instrument
// covers other courses and is deliberately never used as an entitlement.
export const SOLFEO_PLAN = 'Solfeo Aplicado'
export const SOLFEO_FLOW = 'solfeo_monthly'
export const SOLFEO_PRICE = formatCents(BASE_MONTHLY_CENTS)
export const PREVIEW_COUNT = 3

export function previewClasses(sections: readonly { classes: readonly { id: string }[] }[]) {
  return new Set(sections.flatMap(s => s.classes).slice(0, PREVIEW_COUNT).map(c => kidsContentId(c.id)!))
}

export function isSolfeoCheckout(body: unknown): boolean {
  return !!body && typeof body === 'object' && Object.keys(body).length === 1 &&
    'courseId' in body && body.courseId === SOLFEO_ID
}

export interface PlanRecord {
  instrument: string
  billing_interval: string
  status: string
  base_current_period_end: string | null
  stripe_base_subscription_id: string | null
  cancel_at_period_end: boolean
}

export function hasPaidAccess(plan?: PlanRecord | null, now = Date.now()): boolean {
  return !!plan && plan.instrument === SOLFEO_PLAN && plan.billing_interval === 'month' &&
    plan.status === 'active' && !!plan.stripe_base_subscription_id &&
    !!plan.base_current_period_end && Date.parse(plan.base_current_period_end) > now
}
