import {describe,it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
import {lessonNote} from '../notes'
const book=JSON.parse(readFileSync('local-artifacts/solfeo-course/book-audit/local-solfeo-m03-c01.json','utf8'))
describe('3.1 tone and semitone content',()=>{
 it('keeps both C major directions with matching sound and diatonic markings',()=>{
  const ids=book.pages[0].blocks.map((b:any)=>b.vector)
  expect(ids).toContain('8eba3bb1a4ca3623');expect(ids).toContain('m03-c01-chromatic-descending')
  const v=book.vectors['m03-c01-chromatic-descending'];const midi=v.notes.map((n:any)=>lessonNote(n.pitch).midi)
  expect(midi).toEqual([72,71,69,67,65,64,62,60])
  expect(v.svg.match(/data-interval="semitone"/g)).toHaveLength(2)
  expect(v.svg.match(/data-interval="tone"/g)).toHaveLength(5)
  v.audio.events.forEach((e:any,i:number)=>{expect(e.pitch).toBe(v.notes[i].pitch);expect(e.frequency).toBeCloseTo(lessonNote(e.pitch).frequency)})
 })
 it('resolves every practice example with matching score and audio pitches',()=>{
  expect(book.practicePerTab).toBe(true);expect(book.practice).toHaveLength(3)
  for(const p of book.practice){const diagrams=p.blocks.filter((b:any)=>b.type==='diagram');expect(diagrams).toHaveLength(3)
   for(const d of diagrams){const v=book.vectors[d.vector];expect(v.kind).toBe('score');expect(v.notes).toHaveLength(2);v.audio.events.forEach((e:any,i:number)=>{expect(e.pitch).toBe(v.notes[i].pitch);expect(e.frequency).toBeCloseTo(lessonNote(e.pitch).frequency)});expect([1,2]).toContain(Math.abs(lessonNote(v.notes[0].pitch).midi-lessonNote(v.notes[1].pitch).midi))}
  }
 })
 it('provides ten varied bilingual questions and existing media',()=>{
  const questions=JSON.parse(readFileSync('local-artifacts/solfeo-course/questions.json','utf8'))['local-solfeo-m03-c01-quiz'];expect(questions).toHaveLength(10);expect(new Set(questions.map((q:any)=>q.question_type)).size).toBeGreaterThanOrEqual(5)
  for(const q of questions){expect(q.question_es).toBeTruthy();expect(q.question).toBeTruthy();for(const url of [q.audio_url,q.image_url])if(url)expect(readFileSync('public'+url).length).toBeGreaterThan(0)}
 })
})
