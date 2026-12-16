import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react'
import type { VisualResult } from './model'

const labels = {
  en: { perfect: 'Perfect', good: 'Good', ok: 'OK', miss: 'Missed', early: 'Early', late: 'Late', on_time: 'On time' },
  es: { perfect: 'Perfecto', good: 'Bien', ok: 'Regular', miss: 'Fallaste', early: 'Antes', late: 'Tarde', on_time: 'A tiempo' },
}

/** The scorer owns both the grade and its timing window, including pitch misses. */
export function HitFeedback({ result, locale, paused }: { result: VisualResult; locale: 'en' | 'es'; paused?: boolean }) {
  const [expired, setExpired] = useState(false)
  useEffect(() => {
    // Expire the cue even when reduced motion disables the CSS fade.
    const timeout = window.setTimeout(() => setExpired(true), 1050)
    return () => window.clearTimeout(timeout)
  }, [])
  if (expired || paused) return null
  const { grade, offsetMs } = result
  const timing = grade === 'miss' ? null : result.timing
  const Icon = grade === 'miss' ? X : timing === 'early' ? ArrowLeft : timing === 'late' ? ArrowRight : Check
  const text = labels[locale]
  const showMs = timing && timing !== 'on_time' && offsetMs != null && Number.isFinite(offsetMs)
  return (
    <div className="ps-hit" data-grade={grade} data-timing={timing}>
      <Icon size={18} strokeWidth={3} aria-hidden="true" />
      <strong>{text[grade]}</strong>
      {timing && <span>{text[timing]}{showMs && <b> {Math.round(Math.abs(offsetMs))} ms</b>}</span>}
    </div>
  )
}
