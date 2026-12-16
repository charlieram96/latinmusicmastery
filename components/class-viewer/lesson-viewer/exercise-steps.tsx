'use client'

import { Check, Target } from 'lucide-react'
import { useTranslation } from '@/components/language-provider'
import { useLessonFrame } from './lesson-mode/lesson-frame'
import { EXERCISE_PASS_PERCENT } from './exercise-pass'

const steps = ['watch', 'ready', 'play', 'results'] as const
type Step = typeof steps[number]

export function ExerciseSteps({current, demo}: {current: Step; demo: boolean}) {
  const frame = useLessonFrame()
  const { t } = useTranslation()
  if (frame?.activity?.item_type !== 'EXERCISE' || frame.noClaim) return null
  const path = demo ? steps : steps.slice(1)
  const index = path.indexOf(current)
  const key = 'dashboard.classViewer.performance'
  return <div className="cf-steps">
    <ol aria-label={t(key+'.path')}>
      {path.map((step, i) => <li key={step} aria-current={step === current ? 'step' : undefined} data-past={i < index}>
        <b aria-hidden>{i < index ? <Check size={14} strokeWidth={3}/> : i+1}</b>
        <span>{t(key+'.'+step)}</span>
      </li>)}
    </ol>
    <p><Target aria-hidden size={14}/>{t(key+'.rule',{score:EXERCISE_PASS_PERCENT})}</p>
  </div>
}
