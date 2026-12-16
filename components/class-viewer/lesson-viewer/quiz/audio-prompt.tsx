'use client'

import { Pause, Play } from 'lucide-react'
import { useState, useMemo } from 'react'
import { useTranslation } from '@/components/language-provider'
import { cn } from '@/lib/utils'
import styles from './quiz.module.css'

import { type QuizClickSettings } from '@/lib/quiz/audio-metronome'
import { useQuizAudio } from '@/hooks/use-quiz-audio'

import { intervalQuizAudio } from '@/lib/solfeo/interval-quiz-audio'
import { IntervalExampleView } from '@/components/solfeo/interval-example'

import {useCourseVoice} from '@/components/solfeo/aurielle-provider'
import {LessonSoundChoice} from '@/components/solfeo/human-voice-placeholder'
import {assessmentVoice} from '@/lib/solfeo/vocal-playback'

const BARS = 16

function fmt(seconds: number): string {
  if (!Number.isFinite(seconds)) return '–:––'
  const m = Math.floor(seconds / 60)
  const s = Math.round(seconds % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

/** Prompt clip player: round play button, level bars that move while playing, duration. */
export function AudioPrompt({ src, metronome = {} }: { src: string; metronome?: QuizClickSettings }) {
  const { t, locale } = useTranslation()
  const interval=useMemo(()=>intervalQuizAudio(src),[src])
  // These original dictation recordings open with one measured bar at quarter = 96.
  const dictation=/^\/local-course-assets\/solfeo\/exercise-audio\/local-solfeo-m12-c0([2-7])-tempo-v1\.m4a$/.exec(src)
  const course=useCourseVoice()
  const sung=course.choose?assessmentVoice(src,course.singer):null
  const measured=/\/(module-one-exam-meter|duration-subdivision-16)\.wav$/.test(src)
  const clipSettings:QuizClickSettings=measured?{...metronome,bpm:60,beatsPerBar:4,embeddedCountIn:true}:dictation?{...metronome,bpm:96,beatsPerBar:dictation[1]==='4'?3:2,embeddedCountIn:true}:interval?{bpm:interval.bpm,beatTimes:interval.beatTimes}:metronome
  const beatsPerBar=clipSettings.beatsPerBar??4
  const [click, setClick] = useState(true)
  const [tempo, setTempo] = useState(clipSettings.bpm ?? 90)
  // Authored tempo is authoritative even when an open quiz receives updated metadata.
  const playbackTempo=clipSettings.bpm ?? tempo
  const sound=useQuizAudio(course.voice&&sung?sung:src,clipSettings,playbackTempo,click)
  const {playing,duration,error}=sound
  const preparation={count:sound.count}
  const active=playing||sound.loading
  const toggle=()=>{if(active)sound.pause();else void sound.play()}
  return (
    <div data-quiz-clip className="grid grid-cols-[auto_1fr_auto] items-center gap-3.5 rounded-[14px] border border-border bg-sunken px-3.5 py-3">
      <button
        type="button"
        onClick={toggle}
        aria-label={active ? t('dashboard.classViewer.quiz.pauseClip') : t('dashboard.classViewer.quiz.playClip')}
        className="grid h-11 w-11 place-items-center rounded-full bg-primary text-primary-foreground transition-transform hover:scale-[1.04] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        {active ? <Pause className="h-[18px] w-[18px]" /> : <Play className="ml-0.5 h-[18px] w-[18px] fill-current" />}
      </button>
      <div className="grid h-[26px] grid-cols-[repeat(16,1fr)] items-end gap-[3px]" aria-hidden>
        {Array.from({ length: BARS }, (_, i) => (
          <i
            key={i}
            className={cn('block rounded-[2px] bg-gold/75', playing && styles.levelBar)}
            style={{ height: `${[10, 16, 24, 14, 20, 26, 12, 18][i % 8]}px`, animationDelay: `${(i % 4) * 120}ms` }}
          />
        ))}
      </div>
      <span className="text-xs tabular-nums text-muted-foreground">{sound.loading ? (locale==='es'?'Cargando audio…':'Loading audio…') : preparation.count ? `${locale==='es'?'Preparación':'Count-in'}: ${preparation.count} / ${beatsPerBar}` : playing ? t('dashboard.classViewer.quiz.audio.playing') : fmt(duration)}</span>
      <div className="col-span-3 flex flex-wrap items-center gap-3 text-sm">
        {sung&&<LessonSoundChoice/>}
        {sung&&src.includes('/examen-modulo-8/')&&src.endsWith('.svg')&&<span className="text-xs">{locale==='es'?'Escucha los compases escritos en orden, sin repeticiones ni saltos.':'Listen in written order, without repeats or jumps.'}</span>}
        {sung&&course.voice&&<span className="text-xs">{locale==='es'?'Escucha con la sílaba «la».':'Listen to the syllable “la”.'}</span>}
        <label className="flex items-center gap-2"><input type="checkbox" disabled={preparation.count>0} checked={click} onChange={e=>setClick(e.target.checked)}/>{locale==='es'?'Metrónomo':'Metronome'}</label>
        <label className="flex items-center gap-2">♩ BPM<input aria-label={locale==='es'?'Tempo del metrónomo':'Metronome tempo'} type="number" disabled={active || clipSettings.bpm !== undefined} min={20} max={300} value={playbackTempo} onChange={e=>{const n=Number(e.target.value);if(n>=20&&n<=300)setTempo(n)}} className="w-20 rounded border bg-background px-2 py-1"/></label>
      </div>
      <p className="col-span-3 text-xs text-muted-foreground">{locale==='es'?`Cuenta previa: ${beatsPerBar} tiempos antes de escuchar.`:`Count-in: ${beatsPerBar} beats before listening.`}</p>
      {interval&&<details key={src} className="group col-span-3 min-w-0 rounded-xl border border-primary/80">
        <summary className="min-h-11 cursor-pointer px-4 py-3 text-sm font-semibold text-primary focus-visible:outline-2 focus-visible:outline-primary">
          <span className="group-open:hidden">{locale==='es'?'Pista: mostrar piano y pentagrama':'Hint: show piano and staff'}</span>
          <span className="hidden group-open:inline">{locale==='es'?'Ocultar pista: piano y pentagrama':'Hide hint: piano and staff'}</span>
        </summary>
        <div className="p-2"><IntervalExampleView assessment assessmentMode={interval.mode} item={interval.item} settings={{bpm:interval.bpm}} playback={{playing:sound.playing,active:interval.active(sound.position),stop:sound.pause}}/></div>
      </details>}
      {error&&<p role="alert" className="col-span-3">{locale==='es'?'No se pudo iniciar el audio. Vuelve a intentarlo.':'Audio could not start. Try again.'}</p>}
    </div>
  )
}
