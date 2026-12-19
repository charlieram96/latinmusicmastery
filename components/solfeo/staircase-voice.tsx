'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Mic2, Square, FolderOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTranslation } from '@/components/language-provider'
import { prepareScale } from '@/lib/solfeo/prepare-recording'
import type { CourseSound, Singer } from '@/lib/solfeo/vocal-playback'
import { BOOK_SOUND_STOP } from '@/lib/solfeo/book-playback'
import type { DemonstrationSettings } from './use-note-demonstration'
import { useCourseVoice } from './aurielle-provider'
import { LessonSoundChoice } from './human-voice-placeholder'

type Recording = { src: string | null; maleSrc?: string | null; editor: boolean }
const RecordingContext = createContext<Recording>({ src: null, editor: false })

export function StaircaseRecordingProvider({ src, maleSrc, editor, children }: Recording & { children: ReactNode }) {
  return <RecordingContext.Provider value={{ src, maleSrc, editor }}>{children}</RecordingContext.Provider>
}

// The 15 quarter notes go up and back (female C4–C5, male C3–C4).
// Media time already accounts for the selected playback speed and buffering.
const sourceTempo = 100
const beat = 60 / sourceTempo
export function sungStep(seconds: number) {
  const note = Math.floor(seconds * sourceTempo / 60)
  return note >= 0 && note < 15 ? Math.min(note, 14 - note) : null
}

export function StaircaseVoice({ settings, onNote, children }: {
  children: ReactNode
  settings?: DemonstrationSettings & { volume?: number }
  onNote: (step: number | null) => void
}) {
  const es = useTranslation().locale === 'es'
  const { src, maleSrc, editor } = useContext(RecordingContext)
  const [preview, setPreview] = useState<{url:string;singer:Singer} | null>(null)
  const course = useCourseVoice()
  const [localSound, setLocalSound] = useState<CourseSound>('aurielle')
  const sound = course.choose ? (course.voice ? course.singer : 'piano') : localSound
  const choose = course.choose ?? setLocalSound
  const singer = sound==='liam' ? 'liam' : 'aurielle'
  const [status, setStatus] = useState<'loading' | 'ready' | 'playing' | 'invalid' | 'error'>('loading')
  const audio = useRef<HTMLAudioElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const frame = useRef<number | null>(null)
  const previewing = preview?.singer===singer
  const track = singer==='liam' ? maleSrc : src
  const [prepared,setPrepared] = useState<{track:string;url:string} | null>(null)
  const processTrack = !previewing && sound!=='piano' && track?.includes('/solfeo/lesson-1-1/') &&
    typeof OfflineAudioContext!=='undefined' ? track : null
  const source = previewing ? preview.url : processTrack ? (prepared?.track===processTrack ? prepared.url : null) : track
  useEffect(()=>{
    if(!processTrack)return
    const controller=new AbortController()
    let url:string|undefined
    void prepareScale(processTrack,controller.signal).then(blob=>{
      if(controller.signal.aborted)return
      url=URL.createObjectURL(blob)
      setPrepared({track:processTrack,url})
    }).catch(()=>{
      if(!controller.signal.aborted)setPrepared({track:processTrack,url:processTrack})
    })
    return ()=>{controller.abort();if(url)URL.revokeObjectURL(url);setPrepared(null)}
  },[processTrack])
  const { bpm = sourceTempo, volume = .7, onDemoStart } = settings ?? {}

  const stop = useCallback(() => {
    if (frame.current !== null) cancelAnimationFrame(frame.current)
    frame.current = null
    audio.current?.pause()
    onNote(null)
    setStatus(old => old === 'playing' ? 'ready' : old)
  }, [onNote])

  useEffect(() => {
    window.addEventListener(BOOK_SOUND_STOP, stop)
    const player = audio.current
    return () => {
      window.removeEventListener(BOOK_SOUND_STOP, stop)
      player?.pause()
      stop()
    }
  }, [source, stop])
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview.url) }, [preview])
  useEffect(() => {
    if (!audio.current) return
    audio.current.volume = volume
    audio.current.preservesPitch = true
    audio.current.playbackRate = bpm / sourceTempo
  }, [bpm, volume, source])

  function play() {
    const player = audio.current
    if (!player) return
    window.dispatchEvent(new Event(BOOK_SOUND_STOP))
    onDemoStart?.()
    player.currentTime = 0
    setStatus('playing')
    function sync() {
      if (player !== audio.current || !player || player.paused) return
      onNote(sungStep(player.currentTime))
      frame.current = requestAnimationFrame(sync)
    }
    void player.play().then(() => {
      if (frame.current === null) sync()
    }).catch(error => {
      if (player !== audio.current || error.name === 'AbortError') return
      stop()
      setStatus('error')
    })
  }

  function selectFile(file?: File) {
    window.dispatchEvent(new Event(BOOK_SOUND_STOP))
    choose(singer)
    setStatus('loading')
    setPreview(file ? {url:URL.createObjectURL(file),singer} : null)
  }

  const playing = status === 'playing'
  const available = !!(source || processTrack) && status !== 'invalid' && status !== 'error'
  const canRetry = !!source && status === 'error'
  const selected = course.choose || available || canRetry ? sound : 'piano'
  const singing = available && selected !== 'piano'
  return <>
    <LessonSoundChoice sound={selected} maleAvailable={!!maleSrc}
      onChange={available || course.choose || maleSrc || canRetry ? value => {
        if (!course.choose) window.dispatchEvent(new Event(BOOK_SOUND_STOP))
        if (value!=='piano' && value!==sound && (value==='liam'||singer==='liam'||track?.includes('/solfeo/lesson-1-1/'))) setStatus('loading')
        choose(value)
      } : undefined}/>
    {selected === 'piano' && children}
    {selected !== 'piano' && !source && !processTrack && <span role="status">{es ? 'Grabación no disponible. Elige otro sonido.' : 'Recording unavailable. Choose another sound.'}</span>}
    {source && <>
      <audio key={source} ref={audio} src={source} preload="metadata" onEnded={stop}
        onLoadedMetadata={event => {
          const duration = event.currentTarget.duration
          // Permit a short reverb tail and MP3 padding, but reject unrelated clips.
          setStatus(duration >= 14.5 * beat && duration <= 15 * beat + 2 ? 'ready' : 'invalid')
        }}
        onError={() => { stop(); setStatus('error') }} />
      {singing && <Button type="button" className="min-h-11"
        disabled={status === 'loading'} onClick={playing ? stop : play}>
        {playing ? <Square aria-hidden/> : <Mic2 aria-hidden/>}
        {playing ? (es ? 'Detener voz' : 'Stop singing') : (es ? 'Escuchar escala cantada' : 'Hear the sung scale')}
      </Button>}
      {singing && !previewing && <span className="text-sm text-muted-foreground">{es?'Voz generada por IA':'AI singing voice'}</span>}
      {status === 'invalid' && <span role="alert">{es ? 'Elige la escala de 15 notas a 100 BPM, de unos 9 segundos.' : 'Choose the 15-note scale at 100 BPM, about 9 seconds long.'}</span>}
      {canRetry && selected !== 'piano' && <>
        <span role="alert">{es ? 'No se pudo reproducir la voz.' : 'The voice could not play.'}</span>
        <Button type="button" onClick={() => { setStatus('loading'); audio.current?.load() }}>
          {es ? 'Reintentar' : 'Retry'}
        </Button>
      </>}
    </>}
    {editor && <div className="flex w-full flex-wrap items-center gap-2 text-sm">
      <input ref={input} type="file" hidden accept=".wav,.mp3,audio/wav,audio/mpeg" onChange={event => {
        const file = event.currentTarget.files?.[0]
        if (file) selectFile(file)
        event.currentTarget.value = ''
      }}/>
      <Button type="button" variant="outline" className="min-h-11 border-primary" onClick={() => input.current?.click()}>
        <FolderOpen aria-hidden/>{es ? 'Probar WAV o MP3' : 'Preview WAV or MP3'}
      </Button>
      {previewing && <Button type="button" variant="ghost" onClick={() => selectFile()}>{es ? 'Quitar prueba' : 'Clear preview'}</Button>}
      <span role="status">{es ? 'Solo en este navegador. El archivo no se publica.' : 'Only in this browser. The file is not published.'}</span>
    </div>}
  </>
}
