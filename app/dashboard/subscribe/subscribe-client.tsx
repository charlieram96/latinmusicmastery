'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, Check, Music } from 'lucide-react'
import { useTranslation } from '@/components/language-provider'
import { Button } from '@/components/ui/button'
import { SOLFEO_ID, SOLFEO_ROUTE } from '@/lib/solfeo/hybrid'
import { SOLFEO_PRICE } from '@/lib/payments/solfeo'

export function SubscribeClient({ canceled }: { canceled: boolean }) {
  const { t } = useTranslation()
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)
  async function checkout() {
    setLoading(true)
    setFailed(false)
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId: SOLFEO_ID }),
      })
      if (response.status === 409) return window.location.assign('/dashboard/subscription')
      const data = await response.json()
      if (!response.ok || !data.url) throw new Error('Checkout unavailable')
      window.location.assign(data.url)
    } catch {
      setFailed(true)
      setLoading(false)
    }
  }
  return (
    <section className="mx-auto my-6 max-w-2xl overflow-hidden rounded-2xl border border-primary/35 bg-card shadow-card">
      <div className="bg-gradient-to-br from-primary/15 to-transparent p-6 sm:p-9">
        <p className="flex items-center gap-2 text-sm font-semibold text-primary"><Music size={18} />{t('solfeoPlan.title')}</p>
        <h1 className="mt-3 font-heading text-3xl font-bold">{t('solfeoPlan.offer')}</h1>
        <p className="mt-3 text-muted-foreground">{t('solfeoPlan.intro')}</p>
        <p className="mt-3 flex items-start gap-2 text-sm"><Check className="shrink-0 text-primary" size={18} />{t('solfeoPlan.benefit')}</p>
      </div>
      <div className="grid grid-cols-1 gap-4 border-t border-border p-6 sm:p-9">
        <h2 className="font-heading text-2xl font-bold">{t('solfeoPlan.monthly', { price: SOLFEO_PRICE })}</h2>
        <p className="text-sm text-muted-foreground">{t('solfeoPlan.renewal')}</p>
        {canceled && <p role="status">{t('dashboard.pages.subscribe.canceled')}</p>}
        {failed && <p role="alert" className="text-destructive">{t('dashboard.pages.subscribe.errors.checkoutFailed')}</p>}
        <Button variant="chunky" size="lg" className="h-auto min-h-12 w-full min-w-0 whitespace-normal px-3 py-3" onClick={checkout} disabled={loading}>
          {loading ? t('common.loading') : t('solfeoPlan.checkout', { price: SOLFEO_PRICE })}<ArrowRight />
        </Button>
        <Link className="text-center text-sm font-semibold text-primary hover:underline" href={SOLFEO_ROUTE}>{t('solfeoPlan.preview')}</Link>
        <p className="text-center text-xs text-muted-foreground">{t('solfeoPlan.only')}</p>
      </div>
    </section>
  )
}
