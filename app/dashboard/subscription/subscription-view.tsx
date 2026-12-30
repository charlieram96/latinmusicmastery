'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Music } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ManageSubscriptionButton } from '@/components/manage-subscription-button'
import { PageHeader } from '@/components/dashboard/page-header'
import { useTranslation } from '@/components/language-provider'
import { SOLFEO_ROUTE } from '@/lib/solfeo/hybrid'
import { SOLFEO_PRICE } from '@/lib/payments/solfeo'

export function SubscriptionView({ status, end, canceling, canManage }: {
  status: 'current' | 'pending' | 'due' | 'ended' | 'intro' | 'error'
  end: string | null
  canceling: boolean
  canManage: boolean
}) {
  const { t, locale } = useTranslation()
  const router = useRouter()
  const [waiting, setWaiting] = useState(true)
  useEffect(() => {
    if (status !== 'pending') return
    let checks = 0
    const timer = setInterval(() => {
      router.refresh()
      if (++checks === 8) {
        clearInterval(timer)
        setWaiting(false)
      }
    }, 2500)
    return () => clearInterval(timer)
  }, [router, status])

  const date = end && new Date(end).toLocaleDateString(locale, { dateStyle: 'long' })
  return <>
    <PageHeader title={t('dashboard.pages.subscription.title')} />
    <section className="grid max-w-xl grid-cols-1 gap-4 rounded-2xl border border-primary/30 bg-card p-6 shadow-card">
      <h2 className="flex items-center gap-2 font-heading text-2xl font-bold"><Music className="text-primary" />{t('solfeoPlan.title')}</h2>
      <p className="font-semibold">{t('solfeoPlan.monthly', { price: SOLFEO_PRICE })}</p>
      <p role="status">{t('solfeoPlan.' + status)}</p>
      {status === 'current' && date && <p>{t(canceling ? 'solfeoPlan.ends' : 'solfeoPlan.renews', { date })}</p>}
      {(status === 'intro' || status === 'ended') && <Button variant="chunky" className="h-auto min-h-12 whitespace-normal py-3 text-center" asChild>
        <Link href="/dashboard/subscribe">{t('solfeoPlan.checkout', { price: SOLFEO_PRICE })}</Link>
      </Button>}
      {(status === 'error' || (status === 'pending' && !waiting)) && <Button onClick={() => status === 'pending' ? router.replace('/dashboard/subscription') : router.refresh()}>{t('solfeoPlan.retry')}</Button>}
      {canManage && <ManageSubscriptionButton />}
      <Link href={SOLFEO_ROUTE} className="font-semibold text-primary hover:underline">{t(status === 'current' ? 'solfeoPlan.open' : 'solfeoPlan.preview')}</Link>
    </section>
  </>
}
