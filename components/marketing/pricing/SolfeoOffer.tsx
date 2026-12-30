import Link from 'next/link'
import { SOLFEO_PRICE } from '@/lib/payments/solfeo'
import { SOLFEO_ROUTE } from '@/lib/solfeo/hybrid'

type Translate = (key: string, params?: Record<string, string | number>) => string

export function SolfeoOffer({ t }: { t: Translate }) {
  return <div className="price-grid">
    <div className="calc" style={{ display: 'grid', gap: 20 }}>
      <span className="sp-label">{t('solfeoPlan.title')}</span>
      <h2 className="h2" style={{ fontSize: 'clamp(32px, 4vw, 52px)' }}>
        {t('solfeoPlan.monthly', { price: SOLFEO_PRICE })}
      </h2>
      <p>{t('solfeoPlan.renewal')}</p>
      <Link prefetch={false} className="btn btn-hot" href="/dashboard/subscribe">{t('solfeoPlan.view')}</Link>
    </div>
    <div className="inc" style={{ display: 'grid', gap: 18, alignContent: 'center' }}>
      <h3 className="sp-label">{t('solfeoPlan.free')}</h3>
      <p className="lede">{t('solfeoPlan.benefit')}</p>
      <p>{t('solfeoPlan.only')}</p>
      <Link prefetch={false} className="btn btn-ghost" href={SOLFEO_ROUTE}>{t('solfeoPlan.preview')}</Link>
    </div>
  </div>
}
