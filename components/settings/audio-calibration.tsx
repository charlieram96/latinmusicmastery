'use client'

import { useEffect, useRef, useState } from 'react'
import { Bluetooth, Check, ChevronRight, Drum, History, Mic, ShieldCheck } from 'lucide-react'
import { useTranslation } from '@/components/language-provider'
import { SoundcheckOnly } from '@/components/audio-setup/session-soundcheck'
import { StudioPanel } from '@/components/audio-setup/studio-panel'
import { VoiceSetup } from '@/components/audio-setup/voice-setup'
import s from '@/components/audio-setup/studio.module.css'
import { detectorFor, instrumentName, instruments } from '@/lib/audio/setup-instruments'
import { readVoiceProfile, type VoiceProfile } from '@/lib/audio/voice-check'
import type { AcousticProfile } from '@/lib/audio/acoustic-profile'

type Destination = 'voice' | 'instrument' | 'playsense'
type HistoryItem = { key: string; profile: AcousticProfile }
const lastInstrument = (userId: string) => 'lmm.instrument.v1.' + encodeURIComponent(userId)
function previousChoice(userId: string) {
  try {
    const id = localStorage.getItem(lastInstrument(userId))
    if (id && id !== 'voice' && instruments.some((item) => item[0] === id)) return id
  } catch {
    /* Preferences are optional. */
  }
  return 'timbale'
}

function CalibrationSetup({
  userId,
  sensors,
  onDone,
  onClose,
}: {
  userId: string
  sensors: boolean
  onDone: () => void
  onClose: () => void
}) {
  const [choice, setChoice] = useState(() => {
    const id = previousChoice(userId)
    return sensors && !['timbale', 'conga'].includes(id) ? 'timbale' : id
  })
  return (
    <SoundcheckOnly
      instrument={detectorFor(choice)}
      acousticInstrument={choice}
      onInstrument={setChoice}
      sensors={sensors}
      onClose={onClose}
      onSave={() => {
        try {
          localStorage.setItem(lastInstrument(userId), choice)
        } catch {
          /* The active session still works. */
        }
        onDone()
      }}
    />
  )
}

export function AudioCalibration({ userId }: { userId: string }) {
  const { locale } = useTranslation()
  const es = locale === 'es'
  const say = (a: string, b: string) => (es ? a : b)
  const panel=useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState<Destination | null>(null)
  const [illustration, setIllustration] = useState<Destination>('voice')
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [voice, setVoice] = useState<VoiceProfile | null>(null)
  const [instrument, setInstrument] = useState('timbale')
  const [finished, setFinished] = useState(false)
  useEffect(() => {
    if (open) return
    const refresh = () => {
      setVoice(readVoiceProfile(userId))
      setInstrument(previousChoice(userId))
      const rows: HistoryItem[] = []
      const prefix = 'lmm.acoustic.v3.' + encodeURIComponent(userId) + '.'
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i)
          if (!key?.startsWith(prefix) || key.endsWith('.history')) continue
          try {
            const past = JSON.parse(localStorage.getItem(key + '.history') || '[]')
            const entries =
              Array.isArray(past) && past.length ? past : [JSON.parse(localStorage.getItem(key) || 'null')]
            for (const profile of entries)
              if (profile?.version === 3 && Number.isFinite(Date.parse(profile.at))) rows.push({ key, profile })
          } catch {
            /* Skip malformed entries individually. */
          }
        }
      } catch {
        /* History is optional in private browsing. */
      }
      setHistory(rows.sort((a, b) => b.profile.at.localeCompare(a.profile.at)))
    }
    refresh()
    window.addEventListener('storage', refresh)
    return () => window.removeEventListener('storage', refresh)
  }, [open, userId])
  useEffect(()=>{
    if (!open || !panel.current) return
    const box=panel.current.getBoundingClientRect()
    if (box.top<60 || box.bottom>window.innerHeight-72) panel.current.scrollIntoView({block:'start'})
  },[open])
  const close = () => setOpen(null)
  const finish = () => {
    setFinished(true)
    close()
  }
  const choices = [
    {
      id: 'voice',
      Icon: Mic,
      title: say('Preparación vocal', 'Voice setup'),
      detail: voice
        ? say('Prueba rápida', 'Quick check') +
          ' · ' +
          (voice.deviceLabel || say('Micrófono guardado', 'Saved microphone'))
        : say('Micrófono, ambiente y afinación', 'Microphone, room and pitch'),
    },
    {
      id: 'instrument',
      Icon: Drum,
      title: say('Preparar instrumento', 'Instrument setup'),
      detail: say('Micrófono, sincronización o MIDI', 'Microphone, timing or MIDI'),
    },
    {
      id: 'playsense',
      Icon: Bluetooth,
      title: say('Sensores PlaySense', 'PlaySense sensors'),
      detail: say('Timbales y congas por Bluetooth', 'Bluetooth for timbales and congas'),
    },
  ] as const
  const art = illustration === 'instrument' ? instrument : illustration
  return (
    <div ref={panel} id="audio-calibration" className="mb-6 min-w-0 scroll-mt-16">
      {open === 'voice' ? (
        <VoiceSetup es={es} userId={userId} onComplete={finish} onClose={close} />
      ) : open ? (
        <CalibrationSetup userId={userId} onDone={finish} onClose={close} sensors={open === 'playsense'} />
      ) : (
        <>
          <StudioPanel
            es={es}
            steps={[]}
            step={0}
            badge={say('Audio y calibración', 'Audio and calibration')}
            title={say('¿Qué vas a practicar?', 'What will you practice?')}
            instrument={art}
            label={art === 'playsense' ? 'PlaySense' : instrumentName(art, es)}
            meter={
              <div className={s.privacy}>
                <ShieldCheck size={18} />
                {say('Tu audio se queda en este dispositivo.', 'Audio stays on this device.')}
              </div>
            }
          >
            <div className={s.destinations}>
              {choices.map(({ id, Icon, title, detail }) => (
                <button
                  key={id}
                  className={s.destination}
                  type="button"
                  aria-label={title}
                  onMouseEnter={() => setIllustration(id)}
                  onFocus={() => setIllustration(id)}
                  onClick={() => {
                    setIllustration(id)
                    setFinished(false)
                    setOpen(id)
                  }}
                >
                  <span>
                    <Icon size={21} />
                  </span>
                  <div>
                    <strong>{title}</strong>
                    <small>{detail}</small>
                  </div>
                  <ChevronRight size={18} />
                </button>
              ))}
            </div>
            {finished && (
              <div role="status" className={s.status} data-ok="true">
                <Check size={18} />
                {say('Preparación completada', 'Setup complete')}
              </div>
            )}
            <p>
              {say(
                'Guardamos los ajustes de tu cuenta en este navegador. La próxima vez, haremos una prueba rápida.',
                'Settings are saved for your account in this browser. Next time, you can run a quick check.',
              )}
            </p>
          </StudioPanel>
          {(voice || history.length > 0) && (
            <details className={s.history}>
              <summary>
                <History size={16} />
                {say('Historial de calibración', 'Calibration history')} ({history.length + Number(!!voice)})
              </summary>
              <ul>
                {voice && (
                  <li>
                    {say('Voz', 'Voice')} · {voice.deviceLabel || say('Micrófono', 'Mic')} ·{' '}
                    <time>{new Date(voice.at).toLocaleString(locale)}</time>
                  </li>
                )}
                {history.map(({ key, profile }, i) => (
                  <li key={key + i}>
                    {instrumentName(key.split('.').at(-2) ?? '', es)} ·{' '}
                    {key.endsWith('.headphones') ? say('Audífonos', 'Headphones') : say('Altavoces', 'Speakers')} ·{' '}
                    {profile.deviceLabel || say('Micrófono guardado', 'Saved microphone')} ·{' '}
                    {profile.mode === 'rhythm-only'
                      ? say('Solo ritmo', 'Rhythm only')
                      : say('Dinámica y ritmo', 'Dynamics and rhythm')}{' '}
                    · <time>{new Date(profile.at).toLocaleString(locale)}</time>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}
    </div>
  )
}
