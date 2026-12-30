import Link from 'next/link'
import { ArrowLeft, ArrowRight, LockKeyhole, Music2, Play } from 'lucide-react'
import { getServerTranslator } from '@/lib/i18n/server'
import { SOLFEO_ROUTE } from '@/lib/solfeo/hybrid'
import { SOLFEO_PRICE } from '@/lib/payments/solfeo'
import s from './course-lock.module.css'

function LockedRecord() {
  return (
    <div aria-hidden className={s.art}>
      <div className={s.disc}>
        <div className={s.label}>
          <div className={s.padlock}>
            <span />
            <i />
          </div>
        </div>
      </div>
      <svg viewBox="0 0 360 360" fill="none" className={s.notes}>
        <g stroke="currentColor" opacity=".5">
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} transform={`translate(0 ${i * 7})`} d="M-12 233Q17 236 57 203M301 128Q333 97 372 107" />
          ))}
        </g>
        <path
          fill="currentColor"
          d="m64 77 3 9 9 3-9 3-3 9-3-9-9-3 9-3zm231 185 4 12 12 4-12 4-4 12-4-12-12-4 12-4z"
        />
        <g fill="currentColor" transform="translate(302 69) rotate(12)">
          <path d="M0 0 25 -8V22H22V1L3 7V28H0Z" />
          <ellipse rx="6.5" ry="4.5" cx="-3" cy="28" />
          <ellipse rx="6.5" ry="4.5" cx="19" cy="22" />
        </g>
        <Music2 x={37} y={256} width={31} height={31} strokeWidth={2.5} />
      </svg>
    </div>
  )
}

export async function CourseLock({ title, previewHref }: { title: string; previewHref?: string }) {
  const solfeo = !!previewHref
  const { t } = await getServerTranslator()
  return (
    <div className={s.wrap}>
      <section data-course-lock={solfeo ? 'lesson' : 'course'} className={s.card} aria-labelledby="locked-title">
        <LockedRecord />
        <div className={s.copy}>
          <span className={s.badge}>
            <LockKeyhole size={14} aria-hidden />
            {t(solfeo ? 'solfeoPlan.lessonLocked' : 'solfeoPlan.locked')}
          </span>
          <h1 id="locked-title">{title}</h1>
          <p>{solfeo ? t('solfeoPlan.intro') : t('solfeoPlan.only')}</p>
          <Link className={s.primary} href={solfeo ? '/dashboard/subscribe' : SOLFEO_ROUTE}>
            {solfeo ? t('solfeoPlan.checkout', { price: SOLFEO_PRICE }) : t('solfeoPlan.start')}
            <ArrowRight size={18} aria-hidden />
          </Link>
          <Link className={s.back} href={previewHref ?? '/dashboard/courses'}>
            {solfeo ? <Play size={15} fill="currentColor" aria-hidden /> : <ArrowLeft size={17} aria-hidden />}
            {t(solfeo ? 'solfeoPlan.preview' : 'courseFrame.browse')}
          </Link>
        </div>
      </section>
    </div>
  )
}
