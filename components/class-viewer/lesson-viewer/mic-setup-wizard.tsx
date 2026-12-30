'use client'

import { createClient } from '@/lib/supabase/client'
import {
  acousticProfileKey,
  readAcousticProfile,
  saveAcousticProfile,
  type AcousticProfile,
} from '@/lib/audio/acoustic-profile'
import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react'
import { useTranslation } from '@/components/language-provider'
import { clapDetectionFloor, noiseReference } from '@/lib/audio/mic-setup'
import type { CalibrationData, OnsetEvent } from '@/lib/play-sense/types'
import type { ReadyCheckProps } from './ready-check'

export interface MicSetup {
  getLiveAudioInput?: () => import('@/lib/audio/live-audio-input').LiveAudioInput | null
  devices: MediaDeviceInfo[]
  selectedId: string
  muted: boolean
  onSelect: (id: string) => Promise<void>
  onMute: () => void
  onsets: OnsetEvent[]
  onFloor: (floor: number | null, sampling?: boolean) => void
  timingResult: CalibrationData | null
}
type Step = 'sound' | 'mic' | 'noise' | 'timing' | 'instrument' | 'soft' | 'medium' | 'strong' | 'done'
const ORDER: Step[] = ['sound', 'mic', 'noise', 'timing', 'instrument', 'soft', 'medium', 'strong', 'done']

export function useMicSetupWizard(props: ReadyCheckProps) {
  const { locale } = useTranslation()
  const es = locale === 'es'
  const say = useCallback((a: string, b: string) => (es ? a : b), [es])
  const [authResolved, setAuthResolved] = useState(false)
  const [profileChecked, setProfileChecked] = useState<string | null>(null)
  const [userId, setUserId] = useState<string | null>(null)
  const [restored, setRestored] = useState(false)
  const [saved, setSaved] = useState(false)
  useEffect(() => {
    let active = true
    const client = createClient()
    void client.auth
      .getSession()
      .then(({ data }) => {
        if (active) {
          setUserId(data.session?.user.id ?? null)
          setAuthResolved(true)
        }
      })
      .catch(() => {
        if (active) setAuthResolved(true)
      })
    const { data } = client.auth.onAuthStateChange((_event, session) => {
      if (active) {
        setUserId(session?.user.id ?? null)
        setAuthResolved(true)
      }
    })
    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])
  const [step, setStep] = useState<Step>('sound')
  const instrument = props.acousticInstrument ?? 'claps'
  const [elapsed, setElapsed] = useState(0)
  const [noise, setNoise] = useState<number | null>(null)
  const [hits, setHits] = useState<number[]>([])
  const [rhythmOnly, setRhythmOnly] = useState(false)
  const energies = useRef<number[]>([])
  const softEnergies = useRef<number[]>([])
  const [soft, setSoft] = useState<number[]>([])
  const [medium, setMedium] = useState<number[]>([])
  const [error, setError] = useState('')
  const [timingStarted, setTimingStarted] = useState(false)
  const [timingReviewed, setTimingReviewed] = useState(false)
  const [lastResult, setLastResult] = useState<string | null>(null)
  const samples = useRef<number[]>([])
  const input = useRef(props.inputLevel)
  useEffect(() => {
    input.current = props.inputLevel
  }, [props.inputLevel])
  const lastHit = useRef(-Infinity)
  const setup = props.micSetup
  const onFloor = setup?.onFloor
  const { forceFresh, onProfileRestored } = props
  const enabled = !!setup && props.audioMode !== 'playsense' && props.audioMode !== 'midi'
  const readyMic = !!setup && props.micOpen && !setup.muted
  const guideColumn = step === 'sound' ? 1 : ['mic', 'noise'].includes(step) ? 2 : step === 'timing' ? 3 : 4
  const sampling = step === 'soft' || step === 'medium' || step === 'strong'
  const reset = useCallback(() => {
    setRestored(false)
    setSaved(false)
    setTimingStarted(false)
    setMedium([])
    setRhythmOnly(false)
    setStep('mic')
    setNoise(null)
    setElapsed(0)
    setHits([])
    setSoft([])
    setError('')
    setTimingReviewed(false)
    setLastResult(null)
    onFloor?.(null)
  }, [onFloor])
  const profileKey =
    userId && setup && enabled && props.audioMode
      ? acousticProfileKey(userId, setup.selectedId || 'default', instrument, props.audioMode)
      : null
  const loadedKey = useRef<string | null>(null)
  const saveProfile = (profile: AcousticProfile) => {
    if (!profileKey) return
    const timing = setup?.timingResult
    try {
      saveAcousticProfile(profileKey, {
        ...profile,
        deviceLabel: props.deviceLabel ?? undefined,
        timing: timing ? { latencyMs: timing.latencyMs, iqrMs: timing.iqrMs } : undefined,
      })
      setSaved(true)
    } catch {
      setError(
        say(
          'Los ajustes solo estarán activos durante esta sesión.',
          'These settings will only last for this session.',
        ),
      )
    }
  }
  const [signal, setSignal] = useState(false)
  const heard =
    readyMic && restored && props.inputLevel > Math.max(0.002, (noise ?? 0) * 2) && (props.inputPeak ?? 0) < 0.999
  if (!signal && heard) setSignal(true)
  if (signal && (!restored || !readyMic)) setSignal(false)
  if (enabled && !readyMic && (sampling || step === 'noise')) {
    setHits([])
    setStep(sampling ? 'instrument' : 'mic')
    setError(
      say(
        'Prueba interrumpida. Activa el micrófono y repite la ronda.',
        'Test interrupted. Enable the microphone and repeat the round.',
      ),
    )
  }
  useEffect(() => {
    if (enabled && !sampling && step !== 'done') onFloor?.(null)
  }, [enabled, sampling, step, onFloor])
  // Read only on a live input transition. Recalibrating in place must
  // keep the previous profile on disk until the replacement is complete.
  const restoreInput = useEffectEvent((key: string) => {
    if (key === loadedKey.current) return
    if (loadedKey.current !== null && step !== 'sound') reset()
    loadedKey.current = key
    setProfileChecked(key)
    const profile = readAcousticProfile(key)
    if (!profile) return
    onFloor?.(profile.floor)
    setNoise(profile.noise)
    setTimingReviewed(true)
    setRhythmOnly(profile.mode === 'rhythm-only')
    setSoft(profile.soft ?? [])
    setMedium(profile.medium ?? [])
    setStep('done')
    setError('')
    setRestored(true)
    setSaved(true)
    onProfileRestored?.()
  })
  useEffect(() => {
    if (!forceFresh && readyMic && profileKey) restoreInput(profileKey)
  }, [profileKey, readyMic, forceFresh])
  useEffect(() => {
    if (!enabled || step !== 'noise') return
    if (!readyMic) return
    samples.current = []
    const timer = setInterval(() => {
      samples.current.push(input.current)
      setElapsed(samples.current.length / 10)
      if (samples.current.length >= 80) {
        clearInterval(timer)
        const floor = noiseReference(samples.current)
        if (floor >= 0.1) {
          setError(
            say(
              'Ruido alto: revisa la entrada o reduce el ruido y repite.',
              'High noise: check the input or reduce noise and repeat.',
            ),
          )
          setStep('mic')
          return
        }
        setNoise(floor)
        setStep('timing')
        setError('')
      }
    }, 100)
    return () => clearInterval(timer)
  }, [step, enabled, readyMic, say])
  const receiveHits = useEffectEvent((onsets: OnsetEvent[]) => {
    if (!enabled || !sampling || !readyMic || hits.length >= 3) return
    const incoming = onsets.filter((hit) => hit.timestamp > lastHit.current && Number.isFinite(hit.peak))
    if (!incoming.length) return
    const accepted: number[] = []
    for (const hit of incoming) {
      if (hit.timestamp - lastHit.current < 1) continue
      lastHit.current = hit.timestamp
      if ((hit.peak ?? 0) >= 0.999) {
        setError(
          say(
            'Pico al límite digital. Baja la ganancia o aléjate y repite.',
            'Digital limit reached. Lower input gain or move back and repeat.',
          ),
        )
        continue
      }
      if (
        noise != null &&
        (hit.rms ?? 0) < Math.max(0.0001, noise * 2) &&
        (hit.peak ?? 0) < Math.max(0.001, noise * 4)
      ) {
        setError(
          say(
            'El sonido apenas supera el ruido ambiente. Acércate un poco o reduce el ruido.',
            'Sound too close to room noise. Move a little closer or reduce noise.',
          ),
        )
        continue
      }
      if (hits.length + accepted.length >= 3) break
      energies.current.push(hit.energy)
      // Compare like-for-like RMS levels, subtracting measured room power.
      const netRms = Math.sqrt(Math.max(1e-16, (hit.rms ?? 0) ** 2 - (noise ?? 0) ** 2))
      accepted.push(20 * Math.log10(netRms))
    }
    if (accepted.length) {
      setHits((old) => [...old, ...accepted].slice(0, 3))
      setError('')
    }
  })
  useEffect(() => {
    if (setup?.onsets) receiveHits(setup.onsets)
  }, [setup?.onsets])
  const observeTiming = useEffectEvent(() => {
    if (timingStarted && props.calibrating) setLastResult('running')
    if (timingStarted && lastResult === 'running' && !props.calibrating) {
      if (props.calibrationError) {
        setTimingStarted(false)
        setError(props.calibrationError)
      } else if (setup?.timingResult) {
        setTimingStarted(false)
        setTimingReviewed(true)
        setLastResult('done')
      }
    }
  })
  useEffect(() => {
    observeTiming()
  }, [props.calibrating, props.calibrationError, setup?.timingResult])
  useEffect(() => {
    if (!enabled || !sampling || !readyMic || hits.length >= 3) return
    const timer = setTimeout(
      () =>
        setError(
          say(
            'No se completaron tres golpes claros. Revisa la distancia y repite; no necesitas saturar el micrófono.',
            'Three clear hits were not completed. Check your distance and retry.',
          ),
        ),
      20000,
    )
    return () => clearTimeout(timer)
  }, [enabled, sampling, readyMic, step, hits.length, say])
  const beginHits = (next: Step) => {
    energies.current = []
    setup?.onFloor?.(null, true)
    setHits([])
    setError('')
    lastHit.current = setup?.onsets.at(-1)?.timestamp ?? -Infinity
    setStep(next)
  }
  const median = (values: number[]) => [...values].sort((a, b) => a - b)[1] ?? 0
  const referenceLevel = step === 'medium' ? median(soft) : step === 'strong' ? median(medium) : null
  const ordered = [...hits].sort((a, b) => a - b)
  const difference = referenceLevel == null ? null : median(hits) - referenceLevel
  // Two +3 dB steps must fit below the -1 dBFS warning boundary.
  const lacksHeadroom =
    sampling &&
    (step === 'soft'
      ? hits.length === 3 && median(hits) > -7
      : step === 'medium'
        ? median(soft) > -7 || (hits.length === 3 && median(hits) > -4)
        : median(medium) > -4)
  const headroomMessage = say(
    'La entrada no deja margen para separar suave, medio y fuerte. No es un fallo de ritmo. Continúa solo con ritmo, o baja la ganancia de entrada y vuelve a medir suaves.',
    'The input leaves insufficient room for soft, medium and strong levels. This is not a rhythm error. Continue with rhythm only, or lower input gain and remeasure soft claps.',
  )
  const roundError =
    !sampling || hits.length !== 3
      ? ''
      : lacksHeadroom
        ? headroomMessage
        : Math.min(ordered[1] - ordered[0], ordered[2] - ordered[1]) > 6
          ? say(
              'Las intensidades son muy diferentes. Repite o usa este nivel para ritmo.',
              'These levels differ substantially. Retry or use this level for rhythm.',
            )
          : difference != null && difference < 3
            ? say(
                `Diferencia medida: ${difference.toFixed(1)} dB. Se necesitan +3 dB sobre la ronda anterior. Repite esta ronda o vuelve a medir las suaves.`,
                `Measured difference: ${difference.toFixed(1)} dB. At least 3 dB above the previous round is required. Retry this round or repeat the soft round.`,
              )
            : ''
  const roundApproved = sampling && hits.length === 3 && !roundError && !error
  const confirmHits = () => {
    if (hits.length !== 3 || !readyMic) return
    if (roundError) {
      setError(roundError)
      return
    }
    if (step === 'soft') {
      softEnergies.current = [...energies.current]
      setSoft(hits)
      beginHits('medium')
    } else if (step === 'medium') {
      setMedium(hits)
      beginHits('strong')
    } else {
      const floor = clapDetectionFloor(softEnergies.current)
      if (floor == null) return
      setup?.onFloor?.(floor)
      // Persist only on this browser; raw microphone audio is never stored.
      setError('')
      saveProfile({
        version: 3,
        noise: noise ?? 0,
        floor,
        mode: 'dynamics',
        soft,
        medium,
        strong: hits,
        at: new Date().toISOString(),
      })
      setRhythmOnly(false)
      setStep('done')
    }
  }
  const useComfortableLevel = () => {
    const floor = clapDetectionFloor(energies.current)
    if (hits.length !== 3 || !readyMic || floor == null) return
    setup?.onFloor?.(floor)
    setError('')
    saveProfile({ version: 3, noise: noise ?? 0, floor, mode: 'rhythm-only', at: new Date().toISOString() })
    setRhythmOnly(true)
    setStep('done')
  }
  const startTiming = () => {
    if (noise == null) {
      setStep('mic')
      return
    }
    setStep('timing')
    setTimingStarted(true)
    setTimingReviewed(false)
    setError('')
    props.onCalibrate()
  }
  const guideError =
    error ||
    roundError ||
    (!readyMic && step !== 'sound'
      ? props.micError
      : guideColumn === 3 && !timingReviewed
        ? props.calibrationError
        : null)
  const guideState = guideError
    ? 'error'
    : step === 'done' || (step === 'timing' && timingReviewed) || roundApproved
      ? 'done'
      : 'active'
  const restoring =
    !!props.onProfileRestored &&
    !props.forceFresh &&
    enabled &&
    !props.micError &&
    !setup?.muted &&
    (!authResolved ||
      (!!userId && !!props.audioMode && (!readyMic || (!!profileKey && profileChecked !== profileKey))))

  const goBack = () => {
    const previous = ORDER[Math.max(0, ORDER.indexOf(step) - 1)]
    if (['soft', 'medium', 'strong'].includes(previous)) beginHits(previous)
    else {
      setStep(previous)
      setHits([])
      setError('')
    }
  }
  const restart = () => {
    reset()
    setStep('sound')
  }
  const reviewTiming = (confirmed: boolean) => {
    setTimingReviewed(confirmed)
    setTimingStarted(false)
    setLastResult(null)
    setError('')
  }
  return {
    restoring,
    restored,
    saved,
    signal,
    step,
    readyMic,
    reset,
    restart,
    goBack,
    guideColumn,
    guideError,
    guideState,
    elapsed,
    startTiming,
    reviewTiming,
    timingReviewed,
    sampling,
    hits,
    roundApproved,
    referenceLevel,
    lacksHeadroom,
    rhythmOnly,
    confirmHits,
    useComfortableLevel,
    measure: () => {
      setError('')
      setElapsed(0)
      setStep('noise')
    },
    next: () => setStep('instrument'),
    test: () => {
      setSoft([])
      setMedium([])
      softEnergies.current = []
      beginHits('soft')
    },
    repeat: () => beginHits(step),
  }
}
