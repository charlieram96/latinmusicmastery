import type Stripe from 'stripe'
import { getStripe } from '@/lib/stripe'
import { getSupabaseAdmin } from '@/lib/supabase/admin'
import { getSolfeoPlan } from '@/lib/subscriptions'
import { SOLFEO_ID } from '@/lib/solfeo/hybrid'
import { BASE_MONTHLY_CENTS } from './billing'
import { SOLFEO_FLOW, SOLFEO_PLAN } from './solfeo'

export function isMonthlyPrice(price: Stripe.Price) {
  return price.currency === 'usd' && price.unit_amount === BASE_MONTHLY_CENTS &&
    price.billing_scheme === 'per_unit' && !price.transform_quantity &&
    price.recurring?.interval === 'month' && price.recurring.interval_count === 1 &&
    price.recurring.usage_type === 'licensed'
}

export function invoiceSubscriptionId(invoice: Stripe.Invoice) {
  const sub = invoice.parent?.subscription_details?.subscription ??
    (invoice as Stripe.Invoice & { subscription?: string | Stripe.Subscription }).subscription
  return typeof sub === 'string' ? sub : sub?.id
}

export function solfeoSnapshot(sub: Stripe.Subscription) {
  const [item] = sub.items.data
  const valid = sub.metadata.course_id === SOLFEO_ID && sub.items.data.length === 1 &&
    !sub.items.has_more && item.quantity === 1 && item.price.id === sub.metadata.price_id &&
    isMonthlyPrice(item.price) && !sub.pause_collection
  const invoice = sub.latest_invoice
  // Stripe can report a paid $0 trial invoice or the previous period's
  // invoice while the new invoice is still being created.
  const paid = valid && invoice && typeof invoice !== 'string' && invoice.status === 'paid' &&
    invoice.currency === 'usd' && invoice.lines?.data.some(line =>
      line.pricing?.price_details?.price === item.price.id &&
      line.amount === BASE_MONTHLY_CENTS && line.period.end >= item.current_period_end)
  const status = sub.status === 'canceled' || sub.status === 'incomplete_expired' ? 'canceled'
    : sub.status === 'past_due' || sub.status === 'unpaid' ? 'past_due'
    : valid && paid && sub.status === 'active' ? 'active' : 'incomplete'
  const end = item?.current_period_end && Math.min(item.current_period_end, sub.cancel_at ?? Infinity)
  return {
    stripe_base_subscription_id: sub.id,
    billing_interval: 'month',
    status,
    base_current_period_end: end ? new Date(end * 1000).toISOString() : null,
    cancel_at_period_end: sub.cancel_at_period_end || !!sub.cancel_at,
  }
}

/**
 * Handle both retries and out-of-order lifecycle events. The event is a hint:
 * always read current billing state and use a conditional write. A late event
 * for a replaced subscription cannot take over a newer purchase.
 */
export async function syncSolfeoSubscription(subId: string, metadata: Stripe.Metadata) {
  const db = getSupabaseAdmin()
  // Checkout, invoice and subscription notifications often arrive together.
  // A concurrent winner may have written the same state. Re-read both sources
  // before retrying so an older notification cannot overwrite a newer one.
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data: row, error } = await getSolfeoPlan(db, metadata.user_id)
    if (error) throw error
    if (!row || !row.stripe_customer_id) throw new Error('Missing Solfeo billing account')
    const sub = await getStripe().subscriptions.retrieve(subId, { expand: ['latest_invoice'] })
    const customer = typeof sub.customer === 'string' ? sub.customer : sub.customer.id
    if (customer !== row.stripe_customer_id || sub.metadata.user_id !== metadata.user_id ||
        sub.metadata.flow !== SOLFEO_FLOW) throw new Error('Unexpected Solfeo subscription owner')

    if (row.stripe_base_subscription_id !== sub.id &&
        (row.stripe_base_subscription_id ?? '') !== (sub.metadata.replaces ?? '')) return

    const next = solfeoSnapshot(sub)
    const period = (value: string | null) => value ? Date.parse(value) : null
    if (row.stripe_base_subscription_id === sub.id && row.status === next.status &&
        row.billing_interval === next.billing_interval && row.cancel_at_period_end === next.cancel_at_period_end &&
        period(row.base_current_period_end) === period(next.base_current_period_end)) return

    const { data: changed, error: writeError } = await db.from('instrument_subscriptions')
      .update({ ...next, updated_at: new Date().toISOString() })
      .eq('id', row.id).eq('updated_at', row.updated_at).select('id').maybeSingle()
    if (writeError) throw writeError
    if (changed) return
  }
  throw new Error('Concurrent Solfeo subscription update')
}

export async function solfeoCustomer(user: { id: string; email?: string }) {
  const db = getSupabaseAdmin()
  const customer = await getStripe().customers.create({
    email: user.email, metadata: { user_id: user.id, flow: SOLFEO_FLOW },
  }, { idempotencyKey: 'solfeo-customer-' + user.id })
  // Save the customer before issuing a payable URL. No access until the
  // signed webhook confirms a paid invoice and an active subscription.
  const { error } = await db.from('instrument_subscriptions').upsert({
    user_id: user.id, instrument: SOLFEO_PLAN, billing_interval: 'month',
    status: 'incomplete', stripe_customer_id: customer.id,
  }, { onConflict: 'user_id,instrument', ignoreDuplicates: true })
  if (error) throw error
  const { data: row, error: readError } = await getSolfeoPlan(db, user.id)
  if (readError || !row?.stripe_customer_id) throw readError ?? new Error('Unable to save Stripe customer')
  return row.stripe_customer_id
}
