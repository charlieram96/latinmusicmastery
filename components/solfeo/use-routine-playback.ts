'use client'

import {connectExampleClick,useExampleClick} from '@/lib/solfeo/example-click'
import {useCallback, useContext, useLayoutEffect, useEffect, useMemo, useRef, useState} from 'react'
import {configureMetronomeClick, METRONOME_CLICK} from '@/lib/audio/metronome-click'
import {LessonSoundSettings} from './use-live-sound'
import {BOOK_SOUND_STOP,publishBookPlayback} from '@/lib/solfeo/book-playback'
import {pulseRoutine} from '@/lib/solfeo/pulse-routines'

/** The audio context is the master clock; position is always in authored seconds. */
export function useRoutinePlayback(routine: number) {
 const timeline = useMemo(() => pulseRoutine(routine), [routine])
 const [playing, setPlaying] = useState(false), [position, setPosition] = useState(0)
 const [localRate, setRate] = useState(1), [revision, setRevision] = useState(0)
 const [localVolume, setVolume] = useState(.8)
 const {bpm,volume=localVolume,lesson}=useContext(LessonSoundSettings)
 const stage=timeline.stages.findIndex(s=>position>=s.time&&position<s.time+s.duration)
 const current=timeline.stages[Math.max(0,stage)]
 // In the three-tempo routine the source clock already includes the changes.
 // Follow each section in the toolbar without restarting the schedule at a boundary.
 const key='pulse-'+current.bpm
 const target=lesson?.tempoFor(key,current.bpm)??bpm
 const rate=target?target/current.bpm:localRate
 useLayoutEffect(()=>{
  if(lesson&&lesson.key!==key)lesson.select(key,current.bpm)
 },[lesson,key,current.bpm])
 const beat=1+Math.min(3,Math.floor(Math.max(0,position-current.time)*current.bpm/60))
 const preparing=current.label[0].startsWith('Preparación')
 useEffect(()=>{
  if(playing)publishBookPlayback({playing:true,beat,beatsPerBar:4,count:preparing?beat:0})
 },[playing,beat,preparing])
 useEffect(()=>{if(playing)return ()=>publishBookPlayback({playing:false,beat:0,beatsPerBar:4,count:0})},[playing])
 const [click,setClick]=useExampleClick()
 const [loopA, setLoopA] = useState<number|null>(null), [loopB, setLoopB] = useState<number|null>(null)
 const [loopEnabled, setLoopEnabled] = useState(false), [error, setError] = useState(false)
 const cursor = useRef(0), master = useRef<GainNode|null>(null)
 const seek = useCallback((seconds: number) => {
  cursor.current = Math.max(0, Math.min(timeline.duration, seconds))
  setPosition(cursor.current); setRevision(n => n + 1)
 }, [timeline.duration])
 useEffect(() => { if(master.current) master.current.gain.value = volume }, [volume])
 useEffect(() => {
  const stop = () => setPlaying(false)
  window.addEventListener(BOOK_SOUND_STOP, stop)
  return () => window.removeEventListener(BOOK_SOUND_STOP, stop)
 }, [])
 useEffect(() => {
  if(!playing) return
  let cancelled = false, frame = 0
  const ctx = new AudioContext(), gain = ctx.createGain()
  master.current = gain; gain.gain.value = volume; gain.connect(ctx.destination)
  const lower = loopEnabled && loopA !== null && loopB !== null ? loopA : 0
  const upper = loopEnabled && loopA !== null && loopB !== null ? loopB : timeline.duration
  const offset = cursor.current >= upper || cursor.current < lower ? lower : cursor.current
  cursor.current = offset
  void ctx.resume().then(() => {
   if(cancelled) return
   const start = ctx.currentTime + .04
   const schedule = (from: number, atStart: number) => {
   for(const event of timeline.events) {
    if(event.time < from - 1e-7 || event.time >= upper - 1e-7) continue
    const at = atStart + (event.time - from) / rate
    if(at < ctx.currentTime) continue
    const osc = ctx.createOscillator(), envelope = ctx.createGain()
    osc.connect(envelope)
    const preparation=timeline.stages.some(s=>event.time>=s.time&&event.time<s.time+s.duration&&s.label[0].startsWith('Preparación'))
    const disconnect=event.kind==='click'&&!preparation?connectExampleClick(ctx,envelope,gain):()=>{}
    if(event.kind!=='click'||preparation)envelope.connect(gain)
    if(event.kind === 'click') configureMetronomeClick(osc, envelope, at, event.accent, .09)
    else {
     osc.type = 'triangle'; osc.frequency.setValueAtTime(220, at)
     osc.frequency.exponentialRampToValueAtTime(80, at + .055)
     envelope.gain.setValueAtTime(.24, at); envelope.gain.exponentialRampToValueAtTime(.001, at + .075)
    }
    osc.start(at); osc.stop(at + (event.kind === 'click' ? METRONOME_CLICK.duration : .08))
    osc.onended = () => { osc.disconnect(); envelope.disconnect(); disconnect() }
   }
   }
   schedule(offset, start)
   const looping = loopEnabled && loopA !== null && loopB !== null
   const cycleDuration = (upper - lower) / rate
   let nextCycle = start + (upper - offset) / rate
   const firstEnd = nextCycle
   const tick = () => {
    if(looping && ctx.currentTime + .15 >= nextCycle) {schedule(lower, nextCycle); nextCycle += cycleDuration}
    if(cancelled) return
    cursor.current = looping && ctx.currentTime >= firstEnd
      ? lower + ((ctx.currentTime - firstEnd) % cycleDuration) * rate
      : Math.min(upper, offset + Math.max(0, ctx.currentTime - start) * rate)
    setPosition(cursor.current)
    if(cursor.current >= upper) {
     setPlaying(false)
     return
    }
    frame = requestAnimationFrame(tick)
   }
   tick()
  }).catch(() => { if(!cancelled) {setError(true); setPlaying(false)} })
  return () => {cancelled = true; cancelAnimationFrame(frame); master.current = null; void ctx.close()}
 // Volume updates the master gain without rebuilding the schedule.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 }, [playing, revision, rate, timeline, loopA, loopB, loopEnabled])
 const toggle = () => {
  if(playing) {setPlaying(false); return}
  window.dispatchEvent(new Event(BOOK_SOUND_STOP)); setError(false)
  if(cursor.current >= timeline.duration) seek(0)
  setPlaying(true)
 }
 return {timeline, playing, position, rate, volume, click, loopA, loopB, loopEnabled, error,
  stage,
  toggle, pause: () => setPlaying(false), seek, setRate, setVolume, setClick,
  setLoopA: (value: number) => {setLoopA(value); if(loopB !== null && loopB <= value) {setLoopB(null); setLoopEnabled(false)}},
  setLoopB: (value: number) => {if(loopA !== null && value > loopA) setLoopB(value)},
  setRange: (start: number, end: number) => {if(end > start) {setLoopA(Math.max(0,start)); setLoopB(Math.min(timeline.duration,end)); setLoopEnabled(true)}},
  toggleLoop: () => {if(loopA !== null && loopB !== null) setLoopEnabled(v => !v)},
  clearLoop: () => {setLoopEnabled(false); setLoopA(null); setLoopB(null)},
 }
}
