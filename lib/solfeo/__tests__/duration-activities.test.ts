import {it,expect} from 'vitest'
import {durationQuestions} from '../duration-activities'
import {gradeQuestion} from '@/lib/quiz/grading'
import {existsSync,readFileSync} from 'node:fs'
it('provides six unique bilingual quiz items with valid grading and local media',()=>{
 for(const es of [true,false]){
  const qs=durationQuestions(es)
  expect(qs).toHaveLength(6)
  expect(new Set(qs.map(q=>q.question)).size).toBe(6)
  for(const q of qs){
   const pairs=(q.options as {pairs?:{id:string;right:string}[]}).pairs
   const answer=pairs?Object.fromEntries(pairs.map(p=>[p.id,p.right])):q.correct_answer
   expect(gradeQuestion(q,answer)).toBe(true)
   expect(gradeQuestion(q,pairs?{}:'incorrect')).toBe(false)
   for(const file of [q.image_url,q.audio_url].filter(Boolean))expect(existsSync(`public${file}`)).toBe(true)
  }
 }
 const wav=readFileSync('public/local-course-assets/duration-subdivision-16.wav')
 expect(wav.toString('ascii',0,4)).toBe('RIFF')
 expect(wav.readUInt32LE(24)).toBe(22050)
 expect((wav.length-44)/2/22050).toBe(8.5)
})
