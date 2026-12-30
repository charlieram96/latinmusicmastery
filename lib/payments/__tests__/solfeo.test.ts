import { beforeEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'
import Stripe from 'stripe'
import { SOLFEO_ID } from '@/lib/solfeo/hybrid'
import { hasPaidAccess, previewClasses, SOLFEO_FLOW, SOLFEO_PLAN } from '../solfeo'
import { canAccessCourse } from '@/lib/subscriptions'
import { POST as checkout } from '@/app/api/checkout/route'
import { POST as webhook } from '@/app/api/webhooks/stripe/route'
import { POST as portal } from '@/app/api/create-portal-session/route'
import { invoiceSubscriptionId, solfeoSnapshot } from '../solfeo-stripe'
import { courseReturnPath } from '../return-path'
import { readFileSync } from 'node:fs'

const api = vi.hoisted(() => ({
  user: vi.fn(), read: vi.fn(), update: vi.fn(), write: vi.fn(), upsert: vi.fn(),
  price: vi.fn(), create: vi.fn(), list: vi.fn(), customer: vi.fn(), retrieve: vi.fn(), portal: vi.fn(),
}))
vi.mock('@/lib/stripe', () => ({
  getStripe: () => ({
    webhooks: new Stripe('sk_test_mock').webhooks,
    prices: { retrieve: api.price }, customers: { create: api.customer },
    checkout: { sessions: { create: api.create, list: api.list } },
    subscriptions: { retrieve: api.retrieve }, billingPortal: { sessions: { create: api.portal } },
  }),
}))
vi.mock('@/lib/tickets/orders', () => ({}))
vi.mock('@/lib/payments/pricing-source', () => ({ getStripePriceId: async () => 'price_month' }))
vi.mock('@/lib/supabase/server', () => ({ createClient: async () => database }))
vi.mock('@/lib/supabase/admin', () => ({ getSupabaseAdmin: () => database }))
const database = {
  auth: { getUser: api.user },
  from: vi.fn(() => ({
    select() { return this }, eq: vi.fn().mockReturnThis(), maybeSingle: api.read,
    upsert: api.upsert, update: api.update,
  })),
}
const metadata = { flow: SOLFEO_FLOW, user_id: 'student', course_id: SOLFEO_ID, price_id: 'price_month' }
const price = {
  id: 'price_month', currency: 'usd', unit_amount: 1999, active: true, billing_scheme: 'per_unit',
  recurring: { interval: 'month', interval_count: 1, usage_type: 'licensed' },
}
const periodEnd = 2050000000
const charge = { amount: 1999, period: { end: periodEnd }, pricing: { price_details: { price: price.id } } }
const subscription = {
  id: 'sub_1', customer: 'cus_1', status: 'active', metadata, cancel_at_period_end: false,
  latest_invoice: { status: 'paid', currency: 'usd', lines: { data: [charge] } },
  items: { data: [{ price, quantity: 1, current_period_end: periodEnd }], has_more: false },
} as unknown as Stripe.Subscription
const plan = {
  id: 'plan', instrument: SOLFEO_PLAN, stripe_customer_id: 'cus_1', updated_at: '2026-01-01',
  ...solfeoSnapshot(subscription),
}
function request(body: unknown = { courseId: SOLFEO_ID }) {
  return new NextRequest('http://localhost/api/checkout', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  })
}
function event(type: string, object: unknown, signed = true) {
  const body = JSON.stringify({ type, data: { object } })
  const signature = new Stripe('sk_test_local').webhooks.generateTestHeaderString({ payload: body, secret: 'whsec_local' })
  return new NextRequest('http://localhost/api/webhooks/stripe', {
    method: 'POST', body, headers: { 'stripe-signature': signed ? signature : 'bad' },
  })
}

beforeEach(() => {
  vi.resetAllMocks()
  vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://example.test')
  vi.stubEnv('STRIPE_SOLFEO_PRICE_ID', '')
  vi.stubEnv('STRIPE_WEBHOOK_SECRET', 'whsec_local')
  api.user.mockResolvedValue({ data: { user: { id: 'student' } } })
  api.read.mockResolvedValue({ data: plan })
  api.price.mockResolvedValue(price)
  api.list.mockResolvedValue({ data: [] })
  api.create.mockResolvedValue({ url: 'https://checkout.test' })
  api.customer.mockResolvedValue({ id: 'cus_1' })
  api.upsert.mockResolvedValue({ error: null })
  api.retrieve.mockResolvedValue(subscription)
  api.write.mockResolvedValue({ data: { id: 'plan' } })
  api.update.mockReturnValue({ eq() { return this }, select() { return this }, maybeSingle: api.write })
  api.portal.mockResolvedValue({ url: 'https://billing.test' })
})

describe('course access', () => {
  it('uses teaching order across both published variants, including reordered IDs', () => {
    for (const name of ['solfeo-course', 'solfeo-infantil-course']) {
      const { sections } = JSON.parse(readFileSync('local-artifacts/' + name + '/structure.json', 'utf8'))
      expect([...previewClasses(sections)]).toEqual(['01', '05', '06'].map(n => 'local-solfeo-kids-m01-c' + n))
    }
    expect([...previewClasses([{classes:[{id:'a'}]}, {classes:[{id:'b'}, {id:'c'}, {id:'d'}]}])]).toEqual(['a','b','c'])
  })
  it('checks actual subscription scope, paid-through date and status', async () => {
    expect(hasPaidAccess({ ...plan, cancel_at_period_end: true })).toBe(true)
    for (const change of [{ instrument: 'Theoretical' }, { status: 'canceled' }, { status: 'past_due' },
      { status: 'incomplete' }, { billing_interval: 'year' }, { stripe_base_subscription_id: null },
      { base_current_period_end: null }, { base_current_period_end: new Date(0).toISOString() }]) {
      expect(hasPaidAccess({ ...plan, ...change })).toBe(false)
    }
    const db = database as unknown as Parameters<typeof canAccessCourse>[0]
    expect(await canAccessCourse(db, 'student', {id:'bass'}, false)).toBe(false)
    expect(await canAccessCourse(db, 'author', {id:'bass'}, true)).toBe(true)
    expect(await canAccessCourse(db, 'student', {id:SOLFEO_ID}, false)).toBe(true)
    expect(courseReturnPath('//example.org')).toBe('/dashboard')
    expect(courseReturnPath('/dashboard/subscribe')).toBe('/dashboard/subscribe')
  })
})

describe('Solfeo checkout and portal', () => {
  it('rejects unsigned users, other courses, annual plans and extra fields', async () => {
    api.user.mockResolvedValueOnce({ data: { user: null } })
    expect((await checkout(request())).status).toBe(401)
    for (const body of [{courseId:'bass'}, {courseId:SOLFEO_ID, interval:'year'},
      {courseId:SOLFEO_ID, price:1}, {instrument:'Bass', genreCourseIds:['a']}, null]) {
      expect((await checkout(request(body))).status).toBe(400)
    }
    expect(api.create).not.toHaveBeenCalled()
  })
  it('creates exactly one verified monthly line item for the authenticated user', async () => {
    api.read.mockResolvedValueOnce({data:null})
    const response = await checkout(request())
    expect(response.status).toBe(200)
    expect(api.upsert).toHaveBeenCalledWith(expect.objectContaining({user_id:'student',status:'incomplete',instrument:SOLFEO_PLAN}), expect.objectContaining({ignoreDuplicates:true}))
    expect(api.create).toHaveBeenCalledWith(expect.objectContaining({
      mode:'subscription', customer:'cus_1', line_items:[{price:price.id, quantity:1}],
      subscription_data:{metadata:{...metadata,replaces:''}},
    }), {idempotencyKey:expect.stringContaining('cus_1')})
  })
  it('fails closed on a wrong price or lookup failure', async () => {
    api.read.mockResolvedValue({data:null})
    for (const change of [{active:false},{currency:'eur'},{unit_amount:999},{recurring:{interval:'year'}}]) {
      api.price.mockResolvedValueOnce({...price,...change})
      expect((await checkout(request())).status).toBe(503)
    }
    expect(api.customer).not.toHaveBeenCalled()
    expect(api.create).not.toHaveBeenCalled()
  })
  it('prevents duplicate billing before and after delivery and reuses an open session', async () => {
    expect((await checkout(request())).status).toBe(409)
    api.read.mockResolvedValue({ data:{ ...plan, stripe_base_subscription_id:null,status:'incomplete' } })
    api.list.mockResolvedValueOnce({ data:[{status:'complete',subscription:'sub_1'}] })
    expect((await checkout(request())).status).toBe(409)
    for (const change of [{ user_id: 'another-user' }, { course_id: 'bass' }, { flow: 'per_course' }, { replaces: 'old' }]) {
      api.list.mockResolvedValueOnce({ data:[{status:'open', url:'https://other.test', metadata: { ...metadata, ...change }}] })
      expect((await checkout(request())).status).toBe(409)
    }
    api.list.mockResolvedValueOnce({ data:[{status:'open',url:'https://resume.test',metadata}] })
    expect(await (await checkout(request())).json()).toEqual({url:'https://resume.test'})
    expect(api.create).not.toHaveBeenCalled()
  })
  it('uses the saved Stripe customer for self-service billing', async () => {
    expect((await portal()).status).toBe(200)
    expect(api.portal).toHaveBeenCalledWith({customer:'cus_1',return_url:'https://example.test/dashboard/subscription'})
  })
})

describe('signed Stripe lifecycle', () => {
  it('supports item-level periods and both invoice reference formats', () => {
    expect(plan.base_current_period_end).toBe(new Date(periodEnd*1000).toISOString())
    expect(solfeoSnapshot({ ...subscription, cancel_at: periodEnd - 86400 }).base_current_period_end)
      .toBe(new Date((periodEnd - 86400) * 1000).toISOString())
    expect(invoiceSubscriptionId({subscription:'old'} as unknown as Stripe.Invoice)).toBe('old')
    expect(invoiceSubscriptionId({parent:{subscription_details:{subscription:{id:'new'}}}} as Stripe.Invoice)).toBe('new')
  })
  it('fails closed for wrong plan, trial, unpaid invoice, or suspended collection', () => {
    for (const change of [{metadata:{...metadata,price_id:'wrong'}},{status:'trialing'},
      {latest_invoice:{status:'open'}},{pause_collection:{}},{items:{data:[]}}]) {
      expect(solfeoSnapshot({...subscription,...change} as Stripe.Subscription).status).toBe('incomplete')
    }
  })
  it('requires a paid Solfeo line for the current period, including on renewals', () => {
    for (const change of [{ amount: 0 }, { period: { end: periodEnd - 1 } },
      { pricing: { price_details: { price: 'unrelated' } } }]) {
      const invoice = { status: 'paid', currency: 'usd', lines: { data: [{ ...charge, ...change }] } }
      expect(solfeoSnapshot({...subscription, latest_invoice: invoice} as Stripe.Subscription).status).toBe('incomplete')
    }
  })
  it('never trusts invalid signatures and requests retry on a failed write', async () => {
    const log = vi.spyOn(console,'error').mockImplementation(()=>{})
    try {
      expect((await webhook(event('customer.subscription.created',subscription,false))).status).toBe(400)
      expect(api.update).not.toHaveBeenCalled()
      api.read.mockResolvedValueOnce({ data: { ...plan, status: 'incomplete' } })
      api.write.mockResolvedValue({error:new Error('database unavailable')})
      expect((await webhook(event('customer.subscription.created',subscription))).status).toBe(500)
    } finally { log.mockRestore() }
  })
  it('acknowledges simultaneous paid notifications after another request wins the write', async () => {
    api.read.mockResolvedValueOnce({data: {...plan, status: 'incomplete', stripe_base_subscription_id: null}})
    api.read.mockResolvedValue({data: {...plan, base_current_period_end: plan.base_current_period_end!.replace('.000Z', '+00:00')}})
    api.write.mockResolvedValueOnce({data:null})
    expect((await webhook(event('customer.subscription.created',subscription))).status).toBe(200)
    expect(api.retrieve).toHaveBeenCalledTimes(2)
    expect(api.update).toHaveBeenCalledTimes(1)
  })
  it('rechecks ownership and current Stripe state after a competing change', async () => {
    api.retrieve.mockResolvedValueOnce({...subscription,status:'past_due'})
    api.retrieve.mockResolvedValueOnce({...subscription,status:'canceled'})
    api.write.mockResolvedValueOnce({data:null})
    expect((await webhook(event('customer.subscription.updated',subscription))).status).toBe(200)
    expect(api.update).toHaveBeenLastCalledWith(expect.objectContaining({status:'canceled'}))
  })
  it('reconciles current state for replay, renewal, failed payments and cancellation', async () => {
    api.read.mockResolvedValueOnce({ data: {...plan,stripe_base_subscription_id:null} })
    const session = {mode:'subscription',subscription:subscription.id, metadata}
    expect((await webhook(event('checkout.session.completed',session))).status).toBe(200)
    expect(api.update).toHaveBeenLastCalledWith(expect.objectContaining({status:'active'}))
    const invoice = {parent:{subscription_details:{subscription:'sub_1'}}}
    api.retrieve.mockResolvedValue({...subscription,status:'past_due'})
    await webhook(event('invoice.payment_failed',invoice))
    expect(api.update).toHaveBeenLastCalledWith(expect.objectContaining({status:'past_due'}))
    api.retrieve.mockResolvedValue({...subscription,cancel_at_period_end:true})
    await webhook(event('invoice.payment_succeeded',invoice))
    expect(api.update).toHaveBeenLastCalledWith(expect.objectContaining({status:'active',cancel_at_period_end:true}))
    api.retrieve.mockResolvedValue({...subscription,status:'canceled'})
    await webhook(event('customer.subscription.deleted',subscription))
    await webhook(event('checkout.session.completed',session))
    expect(api.update).toHaveBeenLastCalledWith(expect.objectContaining({status:'canceled'}))
  })
  it('ignores a stale event for a subscription replaced by a later purchase', async () => {
    api.read.mockResolvedValue({data:{...plan,stripe_base_subscription_id:'sub_new'}})
    expect((await webhook(event('customer.subscription.deleted',subscription))).status).toBe(200)
    expect(api.update).not.toHaveBeenCalled()
  })
})

it('tracks a new purchase after cancellation without reopening the old plan', async () => {
  api.read.mockResolvedValue({ data: { ...plan, status: 'canceled' } })
  api.list.mockResolvedValue({ data: [{ id: 'cs_old', status: 'complete', subscription: 'sub_1' }] })
  expect((await checkout(request())).status).toBe(200)
  const replacement = api.create.mock.calls[0][0].subscription_data.metadata
  expect(replacement.replaces).toBe('sub_1')
  const sub = { ...subscription, id: 'sub_next', metadata: replacement }
  api.retrieve.mockResolvedValue(sub)
  expect((await webhook(event('customer.subscription.created', sub))).status).toBe(200)
  expect(api.update).toHaveBeenCalledWith(expect.objectContaining({
    status: 'active', stripe_base_subscription_id: 'sub_next',
  }))
})

it('rejects a webhook if the saved Stripe customer and subscription owner disagree', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  try {
    api.retrieve.mockResolvedValue({ ...subscription, customer: 'another_customer' })
    expect((await webhook(event('customer.subscription.updated', subscription))).status).toBe(500)
    expect(api.update).not.toHaveBeenCalled()
  } finally { log.mockRestore() }
})
