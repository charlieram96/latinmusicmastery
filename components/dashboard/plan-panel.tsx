'use client'

import Link from 'next/link'
import { Music } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTranslation } from '@/components/language-provider'
import { SOLFEO_ROUTE } from '@/lib/solfeo/hybrid'
import { SOLFEO_PRICE } from '@/lib/payments/solfeo'

export function PlanPanel({ paid, isAdmin }: { paid: boolean; isAdmin: boolean }) {
  const { t } = useTranslation()
  return (
    <section className="mb-6 flex flex-wrap items-center gap-4 rounded-2xl border border-primary/35 bg-card bg-gradient-to-r from-primary/10 p-5 shadow-card">
      <Music className="text-primary" aria-hidden />
      <div className="min-w-48 flex-1">
        <h2 className="font-heading text-lg font-bold">{t('solfeoPlan.title')}</h2>
        {!isAdmin && <p className="text-sm text-muted-foreground">{paid
          ? t('solfeoPlan.monthly', { price: SOLFEO_PRICE })
          : t('solfeoPlan.intro')}</p>}
      </div>
      <Button asChild variant="chunky">
        <Link href={SOLFEO_ROUTE}>{t(paid || isAdmin ? 'solfeoPlan.open' : 'solfeoPlan.preview')}</Link>
      </Button>
      {(!isAdmin || paid) && <Link className="text-sm font-semibold text-primary hover:underline" href="/dashboard/subscription">
        {t('solfeoPlan.view')}
      </Link>}
    </section>
  )
}
