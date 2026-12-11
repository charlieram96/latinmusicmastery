import {describe,it,expect} from 'vitest'
import {durationLanguage,assessmentDurationLanguage} from '../duration-language'
import {gradeQuestionScore} from '@/lib/quiz/grading'
import type {QuizQuestion} from '@/types/modules'
describe('musical duration wording',()=>{
 it('writes fractional duration choices in words',()=>{
  expect(durationLanguage('1,75','es',true)).toBe('un tiempo y medio más un cuarto de tiempo')
  expect(durationLanguage('1.5','en',true)).toBe('one and a half beats')
  expect(durationLanguage('3½ tiempos','es')).toBe('tres tiempos y medio')
  expect(durationLanguage('½ tiempo','es')).toBe('medio tiempo')
  expect(durationLanguage('Dura 0,25 tiempos.','es')).toBe('Dura un cuarto de tiempo.')
 })
 it('preserves meter, lesson numbering, pitches and unrelated numbers',()=>{
  const text='5.2 · 3/4, 6/8, Do4, 80 BPM; página 1.75'
  expect(durationLanguage(text,'es')).toBe(text)
 })
 it('changes choice labels without changing IDs or grading',()=>{
  const q={id:'q',question:'¿Cuánto dura una negra con doble puntillo?',question_type:'multiple_choice',options:{choices:[{id:'a',text:'1,75'},{id:'b',text:'1,5'}]},correct_answer:'a',explanation:'Dura 1,75 tiempos.'} as QuizQuestion
  const shown=assessmentDurationLanguage(q,'es')
  expect((shown.options as any).choices[0].text).toBe('un tiempo y medio más un cuarto de tiempo')
  expect(shown.correct_answer).toBe('a');expect(gradeQuestionScore(shown,'a')).toBe(1);expect(gradeQuestionScore(shown,'b')).toBe(0)
  expect((q.options as any).choices[0].text).toBe('1,75')
 })
})

it('covers triple dots, all bank decimal values and integer choices',()=>{
 expect(durationLanguage('1,875','es',true)).toBe('un tiempo y medio más un cuarto de tiempo más un octavo de tiempo')
 expect(durationLanguage('2','es',true)).toBe('dos')
 expect(durationLanguage('2 tiempos','es')).toBe('dos tiempos')
 for(const n of ['0','1','2','3','4','5','6','7','8','9','16','1.25','1.5','1.75','1.875','2.25','2.5']){
  expect(durationLanguage(n,'es',true)).not.toMatch(/\d/)
  expect(durationLanguage(n,'en',true)).not.toMatch(/\d/)
 }
})
