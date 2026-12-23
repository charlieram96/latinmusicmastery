import {readFileSync} from 'node:fs'
import {it,expect} from 'vitest'
import {gMajorPlate,comparisonPage,blockChord} from '../g-major-comparison'
import {bookAudioSections,bookAudioTimeline} from '@/lib/solfeo/book-audio-timeline'
import {lessonNote} from '@/lib/solfeo/notes'
import type {ManualPage} from '../manual-book-page'
it.each(['solfeo-course/book-audit/local-solfeo','solfeo-infantil-course/books/local-solfeo-kids'])('pairs the four-beat chords with the original arpeggios in %s',base=>{
 const book=JSON.parse(readFileSync('local-artifacts/'+base+'-m05-c20.json','utf8'))
 book.pages.forEach((page:ManualPage,i:number)=>{
  if(i!==2)expect(comparisonPage(page,true)).toBe(page)
  else{
   expect(comparisonPage(page,true).title).toContain('Acordes y arpegios')
   expect(comparisonPage(page,false).title).toContain('chords and arpeggios')
  }
 })
 const sections=bookAudioSections(book.vectors[gMajorPlate].audio,gMajorPlate)
 expect(sections).toHaveLength(2)
 sections.forEach((a,i)=>{
  const chord=blockChord(a,i===1)
  const expected=i?['D4','F#4','A4','C5']:['G3','B3','D4']
  expect(chord.events.map(e=>e.pitch)).toEqual(expected)
  expect(a.events).toHaveLength(7)
  expect(a.events[1].start).toBeGreaterThan(0)
  for(const bpm of [60,100]){
   const {precount,score,clicks}=bookAudioTimeline(chord,bpm)
   expect(precount).toBeCloseTo(240/bpm)
   expect(clicks).toHaveLength(8)
   for(const e of score.events){
    expect(e.start).toBe(0)
    expect(e.duration).toBeCloseTo(240/bpm)
    expect(e.frequency).toBe(lessonNote(e.pitch).frequency)
   }
  }
 })
})
