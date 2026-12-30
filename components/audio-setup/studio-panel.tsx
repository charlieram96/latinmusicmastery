'use client'

import { useId, type ReactNode } from 'react'
import { AudioLines, Check, Mic, X } from 'lucide-react'
import { InstrumentArt } from './instrument-art'
import s from './studio.module.css'

type Props = {
  es: boolean
  title: string
  steps: string[]
  step: number
  instrument: string
  label: string
  active?: boolean
  clipped?: boolean
  level?: number
  meter?: ReactNode
  children: ReactNode
  onClose?: () => void
  actions?: ReactNode
  badge?: string
}

export function LevelMeter({ active, level = 0, clipped, es }: Pick<Props, 'active' | 'level' | 'clipped' | 'es'>) {
  const n = active && level > 0 ? Math.max(0, Math.min(1, 1 + Math.log10(level) / 3)) : 0
  const db = n ? Math.round(20 * Math.log10(level)) : null
  const label = es ? 'Nivel de entrada' : 'Input level'
  return (
    <div className={s.meter}>
      <div className={s.meterHead}>
        <span>
          <Mic size={14} />
          {label}
        </span>
        <b>{clipped ? (es ? 'Saturado' : 'Clipping') : db === null ? '— dB' : db + ' dB'}</b>
      </div>
      <div
        className={s.bars}
        role="meter"
        aria-label={label}
        aria-valuenow={Math.round(100 * n)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        {Array.from({ length: 32 }, (_, i) => (
          <i key={i} data-on={i < Math.ceil(32 * n)} />
        ))}
      </div>
      <div className={s.ticks} aria-hidden>
        <span>−60</span>
        <span>−45</span>
        <span>−30</span>
        <span>−15</span>
        <span>0</span>
      </div>
    </div>
  )
}

export function StudioPanel({
  es,
  title,
  steps,
  step,
  instrument,
  label,
  level,
  active,
  clipped,
  meter,
  children,
  actions,
  badge,
  onClose,
}: Props) {
  const id = useId()
  return (
    <div className={s.container} data-soundcheck="">
      <section className={s.studio} aria-labelledby={id}>
        <header className={s.header}>
          <span className={s.brand}>
            <AudioLines size={21} />
            {badge ?? (es ? 'Prueba de sonido' : 'Soundcheck')}
          </span>
          {steps.length > 0 && (
            <span className={s.counter}>
              {es ? 'Paso' : 'Step'} {step + 1} / {steps.length}
            </span>
          )}
          {onClose && (
            <button
              className={s.close}
              type="button"
              aria-label={es ? 'Cerrar preparación' : 'Close setup'}
              onClick={onClose}
            >
              <X size={19} />
            </button>
          )}
        </header>
        <div className={s.body}>
          <div className={s.console}>
            <div className={s.visual}>
              <div className={s.orbit} />
              <div aria-hidden className={s.wave}>
                {Array.from({ length: 59 }, (_, i) => (
                  <i
                    key={i}
                    style={{
                      height:
                        5 +
                        Math.abs(Math.sin(i * 0.95) * Math.sin(i * 0.29)) *
                          (active ? 30 + Math.min(70, (level ?? 0) * 360) : 28) +
                        '%',
                    }}
                  />
                ))}
              </div>
              <InstrumentArt instrument={instrument} />
            </div>
            <strong className={s.instrument}>{label}</strong>
            {meter ?? <LevelMeter es={es} active={active} level={level} clipped={clipped} />}
          </div>
          <div className={s.work}>
            {steps.length > 0 && (
              <ol className={s.steps} aria-label={es ? 'Pasos de preparación' : 'Setup progress'}>
                {steps.map((name, i) => (
                  <li
                    key={name}
                    data-guide-column={i + 1}
                    data-past={i < step}
                    aria-current={i === step ? 'step' : undefined}
                  >
                    <span>{i < step ? <Check size={14} strokeWidth={3} /> : i + 1}</span>
                    <b>{name}</b>
                  </li>
                ))}
              </ol>
            )}
            <div className={s.focus}>
              <h2 id={id}>{title}</h2>
              {children}
            </div>
            {actions && <div className={s.actions}>{actions}</div>}
          </div>
        </div>
      </section>
    </div>
  )
}
