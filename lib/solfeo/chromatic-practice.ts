import {lessonNote} from './notes'
import {staffStep} from './key-signature-routines'
import {accidental} from './symbol-tracing'

// One measure contains two half notes or four quarters. All four fragments
// follow the spelling of the ascending and descending scales on page two.
export const chromaticRounds = [
  {trace: true, beats: 2, pitches: ['F4','F#4','G4','G#4']},
  {trace: true, beats: 2, pitches: ['B4','Bb4','A4','Ab4']},
  {trace: false, beats: 2, pitches: ['C4','C#4','D4','D#4','E4','F4']},
  {trace: false, beats: 1, pitches: ['C5','B4','Bb4','A4','Ab4','G4','Gb4','F4']},
] as const

export function chromaticFragment(round: typeof chromaticRounds[number]) {
  const {trace,beats,pitches}=round
  const perBar=4/beats
  const spacing=trace?66:76
  const notes=pitches.map((pitch,index)=>{
    const sign=pitch.includes('#')?'sharp':pitch.includes('b')?'flat':null
    const x=80+(index+.5)*spacing
    const y=104-(staffStep(pitch)-staffStep('E4'))*6
    return {index,pitch,frequency:lessonNote(pitch).frequency,beats,x,y,sign}
  })
  const strokes=trace?notes.flatMap(n=>n.sign?accidental(n.sign,n.x-22,n.y):[]):[]
  const bars=Array.from({length:notes.length/perBar},(_,i)=>80+(i+1)*perBar*spacing)
  return {notes,strokes,bars,width:bars[bars.length-1]+18}
}
