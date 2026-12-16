// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ExerciseDefinition } from '@/lib/play-sense/types'

vi.mock('@/components/language-provider', () => ({
  useTranslation: () => ({ t: (key: string, params?: Record<string, string | number>) => params ? `${key}(${Object.values(params).join(',')})` : key }),
}))
// Audio settings persistence is tested separately; these transport tests use the original track.
vi.mock('@/components/playsense-studio/shared/use-audio-source', async importOriginal => ({
  ...await importOriginal<typeof import('@/components/playsense-studio/shared/use-audio-source')>(),
  useAudioSource: () => ({settings:{selected:'original',offsetSeconds:0},loaded:true,error:''}),
}))
vi.mock('next/image', () => ({ default: () => null }))

// The engine is stubbed: each test sets the session it wants to see.
let session: Record<string, unknown>
let sessionOptions: Record<string, unknown> = {}
vi.mock('@/hooks/use-exercise-session', () => ({ useExerciseSession: (options: Record<string, unknown>) => { sessionOptions = options; return session } }))
vi.mock('@/hooks/use-stage-demo-session', () => ({ useStageDemoSession: () => ({ overrides: {}, attempt: 0, review: () => {} }) }))
vi.mock('@/components/play-sense/stage-highway/StageHighway', () => ({ StageHighway: () => <div data-highway /> }))
let nowPlaying: { onStop: () => void } | null = null
vi.mock('@/components/play-sense/now-playing-bar', () => ({ NowPlayingBar: (p: { onStop: () => void }) => { nowPlaying = p; return null } }))
vi.mock('@/components/play-sense/calibration-wizard', () => ({ CalibrationWizard: () => null }))
vi.mock('@/components/play-sense/audio-mode-prompt', () => ({ AudioModePrompt: () => null }))
vi.mock('@/components/play-sense/playsense-test-panel', () => ({ PlaysenseTestPanel: () => null }))
// The mixer's popover renders its content in place so its labels can be read.
vi.mock('@/components/ui/popover', () => ({
  Popover: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  PopoverTrigger: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  PopoverContent: ({ children }: { children: React.ReactNode }) => <div data-popover>{children}</div>,
}))
vi.mock('../exercise-score', async () => {
  const bridge = await vi.importActual<typeof import('../exercise-workspace')>('../exercise-workspace')
  return { ExerciseScore: () => {
    const ws = bridge.useExerciseWorkspace()
    return <div data-score data-position={ws?.position} />
  } }
})
vi.mock('@/components/playsense-studio/player/notation/renderers/staff-renderer', () => ({ StaffRenderer: () => null }))
vi.mock('@/components/playsense-studio/player/notation/staff-layout-switch', () => ({ useStaffLayoutPreference: () => ['stacked', () => {}] }))
vi.mock('@/contexts/playsense-context', () => ({ usePlaysense: () => ({ connectionStatus: 'disconnected', connect: async () => {}, isConnected: () => false }) }))
const actions = vi.hoisted(() => ({
  getUserAttempts: vi.fn(async () => [] as unknown[]),
  getBestAttemptAccuracy: vi.fn(async () => null as number | null),
  saveAttempt: vi.fn(async () => ({})),
}))
vi.mock('@/app/actions/play-sense', () => actions)

import { ScoreExerciseGame } from '../score-exercise-game'
import { LessonFrameProvider } from '../lesson-mode/lesson-frame'
import { timelineToEngineSeconds } from '@/lib/play-sense/backing-track-timing'

const exercise = {
  id: 'ex1', title: 'Tumbao', bpm: 90, timeSignature: [4, 4], measures: 2, loopCount: 1, instrument: 'congas',
  events: [{ measure: 1, beat: 1 }, { measure: 2, beat: 1 }],
} as unknown as ExerciseDefinition

const baseSession = () => ({
  sessionState: 'selecting', exercise: null, audioMode: 'headphones', audioError: null, isListening: false, inputLevel: 0,
  playheadProgress: 0, eventResults: [], attemptStats: null, calibrationData: null, isCalibrating: false, calibrationBeat: 0,
  totalCalibrationBeats: 8, calibrationError: null, countdownBeat: 0, audioMetronome: true, metronomeBeat: 0,
  currentScore: 0, currentCombo: 0, currentAccuracy: 0,
  getElapsedSeconds: () => 0, selectExercise: () => {}, startExercise: async () => {}, stopExercise: () => {}, pauseExercise: () => {},
  resumeExercise: () => {}, restartExercise: async () => {}, retry: () => {}, testMic: () => {}, setAudioMode: () => {},
  startCalibration: () => {}, goToSelect: () => {}, clearAudioMode: () => {}, setAudioMetronome: () => {},
})

let root: Root
let host: HTMLDivElement
beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  const store = new Map<string, string>()
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, String(v)) }, removeItem: (k: string) => { store.delete(k) } })
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} })
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(async () => {})
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
  session = baseSession()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})
afterEach(() => { act(() => root.unmount()); host.remove(); vi.unstubAllGlobals(); vi.restoreAllMocks() })

const video = { url: 'https://v.test/demo.mp4', startSeconds: 0, trimOutSeconds: null, timeMap: null }
const render = (props: Partial<React.ComponentProps<typeof ScoreExerciseGame>> = {}) =>
  act(() => root.render(<ScoreExerciseGame exercise={exercise} preview exerciseVideo={video} {...props} />))

describe('ScoreExerciseGame workspace media (W4)', () => {
  it('keeps the PiP video hidden while the session is still preparing', () => {
    render()
    expect(host.textContent).toContain('dashboard.classViewer.exercise.preparing')
    expect(host.querySelector('video')).toBeNull()
  })

  it('shows the video once the session is live', () => {
    session = { ...baseSession(), exercise, sessionState: 'playing' }
    render()
    expect(host.querySelector('video')?.getAttribute('aria-label')).toBe('dashboard.classViewer.exercise.referenceVideo')
  })

  it('keeps the published exercise video muted when mediaAudible is unset', () => {
    session = { ...baseSession(), exercise, sessionState: 'playing' }
    render({ preview: false })
    const el = host.querySelector('video') as HTMLVideoElement
    expect(el.muted).toBe(true)
    expect((el as unknown as { preservesPitch?: boolean }).preservesPitch).toBeUndefined()
  })

  it('renders unmuted with pitch preservation when mediaAudible (a jam session\'s own track — Studio rework P5, Task 8 fix round 1)', () => {
    session = { ...baseSession(), exercise, sessionState: 'playing' }
    render({ mediaAudible: true })
    const el = host.querySelector('video') as HTMLVideoElement
    expect(el.muted).toBe(false)
    expect((el as unknown as { preservesPitch: boolean }).preservesPitch).toBe(true)
  })
})

const stats = (accuracy: number) => ({ score: accuracy, accuracy, perfectCount: 1, goodCount: 0, okCount: 0, missCount: 1, extraHits: 0,
  maxCombo: 1, maxStreak: 1, avgOffsetMs: 0, tempoDriftMs: 0, durationSeconds: 3, pitchAccuracy: null })
const hit = (eventIndex: number, grade: 'perfect' | 'miss') => ({ eventIndex, grade, offsetMs: grade === 'miss' ? null : 0, timing: grade === 'miss' ? null : 'on_time', onsetEnergy: null })

describe('ScoreExerciseGame Part done', () => {
  it('preserves the evaluation across a progress refresh but selects a changed score', () => {
    const selectExercise = vi.fn()
    session = { ...baseSession(), exercise, sessionState: 'playing', selectExercise }
    render({ preview: false })
    expect(selectExercise).toHaveBeenCalledTimes(1)
    session = { ...session, sessionState: 'results', playheadProgress: 1, attemptStats: stats(50), eventResults: [hit(0, 'perfect'), hit(1, 'miss')] }
    render({ preview: false, exercise: JSON.parse(JSON.stringify(exercise)) })
    expect(selectExercise).toHaveBeenCalledTimes(1)
    expect(host.querySelector('[data-accuracy-ring]')).not.toBeNull()
    render({ preview: false, exercise: { ...exercise, bpm: 100 } })
    expect(selectExercise).toHaveBeenCalledTimes(2)
    expect(selectExercise).toHaveBeenLastCalledWith(expect.objectContaining({ bpm: 100 }))
  })

  it('a take stopped with Finish take shows unreached bars as not played and the accuracy of what was played (L2)', () => {
    session = { ...baseSession(), exercise, sessionState: 'playing', playheadProgress: 0.5 }
    render({ preview: false })
    act(() => nowPlaying!.onStop())
    session = { ...session, sessionState: 'results', attemptStats: stats(50), eventResults: [hit(0, 'perfect'), hit(1, 'miss')] }
    render({ preview: false })
    const tiles = [...host.querySelectorAll('[data-bar-tile]')].map(t => t.getAttribute('data-status'))
    expect(tiles).toEqual(['clean', 'unplayed'])
    expect(host.querySelector('[data-accuracy-ring]')?.getAttribute('aria-label')).toContain('(100)')
  })

  it('keeps a perfect first pass partial when a second pass remains', () => {
    const twoPasses = { ...exercise, loopCount: 2 }
    session = { ...baseSession(), exercise: twoPasses, sessionState: 'results', playheadProgress: .5,
      attemptStats: stats(50), eventResults: [hit(0, 'perfect'), hit(1, 'perfect'), hit(2, 'miss'), hit(3, 'miss')] }
    render({ exercise: twoPasses, preview: false })
    expect(host.querySelector('[data-accuracy-ring]')?.getAttribute('aria-label')).toContain('(100)')
    expect(host.querySelector('[role=status]')?.textContent).toContain('Not passed')
    expect(host.textContent).toContain('Partial take')
    expect(host.querySelectorAll('select[aria-label="Select measure"] option')).toHaveLength(2)
    expect(host.textContent).not.toContain('Pass 2')
    expect(host.textContent).not.toContain('part.better')
  })

  it('Finish take during the count-in cancels back to the start instead of a 0% Part done', () => {
    const retry = vi.fn(); const stop = vi.fn()
    session = { ...baseSession(), exercise, sessionState: 'countdown', playheadProgress: 0, retry, stopExercise: stop }
    render({ preview: false })
    act(() => nowPlaying!.onStop())
    expect(retry).toHaveBeenCalledTimes(1)
    expect(stop).not.toHaveBeenCalled()
  })

  it('a take that ran to the end counts every bar', () => {
    session = { ...baseSession(), exercise, sessionState: 'results', playheadProgress: 1, attemptStats: stats(50), eventResults: [hit(0, 'perfect'), hit(1, 'miss')] }
    render({ preview: false })
    expect([...host.querySelectorAll('[data-bar-tile]')].map(t => t.getAttribute('data-status'))).toEqual(['clean', 'miss'])
  })

  it('a previous best that arrives after the count-in still gives the take its comparison (L11)', async () => {
    let resolve!: (v: number | null) => void
    actions.getBestAttemptAccuracy.mockImplementationOnce(() => new Promise(r => { resolve = r }))
    session = { ...baseSession(), exercise, sessionState: 'countdown' }
    render({ preview: false })
    session = { ...session, sessionState: 'results', playheadProgress: 1, attemptStats: stats(90), eventResults: [hit(0, 'perfect'), hit(1, 'perfect')] }
    render({ preview: false })
    expect(host.textContent).not.toContain('part.first')
    await act(async () => { resolve(80) })
    expect(host.textContent).toContain('part.better(80)')
    expect(actions.getBestAttemptAccuracy).toHaveBeenCalledWith('ex1')
    expect(actions.getUserAttempts).not.toHaveBeenCalled()
  })
})

describe('ScoreExerciseGame translations (L10)', () => {
  it('shows a known input error in the student’s language', () => {
    session = { ...baseSession(), exercise, sessionState: 'playing', audioError: 'No microphone found. Please connect a microphone and try again.' }
    render({ preview: false })
    expect(host.textContent).toContain('dashboard.classViewer.exercise.audioErrors.micMissing')
    expect(host.textContent).not.toContain('No microphone found.')
  })

  it('labels the backing-track mixer through translations', () => {
    session = { ...baseSession(), exercise, sessionState: 'playing' }
    const track = { id: 't1', label: 'Bass', audioUrl: 'https://a.test/bass.mp3', timelineStartSeconds: 0, trimInSeconds: 0, trimOutSeconds: null, gain: 1 }
    render({ preview: false, backingTracks: [track] as never })
    const labels = [...document.body.querySelectorAll('[aria-label]')].map(el => el.getAttribute('aria-label'))
    expect(labels).toContain('dashboard.classViewer.exercise.muteTrack(Bass)')
    expect(labels).toContain('dashboard.classViewer.exercise.trackLevel(Bass)')
    expect(labels.join(' ')).not.toMatch(/Mute Bass|Bass level/)
  })
})

describe('ScoreExerciseGame score shape without a video', () => {
  const score = { tracks: [], initialTempo: 90, initialTimeSignature: [4, 4] } as never
  const stored = (layout: string) => localStorage.setItem('lmm-workspace:play:stacked', JSON.stringify({ v: 1, layout }))

  it('expands the highway and restores the selected panes with the same media and stage', () => {
    session = { ...baseSession(), exercise, sessionState: 'playing' }
    render({ score })
    const screens = host.querySelector('[aria-label="Visible screens"]')!
    const video = host.querySelector('video')
    const highway = host.querySelector('[data-highway]')
    const ws = host.querySelector('.ws')!
    const click = (name: string) => act(() => screens.querySelector<HTMLButtonElement>(`[aria-label="${name}"]`)!.click())
    act(() => [...screens.querySelectorAll('button')].find(button => button.textContent?.includes('Score'))!.click())
    click('Expand PlaySense')
    expect(ws.getAttribute('data-custom-panes')).toBe('1')
    expect(ws.getAttribute('data-highway-visible')).toBe('true')
    expect(host.querySelector('video')).toBe(video)
    expect(host.querySelector('[data-highway]')).toBe(highway)
    click('Restore layout')
    expect(ws.getAttribute('data-custom-panes')).toBe('2')
    expect(ws.getAttribute('data-score-visible')).toBe('false')
    expect(ws.getAttribute('data-video-visible')).toBe('true')
    expect(host.querySelector('video')).toBe(video)
    expect(host.querySelector('[data-highway]')).toBe(highway)
  })

  it('keeps the introduction visible on a phone, then focuses on the highway at count-in', () => {
    vi.stubGlobal('innerWidth', 390)
    session = { ...baseSession(), exercise, sessionState: 'selecting' }
    render({ score })
    expect(host.querySelector('.ws')?.getAttribute('data-custom-panes')).toBe('3')
    session = { ...session, sessionState: 'countdown' }
    render({ score })
    expect(host.querySelector('.ws')?.getAttribute('data-custom-panes')).toBe('1')
    act(() => host.querySelector<HTMLButtonElement>('[aria-label="Restore layout"]')!.click())
    session = { ...session, sessionState: 'playing' }
    render({ score })
    expect(host.querySelector('.ws')?.getAttribute('data-custom-panes')).toBe('3')
  })

  it('toggles independent screens without remounting media and keeps one visible', () => {
    session = { ...baseSession(), exercise, sessionState: 'playing' }
    render({ score })
    const group = host.querySelector('[aria-label="Visible screens"]')!
    const buttons = [...group.querySelectorAll('button')]
    const button = (label: string) => buttons.find(el => el.textContent?.includes(label))!
    const video = host.querySelector('video')
    const workspace = host.querySelector('.ws')!
    act(() => button('Score').click())
    expect(workspace.getAttribute('data-score-visible')).toBe('false')
    act(() => button('PlaySense').click())
    expect(workspace.getAttribute('data-highway-visible')).toBe('false')
    expect(button('Video').disabled).toBe(true)
    expect(host.querySelector('video')).toBe(video)
    act(() => button('Score').click())
    act(() => button('Video').click())
    expect(workspace.getAttribute('data-video-visible')).toBe('false')
    expect(button('Score').disabled).toBe(true)
    act(() => button('PlaySense').click())
    act(() => button('Score').click())
    expect(button('PlaySense').disabled).toBe(true)
    expect(host.querySelector('video')).toBe(video)
  })

  it('replaces a saved floating video layout with bounded adjoining panels', () => {
    stored('pip')
    session = { ...baseSession(), exercise, sessionState: 'playing' }
    render({ score })
    const workspace = host.querySelector('.ws')!
    expect(workspace.getAttribute('data-layout')).toBe('side')
    expect(host.querySelector('[data-layout-option][aria-label="lessonWorkspace.pip"]')).toBeNull()
    expect(workspace.getAttribute('data-three-panes')).toBe('true')
    expect(workspace.querySelector('.ws-div2')?.getAttribute('aria-valuenow')).toBe('54')
    const divider = workspace.querySelector('.ws-div')!
    act(() => divider.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })))
    expect(Number(divider.getAttribute('aria-valuenow'))).toBe(48)
    for (let i = 0; i < 30; i++) act(() => divider.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })))
    expect(Number(divider.getAttribute('aria-valuenow'))).toBe(78)
  })

  it('with a video, the score follows the student’s workspace layout', () => {
    stored('stack')
    session = { ...baseSession(), exercise, sessionState: 'playing' }
    render({ score })
    expect(host.querySelector('[data-score]')?.getAttribute('data-position')).toBe('top')
  })

  it('puts the video and PlaySense divider vertically beneath a full-width score', () => {
    stored('stack')
    session = { ...baseSession(), exercise, sessionState: 'playing' }
    render({ score })
    const divider = host.querySelector('.ws-div2')!
    expect(divider.getAttribute('aria-orientation')).toBe('vertical')
    expect(divider.getAttribute('aria-valuenow')).toBe('54')
    act(() => divider.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })))
    expect(divider.getAttribute('aria-valuenow')).toBe('56')
    act(() => divider.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })))
    expect(divider.getAttribute('aria-valuenow')).toBe('50')
  })

  it('without a video, the score respects the chosen workspace orientation', () => {
    stored('stack')
    session = { ...baseSession(), exercise, sessionState: 'playing' }
    render({ score, exerciseVideo: null })
    expect(host.querySelector('[data-score]')?.getAttribute('data-position')).toBe('top')
    expect(host.querySelector('.ws')?.getAttribute('data-layout')).toBe('stack')
  })

  it('without a video, the score cannot change the saved layout of exercises that have one', () => {
    stored('pip')
    session = { ...baseSession(), exercise, sessionState: 'playing' }
    render({ score, exerciseVideo: null })
    // The score's own layout menu is gone (notation cleanup), so nothing can overwrite the
    // saved play layout without a video; the score reads the fixed music-only shape.
    const saved = localStorage.getItem('lmm-workspace:play:stacked')
    expect(saved === null || JSON.parse(saved).layout === 'pip').toBe(true)
    expect(host.querySelector('[data-score]')?.getAttribute('data-position')).toBe('right')
  })
})

describe('ScoreExerciseGame play settings (Studio rework P5)', () => {
  // 2 bars of 4/4 at 90 (secPerQN 2/3), then a confirmed change to 60 (1 s/qn).
  const graded = { ...exercise, grid: { measureStartSec: [0, 8 / 3, 16 / 3, 28 / 3], measureStartQN: [0, 4, 8, 12], secPerQN: [2 / 3, 2 / 3, 1], beatQN: [1, 1, 1] }, measures: 3 } as unknown as ExerciseDefinition
  const play = { bar1Seconds: 5, countInBars: 2 as const, preroll: true }

  it('passes the published count-in into the session, with or without a video', () => {
    render({ play })
    expect(sessionOptions.countInBars).toBe(2)
    render({ play, exerciseVideo: null })
    expect(sessionOptions.countInBars).toBe(2)
    render({ play: null })
    expect(sessionOptions.countInBars).toBe(1)
  })

  const bass = { id: 't1', label: 'Bass', audioUrl: 'https://a.test/bass.mp3', timelineStartSeconds: 5.346, trimInSeconds: 0.5, trimOutSeconds: null, gain: 1, positionQn: -3.96, timeMapId: null, orderIndex: 0, sourceDurationSeconds: null }
  const placed = () => sessionOptions.backingTracks as Array<{ id: string; startSeconds: number; trimInSeconds: number }>

  it('with a video, starts a backing track at its timeline position less bar 1, ignoring a stale positionQn', () => {
    render({ exercise: graded, play: { ...play, bar1Seconds: 5.34 }, backingTracks: [bass] })
    expect(placed()[0].startSeconds).toBeCloseTo(0.006, 9)
    expect(placed()[0].trimInSeconds).toBe(0.5)
    // Bar 1 unset: the trim-in point is bar 1.
    render({ exercise: graded, play: { ...play, bar1Seconds: null }, backingTracks: [bass], exerciseVideo: { ...video, startSeconds: 2 } })
    expect(placed()[0].startSeconds).toBeCloseTo(3.346, 9)
  })

  it('without a video, places a backing track exactly as before', () => {
    render({ exercise: graded, play, backingTracks: [bass], exerciseVideo: null })
    const old = timelineToEngineSeconds(bass.timelineStartSeconds, null, { bpm: graded.bpm, timeSignature: graded.timeSignature, grid: graded.grid }, 0)
    expect(placed()[0].startSeconds).toBe(old)
  })

  describe('the video follows the engine clock', () => {
    let frames: FrameRequestCallback[]
    let currentTime: number
    let paused: boolean
    let rate: number
    let duration: number
    let seeking: boolean
    let seeks: number[]
    let plays: number
    let cancelled: number[]
    let nextFrame: number
    beforeEach(() => {
      frames = []; cancelled = []; nextFrame = 0
      vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { frames.push(cb); return ++nextFrame })
      vi.stubGlobal('cancelAnimationFrame', (id: number) => { cancelled.push(id) })
      currentTime = 0; paused = true; rate = 1; duration = NaN; seeking = false; seeks = []; plays = 0
      vi.spyOn(HTMLMediaElement.prototype, 'currentTime', 'get').mockImplementation(() => currentTime)
      vi.spyOn(HTMLMediaElement.prototype, 'currentTime', 'set').mockImplementation((v: number) => { currentTime = v; seeks.push(v) })
      vi.spyOn(HTMLMediaElement.prototype, 'duration', 'get').mockImplementation(() => duration)
      // An element that reached the end of its file reports ended (and has paused itself).
      vi.spyOn(HTMLMediaElement.prototype, 'ended', 'get').mockImplementation(() => Number.isFinite(duration) && currentTime >= duration)
      vi.spyOn(HTMLMediaElement.prototype, 'seeking', 'get').mockImplementation(() => seeking)
      vi.spyOn(HTMLMediaElement.prototype, 'paused', 'get').mockImplementation(() => paused)
      vi.spyOn(HTMLMediaElement.prototype, 'playbackRate', 'get').mockImplementation(() => rate)
      vi.spyOn(HTMLMediaElement.prototype, 'playbackRate', 'set').mockImplementation((v: number) => { rate = v })
      vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(async () => {
        plays++
        // A real element restarts from 0 when play() is called after it ended.
        if (Number.isFinite(duration) && currentTime >= duration) currentTime = 0
        paused = false
      })
      vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => { paused = true })
    })
    const tick = () => act(() => { const pending = frames; frames = []; pending.forEach(cb => cb(0)) })

    it('runs the pre-roll during the count-in and trims its rate toward bar 1 + engine time', () => {
      let e = -1
      session = { ...baseSession(), exercise, sessionState: 'countdown', getElapsedSeconds: () => e }
      render({ preview: false, play })
      tick()
      // 1 s before bar 1 → 4 s, far from 0: a hard seek, then play.
      expect(currentTime).toBe(4)
      expect(paused).toBe(false)
      e = 2; currentTime = 6.98
      tick()
      expect(currentTime).toBe(6.98)
      expect(rate).toBeCloseTo(1.01, 9)
    })

    it('holds at bar 1 without pre-roll, and at the trim-in point when bar 1 is unset', () => {
      session = { ...baseSession(), exercise, sessionState: 'countdown', getElapsedSeconds: () => -1 }
      render({ preview: false, play: { ...play, preroll: false } })
      tick()
      expect(currentTime).toBe(5)
      expect(paused).toBe(true)
      render({ preview: false, play: { ...play, bar1Seconds: null, preroll: false }, exerciseVideo: { ...video, startSeconds: 2 } })
      tick()
      expect(currentTime).toBe(2)
    })

    // `exercise`: 2 bars of 4/4 at 90 → a 16/3 s pass; bar 1 at 8 → the pass would run to 13.33 s.
    const loop = 16 / 3

    it('holds the last frame when the file ends before the pass does, then resumes at bar 1 on the next pass', () => {
      duration = 12
      let e = 3.8
      session = { ...baseSession(), exercise, sessionState: 'playing', getElapsedSeconds: () => e }
      currentTime = 11.8
      render({ exercise: {...exercise,loopCount:3}, preview: false, play: { ...play, bar1Seconds: 8 } })
      tick()
      expect(paused).toBe(false)
      // The element reaches the end of its file and pauses itself.
      currentTime = 12; paused = true
      const playsAtEnd = plays; const seeksAtEnd = seeks.length
      for (e = 4.0; e < loop; e += 0.1) tick()
      expect(plays).toBe(playsAtEnd)
      expect(seeks.length).toBe(seeksAtEnd)
      expect(currentTime).toBe(12)
      expect(paused).toBe(true)
      // The next pass brings bar 1 back inside the file.
      e = loop + 0.01
      tick()
      expect(currentTime).toBeCloseTo(8.01, 9)
      expect(paused).toBe(false)
      expect(seeks).not.toContain(0)
    })

    it('neither seeks nor trims the rate while the element is still seeking', () => {
      session = { ...baseSession(), exercise, sessionState: 'playing', getElapsedSeconds: () => 2 }
      currentTime = 1; seeking = true
      render({ preview: false, play })
      tick(); tick()
      expect(seeks).toEqual([])
      expect(rate).toBe(1)
      seeking = false
      tick()
      expect(seeks).toEqual([7])
    })

    it('an audible track hard-seeks onto the clock on its first running frame, once (final fix 5)', () => {
      let e = 0.2
      session = { ...baseSession(), exercise, sessionState: 'playing', getElapsedSeconds: () => e }
      currentTime = 5
      render({ preview: false, play: { ...play, preroll: false }, mediaAudible: true })
      tick()
      // Paused on bar 1: a rate trim and play(), no seek yet.
      expect(seeks).toEqual([])
      expect(paused).toBe(false)
      // The element starts late: it still shows bar 1 when it is running.
      e = 0.4
      tick()
      expect(seeks).toEqual([5.4])
      expect(rate).toBe(1)
      // Later drift goes back to the gentle rate trim.
      e = 0.5; currentTime = 5.45
      tick()
      expect(seeks).toEqual([5.4])
      expect(rate).toBeCloseTo(1.025, 9)
    })

    it('a muted video keeps the gentle rate trim for its start lag', () => {
      let e = 0.2
      session = { ...baseSession(), exercise, sessionState: 'playing', getElapsedSeconds: () => e }
      currentTime = 5
      render({ preview: false, play: { ...play, preroll: false } })
      tick()
      e = 0.4
      tick()
      expect(seeks).toEqual([])
      expect(rate).toBeCloseTo(1.03, 9)
    })

    it('shows the sound notice when the follow loop\'s play() is refused on an audible track', async () => {
      vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(() => Promise.reject(new DOMException('no gesture', 'NotAllowedError')))
      session = { ...baseSession(), exercise, sessionState: 'playing', getElapsedSeconds: () => 0.2 }
      render({ preview: false, play, mediaAudible: true })
      tick()
      await act(async () => {})
      expect(host.textContent).toContain('dashboard.classViewer.exercise.enableSoundHint')
    })

    it('seeks exactly once per loop wrap, and cancels its frame on unmount', () => {
      let e = 0
      session = { ...baseSession(), exercise, sessionState: 'playing', getElapsedSeconds: () => e }
      currentTime = 5
      render({ exercise: {...exercise,loopCount:3}, preview: false, play })
      const dt = 1 / 60
      for (; e < 2 * loop + 0.5; e += dt) {
        tick()
        currentTime += rate * dt
      }
      expect(seeks).toHaveLength(2)
      expect(seeks[0]).toBeCloseTo(5, 1)
      expect(seeks[1]).toBeCloseTo(5, 1)
      const pending = nextFrame
      act(() => root.unmount())
      expect(cancelled).toContain(pending)
      root = createRoot(host)
    })
  })
})

describe('ScoreExerciseGame audible jam track on Safari/iOS (final fix 1)', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())
  const finishReady = () => { for (let i=0;i<3;i++) act(() => vi.advanceTimersByTime(1000)) }
  let calls: string[]
  let played: HTMLMediaElement[]
  beforeEach(() => {
    calls = []; played = []
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function (this: HTMLMediaElement) {
      calls.push('play'); played.push(this)
      return Promise.resolve()
    })
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => { calls.push('pause') })
  })
  const click = (el: Element | null) => act(() => { el!.dispatchEvent(new MouseEvent('click', { bubbles: true })) })

  it('plays the track inside the Ready check Start click, before the take starts, and shows that same element', () => {
    const startExercise = vi.fn(async () => { calls.push('start') })
    session = { ...baseSession(), exercise, sessionState: 'selecting', startExercise }
    render({ preview: false, mediaAudible: true })
    // No stage yet, so no media in the page.
    expect(host.querySelector('video')).toBeNull()
    click(host.querySelector('[data-ready-start]'))
    expect(calls).toEqual(['play', 'pause'])
    expect(host.textContent).toContain('Ready')
    finishReady()
    expect(calls.slice(0, 3)).toEqual(['play', 'pause', 'start'])
    session = { ...session, sessionState: 'countdown' }
    render({ preview: false, mediaAudible: true })
    // The primed element is the one the stage shows (unlocked for later plays).
    expect(host.querySelector('video')).toBe(played[0])
    expect((played[0] as HTMLVideoElement).muted).toBe(false)
  })

  it('plays the track inside the Part done Again (Retry) click', () => {
    const startExercise = vi.fn(async () => { calls.push('start') })
    const retry = vi.fn(() => { calls.push('retry') })
    session = { ...baseSession(), exercise, sessionState: 'results', attemptStats: stats(50), eventResults: [hit(0, 'perfect'), hit(1, 'miss')], startExercise, retry }
    render({ preview: false, mediaAudible: true })
    click(host.querySelector('[data-part-again]'))
    expect(calls).toEqual(['retry', 'play', 'pause'])
    finishReady()
    expect(calls).toEqual(['retry', 'play', 'pause', 'start'])
  })

  it('plays the track inside the transport Start click', () => {
    const startExercise = vi.fn(async () => { calls.push('start') })
    session = { ...baseSession(), exercise, sessionState: 'paused', startExercise }
    render({ preview: false, mediaAudible: true })
    act(() => { (nowPlaying as unknown as { onStart: () => void }).onStart() })
    finishReady()
    expect(calls).toEqual(['play', 'pause', 'start'])
  })

  it('cancels Ready without starting the take later', () => {
    const startExercise = vi.fn()
    session = { ...baseSession(), exercise, sessionState: 'selecting', startExercise }
    render({ preview: false })
    click(host.querySelector('[data-ready-start]'))
    const cancel = [...host.querySelectorAll('button')].find(button => button.textContent === 'Cancel')!
    click(cancel)
    finishReady()
    expect(startExercise).not.toHaveBeenCalled()
    expect(host.textContent).not.toContain('Get ready; the count-in comes next.')
  })

  it('does not prime a muted exercise video', () => {
    const startExercise = vi.fn(async () => { calls.push('start') })
    session = { ...baseSession(), exercise, sessionState: 'selecting', startExercise }
    render({ preview: false })
    click(host.querySelector('[data-ready-start]'))
    expect(calls).toEqual([])
    finishReady()
    expect(calls).toEqual(['start'])
  })

  it('a refused play() shows "Tap to enable sound", whose button retries play() inside its click', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play')
      .mockImplementationOnce(() => { calls.push('play'); return Promise.reject(new DOMException('no gesture', 'NotAllowedError')) })
      .mockImplementation(() => { calls.push('play'); return Promise.resolve() })
    session = { ...baseSession(), exercise, sessionState: 'selecting' }
    render({ preview: false, mediaAudible: true })
    click(host.querySelector('[data-ready-start]'))
    await act(async () => {})
    session = { ...session, sessionState: 'countdown' }
    render({ preview: false, mediaAudible: true })
    expect(host.textContent).toContain('dashboard.classViewer.exercise.enableSoundHint')
    calls = []
    const enable = [...host.querySelectorAll('button')].find(b => b.textContent?.includes('dashboard.classViewer.exercise.enableSound'))!
    click(enable)
    await act(async () => {})
    expect(calls).toEqual(['play', 'pause'])
    expect(host.textContent).not.toContain('Tap to enable sound')
  })

  it('a play() cut short by the priming pause is not a refusal', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(() => Promise.reject(new DOMException('interrupted by pause', 'AbortError')))
    session = { ...baseSession(), exercise, sessionState: 'selecting' }
    render({ preview: false, mediaAudible: true })
    click(host.querySelector('[data-ready-start]'))
    await act(async () => {})
    session = { ...session, sessionState: 'countdown' }
    render({ preview: false, mediaAudible: true })
    expect(host.textContent).not.toContain('Tap to enable sound')
  })
})

function setTempo(value: number) {
  const input = host.querySelector('input[aria-label="Tempo BPM"]') as HTMLInputElement
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, String(value))
    input.dispatchEvent(new Event('input', { bubbles: true }))
    input.dispatchEvent(new Event('change', { bubbles: true }))
  })
}

it('repeats the microphone check without accepting the previous loud sound', () => {
  const testMic = vi.fn()
  session = { ...baseSession(), exercise, isListening: true, inputLevel: .2, testMic }
  render({ preview: false })
  const state = () => host.querySelector('[data-ready-panel="input"]')?.getAttribute('data-check')
  expect(state()).toBe('done')
  act(() => (host.querySelector('button[aria-label="Repeat microphone test"]') as HTMLButtonElement).click())
  expect(state()).toBe('running')
  expect(testMic).toHaveBeenCalledTimes(1)
  session = { ...session, inputLevel: .15 }
  render({ preview: false })
  expect(state()).toBe('running')
  session = { ...session, inputLevel: .01 }
  render({ preview: false })
  session = { ...session, inputLevel: .2 }
  render({ preview: false })
  expect(state()).toBe('done')
})

describe('Exercise Space playback', () => {
  it.each([false, true])('pauses and resumes once from a focused control (preview=%s)', (preview) => {
    const pauseExercise = vi.fn(), resumeExercise = vi.fn()
    session = { ...baseSession(), exercise, sessionState: 'playing', pauseExercise, resumeExercise }
    render({ preview })
    const press = (repeat = false) => act(() => {
      host.querySelector('button')!.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true, cancelable: true, repeat }))
      host.querySelector('button')!.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', code: 'Space', bubbles: true, cancelable: true }))
    })
    press()
    expect(pauseExercise).toHaveBeenCalledTimes(1)
    press(true)
    expect(pauseExercise).toHaveBeenCalledTimes(1)
    session = { ...session, sessionState: 'paused' }
    render({ preview })
    press()
    expect(resumeExercise).toHaveBeenCalledTimes(1)
    const field = document.createElement('textarea')
    host.append(field)
    act(() => field.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true, cancelable: true })))
    expect(resumeExercise).toHaveBeenCalledTimes(1)
  })
  it('starts a ready preview with Space', () => {
    const startExercise = vi.fn()
    session = { ...baseSession(), exercise, startExercise }
    render({ preview: true })
    act(() => host.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true, cancelable: true })))
    expect(startExercise).toHaveBeenCalledTimes(1)
  })
})

describe('Student lesson tempo', () => {
  it('offers tempo and metronome settings in the graded lesson and scales the shared clock', () => {
    const selectExercise = vi.fn()
    session = { ...baseSession(), exercise, sessionState: 'paused', selectExercise }
    act(() => root.render(<LessonFrameProvider value={{ actionHost: null, topClaim: null, claim: () => {}, advance: () => {}, teacherName: null, noClaim: true }}>
      <ScoreExerciseGame exercise={exercise} preview={false} />
    </LessonFrameProvider>))
    expect(host.querySelector('button[aria-label="Adjust tempo BPM"]')).toBeNull()
    expect(host.querySelector('button[aria-label="Metronome settings"]')).not.toBeNull()
    setTempo(.95)
    expect(sessionOptions.playbackRate).toBe(.95)
    expect(selectExercise.mock.lastCall?.[0].bpm).toBe(85.5)
    setTempo(1)
    expect(sessionOptions.playbackRate).toBe(1)
    expect(selectExercise.mock.lastCall?.[0].bpm).toBe(90)
  })
})

describe('Student preview playback', () => {
  const click = (el: Element) => act(() => { el.dispatchEvent(new MouseEvent('click', { bubbles: true })) })
  it('keeps the author preview playback-only even when the engine returns a result', () => {
    session = { ...baseSession(), exercise, sessionState: 'results', playheadProgress: 1,
      attemptStats: stats(50), eventResults: [hit(0, 'perfect'), hit(1, 'miss')] }
    render({ preview: true })
    expect(sessionOptions.playbackOnly).toBe(true)
    expect(host.querySelector('[data-part-done]')).toBeNull()
    expect(host.querySelector('.ps-timing')).toBeNull()
    expect(actions.saveAttempt).not.toHaveBeenCalled()
  })

  it('keeps tempo controls on the shared exercise clock and shows BPM above the score', () => {
    const selectExercise = vi.fn()
    session = { ...baseSession(), exercise, selectExercise }
    render({ score: { tracks: [], initialTempo: 90, initialTimeSignature: [4, 4] } as never })
    expect(host.textContent).toContain('Exercise preview')
    const trigger = host.querySelector('button[aria-label="Metronome settings"]')!
    expect(trigger.textContent).toBe('')
    setTempo(1.05)
    expect(sessionOptions.playbackRate).toBe(1.05)
    expect(selectExercise.mock.lastCall?.[0].bpm).toBe(94.5)
    expect(host.querySelector('[data-score-heading]')?.lastElementChild?.textContent).toContain('94.5 BPM')
    expect(host.querySelector('input[aria-label="Metronome volume"]')).not.toBeNull()
  })

  it('uses output-only playback and exposes Play, Pause, Stop and metronome controls', () => {
    const start=vi.fn(), pause=vi.fn(), resume=vi.fn(), stop=vi.fn(), clickTrack=vi.fn()
    session = { ...baseSession(), exercise, startExercise:start, pauseExercise:pause, resumeExercise:resume, retry:stop, setAudioMetronome:clickTrack }
    render()
    expect(sessionOptions.playbackOnly).toBe(true)
    const button=(text:string)=>(Array.from(host.querySelectorAll('button')).find(b=>b.getAttribute('aria-label')===text) ?? Array.from(host.querySelectorAll('button')).find(b=>b.textContent?.includes(text)))!
    click(button('Play')); expect(start).toHaveBeenCalledOnce()
    session={...session,sessionState:'playing'}; render()
    click(button('Pause')); expect(pause).toHaveBeenCalledOnce()
    session={...session,sessionState:'paused'}; render()
    click(button('Play')); expect(resume).toHaveBeenCalledOnce()
    click(button('Stop')); expect(stop).toHaveBeenCalledOnce()
    click(button('Enable metronome')); expect(clickTrack).toHaveBeenCalledWith(false)
    expect(actions.saveAttempt).not.toHaveBeenCalled()
  })
  it('mutes and enables all MP3 tracks together', () => {
    render({backingTracks:['a','b'].map(id=>({id,label:id,audioUrl:`https://a.test/${id}.mp3`,timelineStartSeconds:0,trimInSeconds:0,trimOutSeconds:null,gain:1})) as never})
    const button=(label:string)=>[...host.querySelectorAll('button')].find(b=>b.textContent===label)!
    click(button('Mute all MP3s'))
    expect((sessionOptions.backingMix as Record<string,{muted:boolean}>).a.muted).toBe(true)
    expect((sessionOptions.backingMix as Record<string,{muted:boolean}>).b.muted).toBe(true)
    click(button('Enable all MP3s'))
    expect((sessionOptions.backingMix as Record<string,{muted:boolean}>).a.muted).toBe(false)
    expect((sessionOptions.backingMix as Record<string,{muted:boolean}>).b.muted).toBe(false)
  })
  it('lets preview tracks be muted and unmuted in the live mix', () => {
    session = { ...baseSession(), exercise, sessionState:'playing' }
    const track = { id:'preview-bass',label:'Bass',audioUrl:'https://a.test/bass.mp3',timelineStartSeconds:0,trimInSeconds:0,trimOutSeconds:null,gain:1 }
    render({backingTracks:[track] as never})
    click(host.querySelector('[aria-label="dashboard.classViewer.exercise.muteTrack(Bass)"]')!)
    expect((sessionOptions.backingMix as Record<string,{muted:boolean}>)['preview-bass'].muted).toBe(true)
    click(host.querySelector('[aria-label="dashboard.classViewer.exercise.unmuteTrack(Bass)"]')!)
    expect((sessionOptions.backingMix as Record<string,{muted:boolean}>)['preview-bass'].muted).toBe(false)
  })
  it('starts with audible instructor video and lets the viewer mute and unmute it', () => {
    session = { ...baseSession(), exercise, sessionState:'selecting' }
    render()
    const video=host.querySelector('video')!
    expect(video.muted).toBe(false)
    const toggle=Array.from(host.querySelectorAll('button')).find(b=>b.getAttribute('aria-label')==='Video audio')!
    click(toggle); expect(video.muted).toBe(true)
    click(toggle); expect(video.muted).toBe(false)
    expect(host.textContent).toContain('Preview · results are not saved')
  })
})

it('the MP3 master scales every track while preserving individual levels and mute states', () => {
  localStorage.setItem('playsense.backingMix',JSON.stringify({a:{level:.8,muted:false},b:{level:.4,muted:true}}))
  render({backingTracks:['a','b'].map(id=>({id,label:id,audioUrl:`https://a.test/${id}.mp3`,timelineStartSeconds:0,trimInSeconds:0,trimOutSeconds:null,gain:1})) as never})
  const input=host.querySelector('input[aria-label="MP3 master volume"]') as HTMLInputElement
  const change=(value:number)=>act(()=>{
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')!.set!.call(input,String(value))
    input.dispatchEvent(new Event('input',{bubbles:true}))
  })
  change(.5)
  expect(sessionOptions.backingMix).toMatchObject({a:{level:.4,muted:false},b:{level:.2,muted:true}})
  change(0)
  expect(sessionOptions.backingMix).toMatchObject({a:{level:0},b:{level:0}})
  change(1)
  expect(sessionOptions.backingMix).toMatchObject({a:{level:.8,muted:false},b:{level:.4,muted:true}})
  expect(JSON.parse(localStorage.getItem('playsense.backingMix')!).a.level).toBe(.8)
})
