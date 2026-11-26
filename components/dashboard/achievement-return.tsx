'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { useTranslation } from '@/components/language-provider'
import { ACHIEVEMENT_RETURN_KEY, CAPTURE_ACHIEVEMENT_RETURN, readAchievementReturn, safeReturnHref, type AchievementReturn } from '@/lib/navigation/achievement-return'

/** Capture all entry links, including the global sidebar and mobile navigation. */
export function AchievementReturnTracker() {
  const pathname = usePathname()
  useEffect(() => {
    const capture = (event: MouseEvent) => {
      const anchor = event.target instanceof Element ? event.target.closest('a') : null
      if (!anchor || event.defaultPrevented) return
      const destination = new URL(anchor.href, location.href)
      const href = location.pathname + location.search + location.hash
      if (destination.origin !== location.origin || destination.pathname !== '/dashboard/achievements' || !safeReturnHref(href)) return
      const saved: AchievementReturn = { href, states: {} }
      window.dispatchEvent(new CustomEvent(CAPTURE_ACHIEVEMENT_RETURN, { detail: saved }))
      try { sessionStorage.setItem(ACHIEVEMENT_RETURN_KEY, JSON.stringify(saved)) } catch { /* Optional browser storage. */ }
    }
    document.addEventListener('click', capture, true)
    return () => document.removeEventListener('click', capture, true)
  }, [pathname])
  return null
}

export function AchievementReturnButton() {
  const { locale } = useTranslation()
  const [target, setTarget] = useState<AchievementReturn | null>(null)
  useEffect(() => { setTarget(readAchievementReturn()) }, [])
  if (!target) return null
  const isClass = target.href.startsWith('/dashboard/course/') || target.href.startsWith('/solfeo-preview')
  return <Button asChild variant="outline"><Link href={target.href} onClick={() => {
    try { sessionStorage.setItem(ACHIEVEMENT_RETURN_KEY, JSON.stringify({ ...target, pending: true })) } catch { /* Navigate even without storage. */ }
  }}><ArrowLeft size={18} className="mr-2" />{locale === 'es' ? (isClass ? 'Regresar a la clase' : 'Regresar a donde estaba') : (isClass ? 'Return to class' : 'Return to where I was')}</Link></Button>
}
