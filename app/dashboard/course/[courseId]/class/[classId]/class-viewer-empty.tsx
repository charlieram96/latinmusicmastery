'use client'

import { Clock3, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { useTranslation } from '@/components/language-provider'

export function ClassViewerEmpty({next}: {next?: {title:string; href:string} | null}) {
  const { t } = useTranslation()
  return (
    <div className="cf-course-state">
      <Clock3 aria-hidden size={32}/>
      <h2>{t('dashboard.classViewer.states.preparing')}</h2>
      <p>{t('dashboard.pages.course.class.emptyContent')}</p>
      {next && <Link href={next.href}>
        <span><small className="lx-eyebrow block">{t('dashboard.classViewer.states.next')}</small>{next.title}</span><ChevronRight size={18} aria-hidden/>
      </Link>}
    </div>
  )
}
