'use client'
import {EarPrompt} from '@/components/solfeo/ear-prompt'


import { useTranslation } from '@/components/language-provider'
import { cn } from '@/lib/utils'
import { norm, type AudioChoice, type Choice } from '@/lib/quiz/grading'
import { AudioPrompt } from './audio-prompt'
import { quizClickSettings } from '@/lib/quiz/audio-metronome'
import type { QuestionInputProps } from './input-props'
import { OptionTile, tileState } from './option-tile'
import styles from './quiz.module.css'

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L']

/** multiple_choice and audio_choice. Audio choice shows the prompt player above and two columns when wide. */
export function ChoiceTiles({ question: q, answer, isGraded, onChange }: QuestionInputProps) {
  const { t } = useTranslation()
  const opts = (q.options ?? {}) as Record<string, unknown>
  const isAudio = q.question_type === 'audio_choice'
  const mode = isAudio ? ((opts.optionMode as 'text' | 'audio') ?? 'text') : 'text'
  const choices = ((opts.choices as (Choice | AudioChoice)[]) ?? []).slice(0, opts.earCue ? LETTERS.length : 8)
  return (
    <div className="grid gap-3.5">
      {!!opts.earPitch && <EarPrompt key={q.id} question={q} graded={isGraded}/>}
      {isAudio && q.audio_url && <AudioPrompt key={q.id} src={q.audio_url} metronome={quizClickSettings(q.options)} />}
      <div role="radiogroup" className={cn('grid gap-2.5', opts.earCue && choices.length>8 ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4' : isAudio && styles.tilesWide)}>
        {choices.map((c, i) => (
          <div key={c.id} className="grid gap-2"><OptionTile
            letter={LETTERS[i]}
            hint={i<9?String(i+1):LETTERS[i]}
            state={tileState(q.correct_answer === c.id, answer === c.id, isGraded)}
            disabled={isGraded}
            onClick={() => onChange(c.id)}
          >
            {mode === 'audio' ? (
              <span>{c.text?.trim() || t('dashboard.classViewer.quiz.clip', { n: i + 1 })}</span>
            ) : (
              c.text
            )}
          </OptionTile>{mode === 'audio' && (c as AudioChoice).audioUrl && <AudioPrompt src={(c as AudioChoice).audioUrl!} metronome={quizClickSettings(q.options)} />}</div>
        ))}
      </div>
    </div>
  )
}

/** true_false as two large cards. T and F keys are handled by the focus stage; the hints show them. */
export function TrueFalseTiles({ question: q, answer, isGraded, onChange }: QuestionInputProps) {
  const { t } = useTranslation()
  const values = [
    { v: 'true', label: t('dashboard.classViewer.quiz.true'), key: 'T' },
    { v: 'false', label: t('dashboard.classViewer.quiz.false'), key: 'F' },
  ]
  const picked = norm(String(answer ?? ''))
  const correct = norm(q.correct_answer ?? '')
  return (
    <div role="radiogroup" className="grid grid-cols-2 gap-3">
      {values.map(({ v, label, key }) => (
        <OptionTile key={v} size="big" letter={key} hint={key} state={tileState(correct === v, picked === v, isGraded)} disabled={isGraded} onClick={() => onChange(v)}>
          {label}
        </OptionTile>
      ))}
    </div>
  )
}
