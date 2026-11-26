import {it,expect} from 'vitest'
import {readFileSync,existsSync} from 'node:fs'
import {moduleTwoExam} from '../module-two-assessment'
import {gradeQuestion} from '@/lib/quiz/grading'
it('covers module two with fifteen varied questions in either language',()=>{
 for(const locale of ['es','en']){
  const qs=moduleTwoExam(locale)
  expect(qs).toHaveLength(15)
  expect(new Set(qs.map(q=>q.id)).size).toBe(15)
  expect(new Set(qs.map(q=>q.question_type)).size).toBeGreaterThanOrEqual(5)
  expect(qs.filter(q=>(q.options as any)?.mode==='conduct')).toHaveLength(3)
  expect(qs.some(q=>(q.options as any)?.presentation==='rhythm-drawing')).toBe(true)
  for(const q of qs){expect(q.question).toBeTruthy();if(q.audio_url){expect(existsSync('public'+q.audio_url)).toBe(true);expect((q.options as any).metronome.bpm).toBeGreaterThan(0)}}
 }
})
it('grounds the 2.7 quiz in its authored example and keeps drawing answers gradable',()=>{
 const qs=JSON.parse(readFileSync('local-artifacts/solfeo-course/questions.json','utf8'))['local-solfeo-m02-c07-quiz']
 expect(qs).toHaveLength(8)
 for(const q of qs){if(q.audio_url)expect(q.audio_url).toContain('combinations-quiz/lesson-example-1');if(q.options?.presentation==='rhythm-drawing')expect(gradeQuestion(q,q.correct_answer)).toBe(true)}
})
