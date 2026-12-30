import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getSolfeoPlan } from '@/lib/subscriptions'
import { hasPaidAccess } from '@/lib/payments/solfeo'
import { SubscriptionView } from './subscription-view'

export default async function MySubscriptionPage({ searchParams }: {
  searchParams: Promise<{ success?: string }>
}) {
  const db = await createClient()
  const { data: { user } } = await db.auth.getUser()
  if (!user) redirect('/login')
  const { data: plan, error } = await getSolfeoPlan(db, user.id)
  const paid = hasPaidAccess(plan)
  const pending = (await searchParams).success === 'true' && !paid && (plan?.status === 'incomplete' || plan?.status === 'canceled')
  return <SubscriptionView
    status={error ? 'error' : paid ? 'current' : pending ? 'pending' : plan?.status === 'canceled'
      ? 'ended' : plan?.stripe_base_subscription_id ? 'due' : 'intro'}
    end={plan?.base_current_period_end ?? null}
    canceling={!!plan?.cancel_at_period_end}
    canManage={!!plan?.stripe_customer_id && !!plan.stripe_base_subscription_id}
  />
}
