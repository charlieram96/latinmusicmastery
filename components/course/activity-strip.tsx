'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { BookOpen, Check, Drum, ListChecks, Music2 } from 'lucide-react'

export function KindIcon({ kind, done }: { kind: string; done?: boolean }) {
  const Icon = done ? Check : kind === 'EXERCISE' ? Music2 : kind === 'QUIZ' ? ListChecks : kind === 'JAM_SESSION' ? Drum : BookOpen
  return <Icon aria-hidden className="cf-kind" data-completed={done || undefined} size={16} strokeWidth={done ? 3 : 1.9}/>
}

export function ActivityStrip({ label, active, children, count }: { label: string; active: string | number; count: number; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const nav = ref.current
    if (!nav) return
    const reveal = () => {
      const selected = nav.querySelector<HTMLElement>('[aria-current]')
      if (!selected) return
      const bounds = nav.getBoundingClientRect(), item = selected.getBoundingClientRect()
      if (item.left < bounds.left) nav.scrollLeft += item.left - bounds.left - 4
      else if (item.right > bounds.right) nav.scrollLeft += item.right - bounds.right + 4
    }
    reveal()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(reveal)
    observer.observe(nav)
    return () => observer.disconnect()
  }, [active])
  return <nav ref={ref} aria-label={label} data-count={count} className="lx-parts lmm-activity-tabs cf-strip">{children}</nav>
}
