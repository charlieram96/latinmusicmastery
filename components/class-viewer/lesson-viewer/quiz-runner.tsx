'use client'

import {assessmentDurationLanguage} from '@/lib/solfeo/duration-language'
import { useAchievementReturnState } from '@/hooks/use-achievement-return-state'
import { Hourglass } from 'lucide-react'
import { KidsQuiz } from './quiz/kids-quiz'
import { useLearningMode } from '@/components/learning-mode/store'
import { MotionConfig } from 'framer-motion'
import { useRecorder } from '@/components/learning-progress/session'
import { percentScore } from '@/lib/quiz/engine'
import { useEffect, useMemo, useRef } from 'react'
import { useTranslation } from '@/components/language-provider'
import { useLessonActivity } from './lesson-progress-context'
import { useQuizEngine } from '@/hooks/use-quiz-engine'
import type { QuizQuestion, QuizSettings } from '@/types/modules'
import { ExamSheet } from './quiz/exam-sheet'
import { FocusStage } from './quiz/focus-stage'
import { ResultsScreen } from './quiz/results-screen'
import styles from './quiz/quiz.module.css'
import { cn } from '@/lib/utils'
import { OutsideLessonFrame, useLessonFrame } from './lesson-mode/lesson-frame'

interface QuizRunnerProps {
  onRetry?: () => void
  courseBook?: boolean
  classItemId: string
  questions: QuizQuestion[]
  /** Label shown in the header — "Quiz" or "Exercise". */
  kind?: 'Quiz' | 'Exercise'
  /** Per-quiz presentation settings (class_items.quiz_settings). Exercises always use focus mode. */
  settings?: QuizSettings
  /** Where "Continue to next part" goes; omitted when this is the last part. */
  nextHref?: string | null
  /** The class item title, shown above the stage. */
  title?: string
}

/** Shell: owns the engine and the finished flag, picks the layout mode, marks completion once. */
export function QuizRunner({ courseBook, onRetry, classItemId, questions, kind = 'Quiz', settings, nextHref = null, title }: QuizRunnerProps) {
  const { t, locale } = useTranslation()
  const learningMode = useLearningMode()
  const kindLabel = t(kind === 'Exercise' ? 'dashboard.pages.modules.exercise' : 'dashboard.pages.modules.quiz')
  const ordered = useMemo(() => questions.map(q=>assessmentDurationLanguage(q,locale)).sort((a, b) => a.order_index - b.order_index), [questions,locale])
  const engine = useQuizEngine(ordered)
  const [finished, setFinished] = useAchievementReturnState(`quiz-finished:${classItemId}`, false)
  const completeQuestions = useLessonActivity('questions')
  const mode = kind === 'Quiz' && settings?.mode === 'sheet' ? 'sheet' : 'focus'
  const inLesson = !!useLessonFrame() && kind === 'Quiz'

  useEffect(() => {
    if (finished) completeQuestions()
  }, [finished, completeQuestions])

  const record = useRecorder()
  const submitted = useRef(false)
  const finish = (score: number) => {
    if (submitted.current || finished) return
    submitted.current = true
    record?.({ type: 'score', kind: 'questions', score })
    setFinished(true)
  }
  const restart = () => {
    submitted.current = false
    engine.reset()
    onRetry?.()
    setFinished(false)
  }

  if (ordered.length === 0) {
    if (inLesson) return <div className="cf-no-quiz">
      <div aria-hidden>{['A','B','C'].map(letter => <i key={letter}>{letter}</i>)}<Hourglass size={26}/></div>
      <span className="lx-eyebrow">{kindLabel}</span>
      <h2>{t('dashboard.classViewer.quiz.noQuestions', {kind:kindLabel.toLowerCase()})}</h2>
      {nextHref && <p>{t('dashboard.classViewer.quiz.nextClassHint')}</p>}
    </div>
    return (
      <div className="rounded-3xl border border-border bg-card py-10 text-center text-muted-foreground">
        {t('dashboard.classViewer.quiz.noQuestions', { kind: kindLabel.toLowerCase() })}
      </div>
    )
  }

  const body = (
    <MotionConfig reducedMotion="user">
      <div data-quiz-root className={cn(styles.root, inLesson && styles.rootLesson)}>
        {learningMode === 'kids' ? (
          <KidsQuiz rewardId={kind==='Quiz'?classItemId:undefined} questions={ordered} engine={engine} finished={finished} onFinish={finish} onRestart={restart} nextHref={nextHref}/>
        ) : mode === 'sheet' ? (
          <ExamSheet questions={ordered} engine={engine} kindLabel={kindLabel} title={title} nextHref={nextHref} onSubmit={finish} onRestart={restart} />
        ) : finished ? (
          <ResultsScreen courseBook={courseBook} kind={kindLabel} questions={ordered} answers={engine.state.answers} graded={engine.state.graded} onRestart={restart} nextHref={nextHref} />
        ) : (
          <FocusStage courseBook={courseBook} reviewBeforeResults={kind === 'Quiz'} questions={ordered} engine={engine} kindLabel={kindLabel} title={title} onFinish={() => finish(percentScore(ordered, engine.state.graded))} />
        )}
      </div>
    </MotionConfig>
  )
  // An exercise's questions sit under its game, which owns the action bar.
  return kind === 'Exercise' ? <OutsideLessonFrame>{body}</OutsideLessonFrame> : body
}
