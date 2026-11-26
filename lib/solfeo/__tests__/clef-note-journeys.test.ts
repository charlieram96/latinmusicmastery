import {it,expect} from 'vitest'
import {CLEF_NOTE_JOURNEYS} from '../clef-note-journeys'
import {lessonNote} from '../notes'
it('ascends and descends from G4, then covers C4–C5 with correct line/space geometry',()=>{
 expect(CLEF_NOTE_JOURNEYS.map(r=>r.notes.map(n=>n[0]))).toEqual([
 ['G4','A4','B4','C5','D5','E5','F5'],['G4','F4','E4','D4','C4'],['C4','D4','E4','F4','G4','A4','B4','C5']])
 const positions:Record<string,number>={C4:140,D4:132,E4:124,F4:116,G4:108,A4:100,B4:92,C5:84,D5:76,E5:68,F5:60}
 CLEF_NOTE_JOURNEYS.forEach((row,index)=>{
  row.notes.forEach(([pitch,,step])=>expect(124-step*8).toBe(positions[pitch]))
  const midi=row.notes.map(([pitch])=>lessonNote(pitch).midi)
  for(let i=1;i<midi.length;i++)expect(Math.sign(midi[i]-midi[i-1])).toBe(index===1?-1:1)
 })
 expect(lessonNote('C5').frequency/lessonNote('C4').frequency).toBeCloseTo(2)
})
