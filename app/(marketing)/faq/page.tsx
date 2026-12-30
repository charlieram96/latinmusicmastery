import type { Metadata } from 'next'
import Link from 'next/link'
import { getServerTranslator } from '@/lib/i18n/server'
import { buildFaq } from '@/lib/marketing/pages/faq'
import { PageHead, Accent } from '@/components/marketing/site/PageHead'
import { FaqNav } from '@/components/marketing/pages/FaqNav'
import '../styles/pages.css'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerTranslator()
  return { title: t('marketing.site.faq.metaTitle'), description: t('marketing.site.faq.metaDescription') }
}

const F = 'marketing.site.faq'

export default async function FaqPage() {
  const { t } = await getServerTranslator()
  const faq = buildFaq(t)

  return (
    <>
      <PageHead crumbsLabel={t('marketing.common.breadcrumb')}
        crumbs={[{ label: t('marketing.site.common.home'), href: '/' }, { label: t(`${F}.crumb`) }]}
        title={<>{t(`${F}.title`)} <Accent>{t(`${F}.titleAccent`)}</Accent></>}
        lede={<>{t(`${F}.lede`)} <Link href="/contact" style={{ color: 'var(--ambar)' }}>{t(`${F}.ledeLink`)}</Link></>}
      />
      <section className="sec" style={{ paddingTop: 'clamp(48px,6vw,88px)' }}>
        <div className="wrap faq-grid">
          <FaqNav label={t(`${F}.navLabel`)} items={faq.map(c => ({ id: c.id, title: c.title }))} />
          <div>
            {faq.map((cat, i) => (
              <div className="faq-cat" id={cat.id} key={cat.id}>
                <h2>{cat.title}</h2>
                {cat.items.map((item, j) => (
                  <details className="qa" key={j} open={i === 0 && j === 0}>
                    <summary><span>{item.q}</span><i aria-hidden="true">+</i></summary>
                    <p>{item.a}</p>
                  </details>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
