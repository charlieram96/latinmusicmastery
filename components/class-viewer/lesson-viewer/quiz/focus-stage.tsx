'use client'
import {EarTracker} from '@/components/solfeo/ear-progress'
import {useContext as useStatsContext} from 'react'

import { useContainerWidth } from '@/hooks/use-container-width'
import { QuestionImage } from './question-image'
import { useAchievementReturnState } from '@/hooks/use-achievement-return-state'

import { ArrowLeft, ArrowRight, Check, Minus, Volume2, VolumeX, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { useTranslation } from '@/components/language-provider'
import { useQuizPrefs } from '@/hooks/use-quiz-prefs'
import type { QuizEngine } from '@/hooks/use-quiz-engine'
import { cn } from '@/lib/utils'
import { cueFor, outcomeOf } from '@/lib/quiz/engine'
import { hasAnswer } from '@/lib/quiz/grading'
import { playCue } from '@/lib/quiz/sounds'
import type { QuizQuestion } from '@/types/modules'
import { FeedbackBanner, feedbackTitle } from './feedback-banner'
import { ActionMessage, LessonAction, useLessonFrame } from '../lesson-mode/lesson-frame'
import { ProgressSegments } from './progress-segments'
import { QuestionInput } from './question-input'
import { QuestionMap } from './question-map'
import { StreakChip } from './streak-chip'
import { TypeChip } from './type-chip'
import { useAnswerLabels } from './use-answer-labels'
import styles from './quiz.module.css'

const KEY_CHOICE = /^[1-9]$/
const KEY_LETTER = /^[a-h]$/i
/** Inputs that need the full width; the question sits above them instead of beside. */
const WIDE_INPUTS = new Set(['piece_placement', 'matching_pairs', 'ordering_sequence'])

/** One question at a time: rise transition, immediate feedback, Check → Continue, streak, sound, question map on wide screens. */
export function FocusStage({
  questions,
  engine,
  kindLabel,
  title,
  onFinish,
  reviewBeforeResults = false,
  courseBook,
}: {
  courseBook?: boolean
  questions: QuizQuestion[]
  engine: QuizEngine
  kindLabel: string
  title?: string
  onFinish: () => void
  reviewBeforeResults?: boolean
}) {
  const { t, locale } = useTranslation()
  const es = locale === 'es'
  const [phase, setPhase] = useAchievementReturnState<'answering' | 'choice' | 'review'>(`quiz-phase:${questions.map(q=>q.id).join(',')}`, 'answering')
  const reviewing = phase === 'review'
  const { bannerCorrect } = useAnswerLabels()
  const [prefs, setPrefs] = useQuizPrefs()
  const [index, setIndex] = useAchievementReturnState(`quiz-index:${questions.map(q=>q.id).join(',')}`, 0)
  const [pop, setPop] = useState(false)
  const { state } = engine
  const q = questions[index]
  const isGraded = q.id in state.graded
  const score = state.graded[q.id]
  const answer = state.answers[q.id]
  const canCheck = hasAnswer(q, answer)
  const isLast = index === questions.length - 1
  const frame = useLessonFrame()

  const stats=useStatsContext(EarTracker)
  const check = useCallback(() => {
    if (isGraded || !canCheck) return
    const s = engine.check(q.id)
    stats.grade(q,answer,s)
    const streak = s >= 1 ? state.streak + 1 : 0
    playCue(cueFor(s, streak), prefs.sound)
    if (s >= 1) {
      setPop(true)
      window.setTimeout(() => setPop(false), 520)
    }
  }, [engine, q, answer, stats, isGraded, canCheck, state.streak, prefs.sound])

  const next = useCallback(() => {
    if (isLast) {
      const pending = questions.findIndex(question => !(question.id in state.graded))
      if (pending !== -1) { setIndex(pending); return }
      if (reviewBeforeResults) setPhase('choice'); else onFinish()
    }
    else setIndex((i) => i + 1)
  }, [isLast, onFinish, reviewBeforeResults, questions, state.graded, setIndex, setPhase])

  // Keyboard: 1-9 / a-h pick a choice, T / F for true-false, Enter checks then continues, arrows move.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // a focused input component that consumed the key — the placement stage's Enter and arrows — opts out
      if (e.defaultPrevented || phase === 'choice') return
      const target = e.target as HTMLElement | null
      const inField = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA'
      const interactive = !!target?.closest?.('button, a, [role="button"], [role="radio"], select, [contenteditable="true"]')
      if (e.key === 'Enter') {
        // Enter on an interactive element (a button, the dnd-kit handle, …) is
        // the browser's own click — don't hijack it into check/continue.
        if (inField || !interactive) {
          e.preventDefault()
          if (isGraded) next()
          else check()
        }
        return
      }
      if (inField) return
      if (e.key === 'ArrowLeft' && index > 0 && (!reviewBeforeResults || reviewing)) setIndex(index - 1)
      else if (e.key === 'ArrowRight' && isGraded) next()
      else if (!isGraded && (q.question_type === 'multiple_choice' || q.question_type === 'audio_choice')) {
        const choices = ((q.options ?? {}) as { choices?: { id: string }[] }).choices ?? []
        const idx = KEY_CHOICE.test(e.key) ? Number(e.key) - 1 : KEY_LETTER.test(e.key) ? e.key.toLowerCase().charCodeAt(0) - 97 : -1
        if (idx >= 0 && idx < choices.length) engine.setAnswer(q.id, choices[idx].id)
      } else if (!isGraded && q.question_type === 'true_false') {
        if (e.key.toLowerCase() === 't') engine.setAnswer(q.id, 'true')
        if (e.key.toLowerCase() === 'f') engine.setAnswer(q.id, 'false')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [q, isGraded, index, check, next, engine, phase, reviewBeforeResults, reviewing])

  const resultLabel = es ? 'Ver calificación' : 'View grade'
  const reviewControls = <div className="flex w-full flex-wrap items-center gap-3" data-question-review-controls>
    <Button variant="ghost" disabled={index === 0} onClick={() => setIndex(i => i - 1)}><ArrowLeft className="h-4 w-4"/>{es ? 'Pregunta anterior' : 'Previous question'}</Button>
    <span className="text-sm">{index + 1} / {questions.length}</span>
    <Button variant="ghost" disabled={isLast} onClick={() => setIndex(i => i + 1)}>{es ? 'Pregunta siguiente' : 'Next question'}<ArrowRight className="h-4 w-4"/></Button>
    <Button className="ml-auto" variant="chunky" onClick={onFinish}>{resultLabel}</Button>
  </div>
  const reviewMap = reviewing ? <div className="col-span-full w-full rounded-xl border p-4" data-question-review-map>
    <p className="mb-3 font-semibold">{es ? 'Revisar respuestas · Elige cualquier pregunta' : 'Review answers · Choose any question'}</p>
    <div className="flex flex-wrap gap-2">{questions.map((question, i) => <button key={question.id} type="button"
      aria-label={es ? `Revisar pregunta ${i+1}` : `Review question ${i+1}`} aria-current={index === i ? 'step' : undefined}
      onClick={() => setIndex(i)} className={cn('rounded-lg border px-3 py-2 font-semibold', index === i && 'border-primary bg-primary text-primary-foreground')}>
      {i+1} {state.graded[question.id] >= 1 ? '✓' : '×'}
    </button>)}</div>
    <p className="mt-3 text-sm text-muted-foreground">{es ? 'Esta revisión conserva tus respuestas y su evaluación.' : 'This review keeps your submitted answers and their evaluation.'}</p>
  </div> : null
  if (phase === 'choice') {
    const choices = <div className="flex w-full flex-wrap items-center justify-end gap-3">
      <Button variant="outline" onClick={() => { setIndex(0); setPhase('review') }}>{es ? 'Revisar respuestas' : 'Review answers'}</Button>
      <Button variant="chunky" onClick={onFinish}>{resultLabel}<ArrowRight className="h-4 w-4"/></Button>
    </div>
    return <div className="mx-auto grid min-h-[240px] max-w-3xl content-center gap-4 p-8 text-center" data-quiz-before-results>
      <h2 className="text-2xl font-bold">{es ? 'Has respondido todas las preguntas' : 'You have answered every question'}</h2>
      <p>{es ? 'Puedes revisar tus respuestas o continuar para ver tu calificación.' : 'Review your answers, or continue to see your grade.'}</p>
      {frame && !frame.noClaim ? <LessonAction>{choices}</LessonAction> : choices}
    </div>
  }

  if (frame && !frame.noClaim) {
    const outcome = isGraded ? outcomeOf(score) : null
    const wideInput = WIDE_INPUTS.has(q.question_type)
    const FeedbackIcon = outcome === 'ok' ? Check : outcome === 'part' ? Minus : X
    const correct = outcome === 'bad' ? bannerCorrect(q) : null
    return (
      <div className="cf-instrument-quiz" data-input={q.question_type} data-wide={wideInput}>
      <div className={cn(styles.lessonFocus, wideInput && styles.lessonFocusWide)}>
        {reviewMap}
        {!reviewing && <div data-question-strip className={styles.lessonMap}><QuestionMap compact questions={questions} graded={state.graded} current={index} onJump={setIndex} /></div>}
        <div data-quiz-question key={`q-${q.id}`} className={cn(styles.lessonQ, styles.rise)}>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-heading text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
              {kindLabel} · {t('dashboard.classViewer.quiz.questionOf', { n: index + 1, total: questions.length })}
            </span>
            <TypeChip type={q.question_type} drawing={Boolean((q.options as {presentation?:string})?.presentation?.includes('drawing'))} />
          </div>
          <h2 className={cn('font-heading font-extrabold tracking-[-0.02em]', styles.lessonQuestion)}>{q.question}</h2>
                {q.image_url&&q.question_type!=='piece_placement'&&<QuestionImage src={q.image_url} alt={q.question} className="mx-auto my-4 max-h-44 w-auto max-w-full rounded-xl"/>}
          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-[180px] flex-1"><ProgressSegments questions={questions} graded={state.graded} current={index} /></div>
            <StreakChip count={state.streak} pop={pop} />
            <button
              type="button"
              aria-pressed={prefs.sound}
              aria-label={t(prefs.sound ? 'dashboard.classViewer.quiz.sound.on' : 'dashboard.classViewer.quiz.sound.off')}
              onClick={() => setPrefs({ sound: !prefs.sound })}
              className="grid h-8 w-8 place-items-center rounded-lg border border-border bg-raised text-muted-foreground transition-colors hover:text-foreground"
            >
              {prefs.sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <div data-quiz-answers key={`a-${q.id}`} className={cn(styles.lessonA, styles.rise)}>
          <QuestionInput question={q} answer={answer} isGraded={isGraded} onChange={(v) => engine.setAnswer(q.id, v)} />
          {reviewing && <FeedbackBanner score={score} explanation={q.explanation} correctAnswer={bannerCorrect(q)} />}
        </div>
        <LessonAction tone={reviewing ? 'neutral' : outcome === 'ok' ? 'success' : outcome === 'bad' ? 'danger' : 'neutral'}>
          {reviewing ? reviewControls : isGraded ? (
            <ActionMessage live icon={<FeedbackIcon className="h-5 w-5" strokeWidth={3} />}
              title={feedbackTitle(t, score)}
              detail={[correct ? `${t('dashboard.classViewer.quiz.feedback.correctAnswer')} ${correct}` : null, q.explanation].filter(Boolean).join(' · ') || undefined} />
          ) : (
            <div className="lx-msg">
              {!reviewBeforeResults && <Button variant="ghost" disabled={index === 0} onClick={() => setIndex(index - 1)} className="rounded-xl">
                <ArrowLeft className="h-4 w-4" /> {t('dashboard.pages.modules.previous')}
              </Button>}
            </div>
          )}
          {!reviewing && (!isGraded ? (
            <Button variant="chunky" data-primary="" disabled={!canCheck} onClick={check}>
              {t('dashboard.classViewer.quiz.checkAnswer')}
            </Button>
          ) : (
            <Button variant={outcome === 'ok' ? 'chunky-success' : outcome === 'bad' ? 'chunky-danger' : 'chunky'} data-primary="" onClick={next}>
              {isLast && !reviewBeforeResults ? t('dashboard.classViewer.quiz.seeResults') : t('dashboard.classViewer.quiz.continue')} <ArrowRight className="h-4 w-4" />
            </Button>
          ))}
        </LessonAction>
      </div>
      </div>
    )
  }

  const continueVariant = !isGraded ? 'default' : outcomeOf(score) === 'ok' ? 'success' : outcomeOf(score) === 'part' ? 'default' : 'terracotta'

  const tools = <>
    <StreakChip count={state.streak} pop={pop} />
    <button
      type="button"
      aria-pressed={prefs.sound}
      aria-label={t(prefs.sound ? 'dashboard.classViewer.quiz.sound.on' : 'dashboard.classViewer.quiz.sound.off')}
      onClick={() => setPrefs({ sound: !prefs.sound })}
      className="grid h-8 w-8 place-items-center rounded-lg border border-border bg-raised text-muted-foreground transition-colors hover:text-foreground"
    >
      {prefs.sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
    </button>
  </>
  const actions = (
    <div className="relative mt-6 flex items-center justify-between gap-3">
      {reviewing ? reviewControls : <>
      {!reviewBeforeResults && <Button variant="ghost" disabled={index === 0} onClick={() => setIndex(index - 1)} className="rounded-xl">
        <ArrowLeft className="h-4 w-4" /> {t('dashboard.pages.modules.previous')}
      </Button>}
      <span className={cn(styles.hint, 'items-center gap-1.5 text-xs text-muted-foreground')}>
        {(q.question_type === 'multiple_choice' || q.question_type === 'audio_choice') && !isGraded && (
          <>
            <kbd className="rounded-[5px] border border-b-2 border-foreground/20 px-1.5 text-[10.5px] font-semibold">1</kbd>–
            <kbd className="rounded-[5px] border border-b-2 border-foreground/20 px-1.5 text-[10.5px] font-semibold">{((q.options ?? {}) as { choices?: unknown[] }).choices?.length ?? 4}</kbd>
            {t('dashboard.classViewer.quiz.hints.select')} ·
          </>
        )}
        <kbd className="rounded-[5px] border border-b-2 border-foreground/20 px-1.5 text-[10.5px] font-semibold">↵</kbd>
        {t(isGraded ? 'dashboard.classViewer.quiz.hints.continue' : 'dashboard.classViewer.quiz.hints.check')}
      </span>
      {!isGraded ? (
        <Button size="lg" disabled={!canCheck} onClick={check} className="rounded-xl px-7">
          <Check className="h-4 w-4" /> {t('dashboard.classViewer.quiz.checkAnswer')}
        </Button>
      ) : (
        <Button size="lg" variant={continueVariant} onClick={next} className="rounded-xl px-7">
          {isLast && !reviewBeforeResults ? t('dashboard.classViewer.quiz.seeResults') : t('dashboard.classViewer.quiz.continue')} <ArrowRight className="h-4 w-4" />
        </Button>
      )}
      </>}
    </div>
  )

  if (courseBook) {
    const wide = WIDE_INPUTS.has(q.question_type)
    return <div className="cf-question" data-tone={continueVariant} data-full={wide || reviewing || undefined}>
      <div className="cf-exam-body" key={q.id}>
        {reviewMap}
        <div className="cf-question-meta">
          <strong>{kindLabel} · {t('dashboard.classViewer.quiz.questionOf', { n:index+1, total:questions.length })}</strong>
          <TypeChip type={q.question_type} drawing={Boolean((q.options as {presentation?:string})?.presentation?.includes('drawing'))}/>
          <div className="cf-question-progress"><ProgressSegments questions={questions} graded={state.graded} current={index}/></div>
          {tools}
        </div>
        {title && <span className="sr-only">{title}</span>}
        <h2>{q.question}</h2>
        {q.image_url && q.question_type !== 'piece_placement' && <QuestionImage src={q.image_url} alt={q.question} className="mx-auto max-h-44 w-auto max-w-full rounded-xl"/>}
        <QuestionInput question={q} answer={answer} isGraded={isGraded} onChange={v=>engine.setAnswer(q.id,v)}/>
        {isGraded && <FeedbackBanner score={score} explanation={q.explanation} correctAnswer={bannerCorrect(q)}/>}
      </div>
      {!reviewing && <BookMap questions={questions} graded={state.graded} current={index} onJump={setIndex} wide={wide}/>}
      <div data-book-controls className="cf-check">{actions}</div>
    </div>
  }

  return (
    <div className={styles.focus}>
      {reviewMap}
      <div className={cn(styles.stageHead, 'flex flex-wrap items-center justify-between gap-3')}>
        <div className="grid gap-0.5">
          <span className="font-heading text-[11px] font-bold uppercase tracking-[0.14em] text-gold">{kindLabel}</span>
          {title && <h3 className="font-heading text-[15px] font-bold">{title}</h3>}
        </div>
        <div className="flex items-center gap-2.5">
          {tools}
        </div>
        <div className="basis-full sm:basis-[260px]">
          <ProgressSegments questions={questions} graded={state.graded} current={index} />
        </div>
      </div>

      <div className={styles.stageCol}>
        <div className={cn('relative overflow-hidden rounded-[20px] border border-border bg-card', styles.panel)}>
          <div aria-hidden className="pointer-events-none absolute -bottom-40 -right-36 h-[380px] w-[380px] rounded-full bg-[radial-gradient(closest-side,hsl(var(--gold-highlight)/0.12),transparent_70%)]" />
          <div key={q.id} className={cn('relative grid gap-5', styles.rise)}>
            <div className="grid gap-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-heading text-xs font-bold tabular-nums text-muted-foreground">{t('dashboard.classViewer.quiz.questionOf', { n: index + 1, total: questions.length })}</span>
                <TypeChip type={q.question_type} drawing={Boolean((q.options as {presentation?:string})?.presentation?.includes('drawing'))} />
              </div>
              <h3 className={cn('font-heading font-extrabold leading-[1.25] tracking-[-0.015em]', styles.question)}>{q.question}</h3>
                {q.image_url&&q.question_type!=='piece_placement'&&<QuestionImage src={q.image_url} alt={q.question} className="mx-auto my-4 max-h-44 w-auto max-w-full rounded-xl"/>}
            </div>
            <QuestionInput question={q} answer={answer} isGraded={isGraded} onChange={(v) => engine.setAnswer(q.id, v)} />
            {isGraded && <FeedbackBanner score={score} explanation={q.explanation} correctAnswer={bannerCorrect(q)} />}
          </div>

          {actions}
        </div>
      </div>

      {!reviewing && <aside className={styles.map}>
        <QuestionMap questions={questions} graded={state.graded} current={index} onJump={setIndex} />
      </aside>}
    </div>
  )
}


function BookMap({wide, ...props}: React.ComponentProps<typeof QuestionMap> & {wide:boolean}) {
  const [ref, width] = useContainerWidth<HTMLDivElement>()
  return <div ref={ref} className="cf-question-map">
    <QuestionMap {...props} expanded={!wide && width>=215 && width<=330}/>
  </div>
}
