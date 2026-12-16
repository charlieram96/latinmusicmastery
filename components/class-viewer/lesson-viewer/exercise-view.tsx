'use client'

import { ExerciseSteps } from './exercise-steps'

import { ExerciseWatchScope } from '@/components/playsense-studio/shared/watch-demonstration-banner'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Gamepad2, RotateCcw, Video, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  PlaysenseStudioPlayer,
  type PlayerOverlayContext,
  type PlayerSection,
  type PlaysenseStudioPlayerScoreTrack,
  type PlaysenseStudioPlayerTimeMap,
} from '@/components/playsense-studio/player/playsense-studio-player'
import { ScoreExerciseGame } from './score-exercise-game'
import { useLearningMode } from '@/components/learning-mode/store'
import { Timbalito } from '@/components/learning-mode/timbalito'
import theaterStyles from '@/components/learning-mode/theater/timbal-theater.module.css'
import { TheaterVideoSlot } from '@/components/learning-mode/theater/timbal-theater'
import { LessonVideoPlayer } from './lesson-video-player'
import { ActionMessage, LessonAction } from './lesson-mode/lesson-frame'
import { useTranslation } from '@/components/language-provider'
import type { BackingTrack, ExerciseMedia } from '@/app/actions/playsense-studio'
import type { ScoreDocument } from '@/components/playsense-studio/shared/score-model/types'
import type { ExerciseDefinition } from '@/lib/play-sense/types'

interface ExerciseViewProps {
  initialPart?: 'watch' | 'exercise'
  classItemId: string
  videoUrl: string | null
  score: ScoreDocument
  tracks: PlaysenseStudioPlayerScoreTrack[]
  activeTimeMap: PlaysenseStudioPlayerTimeMap | null
  /** Derived from `score` server-side via scoreToExerciseDefinition. */
  exercise: ExerciseDefinition
  /** Published, placed WATCH-part sections (scored notation synced to the demo
   *  video). Without these sections Watch displays only its video; it never
   *  borrows the graded score or tempo. */
  sections?: PlayerSection[]
  playerLayout?: 'stack' | 'split'
  /** Instrument backing tracks for the play part (student selects before starting). */
  backingTracks?: BackingTrack[]
  /** Optional exercise-part video, placed by `play` (bar 1 and the play
   *  settings) within its trim. `timeMap` is the older exercise map, no longer
   *  read by the game. */
  exerciseVideo?: {
    url: string
    startSeconds: number
    trimOutSeconds?: number | null
    timeMap: PlaysenseStudioPlayerTimeMap | null
  } | null
  /** Published play settings (count-in, bar 1, pre-roll) for the graded game. */
  play?: ExerciseMedia['play'] | null
  /** Named in the Watch message ("Watch {teacher} play it once"). */
  teacherName?: string | null
}

type Mode = 'watch' | 'play'

/**
 * Exercise lesson. The student watches the instructor's demo at their own pace —
 * play, rewind, loop, slow down — then proceeds to "Now it's your turn": the
 * fixed-BPM rhythm highway + staff, where they're graded. "Watch again" returns
 * to the demo. With no video, only the graded highway shows.
 */
export function ExerciseView({
  classItemId,
  initialPart = 'watch',
  videoUrl,
  score,
  tracks,
  activeTimeMap,
  exercise,
  sections,
  playerLayout = 'stack',
  backingTracks,
  exerciseVideo,
  play = null,
  teacherName = null,
}: ExerciseViewProps) {
  // Demo first: start in Watch when there's a video; otherwise go straight to play.
  const demoUrl = videoUrl || null
  const [mode, setMode] = useState<Mode>(demoUrl && initialPart !== 'exercise' ? 'watch' : 'play')
  // Surfaces the big centered CTA once the demo has played to the end.
  const [videoEnded, setVideoEnded] = useState(false)
  const [watchReplay, setWatchReplay] = useState(0)
  const { t } = useTranslation()
  const kids = useLearningMode() === 'kids'

  // The game owns its immersive layout; the lesson sidebar preference is retained.
  const goToPlay = () => {
    setMode('play')
  }
  const dismissCta = () => setVideoEnded(false)

  // Escape closes the end-of-demo card, like any other dismissable layer.
  useEffect(() => {
    if (!videoEnded) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) dismissCta()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [videoEnded])

  // No video → no Watch mode; just the graded highway + staff.
  if (!demoUrl) {
    return (
      <ScoreExerciseGame
        exercise={exercise}
        score={score}
        backingTracks={backingTracks}
        exerciseVideo={exerciseVideo}
        play={play}
      />
    )
  }

  if (mode === 'watch') {
    // Only the authored WATCH sections belong in the demonstration.
    const hasSections = !!sections && sections.length > 0
    const watched = hasSections
      ? { score: sections[0].score, tracks: sections[0].tracks, activeTimeMap: sections[0].activeTimeMap, sections }
      : null

    // Demo finished → a card over the player offering the next step. The
    // player draws it over its own box (the full-bleed workspace in the split
    // layout), which is the only way to centre it on what the student was
    // watching rather than on the player plus the clips panel beneath it.
    // Closing it (X, backdrop, Escape) hands the ended video back with its
    // transport, so a passage can still be scrubbed and re-watched.
    const turnCta = ({ restart }: PlayerOverlayContext) => (
      <AnimatePresence>
        {videoEnded && (
          <motion.div
            key="turn-cta"
            data-testid="turn-cta"
            data-timbalito-completion={kids ? "" : undefined}
            role="dialog"
            aria-label={t('dashboard.classViewer.exercise.demoFinished')}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={dismissCta}
            className="absolute inset-0 z-20 flex items-center justify-center bg-black/55 p-6 backdrop-blur-[2px]"
          >
            <div className={kids ? theaterStyles.exerciseCompletion : 'contents'}>
            {kids && <Timbalito celebrating/>}
            <motion.div
              initial={{ scale: 0.96, y: 8 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.98, opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              className={kids ? theaterStyles.exerciseBubble : "relative w-full max-w-sm rounded-2xl border border-white/10 bg-card/95 p-6 text-center shadow-2xl"}
            >
              <button
                type="button"
                onClick={dismissCta}
                aria-label={t('dashboard.classViewer.exercise.closeOverlay')}
                className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-primary">{kids ? "Timbalito" : "PlaySense"}</p>
              <h3 className="mt-2 font-heading text-xl font-bold tracking-tight text-foreground">
                {t('dashboard.classViewer.exercise.demoFinished')}
              </h3>
              <p className="mt-1.5 text-sm leading-snug text-muted-foreground">
                {t('dashboard.classViewer.exercise.demoFinishedHint')}
              </p>
              <button
                type="button"
                data-action="your-turn"
                onClick={goToPlay}
                className="mt-5 inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-primary px-6 py-3.5 text-base font-bold text-primary-foreground shadow-lg shadow-primary/30 transition hover:opacity-90"
              >
                <Gamepad2 className="h-5 w-5" />
                {t('dashboard.classViewer.exercise.yourTurn')}
              </button>
              <button
                type="button"
                data-action="watch-again"
                onClick={() => { dismissCta(); restart() }}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border px-6 py-2.5 text-sm font-semibold text-foreground transition hover:bg-muted"
              >
                <RotateCcw className="h-4 w-4" />
                {t('dashboard.classViewer.exercise.watchAgain')}
              </button>
            </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    )

    return (
      <ExerciseWatchScope.Provider value={true}><div className="space-y-4" data-exercise-watch>
        <ExerciseSteps current="watch" demo />
        {watched ? <PlaysenseStudioPlayer
          classItemId={classItemId}
          videoUrl={demoUrl}
          score={watched.score}
          tracks={watched.tracks}
          activeTimeMap={watched.activeTimeMap}
          sections={watched.sections}
          layout={playerLayout}
          onEnded={() => setVideoEnded(true)}
          overlay={turnCta}
        /> : <TheaterVideoSlot><div className="relative">
          <LessonVideoPlayer audioSourceItemId={classItemId} key={watchReplay} src={demoUrl} onEnded={() => setVideoEnded(true)} />
          {turnCta({restart: () => setWatchReplay(n => n + 1)} as PlayerOverlayContext)}
        </div></TheaterVideoSlot>}

        <LessonAction>
          <ActionMessage icon={<Video className="h-5 w-5" />}
            title={teacherName ? t('dashboard.classViewer.lessonMode.watch.title', { teacher: teacherName }) : t('dashboard.classViewer.lessonMode.watch.titleNoTeacher')}
            detail={t('dashboard.classViewer.lessonMode.watch.detail')} />
          <Button type="button" variant="chunky" data-primary="" data-action="your-turn-bar" onClick={goToPlay}>
            {t('dashboard.classViewer.lessonMode.watch.yourTurn')}<ArrowRight className="h-4 w-4" />
          </Button>
        </LessonAction>
      </div></ExerciseWatchScope.Provider>
    )
  }

  const goToWatch = () => {
    setVideoEnded(false)
    setMode('watch')
  }

  // "Watch again" now lives inside the game's header strip (via onWatchDemo).
  return (
    <ScoreExerciseGame
      exercise={exercise}
      score={score}
      onWatchDemo={goToWatch}
      backingTracks={backingTracks}
      exerciseVideo={exerciseVideo}
      play={play}
    />
  )
}
