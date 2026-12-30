import Link from 'next/link'
import { Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getServerTranslator } from '@/lib/i18n/server'
import { SOLFEO_ROUTE } from '@/lib/solfeo/hybrid'
import { SOLFEO_PRICE } from '@/lib/payments/solfeo'

export async function CourseLock({ title, solfeo = false }: { title: string; solfeo?: boolean }) {
  const { t } = await getServerTranslator()
  return (
    <section className="mx-auto my-8 flex max-w-lg flex-col items-center gap-4 rounded-2xl border border-border bg-card p-6 text-center shadow-card sm:p-10">
      <span className="rounded-full bg-primary/10 p-4 text-primary"><Lock aria-hidden /></span>
      <p className="text-sm font-semibold text-muted-foreground">{title}</p>
      <h1 className="font-heading text-2xl font-bold">{t(solfeo ? 'solfeoPlan.unlock' : 'solfeoPlan.unavailable')}</h1>
      <p className="text-muted-foreground">{t(solfeo ? 'solfeoPlan.intro' : 'solfeoPlan.only')}</p>
      {solfeo && <Button asChild variant="chunky" size="lg" className="h-auto min-h-12 max-w-full whitespace-normal px-4 py-3">
        <Link href="/dashboard/subscribe">{t('solfeoPlan.checkout', { price: SOLFEO_PRICE })}</Link>
      </Button>}
      <Button asChild variant={solfeo ? 'outline' : 'chunky'}>
        <Link href={SOLFEO_ROUTE}>{t(solfeo ? 'solfeoPlan.preview' : 'solfeoPlan.start')}</Link>
      </Button>
    </section>
  )
}
