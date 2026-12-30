'use client'

import { useId, useState, type ReactNode } from 'react'
import styles from './subdivision-control.module.css'

type Props = {
  es: boolean
  playing: boolean
  checked: boolean
  onChange: (value: boolean) => void
}

export function SubdivisionControl({es, playing, checked, onChange}: Props) {
  const hint = useId()
  return <label className={styles.control} data-subdivision="">
    <input type="checkbox" checked={checked} disabled={playing}
      aria-describedby={hint} onChange={e=>onChange(e.target.checked)}/>
    <span>{es?'Habilitar subdivisión':'Enable subdivision'}</span>
    <small id={hint} aria-hidden="true">
      {checked ? (es?'3 clics por tiempo':'3 clicks per beat') : (es?'1 clic por tiempo':'1 click per beat')}
    </small>
  </label>
}

export function useSubdivision(es: boolean, compound: boolean) {
  const [enabled, setEnabled] = useState(false)
  return {
    subdivide: compound && enabled,
    control: (playing: boolean) => compound
      ? <SubdivisionControl es={es} checked={enabled} onChange={setEnabled} playing={playing}/>
      : null,
  }
}

export function SubdivisionStaff({control, children}: {control: ReactNode; children: ReactNode}) {
  if (!control) return <>{children}</>
  return <div className={styles.frame}>
    <div className={styles.pair}>
      {control}
      <div className={styles.music}>{children}</div>
    </div>
  </div>
}
