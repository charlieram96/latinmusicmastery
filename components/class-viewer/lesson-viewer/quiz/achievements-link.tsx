'use client'

import Link from 'next/link'
import { useTranslation } from '@/components/language-provider'
import completion from './completion-actions.module.css'

/** Shared destination for every completed quiz, in either learning world. */
export function AchievementsLink() {
  const { locale } = useTranslation()
  return <Link className={completion.achievementsLink} href="/dashboard/achievements">
    {locale === 'es' ? 'Ver mis logros →' : 'View my achievements →'}
  </Link>
}
