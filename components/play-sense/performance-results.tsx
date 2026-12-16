'use client'

import { useEffect, useId, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import Image from 'next/image'
import { ArrowRight, Check, ChevronDown, Clock3, Eye, Flame, RotateCcw, Sparkles, Star, Target, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTranslation } from '@/components/language-provider'
import type { AttemptStats } from '@/lib/play-sense/types'
import { getLetterGrade } from '@/lib/play-sense/exercise-utils'
import { getStarCount } from '@/lib/play-sense/animations'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import type { TimingReview as Review } from '@/lib/play-sense/timing-review'
import { TimingReview } from './timing-review'
import { PracticePlan } from './practice-plan'
import type { Plan } from '@/lib/play-sense/practice'
import './performance.css'

export interface PerformanceResultsProps {
  stats: AttemptStats
  exerciseTitle: string
  onDismiss?: () => void
  onRetry: () => void
  onNext?: () => void
  nextLabel?: string
  onWatchDemo?: () => void
  demo?: boolean
  local?: boolean
  partial?: boolean
  timingReview?: Review
  plan?: Plan | null
  onDrill?: () => void
}

function AnimatedScore({ score }: { score: number }) {
  const reduced = useReducedMotion()
  const [value, setValue] = useState(0)
  useEffect(() => {
    if (reduced) return
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const progress = Math.max(0, Math.min(1, (now - start) / 850))
      setValue(score * (1 - Math.pow(1 - progress, 3)))
      if (progress < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [score, reduced])
  return <>{(reduced ? score : value).toFixed(1)}</>
}

function nextPractice(stats: AttemptStats, total: number, es: boolean, review?: Review) {
  const focus = review?.measures[review.focus]
  if (!total) return es ? 'Toca al llegar las notas a la línea de luz.' : 'Play as each note reaches the light line.'
  if (stats.rhythm?.detected === 0) return es ? 'No se detectaron golpes. Revisa el micrófono antes de repetir.' : 'No hits were detected. Check your microphone before trying again.'
  if (stats.missCount === total) return es ? 'Empieza con la primera nota. Toca justo cuando cruce la línea de luz.' : 'Start with just the first note. Play as it crosses the light line.'
  if (focus?.misses) {
    const pass = review?.repeated ? (es ? ` de la vuelta ${focus.pass}` : ` on pass ${focus.pass}`) : ''
    return es
      ? `Practica el compás ${focus.measure}${pass}. Fallaste ${focus.misses} de ${focus.notes.length} notas. Marca el pulso y repite el compás despacio.`
      : `Practice measure ${focus.measure}${pass}. You missed ${focus.misses} of ${focus.notes.length} notes. Count the pulse and play the measure slowly.`
  }
  if (stats.pitchAccuracy != null && stats.pitchAccuracy < 80) return es ? 'Comprueba las notas de una frase corta antes de subir el tempo.' : 'Check the notes of a short phrase before raising the tempo.'
  if (stats.extraHits > total * .08) return es ? 'Deja espacio entre las notas. Busca un solo ataque por nota.' : 'Leave space between notes. Aim for one clean attack per note.'
  if (Math.abs(stats.avgOffsetMs) >= 25) return stats.avgOffsetMs > 0
    ? (es ? 'Sueles llegar tarde. Prepara el siguiente movimiento un poco antes.' : 'Your notes tended to arrive late. Prepare the next movement a little earlier.')
    : (es ? 'Sueles adelantarte. Espera el pulso antes de tocar.' : 'Your notes tended to arrive early. Wait for the pulse before you play.')
  return es ? 'Repite la frase y mantén el mismo pulso de principio a fin.' : 'Repeat the phrase and keep a steady pulse from the first note to the last.'
}

export function PerformanceResults({ stats, exerciseTitle, onDismiss, onRetry, onNext, nextLabel, onWatchDemo, demo = false, local, partial, timingReview, plan, onDrill }: PerformanceResultsProps) {
  const { t, locale } = useTranslation()
  const es = locale === 'es'
  const reduced = useReducedMotion()
  const titleId = useId()
  const score = Math.max(0, Math.min(100, stats.score))
  const total = stats.perfectCount + stats.goodCount + stats.okCount + stats.missCount
  const hits = total - stats.missCount
  const stars = total ? getStarCount(score) : 0
  const title = !total ? (es ? 'Aún no hay notas evaluadas' : 'No notes graded yet')
    : demo ? (es ? 'Así se toca la frase' : 'How the phrase fits together')
    : partial ? (es ? 'Tu progreso hasta ahora' : 'Your take so far')
    : score >= 95 ? (es ? '¡Excelente interpretación!' : 'Beautifully played!')
    : score >= 80 ? (es ? '¡Encontraste el ritmo!' : 'You found the groove.')
    : (es ? 'Vamos paso a paso' : 'One measure at a time')
  const distribution = [
    { label: es ? 'Perfecto' : 'Perfect', count: stats.perfectCount, color: 'hsl(var(--primary))' },
    { label: es ? 'Bien' : 'Good', count: stats.goodCount, color: 'hsl(var(--success))' },
    { label: es ? 'Regular' : 'Okay', count: stats.okCount, color: 'hsl(var(--gold-highlight))' },
    { label: es ? 'Fallo' : 'Missed', count: stats.missCount, color: 'hsl(var(--danger))' },
  ]
  const duration = Math.max(0, Math.round(stats.durationSeconds))
  const durationLabel = `${Math.floor(duration / 60)}:${String(duration % 60).padStart(2, '0')}`
  const timing = (value: number) => {
    if (!hits || !Number.isFinite(value)) return '—'
    const direction = Math.round(value) === 0 ? (es ? 'a tiempo' : 'centered')
      : value > 0 ? (es ? 'tarde' : 'late') : (es ? 'antes' : 'early')
    return `${Math.round(Math.abs(value))} ms · ${direction}`
  }
  const retry = es ? 'Volver a tocar' : 'Play again'
  const status = partial ? (es ? 'Toma parcial' : 'Partial take') : (es ? 'Sesión completa' : 'Session complete')
  const showGrade = !demo && !partial && total > 0
  const retryPrimary = !onNext || score < 70 || !total
  return <motion.section className="ps-review" aria-labelledby={titleId}
    initial={reduced ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .3 }}>
    <header className="ps-review-heading"><span className="ps-review-brand"><Image src="/logo-solo-color.svg" alt="Latin Music Mastery" width={30} height={24} /><span><strong>PlaySense</strong><small>{status}</small></span></span><span><Clock3 size={14} />{durationLabel}
      {onDismiss && <button type="button" className="ps-review-close" onClick={onDismiss} aria-label={es ? 'Cerrar resultados' : 'Close results'}><X size={16}/></button>}
    </span></header>
    <div className="ps-review-hero">
      <div className="ps-score-medallion" role="img" aria-label={total
        ? (es ? `Puntuación de ${score.toFixed(1)} sobre 100` : `Score ${score.toFixed(1)} out of 100`)
        : title}>
        <svg viewBox="0 0 220 220" aria-hidden="true">
          <circle cx="110" cy="110" r="99" fill="hsl(var(--primary) / .04)" stroke="hsl(var(--primary) / .12)" />
          <circle cx="110" cy="110" r="86" fill="none" stroke="hsl(var(--secondary))" strokeWidth="7" />
          <motion.circle cx="110" cy="110" r="86" fill="none" stroke="hsl(var(--primary))" strokeWidth="7" strokeLinecap="round" pathLength="100"
            strokeDasharray="100" transform="rotate(-90 110 110)" initial={reduced ? false : { strokeDashoffset: 100 }} animate={{ strokeDashoffset: 100 - score }} transition={{ duration: .85, ease: 'easeOut' }} />
        </svg>
        <div className="ps-medallion-value" aria-hidden="true"><span>{es ? 'PUNTOS' : 'SCORE'}</span><strong>{total ? <AnimatedScore score={score} /> : '—'}</strong><small>{es ? 'DE 100' : 'OUT OF 100'}</small></div>
        {showGrade && <span className="ps-medallion-grade">{getLetterGrade(score)}</span>}
      </div>
      <div className="ps-review-intro">
        {demo ? <span className="ps-review-demo">{es ? 'Golpes simulados · sin guardar' : 'Simulated hits · not saved'}</span>
          : local && <span className="ps-review-demo">{es ? 'Práctica local · sin guardar' : 'Local practice · not saved'}</span>}
        {showGrade && <div className="ps-review-stars" role="img" aria-label={es ? `${stars} de 5 estrellas` : `${stars} of 5 stars`}>{Array.from({ length: 5 }, (_, i) => <Star key={i} size={17} aria-hidden="true" fill={i < stars ? 'currentColor' : 'none'} data-earned={i < stars} />)}</div>}
        <h2 id={titleId}>{title}</h2><p>{exerciseTitle}</p>
        <span className="ps-review-hit-count">{hits > 0 && <Check size={13} />}{es ? `${hits} de ${total} notas acertadas` : `${hits} of ${total} notes hit`}</span>
      </div>
    </div>
    <div className="ps-review-metrics">
      <div><span><Target size={13} />{stats.assessment ? (es ? 'Calificación' : 'Grade') : (es ? 'Precisión' : 'Accuracy')}</span><strong>{total ? stats.accuracy.toFixed(1) : '—'}{total > 0 && <small>%</small>}</strong><p>{stats.assessment ? (es ? 'Puntos obtenidos' : 'Weighted points') : (es ? 'Perfecto + bien' : 'Perfect + good notes')}</p></div>
      <div><span><Flame size={13} />{es ? 'Mejor combo' : 'Best combo'}</span><strong>{stats.maxCombo}<small>{es ? 'notas' : 'notes'}</small></strong><p>{es ? 'Notas seguidas' : 'Played in a row'}</p></div>
      <div><span><Star size={13} />{es ? 'Racha perfecta' : 'Perfect streak'}</span><strong>{stats.maxStreak}<small>{es ? 'notas' : 'notes'}</small></strong><p>{es ? 'Perfectas seguidas' : 'Perfect, back to back'}</p></div>
    </div>
    <div className="ps-review-breakdown">
      <div className="ps-review-section-heading"><h3>{es ? 'Notas' : 'Note breakdown'}</h3><span>{total} {es ? 'evaluadas' : 'graded'}</span></div>
      <div className="ps-review-distribution" aria-hidden="true">{distribution.map(item => item.count > 0 && <span key={item.label} style={{ background: item.color, flex: item.count }} />)}</div>
      <dl className="ps-review-legend">{distribution.map(item => <div key={item.label}><dt><i style={{ background: item.color }} />{item.label}</dt><dd>{item.count}</dd></div>)}</dl>
    </div>
    {timingReview && <TimingReview review={timingReview} />}
    {!demo && (plan ? <PracticePlan plan={plan} onStart={onDrill}/> : <div className="ps-review-coach"><Sparkles size={17} /><div><h3>{es ? 'Para la próxima toma' : 'For your next take'}</h3><p>{nextPractice(stats, total, es, timingReview)}</p></div></div>)}
    <details className="ps-review-details"><summary>{es ? 'Detalles de la sesión' : 'Session details'} <ChevronDown size={15} /></summary>
      <dl><div><dt>{es ? 'Desfase medio' : 'Average timing'}</dt><dd>{timing(stats.avgOffsetMs)}</dd></div><div><dt>{es ? 'Desfase reciente' : 'Recent timing'} <small>{es ? 'Últimos 8 ataques' : 'Last 8 attacks'}</small></dt><dd>{timing(stats.tempoDriftMs)}</dd></div>
        {stats.pitchAccuracy != null && <div><dt>{es ? 'Precisión de altura' : 'Pitch accuracy'}</dt><dd>{stats.pitchAccuracy.toFixed(1)}%</dd></div>}
        <div><dt>{es ? 'Golpes extra' : 'Extra hits'}</dt><dd>{stats.extraHits}</dd></div><div><dt>{es ? 'Duración' : 'Duration'}</dt><dd>{durationLabel}</dd></div></dl>
    </details>
    <footer className="ps-review-actions">
      {onWatchDemo && <Button type="button" variant="ghost" size="sm" className="ps-review-watch" onClick={onWatchDemo}><Eye size={16} />{t('dashboard.classViewer.exercise.watchTeacherAgain')}</Button>}
      <div><Button type="button" variant={retryPrimary ? 'default' : 'outline'} onClick={onRetry}><RotateCcw size={16} />{retry}</Button>
        {onNext && <Button type="button" variant={retryPrimary ? 'outline' : 'default'} onClick={onNext}>{nextLabel ?? (es ? 'Pista siguiente' : 'Next track')}<ArrowRight size={16} /></Button>}</div>
    </footer>
  </motion.section>
}

/** Shared focus-managed result overlay; lessons can also embed the review card directly. */
export function PerformanceResultsDialog({ open, onClose, ...props }: PerformanceResultsProps & { open: boolean; onClose: () => void }) {
  const es = useTranslation().locale === 'es'
  return <Dialog open={open} onOpenChange={value => { if (!value) onClose() }}><DialogContent className="ps-review-dialog" showCloseButton={false}>
    <DialogTitle className="sr-only">{es ? 'Resultados de la sesión' : 'Session results'}</DialogTitle>
    <DialogDescription className="sr-only">{es ? 'Puntuación y notas de' : 'Score and note breakdown for'} {props.exerciseTitle}.</DialogDescription>
    <PerformanceResults {...props} onDismiss={onClose} />
  </DialogContent></Dialog>
}
