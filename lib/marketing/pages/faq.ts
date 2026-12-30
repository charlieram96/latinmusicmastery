import { SOLFEO_PRICE } from '@/lib/payments/solfeo'

type T = (key: string, params?: Record<string, string | number>) => string

export interface FaqCategory { id: string; title: string; items: { q: string; a: string }[] }

const K = 'marketing.site.faq'

export function buildFaq(t: T): FaqCategory[] {
  const qa = (k: string, a?: string) => ({ q: t(`${K}.${k}Q`), a: a ?? t(`${K}.${k}A`) })
  return [
    {
      id: 'getting-started',
      title: t(`${K}.cats.start`),
      items: [
        qa('start.what'),
        qa('start.instruments', t('solfeoPlan.only')),
        qa('start.lessons', t('solfeoPlan.benefit')),
      ],
    },
    {
      id: 'billing',
      title: t(`${K}.cats.billing`),
      items: [
        qa('billing.cost', t('solfeoPlan.priceFaq', {base: SOLFEO_PRICE})),
        qa('billing.cancel'),
        qa('billing.secure'),
      ],
    },
    {
      id: 'playsense',
      title: t(`${K}.cats.playsense`),
      items: [qa('playsense.needs'), qa('playsense.download'), qa('playsense.percussion')],
    },
  ]
}
