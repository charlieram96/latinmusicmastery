import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { listeningExamples } from '../listening-examples'
import { bookAudioTimeline } from '../book-audio-timeline'
import { lessonNote } from '../notes'
import { auditionCue } from '../vocal-audition'
import { performanceUrl } from '../vocal-playback'

const melodies = [
  'C4 D4 E4 F4 G4 E4 D4 C4',
  'E4 G4 F4 D4 E4 F4 D4 C4',
  'F4 E4 G4 A4 F4 E4 D4 C4',
  'G4 E4 F4 A4 G4 F4 E4 C4',
]

it.each(['course/book-audit/local-solfeo-', 'infantil-course/books/local-solfeo-kids-'])(
  'presents four separate 4/4 half-note readings on page 2 of 2.6 in %s', prefix => {
    const book = JSON.parse(readFileSync('local-artifacts/solfeo-' + prefix + 'm02-c05.json', 'utf8'))
    const block = book.pages[0].blocks.find((b: {kind: string}) => b.kind === 'score')
    const vector = book.vectors[block.vector]
    const examples = listeningExamples(vector, block.vector)
    expect(examples).toHaveLength(4)
    expect(vector.svg.match(/class="manual-note"/g)).toHaveLength(32)
    examples.forEach(({ audio, crop }, i) => {
      const notes = melodies[i].split(' ').map(pitch => ({ pitch, dur: 2 }))
      const bars = [0, 2, 4, 6].map(start => notes.slice(start, start + 2))
      expect(block.rows[i]).toMatchObject({ meter: '4/4', bars, barStyles: {3: 'final'} })
      expect(audio.bpm).toBe(75)
      expect(audio.pulses).toHaveLength(16)
      expect(bookAudioTimeline(audio).precount).toBeCloseTo(3.2)
      expect(audio.duration).toBeCloseTo(12.8)
      expect(audio.events).toHaveLength(8)
      audio.events.forEach((event, j) => {
        expect(event.start).toBeCloseTo(1.6 * j)
        expect(event.pitch).toBe(notes[j].pitch)
        expect(event.frequency).toBeCloseTo(lessonNote(event.pitch).frequency)
        expect(event.visualIndex).toBe(i * 8 + j)
        const head = vector.notes[event.visualIndex]
        expect(head).toMatchObject(notes[j])
        expect(head.y).toBeGreaterThan(crop!.top)
        expect(head.y).toBeLessThan(crop!.bottom)
        for (const singer of ['aurielle', 'liam'] as const) {
          expect(performanceUrl(audio, singer) ?? auditionCue(event, false, undefined, singer).url).toContain('/' + singer + '/')
        }
      })
    })
  }
)
