import {it,expect} from 'vitest'
import {existsSync,readFileSync} from 'node:fs'
import {courseQuestions} from '../course-assessment'
import {gradeQuestion} from '@/lib/quiz/grading'
import {intervalQuizAudio} from '../interval-quiz-audio'
const book=JSON.parse(readFileSync('local-artifacts/solfeo-course/book-audit/local-solfeo-m03-c10.json','utf8'))
it('provides fifteen independent, localized and gradable questions without the old reference models',()=>{
 expect(book.independentQuestions).toBe(true)
 expect(book.pages).toEqual([])
 expect(book.sourceExamBlocks).toBeUndefined()
 for(const locale of ['es','en']){
  const questions=courseQuestions(book,locale)
  expect(questions).toHaveLength(15)
  expect(new Set(questions.map(q=>q.id)).size).toBe(15)
  expect(questions.filter(q=>q.audio_url)).toHaveLength(6)
  expect(questions.filter(q=>q.image_url)).toHaveLength(8)
  for(const q of questions){
   expect(q.question).not.toMatch(/modelo [ABC]|model [ABC]/)
   expect(gradeQuestion(q,q.correct_answer)).toBe(true)
   expect(gradeQuestion(q,String((Number(q.correct_answer)+1)%4))).toBe(false)
   for(const asset of [q.image_url,q.audio_url])if(asset)expect(existsSync('public'+asset)).toBe(true)
  }
 }
})
it('uses four-beat notes and synchronized clicks in each independent audio model',()=>{
 for(const q of courseQuestions(book,'es').filter(q=>q.audio_url)){
  const clip=intervalQuizAudio(q.audio_url!)!
  expect(clip).not.toBeNull();expect(clip.bpm).toBe(80)
  expect(clip.beatTimes).toHaveLength(clip.mode==='together'?4:8)
  for(let i=1;i<clip.beatTimes.length;i++)expect(clip.beatTimes[i]-clip.beatTimes[i-1]).toBeCloseTo(.75)
  expect(clip.active(.14)).toBeNull()
  expect(clip.active(.15)).not.toBeNull()
  expect(clip.active(clip.mode==='together'?3.15:6.15)).toBeNull()
 }
})
