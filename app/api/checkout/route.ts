import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getStripe } from '@/lib/stripe'
import { getStripePriceId } from '@/lib/payments/pricing-source'
import { isSolfeoCheckout, SOLFEO_FLOW, SOLFEO_PRICE } from '@/lib/payments/solfeo'
import { isMonthlyPrice, solfeoCustomer } from '@/lib/payments/solfeo-stripe'
import { SOLFEO_ID } from '@/lib/solfeo/hybrid'
import { getSolfeoPlan } from '@/lib/subscriptions'

const conflict = () => NextResponse.json({ error: 'Manage your existing subscription' }, { status: 409 })

export async function POST(request: NextRequest) {
  try {
    const db = await createClient()
    const { data: { user } } = await db.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (!request.headers.get('content-type')?.startsWith('application/json') ||
        !isSolfeoCheckout(await request.json().catch(() => null))) {
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 })
    }

    const { data: plan, error } = await getSolfeoPlan(db, user.id)
    if (error) throw error
    if (plan?.stripe_base_subscription_id && plan.status !== 'canceled') return conflict()

    const stripe = getStripe()
    const priceId = process.env.STRIPE_SOLFEO_PRICE_ID || await getStripePriceId('base_monthly')
    const price = priceId ? await stripe.prices.retrieve(priceId) : null
    const base = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '')
    if (!base || !price?.active || !isMonthlyPrice(price)) {
      return NextResponse.json({ error: 'Monthly checkout unavailable' }, { status: 503 })
    }

    const customer = plan?.stripe_customer_id ?? await solfeoCustomer(user)
    // The dedicated customer only has Solfeo sessions. Reuse an open session,
    // including across tabs, and block a second checkout during webhook lag.
    const [last] = (await stripe.checkout.sessions.list({ customer, limit: 1 })).data
    if (last?.status === 'open') {
      if (last.metadata?.flow !== SOLFEO_FLOW || last.metadata.user_id !== user.id ||
          last.metadata.course_id !== SOLFEO_ID || last.metadata.price_id !== priceId ||
          (last.metadata.replaces ?? '') !== (plan?.stripe_base_subscription_id ?? '') || !last.url) return conflict()
      return NextResponse.json({ url: last.url })
    }
    if (last?.status === 'complete' && last.subscription !== plan?.stripe_base_subscription_id) return conflict()

    const metadata = {
      flow: SOLFEO_FLOW, user_id: user.id, course_id: SOLFEO_ID, price_id: priceId,
      replaces: plan?.stripe_base_subscription_id ?? '',
    }
    const session = await stripe.checkout.sessions.create({
      customer, mode: 'subscription', payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      custom_text: { submit: { message: `Solfeo Aplicado · USD ${SOLFEO_PRICE} / month · USD ${SOLFEO_PRICE} al mes` } },
      success_url: base + '/dashboard/subscription?success=true',
      cancel_url: base + '/dashboard/subscribe?canceled=true',
      metadata, subscription_data: { metadata },
    }, { idempotencyKey: ['solfeo', customer, priceId, last?.id ?? 'first'].join('-') })
    return NextResponse.json({ url: session.url })
  } catch (error) {
    console.error('[solfeo checkout]', error)
    return NextResponse.json({ error: 'Checkout unavailable' }, { status: 500 })
  }
}
