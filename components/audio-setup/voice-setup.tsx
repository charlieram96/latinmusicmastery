'use client'

import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react'
import { ArrowRight, Check, CircleCheck, Mic, RefreshCw, ShieldCheck, Volume2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useTunerEngine, useTunerFrame, type EngineErrorKind } from '@/hooks/use-tuner-engine'
import { lessonNote } from '@/lib/solfeo/notes'
import { BOOK_SOUND_STOP } from '@/lib/solfeo/book-playback'
import { centsBetween, formatCents, noteLabel } from '@/lib/tuner/note-math'
import { noiseReference } from '@/lib/audio/mic-setup'
import {
  clearVoice,
  pitchTolerance,
  readVoiceProfile,
  voiceHold,
  voiceKey,
  voiceMatches,
  voiceNotes,
  type VoiceProfile,
} from '@/lib/audio/voice-check'
import { StudioPanel } from './studio-panel'
import s from './studio.module.css'

const micErrors: Record<EngineErrorKind, [string, string]> = {
  denied: [
    'Permite el micrófono en los ajustes del sitio y vuelve a probar.',
    'Allow microphone access in your browser’s site settings and try again.',
  ],
  busy: [
    'El micrófono está ocupado. Cierra otras aplicaciones y vuelve a probar.',
    'Close other apps using the microphone and try again.',
  ],
  notfound: [
    'No encontramos esa entrada. Elige otra o conecta el micrófono.',
    'Input unavailable. Reconnect your microphone or choose another input.',
  ],
  unsupported: ['Este navegador no admite el micrófono.', 'Microphone access is unavailable in this browser.'],
  unknown: ['No se pudo abrir el micrófono. Inténtalo de nuevo.', 'Could not open the microphone. Try again.'],
}

type Stage = 'mic' | 'room' | 'note' | 'quick'
type Props = {
  es: boolean
  userId?: string
  onClose: () => void
  onComplete: (profile: VoiceProfile) => void
  practice?: boolean
  fresh?: boolean
}
export function VoiceSetup(props: Props) {
  const [account, setAccount] = useState(props.userId)
  useEffect(() => {
    if (props.userId) return
    const client = createClient()
    let mounted = true
    void client.auth
      .getSession()
      .then(({ data }) => {
        if (mounted) setAccount(data.session?.user.id ?? '')
      })
      .catch(() => {
        if (mounted) setAccount('')
      })
    const { data } = client.auth.onAuthStateChange((_, session) => {
      if (mounted) setAccount(session?.user.id ?? '')
    })
    return () => {
      mounted = false
      data.subscription.unsubscribe()
    }
  }, [props.userId])
  return account === undefined ? (
    <p role="status">{props.es ? 'Preparando…' : 'Preparing…'}</p>
  ) : (
    <VoiceCheck key={account} {...props} userId={account} />
  )
}

function VoiceCheck({ es, userId, practice, onComplete, onClose, fresh }: Props & { userId: string }) {
  const say = useCallback((a: string, b: string) => (es ? a : b), [es])
  const [saved] = useState(() => readVoiceProfile(userId))
  const [step, setStep] = useState<Stage>(saved && !fresh ? 'quick' : 'mic')
  const [note, setNote] = useState(saved?.note ?? 'C4')
  const [selected, setSelected] = useState(saved?.deviceId ?? '')
  const [devices, setDevices] = useState<{ id: string; label: string }[]>([])
  const [noise, setNoise] = useState(saved?.noise ?? 0)
  const [progress, setProgress] = useState(0)
  const [info, setInfo] = useState('')
  const [listening, setListening] = useState(false)
  const [match, setMatch] = useState(false)
  const [preview, setPreview] = useState(false)
  const [level, setLevel] = useState(0)
  const target = lessonNote(note)
  const room = useRef<number[]>([])
  const start = useRef(0)
  const hold = useRef(voiceHold())
  const tone = useRef<OscillatorNode | null>(null)
  const ignoreUntil = useRef(0)
  const done = useRef(false)
  const quick = step === 'quick'
  const {
    store,
    status,
    deviceId,
    deviceLabel,
    devices: known,
    start: enable,
    stop,
    errorKind,
    getAudioContext,
    resetTracker,
  } = useTunerEngine({
    a4: 440,
    holdMs: 0,
    tolCents: 50,
    sensitivity: 'med',
    targetCourse: null,
    onDisconnect() {
      stopTone()
      setMatch(false)
      setListening(false)
      setProgress(0)
      hold.current = voiceHold()
      if (!quick) setStep('mic')
    },
    onBlock(frame, rms, clipped, now) {
      setLevel(rms)
      if (step === 'room' && listening) {
        if (!start.current) start.current = now
        room.current.push(rms)
        const fraction = Math.min(1, (now - start.current) / 3000)
        setProgress(fraction)
        if (fraction === 1 && !done.current) {
          done.current = true
          setListening(false)
          const floor = noiseReference(room.current)
          if (room.current.length < 15 || floor >= 0.1) {
            setInfo(
              say(
                'Busca un lugar más tranquilo y repite la prueba.',
                'Move somewhere quieter and check the room again.',
              ),
            )
            return
          }
          setNoise(floor)
          setProgress(0)
          setStep('note')
        }
      }
      if ((step !== 'note' && !quick) || match || tone.current || now < ignoreUntil.current) return
      const good = quick
        ? clearVoice(frame, rms, noise, clipped)
        : voiceMatches(frame, target.frequency, rms, noise, clipped)
      const fraction = hold.current(good, now, quick ? 350 : 800)
      setProgress(fraction)
      if (fraction === 1) setMatch(true)
    },
  })
  const { frame, clip } = useTunerFrame(store)
  const live = status === 'listening'
  const starting = status === 'starting'
  const shown =
    live && !preview && frame && !frame.held && !clip && level > Math.max(0.001, noise * 2) ? frame : null
  const offset = shown ? centsBetween(shown.hz, target.frequency) : 0
  const name = (midi: number) => noteLabel(midi, es ? 'solfege' : 'letters')
  const resetHold = () => {
    hold.current = voiceHold()
    setProgress(0)
    setMatch(false)
    resetTracker()
  }
  const stopTone = useCallback(() => {
    if (tone.current) {
      tone.current.onended = null
      tone.current.stop()
      tone.current = null
    }
    setPreview(false)
  }, [])
  const reset = () => {
    stopTone()
    setStep('mic')
    setInfo('')
    setListening(false)
    resetHold()
  }
  const halt = () => {
    stopTone()
    stop()
    setLevel(0)
    setListening(false)
    setProgress(0)
    setMatch(false)
    setStep((prev) => (prev === 'quick' ? 'quick' : 'mic'))
    hold.current = voiceHold()
  }
  const interrupt = useEffectEvent(halt)
  useEffect(() => {
    let current = true
    const refresh = async () => {
      try {
        const all = await navigator.mediaDevices?.enumerateDevices()
        if (current && all)
          setDevices(
            all
              .filter((d) => d.kind === 'audioinput' && d.deviceId)
              .map((d) => ({ id: d.deviceId, label: d.label })),
          )
      } catch {
        /* The system input can still be selected before permission. */
      }
    }
    void refresh()
    const hide = () => {
      if (document.hidden) interrupt()
    }
    const pause = () => interrupt()
    navigator.mediaDevices?.addEventListener?.('devicechange', refresh)
    window.addEventListener(BOOK_SOUND_STOP, pause)
    document.addEventListener('visibilitychange', hide)
    return () => {
      current = false
      navigator.mediaDevices?.removeEventListener?.('devicechange', refresh)
      window.removeEventListener(BOOK_SOUND_STOP, pause)
      document.removeEventListener('visibilitychange', hide)
      if (tone.current) {
        tone.current.onended = null
        tone.current.stop()
        tone.current = null
      }
    }
  }, [])
  useEffect(() => {
    if (!listening) return
    const timer = setTimeout(() => {
      setListening(false)
      setProgress(0)
      setInfo(
        say(
          'No recibimos audio. Comprueba la entrada y vuelve a medir.',
          'No audio received. Check your input and try again.',
        ),
      )
    }, 5600)
    return () => clearTimeout(timer)
  }, [listening, say])
  const open = () => {
    window.dispatchEvent(new Event(BOOK_SOUND_STOP))
    setInfo('')
    void enable(selected || undefined)
  }
  const measure = () => {
    stopTone()
    setStep('room')
    setInfo('')
    setProgress(0)
    setListening(true)
    room.current = []
    start.current = 0
    done.current = false
  }
  const hear = () => {
    stopTone()
    resetHold()
    setInfo('')
    try {
      const ctx = getAudioContext(),
        osc = ctx.createOscillator(),
        gain = ctx.createGain()
      const at = ctx.currentTime
      osc.frequency.value = target.frequency
      gain.gain.setValueAtTime(0, at)
      gain.gain.linearRampToValueAtTime(0.16, at + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.15)
      osc.connect(gain)
      gain.connect(ctx.destination)
      tone.current = osc
      setPreview(true)
      osc.onended = () => {
        osc.disconnect()
        gain.disconnect()
        if (tone.current !== osc) return
        tone.current = null
        ignoreUntil.current = performance.now() + 350
        resetTracker()
        setPreview(false)
      }
      osc.start(at)
      osc.stop(at + 1.2)
    } catch {
      stopTone()
      setInfo(say('No se pudo reproducir la nota.', 'Unable to play the note.'))
    }
  }
  const complete = () => {
    if (!live || !match) return
    const profile = {
      deviceId: deviceId ?? selected,
      deviceLabel: deviceLabel || '',
      note,
      noise,
      at: new Date().toISOString(),
    }
    if (userId)
      try {
        localStorage.setItem(voiceKey(userId), JSON.stringify(profile))
      } catch {
        if (!info) {
          setInfo(
            say(
              'Almacenamiento bloqueado. Pulsa otra vez para usar estos ajustes solo ahora.',
              'Storage blocked. Press again to use these settings for this session.',
            ),
          )
          return
        }
      }
    stopTone()
    stop()
    onComplete(profile)
  }
  const message = clip
    ? say('Aléjate un poco del micrófono.', 'Move back from the microphone.')
    : preview
      ? say('Escucha y espera a que termine la nota.', 'Listen until the tone ends.')
      : !shown
        ? say('Canta «la» y mantén la nota.', 'Sing “la” and hold the note.')
        : quick
          ? say('Mantén el sonido…', 'Keep singing…')
          : offset > pitchTolerance
            ? say('Baja un poco la nota.', 'Sing a little lower.')
            : offset < -pitchTolerance
              ? say('Sube un poco la nota.', 'Sing a little higher.')
              : say('¡Así! Mantén la nota.', 'That’s it. Hold steady.')
  const connected = live && !clip
  const steps = quick
    ? [say('Comprobación rápida', 'Quick check')]
    : [say('Micrófono', 'Mic'), say('Ambiente', 'Room'), say('Afinación', 'Pitch')]
  const title = quick
    ? say('Comprueba tu voz', 'Quick voice check')
    : step === 'mic'
      ? say('Prueba el micrófono', 'Check your microphone')
      : step === 'room'
        ? say('Escuchemos el ambiente', 'Listen to the room')
        : say('Encuentra tu nota', 'Match a comfortable note')
  const list = live ? known : devices
  const missing = status === 'error'
  return (
    <StudioPanel
      es={es}
      instrument="voice"
      label={say('Voz', 'Voice')}
      badge={say('Preparación vocal', 'Voice setup')}
      title={match ? say('Tu voz está lista', 'Your voice is ready') : title}
      steps={steps}
      step={quick || step === 'mic' ? 0 : step === 'room' ? 1 : 2}
      active={live}
      clipped={clip}
      level={level}
      onClose={() => {
        halt()
        onClose()
      }}
      actions={
        <>
          {match && live ? (
            <button type="button" className={s.primary} onClick={complete}>
              <Check size={18} />
              {practice ? say('Comenzar la práctica', 'Start practice') : say('Guardar y cerrar', 'Save and close')}
            </button>
          ) : !live ? (
            <button type="button" className={s.primary} disabled={starting} onClick={open}>
              <Mic size={17} />
              {starting
                ? say('Esperando permiso…', 'Waiting for permission…')
                : say('Activar micrófono', 'Enable microphone')}
            </button>
          ) : step === 'mic' || step === 'room' ? (
            <button type="button" className={s.primary} disabled={!connected || listening} onClick={measure}>
              {listening ? say('Midiendo…', 'Measuring…') : say('Medir ambiente', 'Check room noise')}{' '}
              <ArrowRight size={17} />
            </button>
          ) : null}
          {(quick || step !== 'mic' || missing) && (
            <button type="button" className={s.link} onClick={reset}>
              <RefreshCw size={15} />
              {quick ? say('Recalibrar', 'Recalibrate') : say('Volver al micrófono', 'Back to microphone')}
            </button>
          )}
        </>
      }
    >
      {(step === 'mic' || quick || missing) && !match && (
        <>
          <p>
            {quick
              ? say(
                  'Recuperamos tus ajustes. Canta una nota cómoda para comprobar la señal.',
                  'Your settings are saved. Sing any comfortable note to check your signal.',
                )
              : say(
                  'Elige una entrada y habla con tu volumen habitual. Usa audífonos para evitar el eco.',
                  'Choose an input and speak at your usual volume. Headphones help prevent echo.',
                )}
          </p>
          <label className={s.field}>
            {say('Entrada de audio', 'Audio input')}
            <select
              disabled={starting}
              value={live ? (deviceId ?? '') : selected}
              onChange={(e) => {
                halt()
                reset()
                setSelected(e.target.value)
              }}
            >
              <option value="">{say('Predeterminada del sistema', 'System default')}</option>
              {selected && !list.some((d) => d.id === selected) && (
                <option value={selected}>{saved?.deviceLabel || say('Entrada guardada', 'Saved input')}</option>
              )}
              {list
                .filter((d) => d.id)
                .map((d, i) => (
                  <option key={d.id} value={d.id}>
                    {d.label || say('Micrófono ', 'Microphone ') + (i + 1)}
                  </option>
                ))}
            </select>
          </label>
          {!live ? (
            <div className={s.status}>
              <ShieldCheck size={17} />
              {say(
                'El audio se procesa en este dispositivo y no se guarda.',
                'Audio stays on this device and is never saved.',
              )}
            </div>
          ) : (
            !quick && (
              <div className={s.status} data-ok={!clip}>
                <CircleCheck size={18} />
                {clip
                  ? message
                  : say(
                      'Entrada conectada. Guarda silencio durante la prueba.',
                      'Input connected. Stay quiet during the room check.',
                    )}
              </div>
            )
          )}
        </>
      )}
      {step === 'room' && (
        <>
          <p>
            {say(
              'Tres segundos de silencio nos ayudan a distinguir tu voz del ruido de fondo.',
              'Three seconds of quiet help us separate your voice from background noise.',
            )}
          </p>
          <strong role="status">
            {listening
              ? Math.ceil((1 - progress) * 3) + ' s'
              : say('Repite cuando estés listo.', 'Try again when you’re ready.')}
          </strong>
        </>
      )}
      {step === 'note' && !match && (
        <>
          <p>
            {say(
              'Elige una nota cómoda. Escúchala y luego canta «la» durante un segundo.',
              'Choose a comfortable note. Listen first, then sing “la” for one second.',
            )}
          </p>
          <div className={s.inline}>
            <label className={s.field}>
              {say('Nota de referencia', 'Reference note')}
              <select
                value={note}
                onChange={(e) => {
                  stopTone()
                  resetHold()
                  setNote(e.target.value)
                }}
              >
                {voiceNotes.map((n) => (
                  <option value={n} key={n}>
                    {name(lessonNote(n).midi)} · {lessonNote(n).frequency.toFixed(1)} Hz
                  </option>
                ))}
              </select>
            </label>
            <button type="button" className={s.secondary} onClick={hear} disabled={preview || !live}>
              <Volume2 size={18} />
              {say('Escuchar', 'Listen')}
            </button>
          </div>
        </>
      )}
      {live && (step === 'note' || quick) && !match && (
        <>
          {!quick && (
            <div className={s.gauge}>
              <div className={s.pitch}>
                <b>{shown ? name(shown.midi) : '—'}</b>
                {shown && <span>{formatCents(offset)} cents</span>}
              </div>
              <div className={s.rail} data-ok={Math.abs(offset) <= pitchTolerance} aria-hidden>
                {shown && <i style={{ left: Math.max(0, Math.min(100, 50 + offset / 2)) + '%' }} />}
              </div>
              <div className={s.ticks}>
                <span>{say('Grave', 'Flat')}</span>
                <span>{name(target.midi)}</span>
                <span>{say('Aguda', 'Sharp')}</span>
              </div>
            </div>
          )}
          <div className={s.status} role="status">
            {message}
          </div>
        </>
      )}
      {live && (step === 'room' || step === 'note' || quick) && (
        <div className={s.progress} role="progressbar" aria-label={title} aria-valuenow={Math.round(progress * 100)}>
          <i style={{ width: progress * 100 + '%' }} />
        </div>
      )}
      {match && live && (
        <div className={s.status} data-ok="true">
          <CircleCheck size={19} />
          {quick
            ? say('La voz se escucha con claridad.', 'Your voice is coming through clearly.')
            : say('Nota estable', 'Steady pitch') +
              ' · ' +
              name(target.midi) +
              ' · ' +
              target.frequency.toFixed(1) +
              ' Hz'}
        </div>
      )}
      {missing ? (
        <p role="alert">{micErrors[errorKind ?? 'unknown'][es ? 0 : 1]}</p>
      ) : info ? (
        <p role="alert">{info}</p>
      ) : null}
    </StudioPanel>
  )
}
