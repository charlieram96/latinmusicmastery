import type { Metadata } from 'next'
import { getServerTranslator } from '@/lib/i18n/server'
import { PageHead, Accent } from '@/components/marketing/site/PageHead'
import { SolfeoOffer } from '@/components/marketing/pricing/SolfeoOffer'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerTranslator()
  return { title: t('solfeoPlan.title'), description: t('solfeoPlan.intro') }
}

export default async function PricingPage() {
  const { t } = await getServerTranslator()
  return <>
    <PageHead
      crumbs={[{ label: t('marketing.site.common.home'), href: '/' }, { label: t('marketing.site.pricing.crumb') }]}
      title={<Accent>{t('solfeoPlan.title')}</Accent>}
      lede={t('solfeoPlan.intro')}
    />
    <section className="sec" style={{ paddingTop: 'clamp(30px,5vw,70px)' }}>
      <div className="wrap"><SolfeoOffer t={t} /></div>
    </section>
  </>
}
