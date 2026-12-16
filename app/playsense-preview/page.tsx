'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { ArrowUpRight, ChevronDown, CircleHelp, Drum, Maximize2, Pause, Piano, Play, Move3D, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react'
import { StageHighway } from '@/components/play-sense/stage-highway/StageHighway'
import { STAGE_THEMES } from '@/components/play-sense/stage-highway/themes'
import { backingBandLabel } from '@/components/play-sense/stage-highway/band'
import { useLaneOrder, useHiddenInstruments } from '@/components/play-sense/stage-highway/use-lane-order'
import { LanguageToggle } from '@/components/language-toggle'
import { useTranslation } from '@/components/language-provider'
import { createStageModel } from '@/components/play-sense/stage-highway/model'
import { getExerciseDuration, generateExpectedTimestamps } from '@/lib/play-sense/exercise-utils'
import { gradeSingleOnset, computeStats } from '@/lib/play-sense/scoring'
import type { EventResult, Instrument } from '@/lib/play-sense/types'
import { percussionLaneId } from '@/lib/play-sense/percussion-lanes'
import { makeDemoExercise } from '@/lib/play-sense/demo-exercises'
import { DEMO_LEAD_IN, comboOf, createDemoSession, frameDelta, resetDemoSession, stepDemoSession } from '@/lib/play-sense/demo-session'
import { practicePlan, practiceExcerpt } from '@/lib/play-sense/practice'
import type { Plan } from '@/lib/play-sense/practice'
import { buildTimingReview } from '@/lib/play-sense/timing-review'
import { PerformanceResultsDialog } from '@/components/play-sense/performance-results'
import './preview.css'

const KEYS = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k']

export default function PlaySensePreview() {
  const theme = 'studio'
  const [instrument, setInstrument] = useState<Instrument>('conga')
  const [running, setRunning] = useState(true)
  const [demo, setDemo] = useState(true)
  const [sound, setSound] = useState(false)
  const [elapsed, setElapsed] = useState(DEMO_LEAD_IN)
  const [results, setResults] = useState<EventResult[]>([])
  const [take, setTake] = useState(0)
  const [help, setHelp] = useState(false)
  const [resultsOpen, setResultsOpen] = useState(false)
  const resumeAfterReview = useRef(true)
  const [explore, setExplore] = useState(false)
  const [activeLane, setActiveLane] = useState<number | null>(null)
  const session = useRef(createDemoSession())
  const lastFrame = useRef(0)
  const audio = useRef<AudioContext | null>(null)
  const stage = useRef<HTMLDivElement>(null)
  const soundRef = useRef(sound)
  const laneTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [drill, setDrill] = useState<Plan | null>(null)
  const exercise = useMemo(() => {
    const original = makeDemoExercise(instrument)
    return drill ? practiceExcerpt(original,drill) : original
  },[instrument,drill])
  const { locale } = useTranslation()
  const es = locale === 'es'
  const [order] = useLaneOrder(instrument)
  const [hidden] = useHiddenInstruments(instrument)
  const model = useMemo(() => createStageModel(exercise, order, locale, undefined, hidden), [exercise, order, locale, hidden])
  // The demo pads represent physical lanes. Several timbal strokes can use
  // the same pad (e.g. macho and cáscara). Keep this mapping local to Try it.
  const expected = useMemo(() => generateExpectedTimestamps(exercise).map(event =>
    exercise.instrument === 'timbale'
      ? { ...event, expectedSurface: percussionLaneId(exercise.events[event.eventIndex % exercise.events.length]) }
      : event
  ), [exercise])
  const duration = getExerciseDuration(exercise)
  const stats = useMemo(() => computeStats(results, 0, Math.max(0, elapsed)), [results, elapsed])
  const playableLanes = useMemo(() => [...new Set(model.notes.map(n => n.lane))].sort((a,b) => a-b), [model])
  const latest = useRef({ running, demo, model, expected, exercise, duration })
  useEffect(() => { latest.current = { running, demo, model, expected, exercise, duration } }, [running, demo, model, expected, exercise, duration])
  useEffect(() => { soundRef.current = sound }, [sound])
  const reset = useCallback(() => {
    resetDemoSession(session.current)
    setElapsed(DEMO_LEAD_IN); setResults([]); setTake(t => t + 1)
  }, [])
  const tone = useCallback((lane: number) => {
    const context = audio.current
    if (!soundRef.current || !context || context.state !== 'running') return
    const instrument = latest.current.exercise.instrument
    const pitch = latest.current.model.lanes[lane]?.midi ?? 45 + lane * 5
    const oscillator = context.createOscillator(), gain = context.createGain()
    oscillator.type = instrument === 'piano' ? 'triangle' : 'sine'
    oscillator.frequency.setValueAtTime(440 * 2 ** ((pitch - 69) / 12), context.currentTime)
    if (instrument !== 'piano') oscillator.frequency.exponentialRampToValueAtTime(75 + lane * 28, context.currentTime + 0.09)
    gain.gain.setValueAtTime(0, context.currentTime)
    gain.gain.linearRampToValueAtTime(0.13, context.currentTime + 0.004)
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + (instrument === 'piano' ? 0.35 : 0.16))
    oscillator.connect(gain); gain.connect(context.destination)
    oscillator.start(); oscillator.stop(context.currentTime + 0.4)
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect() }
  }, [])
  useEffect(() => {
    let raf = 0, lastUI = 0
    const tick = (now: number) => {
      const dt = frameDelta(now, lastFrame.current)
      lastFrame.current = now
      const state = latest.current
      if (state.running && !document.hidden) {
        const step = stepDemoSession(session.current, dt, state)
        if (state.demo) for (const result of step.added) tone(state.model.notes.find(n => n.index === result.eventIndex)?.lane ?? 0)
        if (step.looped) { setResults([]); setTake(value => value + 1) }
        else if (step.added.length) setResults(session.current.results)
        if (step.ended) {
          setElapsed(state.duration)
          setRunning(false)
          resumeAfterReview.current = false
          setResultsOpen(true)
        }
      }
      if (now - lastUI >= 50) { setElapsed(Math.min(state.duration, session.current.elapsed)); lastUI = now }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [tone])
  useEffect(() => () => { void audio.current?.close(); if (laneTimer.current) clearTimeout(laneTimer.current) }, [])

  const strike = useCallback((lane: number) => {
    const state = latest.current
    const live = session.current
    if (state.demo || !state.running || live.elapsed < 0) return
    const target = state.model.lanes[lane]
    const note = target.midi ?? Number(target.id)
    const result = gradeSingleOnset(live.elapsed, 1, state.expected, live.matched, state.exercise.difficulty, 0, 0,
      state.exercise.instrument === 'piano' ? 'pitched' : 'percussion', state.exercise.instrument === 'piano' ? note : undefined,
      undefined, state.exercise.instrument === 'piano' ? undefined : target.id, 'midi')
    tone(lane); setActiveLane(lane)
    if (laneTimer.current) clearTimeout(laneTimer.current)
    laneTimer.current = setTimeout(() => setActiveLane(null), 130)
    if (result) { live.results = [...live.results, result]; setResults(live.results) }
  }, [tone])
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (resultsOpen || document.querySelector('dialog[open]')) return
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return
      if (event.target instanceof HTMLElement && ['INPUT','SELECT','TEXTAREA'].includes(event.target.tagName)) return
      const index = KEYS.indexOf(event.key.toLowerCase())
      if (index >= 0 && playableLanes[index] != null) { event.preventDefault(); strike(playableLanes[index]) }
      if (event.code === 'Space' && !(event.target instanceof HTMLButtonElement)) {
        event.preventDefault()
        if (session.current.elapsed >= latest.current.duration) reset()
        setRunning(v => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [strike, playableLanes, resultsOpen, reset])

  const toggleSound = async () => {
    if (!audio.current) audio.current = new AudioContext()
    await audio.current.resume(); setSound(v => !v)
  }
  const review = resultsOpen ? buildTimingReview(exercise, results) : undefined
  const plan = review && !demo && !drill ? practicePlan(exercise,stats,review) : null
  const current = STAGE_THEMES[theme]
  const exploreLabel = explore
    ? (es ? 'Volver a la pista' : 'Return to performance')
    : (es ? 'Explorar el escenario' : 'Explore the stage')
  const measure = Math.floor(Math.max(0, elapsed) * exercise.bpm / 60 / 4) % 4 + 1
  const measureLabel = elapsed < 0 ? (es ? 'Prepárate' : 'Get ready')
    : elapsed >= duration ? (es ? 'Frase completa' : 'Phrase complete')
      : drill ? (es ? `Vuelta ${measure} de ${drill.repeats}` : `Pass ${measure} of ${drill.repeats}`)
      : (es ? `Compás ${measure} de 4` : `Measure ${measure} of 4`)
  const combo = comboOf(results)
  const seconds = (n: number) => `${Math.floor(Math.max(0,n) / 60)}:${String(Math.floor(Math.max(0,n) % 60)).padStart(2, '0')}`
  return <main className="ps-preview" data-theme={theme}>
    <header className="ps-preview-header">
      <Link href="/dashboard/play-sense" className="ps-preview-brand"><span className="ps-brand-symbol"><Image src="/logo-solo-color.svg" alt="" width={32} height={26} priority/></span><strong>PlaySense<span>BY LATIN MUSIC MASTERY</span></strong></Link>
      <span className="ps-preview-badge"><span/> {es ? 'Sesión de práctica' : 'Practice session'} <b>PLAYSENSE</b></span>
      <div className="flex items-center gap-2"><LanguageToggle variant="icon" />
        <Link href="/dashboard/play-sense" className="ps-preview-back">{locale === 'es' ? 'Practicar' : 'Back to practice'} <ArrowUpRight size={15}/></Link>
      </div>
    </header>
    <div className="ps-direction-bar">
      <div className="ps-direction-intro">
        <div><span className="ps-overline">{demo ? (es ? 'Demostración' : 'Demo performance') : (es ? 'Tu interpretación' : 'Your performance')}</span><h1>{exercise.title}{drill && (es ? ` · Compás ${drill.measure}` : ` · Measure ${drill.measure}`)}</h1></div>
        <span>{exercise.bpm} BPM · {exercise.timeSignature.join('/')}</span>
      </div>
      {drill && <Button size="sm" variant="outline" onClick={() => {setDrill(null);reset();setRunning(true)}}>{es ? 'Frase completa' : 'Full phrase'}</Button>}
      {!drill && theme === 'studio' && <div className="ps-backing-band"><span>{es ? 'ACOMPAÑAMIENTO' : 'WITH THE BAND'}</span><strong>{backingBandLabel(instrument, locale)}</strong></div>}
      <Button variant="outline" size="sm" className="ps-explore-button" aria-label={exploreLabel} aria-pressed={explore} onClick={() => setExplore(value => !value)}><Move3D size={16}/><span>{exploreLabel}</span></Button>
    </div>
    <section className={`ps-preview-stage ${explore ? 'ps-exploring' : ''}`} ref={stage} aria-label={es ? `Escenario de ${current.name}` : `${current.name} playable stage`}>
      <StageHighway exercise={exercise} attemptId={take} theme={theme} sessionState={running ? 'playing' : 'paused'} getElapsedSeconds={() => session.current.elapsed}
        playheadProgress={Math.max(0,elapsed) / duration} currentScore={stats.score} currentCombo={combo} currentAccuracy={stats.accuracy}
        metronomeBeat={Math.floor(Math.max(0,elapsed) * exercise.bpm / 60) % 4 + 1} eventResultsLength={results.length} eventResults={results} fill showFeedback={!explore} hideCountdown explore={explore}/>
      {explore && <span className="ps-explore-hint">{es ? 'Arrastra para girar · Desplázate para acercar' : 'Drag to look around · Scroll to zoom'}</span>}
      <div className="ps-preview-side">
        <div className="ps-session-beats" aria-hidden="true">{[0, 1, 2, 3].map(i =>
          <i key={i} className={elapsed >= 0 && Math.floor(elapsed * exercise.bpm / 60) % 4 === i ? 'on' : ''} />)}
        </div>
        <p>{measureLabel}</p>
      </div>
      {elapsed < 0 && <div className="ps-preview-countdown"><span>{locale === 'es' ? 'SIGUE EL PULSO' : 'FIND THE PULSE'}</span><strong>{Math.ceil(-elapsed)}</strong></div>}
      <div className="ps-preview-stage-bottom"><span><span className="ps-status-dot"/>{demo ? (es ? 'Demostración · golpes simulados' : 'Demo · hits are simulated') : (es ? 'Toca al llegar a la línea de luz' : 'Match the notes at the light line')}</span><button onClick={() => { if (!document.fullscreenElement) void stage.current?.requestFullscreen(); else void document.exitFullscreen() }} aria-label={es ? 'Alternar pantalla completa' : 'Toggle full screen'}><Maximize2 size={17}/></button></div>
    </section>
    <div className="ps-preview-controls">
      <div className="ps-transport-buttons"><button className="ps-icon-button" onClick={() => { reset(); setRunning(true) }} aria-label={es ? 'Reiniciar frase' : 'Restart phrase'}><RotateCcw size={17}/></button><Button size="icon" className="ps-preview-play" onClick={() => { if (elapsed>=duration) reset(); setRunning(v=>!v) }} aria-label={running ? (es ? 'Pausar' : 'Pause preview') : (es ? 'Reproducir' : 'Play preview')}>{running?<Pause size={19} fill="currentColor"/>:<Play size={19} fill="currentColor"/>}</Button><span className="ps-time">{seconds(elapsed)} <i>/ {seconds(duration)}</i></span></div>
      <div className="ps-progress" role="progressbar" aria-label={es ? 'Progreso de la frase' : 'Phrase progress'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(Math.min(1,Math.max(0,elapsed/duration))*100)}><span style={{width:`${Math.min(100,Math.max(0,elapsed/duration*100))}%`}}/></div>
      <label className="ps-instrument-select">{instrument==='piano'?<Piano size={17}/>:<Drum size={17}/>}<select value={instrument} onChange={e=>{setInstrument(e.target.value as Instrument); setDrill(null); reset(); setRunning(true)}} aria-label={es ? 'Instrumento' : 'Preview instrument'}><option value="conga">Congas</option><option value="timbale">Timbales</option><option value="piano">Piano</option></select><ChevronDown size={13}/></label>
      <button className="ps-icon-button" onClick={()=>void toggleSound()} aria-label={sound ? (es ? 'Silenciar' : 'Mute preview') : (es ? 'Activar sonido' : 'Enable preview sound')}>{sound?<Volume2 size={18}/>:<VolumeX size={18}/>}</button>
      <div className="ps-play-mode" role="group" aria-label={es ? 'Modo de práctica' : 'Preview play mode'}><button aria-pressed={demo} onClick={()=>{setDemo(true);setDrill(null);reset();setRunning(true)}}>{es ? 'Ver demo' : 'Watch demo'}</button><button aria-pressed={!demo} onClick={()=>{setDemo(false);reset();setRunning(true)}}><Play size={12}/> {es ? 'Probar' : 'Try it'}</button></div>
    </div>
    <footer className="ps-preview-footer">
      {demo ? <div>
        <span className="ps-footer-spark"><Sparkles size={15}/></span>
        <span>{es ? 'Golpes simulados' : 'Simulated hits'}</span>
      </div> : <div className="ps-touch-pads">
        {playableLanes.slice(0, KEYS.length).map((lane, i) => (
          <button key={lane} className={activeLane === lane ? 'active' : ''}
            onPointerDown={e => { e.preventDefault(); strike(lane) }}
            onClick={e => { if (e.detail === 0) strike(lane) }}
            aria-label={`${es ? 'Tocar' : 'Play'} ${model.lanes[lane].label}`}>
            <kbd>{KEYS[i].toUpperCase()}</kbd>{model.lanes[lane].label}
          </button>
        ))}
      </div>}
      <Button size="sm" className="ps-results-preview-button"
        onClick={() => { resumeAfterReview.current = running; setRunning(false); setResultsOpen(true) }}>
        {es ? 'Ver resultados' : 'View results'} <ArrowUpRight size={14}/>
      </Button>
      <button className="ps-help" aria-expanded={help} onClick={() => setHelp(v => !v)}>
        <CircleHelp size={15}/> {es ? 'Cómo tocar' : 'How to play'}
      </button>
    </footer>
    <PerformanceResultsDialog open={resultsOpen} onClose={()=>{setResultsOpen(false);setRunning(resumeAfterReview.current)}}
      stats={stats} exerciseTitle={exercise.title} demo={demo} local partial={elapsed < duration}
      timingReview={review} plan={plan}
      onDrill={() => { setDrill(plan);setResultsOpen(false);reset();setRunning(true) }}
      onRetry={()=>{setResultsOpen(false);reset();setRunning(true)}}
      onNext={()=>{setResultsOpen(false); if(drill){ setDrill(null);reset();setRunning(true) }else setRunning(resumeAfterReview.current)}} nextLabel={drill ? (es ? 'Frase completa' : 'Full phrase') : es ? 'Volver a la pista' : 'Back to highway'} />
    {help && <div className="ps-help-panel">
      <strong>{es ? 'Toca en la línea de luz.' : 'Play at the light line.'}</strong>
      <p>{es
        ? 'Elige Probar. Pulsa la tecla indicada o toca el botón del instrumento cuando la nota llegue a la línea. La flecha marca un acento. Pausa para cambiar de ciudad o colocar los instrumentos.'
        : 'Choose Try it. Press the labeled key or tap the instrument button when the note reaches the line. A chevron marks an accent. Pause to change cities or arrange instruments.'}</p>
      <p>{es
        ? 'La demostración usa sonidos sintetizados. En las lecciones puedes utilizar un piano MIDI, un micrófono o un dispositivo PlaySense.'
        : 'The demo uses synthesized sounds. In lessons you can use a MIDI piano, a microphone, or a connected PlaySense device.'}</p>
    </div>}
  </main>
}
