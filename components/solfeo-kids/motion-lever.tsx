'use client'

import { useRef, useState, type PointerEvent } from 'react'
import { useTranslation } from '@/components/language-provider'
import s from './motion-lever.module.css'

type Props = { enabled: boolean; onChange: (enabled: boolean) => void }

export function MotionLever({ enabled, onChange }: Props) {
  const es = useTranslation().locale === 'es'
  const label = es ? 'Animaciones' : 'Animations'
  const drag = useRef<{ id: number; x: number } | null>(null)
  const ignoreClick = useRef(false)
  const [preview, setPreview] = useState<boolean | null>(null)

  function start(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0 || !event.isPrimary) return
    ignoreClick.current = false
    drag.current = { id: event.pointerId, x: event.clientX }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function direction(event: PointerEvent<HTMLButtonElement>) {
    const start = drag.current
    if (!start || start.id !== event.pointerId) return null
    const distance = event.clientX - start.x
    return Math.abs(distance) < 9 ? null : distance > 0
  }

  function cancel(event: PointerEvent<HTMLButtonElement>) {
    if (drag.current?.id !== event.pointerId) return
    drag.current = null
    setPreview(null)
  }

  function finish(event: PointerEvent<HTMLButtonElement>) {
    const value = direction(event)
    cancel(event)
    if (value === null) return
    // The browser dispatches a click after pointerup even with pointer capture.
    ignoreClick.current = true
    onChange(value)
  }

  return <button type="button" className={s.lever} data-motion-toggle="" data-narration-ignore
    role="switch" aria-checked={enabled} aria-label={label} data-right={preview ?? enabled}
    title={enabled ? (es ? 'Pausar animaciones' : 'Pause animations') : (es ? 'Activar animaciones' : 'Play animations')}
    onPointerDown={start} onPointerMove={event => {
      if (drag.current?.id === event.pointerId) setPreview(direction(event))
    }}
    onPointerUp={finish} onPointerCancel={cancel} onLostPointerCapture={cancel}
    onClick={event => {
      if (!ignoreClick.current || event.detail === 0) onChange(!enabled)
      ignoreClick.current = false
    }}
    onKeyDown={event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        event.stopPropagation()
        onChange(event.key === 'ArrowRight')
      }
    }}>
    <span aria-hidden="true" className={s.deck}>
      <span className={s.socket}>
        <span className={s.shaft}><span className={s.ball}/></span>
      </span>
      <span className={s.display}>{label}<b>{enabled ? 'ON' : 'OFF'}</b></span>
    </span>
  </button>
}
