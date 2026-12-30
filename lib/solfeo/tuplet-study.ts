import type {BookAudio} from '@/components/solfeo/use-book-audio'
import type {ReadingBlock} from './course-tempo'

// In equivalence diagrams the first one or two figures explain the value.
// Only the actual group belongs to the measure and to the timed playback.
export function tupletStudy(block: ReadingBlock | undefined, index: number, source: BookAudio) {
  const row = block?.rows?.[index]
  const formula = block?.supplementId === 'source-sextuplets-20261008'
  if (!row?.events || !(row.durationEquivalence || formula)) return
  const skip = row.durationEquivalence ? 1 : row.events.length === 8 ? 2 : 0
  const notes = row.events.slice(skip)
  const events = source.events.slice(skip)
  if (!events.length || events.length !== notes.length) return
  const reference = skip ? row.events[0].dur : undefined
  const written = reference ? 4 / reference : 1
  const beats = written === 4 ? 4 : 2
  const rests = written === 1 ? [4] : written === .5 ? [8,4] : written === .25 ? [16,8,4] : []
  const beatSeconds = 60 / source.bpm
  const offset = events[0].start
  const audio: BookAudio = {
    ...source,
    duration: beats * beatSeconds,
    events: events.map(event=>({...event,start:event.start-offset})),
    pulses: Array.from({length:beats},(_,i)=>({start:i*beatSeconds,beat:i+1,beatsPerBar:beats,beatSeconds})),
  }
  const groups = (row.tupletGroups ?? []).map(g=>g.indices.map(n=>n-skip))
  const beams = (row.beams ?? []).map(g=>g.map(n=>n-skip))
  const levels = block?.sourceGeometry?.[index]?.beamLevels
  return {audio, reference, formula, notes, rests, groups, beams, levels, meter:beats+'/4'}
}
export type TupletStudy = NonNullable<ReturnType<typeof tupletStudy>>
