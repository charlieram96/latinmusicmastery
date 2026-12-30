import { centsBetween } from '@/lib/tuner/note-math'
import type { TunerFrame } from '@/lib/tuner/pitch-tracker'

export const voiceNotes = ['C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5']
export const pitchTolerance = 30
export interface VoiceProfile {
  deviceId: string
  deviceLabel: string
  note: string
  noise: number
  at: string
}
export const voiceKey = (userId: string) => 'lmm.voice.v1.' + encodeURIComponent(userId)
export function readVoiceProfile(userId: string): VoiceProfile | null {
  if (!userId) return null
  try {
    const row = JSON.parse(localStorage.getItem(voiceKey(userId)) || 'null')
    return row &&
      typeof row.deviceId === 'string' &&
      typeof row.deviceLabel === 'string' &&
      voiceNotes.includes(row.note) &&
      Number.isFinite(row.noise) &&
      row.noise >= 0 &&
      row.noise < 0.1 &&
      Number.isFinite(Date.parse(row.at))
      ? row
      : null
  } catch {
    return null
  }
}
export function clearVoice(frame: TunerFrame | null, rms: number, noise: number, clip: boolean) {
  return !!frame?.locked && !frame.held && !clip && rms > Math.max(0.001, noise * 2)
}
export function voiceMatches(frame: TunerFrame | null, target: number, rms: number, noise: number, clip: boolean) {
  return !!frame && clearVoice(frame, rms, noise, clip) && Math.abs(centsBetween(frame.hz, target)) <= pitchTolerance
}

// Reject an interrupted stream. A single stale frame cannot complete a hold.
export function voiceHold() {
  let start = -1,
    last = -1
  return (valid: boolean, time: number, duration: number) => {
    if (!valid || time - last > 200 || time < last) start = -1
    last = time
    if (!valid) return 0
    if (start < 0) start = time
    return Math.min(1, (time - start) / duration)
  }
}
