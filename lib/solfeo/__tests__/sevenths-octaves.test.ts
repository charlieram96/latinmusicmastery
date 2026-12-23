import {readFileSync} from 'node:fs'
import {expect,it} from 'vitest'
import {lessonNote} from '../notes'
import {hasVocalLesson,performanceUrl} from '../vocal-playback'
import {bookText} from '../book-translation'

for(const base of ['solfeo-course/book-audit/local-solfeo','solfeo-infantil-course/books/local-solfeo-kids']){
 it('keeps the two sevenths and the octave on separate opening pages in '+base,()=>{
  for(const [id,labels,pitches] of [
   ['09',['Séptimas · Séptima menor · 5 tonos','Séptimas · Séptima mayor · 5 tonos y 1 semitono'],['C4','Bb4','C4','B4']],
   ['16',['Octavas · Octava justa · 6 tonos'],['C4','C5']],
  ] as const){
   const book=JSON.parse(readFileSync(`local-artifacts/${base}-m03-c${id}.json`,'utf8'))
   const page=book.pages[0]
   expect(page.title).toBe(book.title)
   expect(bookText(page.title,'en')).toBe(id==='09'?'3.11 · Intervals of a seventh':'3.12 · Intervals of an octave')
   const block=page.blocks.find((b:{kind:string})=>b.kind==='interval-walks')
   const vector=book.vectors[block.vector]
   expect(block.cards.map((c:{title:string})=>c.title)).toEqual(labels)
   expect(vector.svg.match(/class="manual-note"/g)).toHaveLength(pitches.length)
   expect(vector.svg).not.toContain(id==='09'?'Octava':'Séptima')
   labels.forEach((label,i)=>{
    expect(vector.svg).toContain(label)
    expect(bookText(label,'en')).not.toBe(label)
    const card=block.cards[i]
    expect(card.semitones).toBe(lessonNote(pitches[2*i+1]).midi-lessonNote(pitches[2*i]).midi)
    expect(card.path).toHaveLength(card.semitones+1)
   })
   expect(vector.audio.pulses).toHaveLength(pitches.length*4)
   expect(vector.audio.events).toHaveLength(pitches.length)
   pitches.forEach((pitch,i)=>{
    expect(vector.notes[i].pitch).toBe(pitch)
    expect(vector.notes[i].y).toBeGreaterThan(0)
    expect(vector.notes[i].y).toBeLessThan(vector.height)
    expect(vector.audio.events[i]).toMatchObject({pitch,visualIndex:i})
    expect(vector.audio.events[i].frequency).toBeCloseTo(lessonNote(pitch).frequency)
    expect(vector.svg).toContain('--note-order:'+i+'"')
   })
   expect(hasVocalLesson(book.id)).toBe(true)
   for(const singer of ['liam','aurielle'] as const)expect(performanceUrl(vector.audio,singer)).toContain('/'+singer+'/')
  }
 })
}
