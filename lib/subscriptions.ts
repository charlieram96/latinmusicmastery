import { cache } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'
import { createClient } from '@/lib/supabase/server'
import { SOLFEO_ID } from '@/lib/solfeo/hybrid'
import { hasPaidAccess, SOLFEO_PLAN } from '@/lib/payments/solfeo'

export async function getSolfeoPlan(db: SupabaseClient<Database>, userId: string) {
  return db.from('instrument_subscriptions')
    .select('id, instrument, billing_interval, status, base_current_period_end, cancel_at_period_end, stripe_base_subscription_id, stripe_customer_id, updated_at')
    .eq('user_id', userId)
    .eq('instrument', SOLFEO_PLAN)
    .maybeSingle()
}

/** Mirrors has_course_access in migration 046. Preview access is per lesson only. */
export async function canAccessCourse(
  db: SupabaseClient<Database>, userId: string, course: { id: string }, isAdmin: boolean
): Promise<boolean> {
  if (isAdmin) return true
  if (course.id !== SOLFEO_ID) return false
  const { data } = await getSolfeoPlan(db, userId)
  return hasPaidAccess(data)
}

// Request-scoped. Solfeo is a published document release, so access does not
// depend on visibility of its separate, unpublished course-builder row.
export const getSolfeoViewer = cache(async () => {
  const db = await createClient()
  const { data: { user } } = await db.auth.getUser()
  if (!user) return null
  const { data } = await db.from('profiles').select('is_admin').eq('id', user.id).single()
  const admin = data?.is_admin === true
  return { admin, full: await canAccessCourse(db, user.id, { id: SOLFEO_ID }, admin) }
})
