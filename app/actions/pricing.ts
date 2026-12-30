'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/supabase/require-admin'
import { getStripe } from '@/lib/stripe'
import { BASE_MONTHLY_CENTS } from '@/lib/payments/billing'
import { isMonthlyPrice } from '@/lib/payments/solfeo-stripe'

export async function updatePricing(formData: FormData) {
  const db = await createClient()
  const admin = await requireAdmin(db)
  if ('error' in admin || process.env.STRIPE_SOLFEO_PRICE_ID) return false

  const priceId = String(formData.get('stripe_price_id') ?? '').trim()
  if (!/^price_[a-zA-Z0-9]+$/.test(priceId)) return false
  const price = await getStripe().prices.retrieve(priceId).catch(() => null)
  if (!price?.active || !isMonthlyPrice(price)) return false
  const { data, error } = await db.from('pricing').update({
    amount_cents: BASE_MONTHLY_CENTS,
    currency: 'usd',
    stripe_price_id: priceId,
    updated_at: new Date().toISOString(),
    updated_by: admin.userId,
  }).eq('key', 'base_monthly').select('key').single()
  if (error || !data) return false
  revalidatePath('/admin/pricing')
  revalidatePath('/dashboard/subscribe')
  return true
}
