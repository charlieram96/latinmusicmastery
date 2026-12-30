import { ACOUSTIC_INSTRUMENTS } from './mic-setup'
import type { Instrument } from '@/lib/play-sense/types'
import { availableInputModes, type AudioMode } from '@/lib/play-sense/input-modes'

export const instruments = ACOUSTIC_INSTRUMENTS.flatMap((group) => [...group.items])
export const instrumentName = (id: string, es: boolean) =>
  instruments.find((item) => item[0] === id)?.[es ? 1 : 2] ?? id

// Preserve the exact instrument in the saved profile. The level test only
// needs a detector family. Never change an exercise's authored instrument.
export function detectorFor(id: string): Instrument {
  switch (id) {
    case 'conga':
    case 'timbale':
    case 'bongo':
    case 'clave':
    case 'cowbell':
    case 'guiro':
    case 'bass':
    case 'piano':
    case 'tres':
    case 'cuatro':
    case 'trumpet':
    case 'flute':
    case 'violin':
      return id
    case 'acoustic-guitar':
    case 'electric-guitar':
    case 'ukulele':
      return 'guitar'
    case 'soprano-sax':
    case 'alto-sax':
    case 'tenor-sax':
    case 'baritone-sax':
      return 'saxophone'
    case 'horn':
    case 'trombone':
    case 'tuba':
      return 'trumpet'
    case 'clarinet':
    case 'oboe':
    case 'bassoon':
      return 'flute'
    case 'viola':
    case 'cello':
    case 'harp':
      return 'violin'
    case 'double-bass':
      return 'bass'
    case 'keyboard':
    case 'accordion':
    case 'vibraphone':
      return 'piano'
    default:
      return 'timbale'
  }
}
export function setupModes(id: string): AudioMode[] {
  const instrument = detectorFor(id)
  return availableInputModes(instrument).filter((mode) => mode !== 'playsense' || id === instrument)
}
export function setupInstrument(instrument: Instrument) {
  return instrument === 'guitar' ? 'acoustic-guitar' : instrument === 'saxophone' ? 'alto-sax' : instrument
}
