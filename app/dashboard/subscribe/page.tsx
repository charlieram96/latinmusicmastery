import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getSolfeoPlan } from '@/lib/subscriptions'
import { SubscribeClient } from './subscribe-client'

export default async function SubscribePage({ searchParams }: {
  searchParams: Promise<{ canceled?: string }>
}) {
  const db = await createClient()
  const { data: { user } } = await db.auth.getUser()
  if (!user) redirect('/login')
  const { data: plan, error } = await getSolfeoPlan(db, user.id)
  if (error || (plan?.stripe_base_subscription_id && plan.status !== 'canceled')) {
    redirect('/dashboard/subscription')
  }
  return <SubscribeClient canceled={(await searchParams).canceled === 'true'} />
}
