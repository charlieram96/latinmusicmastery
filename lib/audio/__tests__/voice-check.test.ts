// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import type { TunerFrame } from '@/lib/tuner/pitch-tracker'
import { lessonNote } from '@/lib/solfeo/notes'
import { clearVoice, readVoiceProfile, voiceHold, voiceKey, voiceMatches } from '../voice-check'
import { setupInstrument, setupModes } from '../setup-instruments'

const hz = lessonNote('C4').frequency
const note: TunerFrame = { hz, midi: 60, cents: 0, clarity: 1, held: false, locked: true, justLocked: false }

describe('vocal soundcheck', () => {
  it('rejects silence, low signal, clipping and stale or unlocked readings', () => {
    expect(clearVoice(null, 0, 0, false)).toBe(false)
    expect(clearVoice(note, 0.02, 0.015, false)).toBe(false)
    expect(clearVoice(note, 0.25, 0, true)).toBe(false)
    expect(clearVoice({ ...note, held: true }, 0.25, 0, false)).toBe(false)
    expect(clearVoice({ ...note, locked: false }, 0.25, 0, false)).toBe(false)
    expect(clearVoice(note, 0.15, 0.01, false)).toBe(true)
  })
  it('compares the matched pitch with the requested register, independently of the nearest note', () => {
    for (const cents of [-1200, -31, -29, 0, 29, 31, 1200]) {
      expect(voiceMatches({ ...note, hz: hz * 2 ** (cents / 1200) }, hz, 0.15, 0.01, false)).toBe(
        Math.abs(cents) <= 30,
      )
    }
  })
  it('requires one continuous hold and never counts an interruption toward the duration', () => {
    const update = voiceHold()
    expect(update(true, 0, 800)).toBe(0)
    expect(update(true, 200, 800)).toBe(0.25)
    expect(update(false, 300, 800)).toBe(0)
    expect(update(true, 400, 800)).toBe(0)
    expect(update(true, 1300, 800)).toBe(0)
    for (let i = 1; i <= 4; i++) expect(update(true, 1300 + i * 200, 800)).toBe(i / 4)
  })
  it('scopes the microphone, note and floor to the current browser user and ignores damaged data', () => {
    const profile = {
      deviceId: 'usb',
      deviceLabel: 'Desk mic',
      note: 'A3',
      noise: 0.005,
      at: new Date().toISOString(),
    }
    const key = voiceKey('user-a')
    localStorage.setItem(key, JSON.stringify(profile))
    expect(readVoiceProfile('user-a')).toEqual(profile)
    expect(readVoiceProfile('user-b')).toBeNull()
    localStorage.setItem(key, JSON.stringify({ ...profile, note: 'Z3' }))
    expect(readVoiceProfile('user-a')).toBeNull()
    localStorage.removeItem(key)
  })
})

it('offers sensor and MIDI modes only for compatible instruments', () => {
  expect(setupModes('conga')).toContain('playsense')
  expect(setupModes('timbale')).toContain('playsense')
  for (const id of ['bongo', 'claps', 'shaker']) expect(setupModes(id)).toEqual(['headphones', 'speaker-safe'])
  for (const id of ['piano', 'guitar', 'saxophone'] as const)
    expect(setupModes(setupInstrument(id))).toEqual(['headphones', 'speaker-safe', 'midi'])
})
