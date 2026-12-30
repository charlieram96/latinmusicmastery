'use client'

import { useState, useTransition } from 'react'
import { updatePricing } from '@/app/actions/pricing'
import { useTranslation } from '@/components/language-provider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SOLFEO_PRICE } from '@/lib/payments/solfeo'

export function PricingForm({ priceId, managed }: { priceId: string; managed: boolean }) {
  const [pending, startTransition] = useTransition()
  const [saved, setSaved] = useState<boolean | null>(null)
  const { t } = useTranslation()
  return (
    <form className="space-y-4 rounded-2xl border bg-card p-6" onSubmit={event => {
      event.preventDefault()
      const form = new FormData(event.currentTarget)
      setSaved(null)
      startTransition(async () => setSaved(await updatePricing(form).catch(() => false)))
    }}>
      <h2 className="text-xl font-bold">{t('solfeoPlan.title')} · {t('solfeoPlan.monthly', { price: SOLFEO_PRICE })}</h2>
      <p>{t('solfeoPlan.only')}</p>
      <div className="space-y-2">
        <Label htmlFor="stripe_price_id">{t('solfeoPlan.stripePrice')}</Label>
        <Input id="stripe_price_id" name="stripe_price_id" placeholder="price_..." defaultValue={priceId}
          readOnly={managed} required spellCheck={false} onChange={() => setSaved(null)} />
        <p className="text-sm text-muted-foreground">{t(managed ? 'solfeoPlan.managed' : 'solfeoPlan.priceHelp', { price: SOLFEO_PRICE })}</p>
      </div>
      {saved !== null && <p role="status">{t(saved ? 'solfeoPlan.saved' : 'solfeoPlan.saveFailed')}</p>}
      {!managed && <Button type="submit" disabled={pending}>{t('solfeoPlan.save')}</Button>}
    </form>
  )
}
