'use client'

import { EXERCISE_PASS_PERCENT } from './exercise-pass'
import {useAudioSource,useSelectedAudio} from '@/components/playsense-studio/shared/use-audio-source';

import {finalBarClickStops} from '@/lib/playsense-studio/final-bar-click-stops'
import {readClickAnchors} from '@/lib/playsense-studio/click-anchors'
import { TimbalitoGuide, useTimbalito } from '@/components/learning-mode/timbalito'
import { useLearningMode } from '@/components/learning-mode/store'
import { sessionLatencyMs } from '@/lib/audio/session-latency'
import { LoopbackLatency } from '@/components/settings/loopback-latency'
import { useSpacePlayback } from '@/hooks/use-space-playback'
import { VideoWatermark } from '@/components/playsense-studio/shared/video-watermark';
import { ExerciseVideoGuidance } from '@/components/playsense-studio/shared/exercise-video-guidance';
import { exerciseVideoGuidance } from '@/lib/playsense-studio/exercise-video-guidance';
import { CascaraVideoCoaching } from './cascara-video-coaching';
import { CASCARA_COACHING_ID } from '@/lib/play-sense/cascara-coaching';
import { VideoFullscreenButton } from '@/components/playsense-studio/shared/video-fullscreen-button';
import { Pendulum } from '@/components/playsense-studio/player/transport/chronometer-control'
import {ScoreHeading} from '@/components/playsense-studio/shared/score-heading'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { ExerciseDefinition } from '@/lib/play-sense/types'
import type { BackingTrack, ExerciseMedia } from '@/app/actions/playsense-studio'
import type { ScoreDocument } from '@/components/playsense-studio/shared/score-model/types'
import { getLoopDuration, getSessionCountInSeconds } from '@/lib/play-sense/exercise-utils'
import { timelineToEngineSeconds } from '@/lib/play-sense/backing-track-timing'
import { expectedMediaTime, followRate, type PlayMedia } from '@/lib/play-sense/play-follow'
import type { PlaysenseStudioPlayerTimeMap } from '@/components/playsense-studio/player/playsense-studio-player'
import { useExerciseSession } from '@/hooks/use-exercise-session'
import { useStudioText } from '@/components/playsense-studio/studio/use-studio-text'
import { StageHighway as GlassHighway } from '@/components/play-sense/stage-highway/StageHighway'
import { ExerciseScore } from './exercise-score'
import { exerciseScoreTime } from '@/lib/playsense-studio/notation-playback'
import { NowPlayingBar } from '@/components/play-sense/now-playing-bar'
import { CalibrationWizard } from '@/components/play-sense/calibration-wizard'
import { AudioModePrompt } from '@/components/play-sense/audio-mode-prompt'
import { PlaysenseTestPanel } from '@/components/play-sense/playsense-test-panel'
import { getBestAttemptAccuracy, saveAttempt } from '@/app/actions/play-sense'
import { buildBarResults, takeBaseline } from '@/lib/play-sense/bar-results'
import { useCompletedTake } from '@/components/learning-progress/practice-log'
import { practicePlan } from '@/lib/play-sense/practice'
import { buildTimingReview, reviewTake } from '@/lib/play-sense/timing-review'
import { audioErrorKey } from '@/lib/play-sense/audio-errors'
import { barPracticeClip } from '@/lib/play-sense/bar-practice'
import { ExerciseSteps } from './exercise-steps'
import { PartDone } from './part-done'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Badge } from '@/components/ui/badge'
import { useIsMobile } from '@/hooks/use-mobile'
import { Maximize2, Minimize2, Settings2, Power, RotateCcw, Play, Pause, Square, ArrowLeft, ChevronDown, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react'
import { DEFAULT_MIX_ENTRY, readStoredBackingMix, writeStoredBackingMix, type BackingMix } from '@/lib/play-sense/backing-mix'
import { useTranslation } from '@/components/language-provider'
import { ExerciseModeFrame } from './exercise-mode-frame'
import { ExerciseScoreWorkspaceBridge } from './exercise-workspace'
import { SplitWorkspace, WorkspaceLayoutSwitcher } from '@/components/playsense-studio/player/split-workspace'
import { useWorkspaceLayout } from '@/components/playsense-studio/player/use-workspace-layout'
import { WorkspaceToolsPortal } from '@/components/playsense-studio/player/workspace-tools-slot'
import { useStaffLayoutPreference } from '@/components/playsense-studio/player/notation/staff-layout-switch'
import { PLAY_WORKSPACE } from '@/lib/playsense-studio/workspace-layout'
import { useLessonActivity } from './lesson-progress-context'
import { ReadyCheck } from './ready-check'
import { LessonTransport } from './lesson-transport'
import { LessonAction, useLessonFrame } from './lesson-mode/lesson-frame'
import { StaffRenderer } from '@/components/playsense-studio/player/notation/renderers/staff-renderer'
import { usePlaysense } from '@/contexts/playsense-context'
import { useRecorder } from '@/components/learning-progress/session'
import { finishedExercise } from '@/lib/courses/lesson-completion'

type PitchPreservingMedia = HTMLMediaElement & {
  webkitPreservesPitch?: boolean
  mozPreservesPitch?: boolean
}

// Module-level, not a closure: mirrors lib/playsense-studio/use-flex-playback.ts's
// own setFlexPitch — a plain DOM element parameter rather than a captured
// value the React Compiler lint would flag as a render-time mutation.
function setPreservesPitch(el: PitchPreservingMedia): void {
  el.preservesPitch = true
  if ('webkitPreservesPitch' in el) el.webkitPreservesPitch = true
  if ('mozPreservesPitch' in el) el.mozPreservesPitch = true
}

const STUDENT_WORKSPACE = { ...PLAY_WORKSPACE, layout: 'side' as const }
const STUDENT_LAYOUTS = ['side', 'stack'] as const

const MEDIA_CLASS = 'h-full w-full bg-black object-contain'

// The play-along element is created once and kept (see ensureMediaEl): this
// applies the current props to it. Muted unless audible (a jam's own track),
// which also forces pitch preservation (the follow trims the rate ±3 %).
function applyMediaProps(el: HTMLVideoElement, url: string, audible: boolean, label: string): void {
  if (el.getAttribute('src') !== url) el.src = url
  // useSelectedAudio owns muting so an imported clip only covers its own range.
  el.setAttribute('playsinline', '')
  el.preload = 'auto'
  el.className = MEDIA_CLASS
  el.setAttribute('aria-label', label)
  if (audible) setPreservesPitch(el as PitchPreservingMedia)
}

/** A play() refused by the browser's autoplay policy (not a play() cut short by a pause). */
function isAutoplayRefusal(err: unknown): boolean {
  return (err as { name?: string } | null)?.name === 'NotAllowedError'
}

/** Beyond this start lag an audible track hard-seeks once it is running. */
const START_SEEK_SECONDS = 0.03

interface ScoreExerciseGameProps {
  /** Only the reference is audible; score and input keep sharing the full engine clock. */
  referenceSeconds?: number
  referenceReturnSeconds?: number
  freshSetup?: boolean
  /** The exercise derived from the authored score (see lib/play-sense/score-to-exercise). */
  exercise: ExerciseDefinition
  /** The lesson's score — rendered as staff notation alongside the highway while playing. */
  score?: ScoreDocument
  /** Audible playback preview, without input connection or saved attempts. */
  preview?: boolean
  /** When set (video lessons), the results screen offers "Watch demo again" which
   *  flips the parent back to the instructional video. */
  onWatchDemo?: () => void
  /** Instrument backing tracks the student can choose to hear. When provided
   *  (even empty), the selection — not the legacy exercise.audioUrl — drives the
   *  engine's backing audio. Each track carries its own position and trim,
   *  set in the studio and converted to engine time here. */
  backingTracks?: BackingTrack[]
  /** The published play settings (Studio rework P5): the count-in length
   *  applies to every take; bar 1 and pre-roll place the play-along video.
   *  Absent = a one-bar count-in, pre-roll on, bar 1 at the video's trim-in. */
  play?: ExerciseMedia['play'] | null
  /** Optional exercise-part video: plays MUTED by default, following the
   *  engine clock from `play.bar1Seconds` (or the trim-in point when bar 1
   *  is unset). See `mediaAudible` for the one exception. */
  exerciseVideo?: {
    metronomeAnchorSeconds?: number | null
    url: string
    /** Trim in-point: where the usable region of the video starts. */
    startSeconds: number
    /** End of the usable region; null = play to the end. */
    trimOutSeconds?: number | null
    /** The older exercise time map. No longer read here: bar 1 places the video and its backing tracks. */
    timeMap: PlaysenseStudioPlayerTimeMap | null
  } | null
  /** A jam session's own track (Studio rework P5, Task 8 fix round 1): unlike
   *  an exercise's silent reference video, the student must actually hear
   *  this one, so the media element plays UNMUTED and with pitch
   *  preservation forced on — the clock-follow effect trims its rate by up
   *  to ±3%, and an unpitched rate change would slide the key. Exercises
   *  never set this; it defaults to false (muted, no forced pitch setting). */
  mediaAudible?: boolean
}

/**
 * Single-exercise "rockband" test view: the rhythm highway + live input grading
 * engine, fed by an ExerciseDefinition derived from the lesson's PlaySense score.
 *
 * This is a focused, playlist-free embedding of the same engine that powers
 * the standalone /play-sense stage (components/play-sense/stage/stage-player.tsx).
 */
export function ScoreExerciseGame(props: ScoreExerciseGameProps) {
  return <ExerciseModeFrame title={props.exercise.title} hasScore={!!props.score} preview={props.preview ?? false} onWatchDemo={props.onWatchDemo}>
    <ScoreExerciseSession {...props} />
  </ExerciseModeFrame>
}

function ScoreExerciseSession({
  exercise: authoredExercise,
  referenceSeconds,
  referenceReturnSeconds,
  freshSetup=false,
  score,
  onWatchDemo,
  backingTracks,
  exerciseVideo,
  play,
  preview = false,
  mediaAudible: authoredMediaAudible = false,
}: ScoreExerciseGameProps) {
  const { t, locale } = useTranslation()
  const learningMode = useLearningMode()
  const timbalito = useTimbalito()
  const st = useStudioText()
  const [previewVideoAudible, setPreviewVideoAudible] = useState(preview || authoredMediaAudible)
  const [videoVolume, setVideoVolume] = useState(1)
  const [tempoRate, setTempoRate] = useState(1)
  const [clickVolume, setClickVolume] = useState(1)
  const exercise = useMemo(() => tempoRate === 1 ? authoredExercise : ({ ...authoredExercise,
    bpm: authoredExercise.bpm * tempoRate,
    grid: authoredExercise.grid ? { ...authoredExercise.grid,
      measureStartSec: authoredExercise.grid.measureStartSec.map(value => value / tempoRate),
      secPerQN: authoredExercise.grid.secPerQN.map(value => value / tempoRate),
    } : undefined,
  }), [authoredExercise, tempoRate])

  const videoVolumeRef = useRef(videoVolume)
  videoVolumeRef.current = videoVolume
  const mediaAudible = previewVideoAudible
  const completePerformance = useLessonActivity('performance')
  const playsense = usePlaysense()
  const frame = useLessonFrame()
  const inLesson = !!frame
  // Play opens with the staff and highway filling the stage and the teacher
  // video floating bottom right (24 % wide); the student can re-lay it out.
  // Remembered per staff layout, like watch (lmm-workspace:play:stacked / :horizontal).
  const [arrangementHost, setArrangementHost] = useState<HTMLDivElement | null>(null)
  const mobile = useIsMobile()
  const [screens, setScreens] = useState({ video: true, score: true, highway: true })
  const [focusChoice, setFocusChoice] = useState<boolean | null>(null)
  const [staffLayout, setStaffLayout] = useStaffLayoutPreference()
  const workspace = useWorkspaceLayout(`${referenceSeconds===undefined?'play':'play-reference'}:${staffLayout}`, referenceSeconds===undefined?STUDENT_WORKSPACE:{...STUDENT_WORKSPACE,layout:'stack',split:60,musicSplit:60}, { layouts: STUDENT_LAYOUTS, allowSideOnNarrow: true })
  // The same arrangement applies with or without a teacher video.
  const scoreWorkspace = useMemo(() => ({...workspace, layout: workspace.state.layout}), [workspace])
  // The student's mix over the backing tracks: every track plays, each at the
  // level the student set (on top of the authored level) or muted. Remembered
  // per viewer; hydrated after mount so the server and first client render agree.
  const [mix, setMix] = useState<BackingMix>({})
  const [mp3Master, setMp3Master] = useState(1)
  useEffect(() => {
    try {
      const saved = localStorage.getItem('playsense.mp3Master')
      const level = saved === null ? 1 : Number(saved)
      if (Number.isFinite(level)) setMp3Master(Math.max(0, Math.min(1, level)))
    } catch { /* Local preferences are optional. */ }
  }, [])
  const updateMp3Master = (level: number) => {
    setMp3Master(level)
    try { localStorage.setItem('playsense.mp3Master', String(level)) } catch { /* Keep the live mix. */ }
  }
  const playbackMix = useMemo<BackingMix>(() => {
    const effective = { ...mix }
    for (const track of backingTracks ?? []) {
      const entry = mix[track.id] ?? DEFAULT_MIX_ENTRY
      effective[track.id] = { ...entry, level: entry.level * mp3Master }
    }
    return effective
  }, [mix, mp3Master, backingTracks])
  useEffect(() => { setMix(readStoredBackingMix()) }, [])
  const updateMix = (id: string, patch: Partial<typeof DEFAULT_MIX_ENTRY>) => {
    setMix((prev) => {
      const next = { ...prev, [id]: { ...DEFAULT_MIX_ENTRY, ...prev[id], ...patch } }
      writeStoredBackingMix(next)
      return next
    })
  }
  const setAllTracksMuted = (muted: boolean) => {
    setMix(prev => {
      const next = {...prev};
      for (const track of backingTracks ?? []) next[track.id] = {...DEFAULT_MIX_ENTRY, ...prev[track.id], muted};
      writeStoredBackingMix(next);
      return next;
    });
  };
  const entryFor = (id: string) => mix[id] ?? DEFAULT_MIX_ENTRY
  const tracksOn = (backingTracks ?? []).filter((track) => !entryFor(track.id).muted).length

  // --- Optional exercise video, following the engine clock ---
  // One element for the whole visit, created on first use and moved into the
  // workspace while the stage shows. An audible track (a jam) must be played
  // inside a click to satisfy Safari/iOS autoplay rules, and the Ready check
  // and Part done screens, where Start/Retry are clicked, show no media: the
  // element they prime has to be the one that plays afterwards.
  const videoRef = useRef<HTMLVideoElement | null>(null)
  useEffect(() => () => { videoRef.current?.pause() }, [])
  const videoUrl = exerciseVideo?.url ?? null
  const audioSource=useAudioSource(authoredExercise.id,"exercise",videoUrl)
  const replacementAudioError=useSelectedAudio(videoRef,audioSource.settings,{volume:videoVolume,muted:!mediaAudible,loaded:audioSource.loaded})
  const videoLabel = t('dashboard.classViewer.exercise.referenceVideo')
  const ensureMediaEl = useCallback((): HTMLVideoElement | null => {
    if (!videoUrl) return null
    const el = videoRef.current ?? document.createElement('video')
    if (!videoRef.current) el.muted = true
    el.setAttribute('controlsList', 'nodownload noremoteplayback')
    el.disablePictureInPicture = true
    el.disableRemotePlayback = true
    el.oncontextmenu = event => event.preventDefault()
    videoRef.current = el
    applyMediaProps(el, videoUrl, mediaAudible && audioSource.loaded && audioSource.settings.selected!=="imported", videoLabel)
    el.volume = videoVolumeRef.current
    return el
  }, [videoUrl, mediaAudible, videoLabel,audioSource.loaded,audioSource.settings.selected])
  useEffect(() => {
    if (videoRef.current) ensureMediaEl()
  }, [ensureMediaEl])
  useEffect(() => { if(videoRef.current) videoRef.current.volume = videoVolume }, [videoVolume])
  const mountMedia = useCallback((slot: HTMLDivElement | null) => {
    const el = slot ? ensureMediaEl() : null
    if (!slot || !el) return
    slot.appendChild(el)
    return () => { if (el.parentNode === slot) slot.removeChild(el) }
  }, [ensureMediaEl])

  // Safari/iOS may still refuse an audible play(): offer a tap to retry it.
  const [soundBlocked, setSoundBlocked] = useState(false)
  /** Play the audible track synchronously inside a click (Start, Retry, the
   *  notice), then pause it again: the follow loop positions and runs it. */
  const primeMedia = () => {
    if (!mediaAudible) return
    const v = ensureMediaEl()
    if (!v) return
    const wasPaused = v.paused
    const started = v.play()
    if (wasPaused) v.pause()
    setSoundBlocked(false)
    void started?.catch((err) => { if (isAutoplayRefusal(err)) setSoundBlocked(true) })
  }
  const loopSeconds = useMemo(() => getLoopDuration(exercise), [exercise])
  const exerciseDurationSec = loopSeconds * exercise.loopCount
  const countInBars = referenceSeconds===undefined ? (play?.countInBars ?? 1) : 0
  // Where the play-along shows bar 1: the published bar 1, else the trim
  // in-point (exerciseVideo.startSeconds IS the trim in-point; 040 folded the
  // old crop into it).
  const bar1 = exerciseVideo ? play?.bar1Seconds ?? exerciseVideo.startSeconds : null

  // Backing tracks. With a video they are placed against it, so on the clock
  // (video = bar 1 + engine) a clip starts at its timeline position less bar 1.
  // Students never read positionQn: live rows carry stale values. Without a
  // video, the timeline IS the score grid, placed exactly as before.
  const placedTracks = useMemo(
    () =>
      (backingTracks ?? []).map((track) => ({
        id: track.id,
        audioUrl: track.audioUrl,
        startSeconds: bar1 !== null
          ? (track.timelineStartSeconds - bar1) / tempoRate
          : timelineToEngineSeconds(
              track.timelineStartSeconds / tempoRate,
              null,
              { bpm: exercise.bpm, timeSignature: exercise.timeSignature, grid: exercise.grid },
              0
            ),
        trimInSeconds: track.trimInSeconds,
        trimOutSeconds: track.trimOutSeconds,
        gain: track.gain,
      })),
    [backingTracks, bar1, exercise.bpm, exercise.timeSignature, exercise.grid, tempoRate]
  )

  // An explicit (possibly empty) selection only when backing tracks are
  // authored; otherwise the legacy path (exercise.audioUrl) stays in charge.
  const metronomeClickStopSeconds=useMemo(()=>score?finalBarClickStops(score,exerciseVideo?.timeMap?.waypoints??[]).map(t=>(t-(exerciseVideo?.timeMap?.waypoints.length?(bar1??0):0))/tempoRate):[],[score,exerciseVideo?.timeMap,bar1,tempoRate])
  const metronomeClickAnchors=useMemo(()=>readClickAnchors(exerciseVideo?.timeMap?.params)?.map(a=>({...a,seconds:(a.seconds-(bar1??0))/tempoRate})),[exerciseVideo?.timeMap?.params,bar1,tempoRate])
  const session = useExerciseSession(backingTracks
    ? { backingTracks: placedTracks, backingMix: playbackMix, countInBars, playbackOnly: preview, defaultAudioMetronome: !preview, metronomeVolume: clickVolume, metronomeAudibleUntilSeconds: referenceSeconds===undefined?undefined:referenceSeconds/tempoRate, metronomeAudibleFromSeconds: referenceReturnSeconds===undefined?undefined:referenceReturnSeconds/tempoRate, metronomeClickStopSeconds, metronomeClickAnchors, metronomeOffsetSeconds: exerciseVideo?.metronomeAnchorSeconds == null ? 0 : exerciseVideo.metronomeAnchorSeconds - (bar1 ?? 0), playbackRate: tempoRate }
    : { countInBars, playbackOnly: preview, defaultAudioMetronome: !preview, metronomeVolume: clickVolume, metronomeAudibleUntilSeconds: referenceSeconds===undefined?undefined:referenceSeconds/tempoRate, metronomeAudibleFromSeconds: referenceReturnSeconds===undefined?undefined:referenceReturnSeconds/tempoRate, metronomeClickStopSeconds, metronomeClickAnchors, metronomeOffsetSeconds: exerciseVideo?.metronomeAnchorSeconds == null ? 0 : exerciseVideo.metronomeAnchorSeconds - (bar1 ?? 0), playbackRate: tempoRate })
  const [readySeconds, setReadySeconds] = useState<number | null>(null)
  const pendingStart = useRef(false)
  const startSession = useRef(session.startExercise)
  startSession.current = session.startExercise
  useEffect(() => {
    if (readySeconds === null) return
    const timer = setTimeout(() => {
      if (readySeconds > 1) setReadySeconds(readySeconds - 1)
      else {
        setReadySeconds(null)
        pendingStart.current = false
        void startSession.current()
      }
    }, 1000)
    return () => clearTimeout(timer)
  }, [readySeconds])
  const cancelReady = () => { pendingStart.current = false; setReadySeconds(null) }
  const start = () => {
    if (pendingStart.current) return
    primeMedia()
    if (preview) { void session.startExercise(); return }
    pendingStart.current = true
    setReadySeconds(3)
  }
  // Progress saves can deliver a fresh RSC object for the same authored score.
  // Only a content change should reset a take or dismiss its evaluation.
  const exerciseSnapshot = JSON.stringify(exercise)
  const stableExercise = useMemo<ExerciseDefinition>(() => JSON.parse(exerciseSnapshot), [exerciseSnapshot])

  // Where the video shows bar 1 and how it behaves around the count-in.
  const playMedia = useMemo<PlayMedia | null>(() => exerciseVideo && bar1 !== null ? {
    bar1,
    trimIn: exerciseVideo.startSeconds,
    trimOut: exerciseVideo.trimOutSeconds ?? null,
    countInSeconds: getSessionCountInSeconds(authoredExercise, countInBars),
    preroll: play?.preroll ?? true,
    loopSeconds: getLoopDuration(authoredExercise),
    loopCount: Math.max(1, authoredExercise.loopCount || 1),
  } : null, [exerciseVideo, bar1, play, authoredExercise, countInBars])

  // Each frame, ask where the video should be at the engine time and trim its
  // rate toward it (±3 %); hard-seek only on a large drift or a loop wrap.
  const getElapsedSeconds = session.getElapsedSeconds
  useEffect(() => {
    const v = videoRef.current
    if (!v || !playMedia) return
    const state = session.sessionState
    if (state !== 'countdown' && state !== 'playing') {
      if (!v.paused) v.pause()
      // Before a take, rest on the frame the take will start from.
      if (state === 'selecting') {
        const first = expectedMediaTime(playMedia, getElapsedSeconds() > 0 ? getElapsedSeconds() * tempoRate : -playMedia.countInSeconds).media
        if (Math.abs(v.currentTime - first) > 0.05) v.currentTime = first
      }
      return
    }
    // The game has no student speed control today: the engine always runs at the score's tempo.
    const userSpeed = tempoRate
    let raf = 0
    let lastPass: number | null = null
    // An audible track's element starts late (play() latency); the rate trim
    // would take seconds to close that, so it hard-seeks once it is running.
    let startSeek = mediaAudible
    const tick = () => {
      const e = getElapsedSeconds() * tempoRate
      const { media, playing } = expectedMediaTime(playMedia, e)
      const pass = e >= 0 && playMedia.loopSeconds > 0 ? Math.floor(e / playMedia.loopSeconds) : null
      const wrapped = pass !== null && lastPass !== null && pass !== lastPass
      lastPass = pass
      // The end of the file is a trim-out too: live passes can run past it.
      // Once known, fold the element's duration into the effective end.
      let endAt = playMedia.trimOut ?? Infinity
      if (Number.isFinite(v.duration)) endAt = Math.min(endAt, v.duration - 0.05)
      if (playing && media >= endAt) {
        // Hold the last frame until the next pass brings bar 1 back inside:
        // no play() (on an ended element it restarts from 0) and no seek.
        if (!v.paused) v.pause()
        startSeek = mediaAudible
      } else if (!playing) {
        if (!v.paused) v.pause()
        if (!v.seeking && Math.abs(v.currentTime - media) > 0.05) v.currentTime = media
        startSeek = mediaAudible
      } else {
        // A seek already in flight: let it land before correcting again.
        if (!v.seeking) {
          const { rate, seekTo } = followRate(media, v.currentTime, userSpeed)
          // The first frame an audible track is actually running: land it on
          // the clock at once (see startSeek).
          const startLag = startSeek && !v.paused && Math.abs(media - v.currentTime) > START_SEEK_SECONDS
          if (!v.paused) startSeek = false
          if (seekTo !== null || wrapped || v.ended || startLag) {
            v.currentTime = seekTo ?? media
            v.playbackRate = userSpeed
          } else if (Math.abs(v.playbackRate - rate) > 0.0005) {
            v.playbackRate = rate
          }
        }
        if (v.paused && !v.ended) {
          void v.play().catch((err) => { if (mediaAudible && isAutoplayRefusal(err)) setSoundBlocked(true) })
        }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    // No pause here: the next state's run decides (a count-in running into
    // bar 1 must not blip the pre-roll).
    return () => cancelAnimationFrame(raf)
  }, [session.sessionState, getElapsedSeconds, playMedia, mediaAudible, tempoRate])

  // ExerciseScore reports the active track's single-pass duration. Its side
  // layout combines this local clock with the pass index to read continuously
  // through repetitions; the top layout retains compact repeat notation.
  const [staffDurationMs, setStaffDurationMs] = useState<number | null>(null)
  const loopCount = Math.max(1, exercise.loopCount || 1)
  const staffMs = exerciseScoreTime(session.playheadProgress * exerciseDurationSec, exerciseDurationSec, loopCount, staffDurationMs ?? 0)
  const getStaffMs = () => exerciseScoreTime(session.getElapsedSeconds(), exerciseDurationSec, loopCount, staffDurationMs ?? 0)


  // Auto-select this exercise so the session is ready to configure + play.
  useEffect(() => {
    session.selectExercise(stableExercise)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stableExercise])

  useCompletedTake(session,preview)
  const record = useRecorder()
  const recordedRun = useRef(false)
  useEffect(() => {
    if (session.sessionState !== 'results') recordedRun.current = false
    if (recordedRun.current || !session.attemptStats || !finishedExercise(session.sessionState, session.playheadProgress, preview)) return
    recordedRun.current = true
    record?.({ type: 'score', kind: 'performance', score: session.attemptStats.accuracy })
  }, [record, session.sessionState, session.playheadProgress, session.attemptStats, preview])

  // Persist the attempt when results are ready.
  useEffect(() => {
    if (finishedExercise(session.sessionState, session.playheadProgress, preview) && session.attemptStats && session.attemptStats.accuracy >= EXERCISE_PASS_PERCENT) completePerformance()
  }, [session.sessionState, session.playheadProgress, session.attemptStats, preview, completePerformance])

  useEffect(() => {
    if (preview) return
    if (!preview && session.sessionState === 'results' && session.attemptStats && session.exercise) {
      saveAttempt({
        exerciseId: session.exercise.id,
        score: session.attemptStats.score,
        accuracy: session.attemptStats.accuracy,
        perfectCount: session.attemptStats.perfectCount,
        goodCount: session.attemptStats.goodCount,
        okCount: session.attemptStats.okCount,
        missCount: session.attemptStats.missCount,
        extraHits: session.attemptStats.extraHits,
        maxCombo: session.attemptStats.maxCombo,
        maxStreak: session.attemptStats.maxStreak,
        avgOffsetMs: session.attemptStats.avgOffsetMs,
        tempoDriftMs: session.attemptStats.tempoDriftMs,
        durationSeconds: session.attemptStats.durationSeconds,
        events: session.eventResults.map((e) => ({
          eventIndex: e.eventIndex,
          grade: e.grade,
          offsetMs: e.offsetMs,
          timing: e.timing,
          onsetEnergy: e.onsetEnergy,
        })),
      }).catch(console.error)
    }
  }, [preview, session.sessionState, session.attemptStats, session.exercise, session.eventResults])

  // Part done's comparison: the best saved take (fetched once; undefined while
  // it loads) and the best take finished earlier in this visit, frozen when a
  // take starts. The saved best stays live, so a late answer still lands.
  const [savedBest, setSavedBest] = useState<number | null | undefined>(preview ? null : undefined)
  const [visitBest, setVisitBest] = useState<number | null>(null)
  const [visitBaseline, setVisitBaseline] = useState<number | null>(null)
  useEffect(() => {
    if (preview) return
    let live = true
    getBestAttemptAccuracy(exercise.id)
      .then(best => { if (live) setSavedBest(best) })
      .catch(() => { if (live) setSavedBest(null) })
    return () => { live = false }
  }, [exercise.id, preview])
  useEffect(() => {
    if (session.sessionState === 'countdown') setVisitBaseline(visitBest)
  }, [session.sessionState, visitBest])
  useEffect(() => {
    if (session.attemptStats && finishedExercise(session.sessionState, session.playheadProgress, preview)) setVisitBest(best => maxOrNull(best, session.attemptStats!.accuracy))
  }, [session.sessionState, session.attemptStats, session.playheadProgress, preview])

  const finishTake = () => {
    // Nothing has been played yet (still counting in): cancel back to the start, not a 0% Part done.
    if (session.sessionState === 'countdown') { session.retry(); return }
    session.stopExercise()
  }
  const playAgain = () => {
    session.retry()
    start()
  }

  // The input hooks report in English; show the ones we know in the student's language.
  const errorKey = audioErrorKey(session.audioError)
  const audioError = errorKey ? t(errorKey) : session.audioError

  const isActive =
    session.sessionState === 'selecting' ||
    session.sessionState === 'countdown' ||
    session.sessionState === 'playing' ||
    session.sessionState === 'paused' || (preview && session.sessionState === 'results')

  const showCanvas = !!session.exercise && isActive
  // Keep the intro visible until count-in. Only the grid changes, so the video,
  // staff and WebGL renderer stay mounted across expand/restore.
  const game = useRef<HTMLDivElement>(null)
  const canFocus = !!exerciseVideo || !!score
  const focused = canFocus && (focusChoice ?? (mobile && session.sessionState !== 'selecting'))
  useEffect(() => {
    if (!focused || !showCanvas || !inLesson) return
    game.current?.scrollIntoView?.({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
  }, [focused, showCanvas, inLesson])


  const showAudioModePrompt =
    !preview && session.sessionState === 'selecting' && session.audioMode === null

  // ── Ready check: input, mic and timing on one screen before the first take ──
  const [readyConfirmed, setReadyConfirmed] = useState(false)
  const [hardwareTestOpen,setHardwareTestOpen] = useState(false)
  const [calibrationAttempt, setCalibrationAttempt] = useState(freshSetup?1:0)
  const recalibrate = () => {
    cancelReady()
    session.retry()
    setCalibrationAttempt(value=>value+1)
    setReadyConfirmed(false)
    testedMode.current = null
  }
  const activeMicCompensation = sessionLatencyMs(session.getLiveAudioInput?.())
  const calibrationControl = <><Button type="button" variant="outline" size="icon" aria-label={locale==='es'?'Recalibrar':'Recalibrate'} title={locale==='es'?'Recalibrar':'Recalibrate'} onClick={recalibrate}><Settings2 className="h-4 w-4" /></Button>{!preview && (session.audioMode==='headphones'||session.audioMode==='speaker-safe') && session.sessionState==='selecting' && <Button type="button" variant="outline" size="sm" onClick={async()=>{await session.testMic();setHardwareTestOpen(true)}}>{activeMicCompensation!==null ? `${locale==='es'?'Mic sincronizado':'Mic synced'} · ${activeMicCompensation.toFixed(1)} ms` : (locale==='es'?'Sincronizar micrófono':'Sync microphone')}</Button>}</>
  const showReady = !preview && !readyConfirmed && !!session.exercise &&
    (session.sessionState === 'selecting' || session.sessionState === 'calibrating')
  const micMode = session.audioMode === 'headphones' || session.audioMode === 'speaker-safe'
  const [micHeard, setMicHeard] = useState(false)
  const micWaitForQuiet = useRef(false)

  const [ble, setBle] = useState<{ connecting: boolean; error: boolean }>({ connecting: false, error: false })
  const testedMode = useRef<string | null>(null)
  // The mic test opens by itself once a mic mode is chosen (and again after a switch).
  useEffect(() => {
    if (!showReady || !micMode || session.micMuted || session.sessionState !== 'selecting') return
    if (session.isListening || testedMode.current === session.audioMode) return
    testedMode.current = session.audioMode
    session.testMic()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showReady, micMode, session.micMuted, session.audioMode, session.isListening, session.sessionState])
  useEffect(() => {
    if (!showReady || !session.isListening) return
    if (micWaitForQuiet.current) {
      if (session.inputLevel <= 0.04) micWaitForQuiet.current = false
      return
    }
    if (session.inputLevel > 0.08) setMicHeard(true)
  }, [showReady, session.isListening, session.inputLevel])
  // A new input must prove itself again.
  const [heardMode, setHeardMode] = useState(session.audioMode)
  if (heardMode !== session.audioMode) { setHeardMode(session.audioMode); setMicHeard(false) }
  const connectBle = async () => {
    setBle({ connecting: true, error: false })
    try {
      await playsense.connect()
      setBle({ connecting: false, error: !playsense.isConnected() })
    } catch {
      setBle({ connecting: false, error: true })
    }
  }
  const startFromReady = () => {
    setReadyConfirmed(true)
    start()
  }

  const showPlaysenseTest =
    !preview && session.sessionState === 'selecting' &&
    session.audioMode === 'playsense' &&
    !!session.exercise

  useSpacePlayback(!!session.exercise && !showReady && !showAudioModePrompt && !showPlaysenseTest &&
    (session.sessionState === 'selecting' || session.sessionState === 'playing' || session.sessionState === 'paused'), () => {
      if (session.sessionState === 'playing') session.pauseExercise()
      else if (session.sessionState === 'paused') { primeMedia(); session.resumeExercise() }
      else if (!session.backingTrackLoading) start()
    })

  if (showReady && session.exercise) {
    const ex = session.exercise
    return (
      <div className="ps-lesson-ready">
        {!preview && <ExerciseSteps current="ready" demo={!!onWatchDemo} />}
        <ReadyCheck
          key={calibrationAttempt}
          forceFresh={calibrationAttempt > 0}
          onCancelSetup={calibrationAttempt > 0 ? () => { session.cancelCalibration(); session.retry(); testedMode.current=null; setCalibrationAttempt(0); setReadyConfirmed(true) } : undefined}
          onWatchDemo={onWatchDemo ? () => { cancelReady(); session.cancelCalibration(); onWatchDemo() } : undefined}
          startLabel={locale === 'es' ? 'Tu turno · Comenzar' : 'Your turn · Start'}
          onProfileRestored={()=>setReadyConfirmed(true)}
          getTimingElapsed={session.getTimingElapsed}
          timingHits={session.timingHits}
          onCancelCalibration={session.cancelCalibration}
          instrument={ex.instrument}
          audioMode={session.audioMode}
          onMode={session.setAudioMode}
          inputLevel={session.inputLevel}
          inputPeak={session.inputPeak}
          micOpen={session.isListening}
          micHeard={micHeard}
          deviceLabel={session.micDeviceLabel ?? null}
          micSetup={session.selectMicDevice ? { getLiveAudioInput: session.getLiveAudioInput, devices: session.micDevices ?? [], selectedId: session.micDeviceId ?? '', muted: session.micMuted ?? false,
            onSelect: async id => { setMicHeard(false); await session.selectMicDevice(id) },
            onMute: session.toggleMicMute, onsets: session.micOnsets ?? [], onFloor: session.setMicDetectionFloor,
            timingResult: session.calibrationData } : undefined}
          micError={session.isListening ? null : audioError}
          onTestMic={() => {
            setMicHeard(false)
            micWaitForQuiet.current = session.inputLevel > 0.04
            testedMode.current = session.audioMode
            session.testMic()
          }}
          calibrating={session.isCalibrating}
          calibrationBeat={session.calibrationBeat}
          calibrationVisual={session.calibrationVisual}
          totalCalibrationBeats={session.totalCalibrationBeats}
          calibrationError={session.calibrationError}
          latencyMs={session.audioMode === 'midi' ? null : session.calibrationData?.latencyMs ?? null}
          onCalibrate={session.startCalibration}
          bleConnected={playsense.connectionStatus === 'connected'}
          bleConnecting={ble.connecting}
          bleError={ble.error}
          onConnectBle={() => void connectBle()}
          preview={score ? <StaffRenderer score={score} trackIndex={0} currentMs={0} showCursor={false} autoFollow={false} compact layoutMode="paged" className="h-full" /> : null}
          meta={t('dashboard.classViewer.lessonMode.ready.meta', { bars: ex.measures, bpm: Math.round(ex.bpm) })}
          onStart={startFromReady}
        />
      </div>
    )
  }

  // Calibrating — full panel
  if (session.sessionState === 'calibrating') {
    return (
      <div className="ps-lesson-calibration rounded-xl border border-border bg-card p-4">
        {!preview && <ExerciseSteps current="ready" demo={!!onWatchDemo} />}
        <Button
          variant="ghost"
          size="sm"
          onClick={session.goToSelect}
          className="mb-3 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> {t('common.back')}
        </Button>
        <div className="max-w-lg mx-auto">
          <CalibrationWizard
            isCalibrating={session.isCalibrating}
            calibrationData={session.calibrationData}
            calibrationBeat={session.calibrationBeat}
            totalCalibrationBeats={session.totalCalibrationBeats}
            calibrationError={session.calibrationError}
            onStartCalibration={session.startCalibration}
            onSkip={start}
            onClearCalibration={() => session.startCalibration()}
            audioMode={session.audioMode}
          />
        </div>
      </div>
    )
  }

  // Part done — the take's accuracy and a bar-by-bar strip
  if (!preview && session.sessionState === 'results' && session.attemptStats && session.exercise) {
    // Results retain the final playhead, even when stopping mid-repeat.
    const reached = finishedExercise(session.sessionState, session.playheadProgress, preview)
      ? null : Math.max(0, session.playheadProgress)
    const shown = reviewTake(session.exercise, session.eventResults, session.attemptStats, reached)
    const timingReview = buildTimingReview(session.exercise, shown.results)
    const plan = practicePlan(session.exercise,shown.stats,timingReview)
    const rate = Math.max(.5, Math.round(tempoRate * (plan?.scale ?? 1) * 100) / 100)
    return (
      <div className="ps-lesson-results">
        {!preview && <ExerciseSteps current="results" demo={!!onWatchDemo} />}
        <PartDone
          onRecalibrate={preview ? undefined : recalibrate}
          practice={exerciseVideo && bar1 !== null ? { score: score ?? undefined, videoUrl: exerciseVideo.url, clipForBar: bar => barPracticeClip(authoredExercise, bar, bar1, exerciseVideo.startSeconds, exerciseVideo.trimOutSeconds, exerciseVideo.metronomeAnchorSeconds) } : undefined}
          stats={shown.stats}
          partial={reached != null}
          timingReview={timingReview}
          plan={plan && {...plan, bpm:Math.round(plan.bpm * rate / (tempoRate * plan.scale)),scale:rate}}
          onApplyTempo={() => { setTempoRate(rate); session.retry() }}
          bars={buildBarResults(session.exercise, session.eventResults, { reached })}
          previousBest={takeBaseline(savedBest, visitBaseline)}
          onAgain={playAgain}
          onContinue={frame ? frame.advance : undefined}
          onWatchDemo={onWatchDemo}
          demo={preview}
        />
      </div>
    )
  }

  // Backing-track mixer — a mute and a level per track, usable before and
  // during the attempt (changes ramp live). In a lesson it sits in the transport.
  const mixer = backingTracks && backingTracks.length > 0 ? (
    <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    <span className="sr-only">{t('dashboard.classViewer.exercise.playAlongWith')}</span>
                    <Badge variant={tracksOn === 0 ? 'outline' : 'secondary'} className="ml-0.5 tabular-nums">
                      {tracksOn}/{backingTracks.length}
                    </Badge>
                    <ChevronDown className="h-3.5 w-3.5 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="end" className={preview ? "z-[220] w-72 p-0" : "w-72 p-0"}>
                  <div className="flex items-baseline justify-between border-b border-border px-3 py-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {t('dashboard.classViewer.exercise.playAlongWith')}
                    </p>
                    <span className="text-[11px] tabular-nums text-muted-foreground">
                      {t('dashboard.classViewer.exercise.tracksOn', { on: tracksOn, total: backingTracks.length })}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 border-b border-border px-3 py-2 text-xs">
                    <button type="button" onClick={()=>setAllTracksMuted(true)} className="rounded border px-2 py-1 hover:bg-muted">{st('Mute all MP3s')}</button>
                    <button type="button" onClick={()=>setAllTracksMuted(false)} className="rounded border px-2 py-1 hover:bg-muted">{st('Enable all MP3s')}</button>
                  </div>
                  <label className="flex flex-col gap-2 border-b border-border px-3 py-3 text-xs font-semibold">
                    <span>{locale === 'es' ? 'Volumen maestro MP3' : 'MP3 master volume'} · <output className="tabular-nums">{Math.round(mp3Master * 100)}%</output></span>
                    <input type="range" min={0} max={1} step={0.01} value={mp3Master} onChange={event => updateMp3Master(Number(event.target.value))} aria-label={locale === 'es' ? 'Volumen maestro MP3' : 'MP3 master volume'} className="w-full cursor-pointer accent-primary" />
                  </label>
                  <ul className="flex max-h-[280px] flex-col overflow-y-auto py-1">
                    {backingTracks.map((track) => {
                      const entry = entryFor(track.id)
                      return (
                        <li key={track.id} className={`flex items-center gap-2.5 px-3 py-2 ${entry.muted ? 'opacity-60' : ''}`}>
                          <button
                            type="button"
                            onClick={() => updateMix(track.id, { muted: !entry.muted })}
                            aria-pressed={!entry.muted}
                            aria-label={t(entry.muted ? 'dashboard.classViewer.exercise.unmuteTrack' : 'dashboard.classViewer.exercise.muteTrack', { track: track.label })}
                            title={t(entry.muted ? 'dashboard.classViewer.exercise.unmute' : 'dashboard.classViewer.exercise.mute')}
                            className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition ${
                              entry.muted ? 'text-muted-foreground hover:bg-muted hover:text-foreground' : 'bg-primary/15 text-primary hover:bg-primary/25'
                            }`}
                          >
                            {entry.muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                          </button>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="truncate text-sm font-medium text-foreground">{track.label}</span>
                              <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
                                {Math.round(entry.level * 100)}
                              </span>
                            </div>
                            <input
                              type="range"
                              min={0}
                              max={1}
                              step={0.05}
                              value={entry.level}
                              disabled={entry.muted}
                              onChange={(e) => updateMix(track.id, { level: Number(e.target.value) })}
                              className="mt-1 h-1.5 w-full cursor-pointer accent-primary disabled:cursor-default"
                              aria-label={t('dashboard.classViewer.exercise.trackLevel', { track: track.label })}
                            />
                          </div>
                        </li>
                      )
                    })}
                  </ul>

                </PopoverContent>
              </Popover>
  ) : null

  const hasStaff = showCanvas && !!score
  const scoreEl = hasStaff && score ? (
    <div tabIndex={0} role="region" aria-label={locale === 'es' ? 'Partitura desplazable' : 'Scrollable score'} className="ps-exercise-score-panel flex min-h-0 min-w-0 flex-1 flex-col"><ScoreHeading score={score} bpm={exercise.bpm}/>
    <ExerciseScore score={score} currentMs={staffMs} getCurrentMs={getStaffMs}
      playing={session.sessionState === 'playing' || session.sessionState === 'paused'} pass={Math.floor(session.playheadProgress * loopCount) + 1}
      getPass={() => Math.floor(Math.max(0, session.getElapsedSeconds()) / exerciseDurationSec * loopCount) + 1}
      passCount={loopCount} onSeek={seconds => {
        const duration = (staffDurationMs ?? 0) / 1000 * loopCount
        const target = duration > 0 ? seconds / duration * exerciseDurationSec : seconds / tempoRate
        session.seekExercise(target)
        const video = videoRef.current
        if (video && playMedia) video.currentTime = expectedMediaTime(playMedia, target * tempoRate).media
      }} onDurationKnown={setStaffDurationMs} staffLayout={staffLayout} onStaffLayoutChange={setStaffLayout}/></div>
  ) : null

  const visibleScreens = focused ? { video: false, score: false, highway: true } : screens
  const focusLabel = focused
    ? (locale === 'es' ? 'Restaurar vista' : 'Restore layout')
    : (locale === 'es' ? 'Ampliar PlaySense' : 'Expand PlaySense')
  const FocusIcon = focused ? Minimize2 : Maximize2

  const stageEl = (
    <div className="ps-lesson-stage relative h-full min-h-0 flex-1 bg-black">
      {showCanvas && session.exercise ? (
        <>
          <GlassHighway
            exercise={session.exercise}
            sessionState={session.sessionState}
            playheadProgress={session.playheadProgress}
            getElapsedSeconds={session.getElapsedSeconds}
            currentScore={session.currentScore}
            currentCombo={session.currentCombo}
            currentAccuracy={session.currentAccuracy}
            metronomeBeat={session.metronomeBeat}
            countdownBeat={session.countdownBeat}
            eventResultsLength={session.eventResults.length}
            eventResults={session.eventResults}
            dimAlpha={showAudioModePrompt || showPlaysenseTest ? 0.55 : 0}
            showThemePicker={!exerciseVideo}
            showHud={!preview}
            fill
          />

          {readySeconds !== null && <div role="status" aria-live="polite" className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-black/45 text-white">
            <span className="text-4xl font-bold">{locale === 'es' ? 'Listo' : 'Ready'}</span>
            <strong className="text-6xl text-primary tabular-nums">{readySeconds}</strong>
            <p>{locale === 'es' ? 'Prepárate; después escucharás la cuenta de entrada.' : 'Get ready; the count-in comes next.'}</p>
            <Button variant="outline" onClick={cancelReady}>{locale === 'es' ? 'Cancelar' : 'Cancel'}</Button>
          </div>}

          {(session.sessionState === 'playing' || session.sessionState === 'paused') && (
            <div className="ps-lesson-stage-title absolute left-5 top-[90px] z-20 flex flex-col gap-0.5 pointer-events-none">
              <span className="text-xs font-semibold text-white/60 tracking-wide drop-shadow-sm">
                {session.exercise.title}
              </span>
              <span className="text-xs font-mono text-white/50 drop-shadow-sm">
                {session.exercise.bpm} BPM &middot; {session.exercise.timeSignature[0]}/
                {session.exercise.timeSignature[1]}
              </span>
            </div>
          )}
        </>
      ) : (
        <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
          {t('dashboard.classViewer.exercise.preparing')}
        </div>
      )}
    </div>
  )

  // Session prompts cover the whole workspace, not just the highway.
  const overlays = showCanvas && session.exercise ? (
    <>
      <AnimatePresence>
        {showAudioModePrompt && (
          <motion.div
            key="audio-mode-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="ps-lesson-overlay absolute inset-0 z-30 flex items-center justify-center bg-background/55 p-4 backdrop-blur-[2px]"
          >
            <div className="w-full max-w-md">
              <AudioModePrompt
                onSelect={session.setAudioMode}
                instrument={session.exercise.instrument}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showPlaysenseTest && (
          <motion.div
            key="playsense-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="ps-lesson-overlay absolute inset-0 z-30 flex items-center justify-center bg-background/55 p-4 backdrop-blur-[2px]"
          >
            <div className="w-full max-w-lg">
              <PlaysenseTestPanel
                instrument={session.exercise.instrument}
                onReady={start}
                onBack={session.clearAudioMode}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  ) : null

  const tempoLocked = session.sessionState === 'playing' || session.sessionState === 'countdown'
  const metronomeSettings = <div className="space-y-3">
    <div className="flex items-center gap-2">
      <span className="flex-1 text-xs font-semibold">{st('Metronome')}</span>
      <button type="button" aria-label={st('Reset original tempo')} title={st('Reset original tempo')}
        disabled={tempoLocked} onClick={() => setTempoRate(1)}
        className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-primary disabled:opacity-40">
        <RotateCcw aria-hidden className="h-3.5 w-3.5" />
      </button>
      <button type="button" aria-label={locale === 'es' ? 'Activar metrónomo' : 'Enable metronome'}
        aria-pressed={session.audioMetronome} onClick={() => session.setAudioMetronome(!session.audioMetronome)}
        className={`grid h-7 w-7 place-items-center rounded-md border transition-colors ${session.audioMetronome ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:text-primary'}`}>
        <Power aria-hidden className="h-3.5 w-3.5" />
      </button>
    </div>
    <label className="block space-y-1.5">
      <span className="flex items-baseline gap-2 text-xs"><span className="flex-1 text-muted-foreground">Tempo</span><output className="font-semibold tabular-nums text-primary">{Math.round(exercise.bpm)} <span className="text-[10px]">BPM</span></output></span>
      <input className="block h-1.5 w-full cursor-pointer accent-primary disabled:cursor-default disabled:opacity-40"
        aria-label="Tempo BPM" aria-valuetext={`${Math.round(exercise.bpm)} BPM`} type="range" min="0.5" max="1.5" step="0.01"
        disabled={tempoLocked} value={tempoRate} onChange={event => setTempoRate(Number(event.target.value))} />
      <span aria-hidden className="flex justify-between text-[10px] tabular-nums text-muted-foreground"><span>{Math.round(authoredExercise.bpm * .5)}</span><span>{Math.round(authoredExercise.bpm)}</span><span>{Math.round(authoredExercise.bpm * 1.5)}</span></span>
    </label>
    <label className="block space-y-1.5">
      <span className="flex items-baseline gap-2 text-xs"><span className="flex-1 text-muted-foreground">{st('Volume')}</span><output className="tabular-nums">{Math.round(clickVolume * 100)}%</output></span>
      <input className="block h-1.5 w-full cursor-pointer accent-primary" aria-label="Metronome volume" type="range" min="0" max="1" step="0.01" value={clickVolume} onChange={event => setClickVolume(Number(event.target.value))} />
    </label>
  </div>

  const micCaptureStatus = !preview && micMode && session.sessionState === 'playing' && (
        <p data-mic-capture-status className="px-3 text-xs text-muted-foreground">
          {locale === 'es' ? 'Golpes recibidos' : 'Hits received'}: {session.detectedHitCount ?? 0}
          {!session.isListening && <span className="ml-2 text-danger">{locale === 'es' ? 'Micrófono desconectado: detén la toma y vuelve a activarlo.' : 'Microphone disconnected: stop this take and enable it again.'}</span>}
        </p>
      )

  return (
    <div ref={game} data-highway-focus={focused} className="ps-lesson-game rounded-xl border border-border bg-card overflow-hidden flex flex-col">
      {!preview && <ExerciseSteps current="play" demo={!!onWatchDemo} />}
      {(audioSource.error||replacementAudioError)&&<p role="alert" className="text-destructive">{audioSource.error||replacementAudioError}</p>}
      {hardwareTestOpen && <LoopbackLatency getLiveAudioInput={session.getLiveAudioInput} deviceLabel={session.micDeviceLabel ?? ''} onClose={()=>setHardwareTestOpen(false)} />}
      {isActive && inLesson && exerciseVideo && <WorkspaceToolsPortal><WorkspaceLayoutSwitcher controller={workspace} hideMusicOption /></WorkspaceToolsPortal>}
      {isActive && !inLesson && (
        <div className="ps-lesson-game-heading flex items-center justify-between gap-3 border-b border-border bg-primary/5 px-4 py-2.5" data-has-tools={!!backingTracks?.length || !!exerciseVideo}>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">{preview ? (locale === 'es' ? 'Vista previa del ejercicio' : 'Exercise preview') : t('dashboard.classViewer.exercise.yourTurn')}</p>
            <p className="truncate text-xs text-muted-foreground">
              {preview ? st('Audio, video and score · results are not saved') : t('dashboard.classViewer.exercise.yourTurnHint')}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {exerciseVideo && <WorkspaceToolsPortal><WorkspaceLayoutSwitcher controller={workspace} hideMusicOption /></WorkspaceToolsPortal>}
            {mixer}
          </div>
        </div>
      )}

      {isActive && <div role="group" aria-label={locale === 'es' ? 'Pantallas visibles' : 'Visible screens'} className="ps-screen-tools relative z-10 flex shrink-0 flex-wrap items-center gap-2 border-b border-border px-4 py-2">
        {!focused && ([{ key: 'video', label: 'Video', available: !!exerciseVideo }, { key: 'score', label: 'Score', available: hasStaff }, { key: 'highway', label: 'PlaySense', available: true }] as const).filter(item => item.available).map(item => {
          const active = visibleScreens[item.key]
          const count = Number(!!exerciseVideo && visibleScreens.video) + Number(hasStaff && visibleScreens.score) + Number(visibleScreens.highway)
          return <Button key={item.key} size="sm" variant="outline" aria-pressed={active} disabled={active && count === 1} className="aria-pressed:bg-primary/15 aria-pressed:border-primary/40" onClick={() => {
            if (item.key === 'video' && !active && workspace.layout === 'music') workspace.setLayout('side')
            setFocusChoice(false)
            setScreens(current => ({ ...current, [item.key]: !active }))
          }}>{active ? '✓ ' : ''}{st(item.label)}</Button>
        })}
        {canFocus && <Button type="button" className="ps-focus-toggle" size="sm" variant={focused ? 'default' : 'outline'} title={focusLabel}
          aria-label={focusLabel} aria-pressed={focused} onClick={() => setFocusChoice(!focused)}>
          <FocusIcon size={15} /><span>{focusLabel}</span>
        </Button>}
        {!focused && exerciseVideo && hasStaff && <select aria-label={locale === 'es' ? 'Mostrar video y partitura' : 'Show video and score'}
          className="max-w-[160px] rounded-lg border border-border bg-card px-2 py-1 text-xs"
          value={visibleScreens.highway ? 'custom' : visibleScreens.video && visibleScreens.score ? 'both' : visibleScreens.video ? 'video' : 'music'}
          onChange={event => { if (event.target.value !== 'custom') {
            setFocusChoice(false)
            setScreens({video:event.target.value !== 'music',score:event.target.value !== 'video',highway:false})
          } }}>
          {visibleScreens.highway && <option value="custom">{locale === 'es' ? 'Vista con PlaySense' : 'View with PlaySense'}</option>}
          <option value="both">{locale === 'es' ? 'Video y partitura' : 'Video and score'}</option>
          <option value="video">{locale === 'es' ? 'Solo video' : 'Video only'}</option>
          <option value="music">{locale === 'es' ? 'Solo partitura' : 'Score only'}</option>
        </select>}
        {learningMode === 'kids' && <div ref={setArrangementHost} className="ml-auto min-w-0 max-w-full overflow-x-auto" data-kids-arrangement-slot/>}
        {learningMode === 'kids' && timbalito && <div className="ml-auto"><TimbalitoGuide toolbar/></div>}
      </div>}

      {/* The lesson workspace: staff over the highway, the demo video
          floating in a corner (or beside them — the student's choice). */}
      <ExerciseScoreWorkspaceBridge controller={scoreWorkspace}>
      <SplitWorkspace
        arrangementHost={learningMode === 'kids' ? arrangementHost : undefined}
        controller={workspace}
        musicLabel={hasStaff ? undefined : 'PlaySense'}
        visiblePanes={{ video: visibleScreens.video, score: hasStaff ? visibleScreens.score : visibleScreens.highway, highway: hasStaff && visibleScreens.highway }}
        frame="fill"
        // Only once the session is live: a paused video beside "Preparing…" reads as broken.
        media={exerciseVideo && showCanvas && (
          // The kept <video> (see ensureMediaEl): muted unless mediaAudible —
          // a jam's own track — and following the engine clock.
          <div ref={mountMedia} className="relative h-full min-h-0 w-full" data-exercise-media=""><VideoWatermark /><VideoFullscreenButton /><ExerciseVideoGuidance itemId={authoredExercise.id} videoRef={videoRef} state={session.sessionState} onStart={startFromReady} />
            {!exerciseVideoGuidance[authoredExercise.id] && (score?.videoCoaching === 'cascara-v1' || (preview && authoredExercise.id === CASCARA_COACHING_ID && score?.videoCoaching !== null)) && bar1 !== null && <CascaraVideoCoaching exercise={authoredExercise} state={session.sessionState} getElapsedSeconds={getElapsedSeconds} tempoRate={tempoRate} bar1={bar1} pausedSeconds={session.sessionState === 'paused' ? session.playheadProgress * exerciseDurationSec * tempoRate : 0} />}
          </div>
        )}
        music={hasStaff ? scoreEl : stageEl}
        highway={hasStaff ? stageEl : undefined}
        overlay={overlays}
      />
      </ExerciseScoreWorkspaceBridge>

      {mediaAudible && soundBlocked && isActive && (
        <div className="ps-lesson-sound-blocked flex items-center justify-between gap-3 border-t border-border bg-primary/5 px-4 py-2" role="status">
          <span className="text-xs text-muted-foreground">{t('dashboard.classViewer.exercise.enableSoundHint')}</span>
          <Button size="sm" variant="outline" onClick={primeMedia}>
            <Volume2 className="h-3.5 w-3.5" /> {t('dashboard.classViewer.exercise.enableSound')}
          </Button>
        </div>
      )}

      {exerciseVideo && isActive && <div className="flex shrink-0 items-center gap-2 border-t border-border bg-card px-4 py-2">
        <Button size="sm" variant="outline" aria-label={st('Video audio')} title={st('Video audio')} aria-pressed={previewVideoAudible} onClick={() => setPreviewVideoAudible(v => !v)}>{previewVideoAudible ? <Volume2 className="h-4 w-4"/> : <VolumeX className="h-4 w-4"/>}</Button>
        <input type="range" min="0" max="1" step="0.01" value={videoVolume} aria-label={st('Video volume')} className="w-28 accent-primary" onChange={e=>{setVideoVolume(Number(e.target.value));setPreviewVideoAudible(true);}}/>
        <output className="w-10 text-xs tabular-nums">{Math.round(videoVolume*100)}%</output>
      </div>}

      {isActive && <input type="range" aria-label={locale === 'es' ? 'Posición de reproducción' : 'Playback position'} min={0} max={Math.max(.001, exerciseDurationSec)} step={.01}
        value={Math.max(0, Math.min(exerciseDurationSec, session.playheadProgress * exerciseDurationSec))}
        className="mx-4 my-2 h-2 shrink-0 accent-primary" onChange={event => {
          const seconds = Number(event.target.value)
          session.seekExercise(seconds)
          const video = videoRef.current
          if (video && playMedia) video.currentTime = expectedMediaTime(playMedia, seconds * tempoRate).media
        }} />}

      {preview && isActive && <div role="toolbar" aria-label={st('Preview playback')} className="ps-lesson-preview-controls flex shrink-0 flex-wrap items-center gap-2 border-t border-border bg-card px-4 py-3">
        <Button size="sm" disabled={session.backingTrackLoading || session.sessionState === 'playing' || session.sessionState === 'countdown'} onClick={() => { if (session.sessionState === 'paused') { primeMedia(); session.resumeExercise() } else start() }} aria-label={st('Play')} title={st('Play')}><Play aria-hidden className="h-4 w-4" fill="currentColor" /></Button>
        <Button size="sm" variant="outline" disabled={session.sessionState !== 'playing'} onClick={session.pauseExercise} aria-label={st('Pause')} title={st('Pause')}><Pause aria-hidden className="h-4 w-4" fill="currentColor" /></Button>
        <Button size="sm" variant="outline" onClick={() => { cancelReady(); session.retry() }} aria-label={st('Stop')} title={st('Stop')}><Square aria-hidden className="h-4 w-4" fill="currentColor" /></Button>
        <Button type="button" size="sm" variant="outline" aria-label={st('Metronome')} title={st('Metronome')} aria-pressed={session.audioMetronome} onClick={() => session.setAudioMetronome(!session.audioMetronome)} className={session.audioMetronome ? 'border-primary/50 bg-primary/10 text-primary' : 'text-muted-foreground'}><Pendulum size="sm" swingStyle={{}} active={session.audioMetronome} /></Button>
        <Popover>
          <PopoverTrigger asChild><Button size="sm" variant="outline" aria-label={locale === 'es' ? 'Ajustes del metrónomo' : 'Metronome settings'} title={locale === 'es' ? 'Ajustes del metrónomo' : 'Metronome settings'}><ChevronDown aria-hidden className="h-3.5 w-3.5" /></Button></PopoverTrigger>
          <PopoverContent className="z-[220] w-56 rounded-xl p-3" align="start" side="top" sideOffset={8} aria-label={st('Metronome')}>
            {metronomeSettings}
          </PopoverContent>
        </Popover>
        {inLesson && mixer}
        <span className="text-xs text-muted-foreground" role="status">{session.backingTrackLoading ? st('Loading audio…') : st('Preview · results are not saved')}</span>
      </div>}

      {!preview && inLesson && session.exercise && isActive && !showAudioModePrompt && !showPlaysenseTest && (
        <LessonAction>
          {micCaptureStatus}
          <LessonTransport
            state={session.sessionState as 'selecting' | 'countdown' | 'playing' | 'paused'}
            bpm={exercise.bpm}
            metronomeSettings={metronomeSettings}
            calibrationControl={calibrationControl}
            countdownBeat={session.countdownBeat}
            click={session.audioMetronome}
            mix={mixer}
            onStart={start}
            onPause={session.pauseExercise}
            onResume={() => { primeMedia(); session.resumeExercise() }}
            onRestart={() => { primeMedia(); void session.restartExercise() }}
            onStop={session.retry}
            loading={session.backingTrackLoading}
            onFinish={finishTake}
            onClickToggle={() => session.setAudioMetronome(!session.audioMetronome)}
            onWatchDemo={onWatchDemo}
          />
        </LessonAction>
      )}

      {!preview && !inLesson && session.exercise && isActive && !showAudioModePrompt && !showPlaysenseTest && (
        <div className="ps-lesson-transport">
        {calibrationControl}
        <NowPlayingBar
          exercise={session.exercise}
          sessionState={session.sessionState}
          playheadProgress={session.playheadProgress}
          calibrationData={session.calibrationData}
          noisyRoomMode={session.noisyRoomMode}
          inputLevel={session.inputLevel}
          isListening={session.isListening}
          isMicTesting={session.isMicTesting}
          backingTrackLoading={session.backingTrackLoading}
          backingTrackLoaded={session.backingTrackLoaded}
          audioMetronome={session.audioMetronome}
          audioMode={session.audioMode}
          onAudioModeChange={session.setAudioMode}
          currentScore={session.currentScore}
          currentCombo={session.currentCombo}
          currentAccuracy={session.currentAccuracy}
          lastHitGrade={session.lastHitGrade}
          onStart={start}
          onStop={finishTake}
          onPause={session.pauseExercise}
          onResume={() => { primeMedia(); session.resumeExercise() }}
          onRestart={() => { primeMedia(); void session.restartExercise() }}
          onCalibrate={session.startCalibration}
          onTestMic={session.testMic}
          onStopTestMic={session.stopTestMic}
          onNoisyRoomChange={session.setNoisyRoomMode}
          onAudioMetronomeChange={session.setAudioMetronome}
        />
        </div>
      )}

      {!inLesson && micCaptureStatus}
      {audioError && (
        <div className="m-4 p-3 rounded-xl border border-red-500/30 bg-destructive/10">
          <p className="text-sm text-muted-foreground">{audioError}</p>
        </div>
      )}
    </div>
  )
}

function maxOrNull(a: number | null, b: number | null): number | null {
  return a == null ? b : b == null ? a : Math.max(a, b)
}
