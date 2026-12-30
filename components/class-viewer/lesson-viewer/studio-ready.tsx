'use client'

import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Bluetooth,
  Check,
  Headphones,
  Loader2,
  Mic,
  MicOff,
  Piano,
  RotateCcw,
  Speaker,
  Timer,
} from 'lucide-react'
import { useTranslation } from '@/components/language-provider'
import { StudioPanel } from '@/components/audio-setup/studio-panel'
import s from '@/components/audio-setup/studio.module.css'
import { LoopbackLatency } from '@/components/settings/loopback-latency'
import { TimingStage } from '@/components/settings/timing-stage'
import { ACOUSTIC_INSTRUMENTS } from '@/lib/audio/mic-setup'
import { instrumentName, setupModes } from '@/lib/audio/setup-instruments'
import { availableInputModes, type AudioMode } from '@/lib/play-sense/input-modes'
import { useMicSetupWizard, type MicSetup } from './mic-setup-wizard'
import type { ReadyCheckProps } from './ready-check'

const BASE = 'dashboard.classViewer.lessonMode.ready'
const icons = { headphones: Headphones, 'speaker-safe': Speaker, playsense: Bluetooth, midi: Piano }
type Props = ReadyCheckProps & { micSetup: MicSetup }

export function StudioReady(props: Props) {
  const { t, locale } = useTranslation()
  const es = locale === 'es'
  const say = (a: string, b: string) => (es ? a : b)
  const { micSetup: mic, audioMode: mode, micOpen, onMode, onStart, bleConnected, bleConnecting, onTestMic } = props
  const [loopback, setLoopback] = useState(false)
  const [timing, setTiming] = useState(false)
  const [midiHeard, setMidiHeard] = useState(false)
  const [opening, setOpening] = useState(false)
  const wizard = useMicSetupWizard({
    ...props,
    onCalibrate: props.getTimingElapsed ? () => setTiming(true) : props.onCalibrate,
  })
  const { step, readyMic, guideState, guideError, guideColumn, restored, sampling, signal } = wizard
  const instrument = props.acousticInstrument ?? 'claps'
  const label = instrumentName(instrument, es)
  const modes = props.acousticInstrument ? setupModes(instrument) : availableInputModes(props.instrument)
  const digital = mode === 'playsense' || mode === 'midi'
  const midi = mode === 'midi'
  const first = step === 'sound' || digital
  const active = mode === 'playsense' ? bleConnected : midi ? micOpen : readyMic
  const clipped = !digital && active && (props.inputPeak ?? 0) >= 0.999
  const startLabel = props.completionLabel ?? props.startLabel ?? say('Empezar ejercicio', 'Start exercise')
  const name = say('Preparación de instrumento', 'Instrument setup')
  const quick = restored && step === 'done'
  const intensity =
    step === 'soft' ? say('suaves', 'soft') : step === 'medium' ? say('medios', 'medium') : say('fuertes', 'strong')
  const titles = {
    sound: say('Elige cómo vas a escuchar', 'Choose how you will listen'),
    mic: say('Selecciona tu micrófono', 'Select your microphone'),
    noise: say('Escuchando el ambiente', 'Listening to the room'),
    timing: say('Sigue el pulso del metrónomo', 'Follow the metronome clock'),
    instrument: say('Ajusta tu nivel', 'Find your playing level'),
    done: quick ? say('Prueba rápida', 'Quick soundcheck') : say('Preparación completa', 'Setup complete'),
  }
  const title =
    step === 'soft' || step === 'medium' || step === 'strong'
      ? instrument === 'claps'
        ? say('Da tres palmadas ' + (step === 'medium' ? 'medianas' : intensity), 'Clap 3 times: ' + intensity)
        : say('Toca 3 sonidos ' + intensity, 'Play 3 ' + intensity + ' sounds')
      : titles[step]
  const hints: Record<AudioMode, string> = {
    headphones: say('Micrófono y audífonos', 'Mic & headphones'),
    'speaker-safe': say('Micrófono con filtro', 'Mic with filtering'),
    midi: say('Entrada directa', 'Direct input'),
    playsense: say('Sensores Bluetooth', 'Bluetooth sensors'),
  }
  useEffect(() => {
    if (!midi || !micOpen) setMidiHeard(false)
    else if (props.inputLevel > 0) setMidiHeard(true)
  }, [midi, micOpen, props.inputLevel])
  const enable = async () => {
    setOpening(true)
    try {
      if (mic.muted && !digital) mic.onMute()
      else await onTestMic()
    } finally {
      setOpening(false)
    }
  }
  if (wizard.restoring)
    return (
      <div className={s.status} role="status">
        <Loader2 className="animate-spin" />
        {say('Preparando tu turno…', 'Preparing your turn…')}
      </div>
    )

  const pickInput = (
    <>
      {props.onInstrument && (
        <label className={s.field}>
          {say('Instrumento', 'Instrument')}
          <select
            aria-label={say('Seleccionar instrumento', 'Select instrument')}
            value={instrument}
            onChange={(event) => props.onInstrument?.(event.target.value)}
          >
            {ACOUSTIC_INSTRUMENTS.map((group) => (
              <optgroup key={group.group} label={group.group.split(' / ')[es ? 1 : 0]}>
                {group.items
                  .filter((item) => item[0] !== 'voice')
                  .map((item) => (
                    <option key={item[0]} value={item[0]}>
                      {item[es ? 1 : 2]}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>
      )}
      <div className={s.choices} role="group" aria-label={say('Entrada de audio', 'Audio input')}>
        {modes.map((id) => {
          const Icon = icons[id]
          return (
            <button
              type="button"
              className={s.choice}
              key={id}
              aria-pressed={mode === id}
              onClick={() => {
                if (id !== mode) {
                  wizard.restart()
                  onMode(id)
                }
              }}
            >
              <Icon />
              <strong>{t(BASE + '.modes.' + id)}</strong>
              <small>{hints[id]}</small>
            </button>
          )
        })}
      </div>
    </>
  )
  const input = (
    <div className={s.inline}>
      <label className={s.field}>
        {say('Entrada de audio', 'Audio input')}
        <select
          value={mic.selectedId}
          aria-label={say('Seleccionar micrófono', 'Select microphone')}
          onChange={(event) => {
            wizard.reset()
            void mic.onSelect(event.target.value)
          }}
        >
          <option value="">{say('Predeterminado del sistema', 'System default')}</option>
          {mic.devices
            .filter((d) => d.deviceId)
            .map((device, i) => (
              <option key={device.deviceId} value={device.deviceId}>
                {device.label || say('Micrófono ', 'Microphone ') + (i + 1)}
              </option>
            ))}
        </select>
      </label>
      {readyMic && (
        <button
          className={s.secondary}
          type="button"
          onClick={mic.onMute}
          aria-label={say('Silenciar micrófono', 'Mute microphone')}
        >
          <MicOff size={18} />
        </button>
      )}
    </div>
  )
  const enableButton = (
    <button className={s.primary} disabled={opening} type="button" onClick={enable}>
      <Mic size={18} />
      {say('Activar micrófono', 'Enable microphone')}
    </button>
  )
  const back = (
    <button className={s.link} type="button" onClick={wizard.goBack}>
      <ArrowLeft size={16} />
      {say('Atrás', 'Back')}
    </button>
  )
  const finish = (
    <button
      type="button"
      className={s.primary}
      disabled={!active || (!digital && clipped)}
      data-ready-start
      onClick={onStart}
    >
      {mode === 'playsense' ? say('Probar sensores', 'Test sensors') : startLabel}
      <ArrowRight size={18} />
    </button>
  )
  const actions = (
    <>
      {digital ? (
        mode === 'playsense' ? (
          bleConnected ? (
            finish
          ) : (
            <button className={s.primary} type="button" disabled={bleConnecting} onClick={props.onConnectBle}>
              <Bluetooth size={18} />
              {t(BASE + (bleConnecting ? '.playsenseConnecting' : '.playsenseConnect'))}
            </button>
          )
        ) : midiHeard && micOpen ? (
          finish
        ) : (
          !micOpen && (
            <button className={s.primary} type="button" disabled={opening} onClick={enable}>
              <Piano size={18} />
              {say('Conectar MIDI', 'Connect MIDI')}
            </button>
          )
        )
      ) : first ? (
        <button
          className={s.primary}
          type="button"
          disabled={!mode || opening}
          onClick={() => {
            wizard.reset()
            if (!readyMic) void enable()
          }}
        >
          {readyMic ? say('Confirmar sonido', 'Confirm Sound') : say('Activar micrófono', 'Enable microphone')}
          <ArrowRight size={17} />
        </button>
      ) : !readyMic ? (
        enableButton
      ) : step === 'mic' ? (
        <button className={s.primary} type="button" onClick={wizard.measure}>
          {say('Medir ambiente', 'Measure room noise')}
          <ArrowRight size={17} />
        </button>
      ) : step === 'timing' && !props.calibrating ? (
        <>
          {wizard.timingReviewed && (
            <button type="button" className={s.primary} onClick={wizard.next}>
              {say('Continuar al instrumento', 'Continue to Instrument')}
              <ArrowRight size={17} />
            </button>
          )}
          <button
            type="button"
            className={wizard.timingReviewed ? s.secondary : s.primary}
            onClick={wizard.startTiming}
          >
            <Timer size={18} />
            {say('Medir sincronización', 'Measure Timing')}
          </button>
        </>
      ) : step === 'instrument' ? (
        <button className={s.primary} type="button" onClick={wizard.test}>
          {instrument === 'claps'
            ? say('Probar palmadas', 'Test claps')
            : say('Probar instrumento', 'Test instrument')}
        </button>
      ) : step === 'done' ? (
        finish
      ) : null}
      {step === 'done' && (
        <button className={s.link} type="button" onClick={wizard.restart}>
          <RotateCcw size={15} />
          {say('Volver a calibrar', 'Recalibrate')}
        </button>
      )}
      {!first && step !== 'done' && !props.calibrating && back}
      {props.onWatchDemo && first && (
        <button type="button" className={s.link} onClick={props.onWatchDemo} data-ready-watch>
          {say('Volver a ver la demostración', 'Watch the demonstration again')}
        </button>
      )}
    </>
  )
  const steps = quick
    ? [say('Entrada guardada', 'Saved input'), say('Prueba rápida', 'Quick check')]
    : digital
      ? [say('Entrada', 'Input'), say('Conectar', 'Connect')]
      : [say('Sonido', 'Sound'), 'Mic', say('Pulso', 'Timing'), say('Nivel', 'Levels')]
  return (
    <div data-ready-check className="lx-ready">
      {loopback && (
        <LoopbackLatency
          getLiveAudioInput={mic.getLiveAudioInput}
          deviceLabel={props.deviceLabel || t(BASE + '.defaultMic')}
          onClose={() => setLoopback(false)}
        />
      )}
      {timing && (
        <TimingStage
          setup={props}
          onClose={(confirmed) => {
            wizard.reviewTiming(!!confirmed)
            setTiming(false)
          }}
        />
      )}
      <StudioPanel
        es={es}
        badge={name}
        steps={steps}
        step={quick ? 1 : digital ? Number(active) : guideColumn - 1}
        onClose={props.onCancelSetup}
        title={
          digital
            ? midi
              ? say('Conecta tu instrumento', 'Connect your instrument')
              : say('Conecta los sensores', 'Connect your sensors')
            : title
        }
        label={label}
        instrument={instrument}
        active={active}
        clipped={clipped}
        level={props.inputLevel}
        actions={actions}
        meter={
          digital ? (
            <div className={s.digital} data-active={active}>
              {midi ? <Piano /> : <Bluetooth />}
              {active
                ? midiHeard
                  ? say('Nota detectada', 'Note received')
                  : say('Conectado', 'Connected')
                : say('Sin conexión', 'Disconnected')}
            </div>
          ) : undefined
        }
      >
        {digital ? (
          <>
            {pickInput}
            {midi ? (
              <p role={props.micError ? 'alert' : 'status'}>
                {props.micError
                  ? props.micError
                  : micOpen
                    ? midiHeard
                      ? say('Se recibió una nota MIDI.', 'MIDI note received.')
                      : say('Toca una nota para comprobar la entrada.', 'Play one note to check the input.')
                    : t(BASE + '.midiHint')}
              </p>
            ) : (
              <p role={props.bleError ? 'alert' : 'status'}>
                {bleConnected
                  ? t(BASE + '.playsenseConnected')
                  : props.bleError
                    ? t(BASE + '.playsenseFailed')
                    : say(
                        'Enciende tus sensores y conéctalos por Bluetooth.',
                        'Turn on your sensors and connect via Bluetooth.',
                      )}
              </p>
            )}
          </>
        ) : (
          <div data-guide-column={guideColumn}>
            <aside
              className={s.guide}
              aria-label={say('Asistente de preparación', 'Setup guide')}
              data-status={guideState}
            >
              {step === 'sound' && (
                <>
                  {pickInput}
                  <p>
                    {mode === 'speaker-safe'
                      ? say(
                          'Mantén los altavoces lejos del micrófono.',
                          'Keep your speakers away from the microphone.',
                        )
                      : t(BASE + '.soundHint')}
                  </p>
                </>
              )}
              {step === 'mic' && (
                <>
                  {input}
                  <p>
                    {say(
                      'Guarda silencio durante 8 segundos para medir el ruido de fondo.',
                      'Stay quiet for 8 seconds while we measure the room.',
                    )}
                  </p>
                </>
              )}
              {step === 'noise' && (
                <>
                  <p>
                    {say('Espera en silencio', 'Keep still and quiet')} ·{' '}
                    {Math.max(0, Math.ceil(8 - wizard.elapsed))} s
                  </p>
                  <progress
                    className="w-full accent-primary"
                    aria-label={say('Medición de ambiente', 'Room measurement')}
                    value={wizard.elapsed}
                    max={8}
                  />
                </>
              )}
              {step === 'timing' && (
                <>
                  <p>
                    {say(
                      'Escucha cuatro clics y luego aplaude con cada pulso. Esta prueba no se califica.',
                      'Listen for four clicks, then clap on each beat. This check is ungraded.',
                    )}
                  </p>
                  {props.calibrating && (
                    <p role="status">
                      {props.calibrationVisual?.phase === 'count-in'
                        ? say('Escucha', 'Listen') + ' · ' + props.calibrationVisual.countInBeat + ' / 4'
                        : say('Aplaude', 'Clap') +
                          ' · ' +
                          props.calibrationBeat +
                          ' / ' +
                          props.totalCalibrationBeats}
                    </p>
                  )}
                  {wizard.timingReviewed && mic.timingResult && (
                    <p>
                      {say('Desfase observado', 'Observed offset')} {Math.round(mic.timingResult.latencyMs)} ms ·{' '}
                      {say('Variación', 'Variation')} {Math.round(mic.timingResult.iqrMs)} ms
                    </p>
                  )}
                  {mic.getLiveAudioInput && (
                    <button
                      className={s.link}
                      type="button"
                      disabled={props.calibrating || !readyMic}
                      onClick={() => setLoopback(true)}
                    >
                      <Timer size={16} />
                      {say('Prueba automática de sincronización', 'Automatic synchronization test')}
                    </button>
                  )}
                </>
              )}
              {step === 'instrument' && (
                <p>
                  {say(
                    'Empieza con tres sonidos suaves y separados. Después podrás medir la dinámica o practicar solo el ritmo.',
                    'Start with three soft, separate sounds. Then check dynamics or choose rhythm only.',
                  )}
                </p>
              )}
              {sampling && <Levels wizard={wizard} es={es} claps={instrument === 'claps'} intensity={intensity} />}
              {step === 'done' && (
                <>
                  {quick ? (
                    <>
                      {input}
                      <p>
                        {say(
                          'Recuperamos tu calibración. Toca una vez para comprobar la entrada.',
                          'Saved calibration restored. Play once to check the input.',
                        )}
                      </p>
                      <div className={s.status} role="status" data-ok={signal}>
                        {signal ? (
                          <>
                            <Check size={18} />
                            {say('Sonido detectado', 'Sound detected')}
                          </>
                        ) : (
                          say('Esperando sonido…', 'Listening for sound…')
                        )}
                      </div>
                    </>
                  ) : (
                    <p>
                      {wizard.rhythmOnly
                        ? say(
                            'Evaluaremos el ritmo. La dinámica queda sin calibrar.',
                            'Rhythm will be evaluated. The dynamics remain uncalibrated.',
                          )
                        : say(
                            'Ya medimos tus niveles suave, medio y fuerte.',
                            'Your soft, medium and strong levels are set.',
                          )}
                    </p>
                  )}
                  <div className={s.status} data-ok={wizard.saved}>
                    {wizard.saved ? (
                      <>
                        <Check size={16} />
                        {say('Calibración guardada en este navegador.', 'Calibration saved in this browser.')}
                      </>
                    ) : (
                      say('Esta calibración está activa en esta sesión.', 'Calibration is active for this session.')
                    )}
                  </div>
                </>
              )}
              {!first && !readyMic && !guideError && (
                <p role="status">
                  {opening
                    ? say('Abriendo entrada…', 'Opening input…')
                    : mic.muted
                      ? say('Micrófono silenciado.', 'Microphone muted.')
                      : say('Activa el micrófono para continuar.', 'Enable the microphone to continue.')}
                </p>
              )}
              {guideError && <p role="alert">{guideError}</p>}
            </aside>
          </div>
        )}
      </StudioPanel>
      {props.preview && (
        <details className="lx-preview">
          <summary className="cursor-pointer p-3 text-sm">
            {t(BASE + '.preview')} · {props.meta}
          </summary>
          <div className="lx-pv-staff">{props.preview}</div>
        </details>
      )}
    </div>
  )
}

function Levels({
  wizard: w,
  es,
  claps,
  intensity,
}: {
  wizard: ReturnType<typeof useMicSetupWizard>
  es: boolean
  claps: boolean
  intensity: string
}) {
  const say = (a: string, b: string) => (es ? a : b)
  return (
    <>
      <p>
        <strong>{intensity[0].toUpperCase() + intensity.slice(1)}</strong> ·{' '}
        {say(
          'Deja un segundo entre sonidos y mantén la misma distancia al micrófono.',
          'Leave one second between sounds. Keep the same distance from the mic.',
        )}
      </p>
      {w.referenceLevel != null && !w.lacksHeadroom && (
        <p>
          {say('Referencia', 'Reference')} {w.referenceLevel.toFixed(1)} dBFS · {say('Mínimo', 'Minimum target')}{' '}
          {(w.referenceLevel + 3).toFixed(1)} dBFS
        </p>
      )}
      <div className={s.hits} aria-label={w.hits.length + ' / 3'} data-status={w.guideState}>
        {[0, 1, 2].map((i) => (
          <span key={i} data-hit={i < w.hits.length}>
            {w.roundApproved ? <Check size={18} /> : i + 1}
            <small>{w.hits[i] != null ? w.hits[i].toFixed(1) + ' dBFS' : '—'}</small>
          </span>
        ))}
      </div>
      <p role="status">
        {w.roundApproved
          ? say('Ronda aprobada. Confirma para continuar.', 'Round approved. Confirm to continue.')
          : w.hits.length === 3
            ? say('Sonidos detectados, pendientes de validar.', 'Sounds detected, awaiting validation.')
            : say('Escuchando…', 'Listening…')}
      </p>
      <div className={s.inline}>
        <button
          type="button"
          className={s.primary}
          disabled={w.hits.length !== 3 || !w.readyMic}
          onClick={w.lacksHeadroom ? w.useComfortableLevel : w.confirmHits}
        >
          {w.lacksHeadroom
            ? say('Continuar solo con ritmo', 'Continue with rhythm only')
            : say('Confirmar', 'Confirm')}
        </button>
        <button
          type="button"
          className={s.secondary}
          aria-label={
            claps
              ? say('Repetir tres palmadas', 'Repeat three claps')
              : say('Repetir tres sonidos', 'Repeat three sounds')
          }
          onClick={w.repeat}
        >
          <RotateCcw size={16} />
          {say('Repetir', 'Repeat')}
        </button>
      </div>
      {w.step !== 'soft' && (
        <button type="button" className={s.link} onClick={w.test}>
          {say('Volver a medir suaves', 'Repeat soft round')}
        </button>
      )}
      {w.hits.length === 3 && !w.lacksHeadroom && (
        <button type="button" className={s.link} disabled={!w.readyMic} onClick={w.useComfortableLevel}>
          {say('Usar este nivel para ritmo', 'Use this level for rhythm')}
        </button>
      )}
    </>
  )
}
