'use client'

import {useEffect, useLayoutEffect, useRef, useState} from 'react'
import {createPortal} from 'react-dom'
import {useTranslation} from '@/components/language-provider'
import {BOOK_PLAYBACK_STATE, BOOK_SOUND_STOP, type BookPlaybackState} from '@/lib/solfeo/book-playback'
import styles from './preparation-indicator.module.css'

type Position = {current: number; total: number}

export function PreparationIndicator({current, total}: Position) {
  const {locale} = useTranslation()
  const [host, setHost] = useState<Element | null>(null)
  useEffect(() => {
    const update = () => setHost(document.fullscreenElement ?? document.body)
    update()
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])
  // Reserve a clear spot once per count-in. Moving the strip on each click
  // would make it hard to follow, especially in a scrolling lesson.
  const panel = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = panel.current
    if (!el) return
    const place = () => {
      el.style.removeProperty('translate')
      const box = el.getBoundingClientRect()
      const clear = (dx: number, dy: number) => {
        if (box.left + dx < 6 || box.right + dx > innerWidth - 6 ||
            box.top + dy < 6 || box.bottom + dy > innerHeight - 6) return false
        for (let x = box.left + dx + 5; x < box.right + dx; x += 28) {
          for (const y of [box.top + 4, box.top + box.height/2, box.bottom - 4]) {
            if (document.elementFromPoint?.(x, y + dy)?.closest('button, label, input, select, a, [role="button"], [data-staff-viewport], svg')) return false
          }
        }
        return true
      }
      const side = Math.round(box.width * .93)
      for (const [x,y] of [[0,0],[-side,0],[side,0],[0,-box.height-12],[0,box.height+6],[0,12-box.top]]) {
        if (clear(x,y)) {
          el.style.translate = x + 'px ' + y + 'px'
          return
        }
      }
    }
    place()
    window.addEventListener('resize',place)
    return () => window.removeEventListener('resize',place)
  }, [host,total])
  if (!host || current < 1 || current > total) return null
  const label = locale === 'es' ? 'Preparación' : 'Count-in'
  return createPortal(
    <div ref={panel} className={styles.panel} role="status" data-solfeo-preparation="" aria-atomic="true">
      <span>{label}</span>
      <span className="sr-only">{current} / {total}</span>
      <div className={styles.beats} aria-hidden="true">
        {Array.from({length: total}, (_, i) => (
          <span key={i} aria-current={i + 1 === current ? 'step' : undefined}>{i + 1}</span>
        ))}
      </div>
    </div>,
    host
  )
}

// A single listener follows the active example, including when a page has many scores.
// The event's count may be remaining or elapsed. The beat is always one-based.
export function BookPreparation() {
  const [position, setPosition] = useState<Position | null>(null)
  useEffect(() => {
    const clear = () => setPosition(null)
    const update = (event: Event) => {
      const {playing, count, beat, beatsPerBar, subdivision} = (event as CustomEvent<BookPlaybackState>).detail
      if (!playing || !count) return clear()
      setPosition(subdivision
        ? {current: (beat - 1) * 3 + subdivision, total: beatsPerBar * 3}
        : {current: beat, total: beatsPerBar})
    }
    window.addEventListener(BOOK_PLAYBACK_STATE, update)
    window.addEventListener(BOOK_SOUND_STOP, clear)
    return () => {
      window.removeEventListener(BOOK_PLAYBACK_STATE, update)
      window.removeEventListener(BOOK_SOUND_STOP, clear)
    }
  }, [])
  return position && <PreparationIndicator {...position}/>
}
