import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { listeningExamples } from '../listening-examples'
import { lessonNote } from '../notes'
import { auditionCue } from '../vocal-audition'
import { performanceUrl } from '../vocal-playback'

const bars = [
  ['C4/2 D4/2', 'E4/2 D4/2', 'C4/2 C4/2', 'E4/2 C4/2'],
  ['C4/2 D4/4 E4/4', 'F4/4 E4/4 D4/2', 'C4/2 D4/4 C4/4', 'G4/2 E4/4 C4/4'],
  ['G4/4 A4/4 G4/2', 'C5/4 A4/4 F4/4 E4/4', 'D4/2 E4/4 F4/4', 'C4/4 C4/4 C4/2'],
]

it.each(['course/book-audit/local-solfeo-', 'infantil-course/books/local-solfeo-kids-'])(
  'keeps all three 2.6 combinations aligned with the staff and playback in %s', prefix => {
    const book = JSON.parse(readFileSync('local-artifacts/solfeo-' + prefix + 'm02-c05.json', 'utf8'))
    const block = book.pages[1].blocks.find((b: {kind: string}) => b.kind === 'score')
    const vector = book.vectors[block.vector]
    const examples = listeningExamples(vector, block.vector)
    expect(examples).toHaveLength(3)
    expect(vector.notes).toHaveLength(33)
    expect(vector.svg.match(/class="manual-note"/g)).toHaveLength(33)
    let index = 0
    examples.forEach(({ audio, crop }, i) => {
      const beat = 60 / audio.bpm
      expect(audio.pulses).toHaveLength(16)
      expect(audio.duration).toBeCloseTo(16 * beat)
      let position = 0
      const expected = bars[i].map(bar => bar.split(' ').map(spec => {
        const [pitch, value] = spec.split('/')
        const dur = Number(value)
        const event = audio.events[position++]
        expect(event.pitch).toBe(pitch)
        expect(event.frequency).toBeCloseTo(lessonNote(pitch).frequency)
        expect(event.duration).toBeCloseTo(beat * 4 / dur * .92)
        expect(event.visualIndex).toBe(index)
        const note = vector.notes[index++]
        expect(note).toMatchObject({pitch, dur})
        expect(note.y).toBeGreaterThan(crop!.top)
        expect(note.y).toBeLessThan(crop!.bottom)
        for (const singer of ['aurielle', 'liam'] as const) {
          expect(performanceUrl(audio, singer) ?? auditionCue(event, false, undefined, singer).url).toContain('/' + singer + '/')
        }
        return {pitch, dur}
      }))
      expect(block.rows[i].bars).toEqual(expected)
      expect(audio.events).toHaveLength(position)
      for (const bar of expected) expect(bar.reduce((sum, n) => sum + 4 / n.dur, 0)).toBe(4)
    })
  }
)
