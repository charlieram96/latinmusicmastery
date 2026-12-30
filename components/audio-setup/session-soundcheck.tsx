'use client'

import { useState, useEffect, useEffectEvent } from 'react'
import { TIMING_EXERCISE } from '@/components/settings/timing-stage'
import { useExerciseSession } from '@/hooks/use-exercise-session'
import { useTranslation } from '@/components/language-provider'
import { usePlaysense } from '@/contexts/playsense-context'
import { PlaysenseTestPanel } from '@/components/play-sense/playsense-test-panel'
import { ReadyCheck, type ReadyCheckProps } from '@/components/class-viewer/lesson-viewer/ready-check'
import { audioErrorKey } from '@/lib/play-sense/audio-errors'
import { setupInstrument, setupModes } from '@/lib/audio/setup-instruments'

type Props = Pick<
  ReadyCheckProps,
  | 'instrument'
  | 'acousticInstrument'
  | 'onInstrument'
  | 'onStart'
  | 'forceFresh'
  | 'onCancelSetup'
  | 'onWatchDemo'
  | 'completionLabel'
  | 'startLabel'
  | 'preview'
  | 'meta'
> & {
  session: ReturnType<typeof useExerciseSession>
}

export function SessionSoundcheck({ session, ...props }: Props) {
  const { t } = useTranslation()
  const sensor = usePlaysense()
  const [testing, setTesting] = useState(false)
  const [ble, setBle] = useState({ connecting: false, error: false })
  const acousticInstrument = props.acousticInstrument ?? setupInstrument(props.instrument)
  const mode =
    session.audioMode && setupModes(acousticInstrument).includes(session.audioMode) ? session.audioMode : null
  const key = audioErrorKey(session.audioError)
  const connect = async () => {
    setBle({ connecting: true, error: false })
    try {
      await sensor.connect()
      setBle({ connecting: false, error: !sensor.isConnected() })
    } catch {
      setBle({ connecting: false, error: true })
    }
  }
  if (testing && mode === 'playsense')
    return (
      <PlaysenseTestPanel instrument={props.instrument} onBack={() => setTesting(false)} onReady={props.onStart} />
    )
  return (
    <ReadyCheck
      {...props}
      acousticInstrument={acousticInstrument}
      audioMode={mode}
      onMode={session.setAudioMode}
      inputLevel={session.inputLevel}
      inputPeak={session.inputPeak}
      micOpen={!!mode && session.isListening}
      micHeard={session.inputLevel > 0.08}
      deviceLabel={session.micDeviceLabel ?? null}
      micError={session.isListening ? null : key ? t(key) : session.audioError}
      onTestMic={session.testMic}
      micSetup={
        session.selectMicDevice
          ? {
              getLiveAudioInput: session.getLiveAudioInput,
              devices: session.micDevices ?? [],
              selectedId: session.micDeviceId ?? '',
              muted: session.micMuted ?? false,
              onSelect: session.selectMicDevice,
              onMute: session.toggleMicMute,
              onsets: session.micOnsets ?? [],
              onFloor: session.setMicDetectionFloor,
              timingResult: session.calibrationData,
            }
          : undefined
      }
      calibrating={session.isCalibrating}
      calibrationBeat={session.calibrationBeat}
      calibrationVisual={session.calibrationVisual}
      getTimingElapsed={session.getTimingElapsed}
      timingHits={session.timingHits}
      onCancelCalibration={session.cancelCalibration}
      totalCalibrationBeats={session.totalCalibrationBeats}
      calibrationError={session.calibrationError}
      latencyMs={mode === 'midi' ? null : (session.calibrationData?.latencyMs ?? null)}
      onCalibrate={session.startCalibration}
      bleConnected={sensor.connectionStatus === 'connected'}
      bleConnecting={ble.connecting}
      bleError={ble.error}
      onConnectBle={() => void connect()}
      onStart={mode === 'playsense' ? () => setTesting(true) : props.onStart}
    />
  )
}

// Settings and author previews use a separate input session. Testing hardware
// must never start playback, touch the score or record a practice attempt.
export function SoundcheckOnly({
  sensors,
  onClose,
  onSave,
  onInstrument,
  ...props
}: Pick<Props, 'instrument' | 'acousticInstrument' | 'onInstrument'> & {
  sensors?: boolean
  onClose: () => void
  onSave?: () => void
}) {
  const session = useExerciseSession()
  const { locale } = useTranslation()
  const prepare = useEffectEvent(() => session.selectExercise({ ...TIMING_EXERCISE, instrument: props.instrument }))
  const startSensors = useEffectEvent(() => session.setAudioMode('playsense'))
  useEffect(() => {
    prepare()
  }, [props.instrument])
  useEffect(() => {
    if (sensors) startSensors()
  }, [sensors])
  const close = () => {
    session.stopTestMic()
    onClose()
  }
  return (
    <SessionSoundcheck
      {...props}
      key={props.acousticInstrument ?? props.instrument}
      session={session}
      onInstrument={
        onInstrument
          ? (id) => {
              session.stopTestMic()
              onInstrument(id)
            }
          : undefined
      }
      preview={null}
      meta=""
      completionLabel={locale === 'es' ? 'Guardar y cerrar' : 'Save and close'}
      onCancelSetup={close}
      onStart={() => {
        session.stopTestMic()
        ;(onSave ?? onClose)()
      }}
    />
  )
}
