'use client'

import { useTranslation } from '@/components/language-provider'

/** Immediate navigation feedback while the public catalog is prepared. */
export default function ExploreLoading() {
  const { locale } = useTranslation()
  return (
    <section className="sec wrap" aria-busy="true" style={{ paddingBlock: 'clamp(48px,8vw,100px)', minHeight: '70vh' }}>
      <p className="eyebrow" role="status">{locale === 'es' ? 'Cargando cursos…' : 'Loading courses…'}</p>
      <div aria-hidden="true" className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="aspect-[3/4] rounded-2xl border border-current/10 bg-current/5 motion-safe:animate-pulse" />
        ))}
      </div>
    </section>
  )
}
