import {readFileSync} from 'node:fs'
import {it,expect} from 'vitest'
import {courseQuestions} from '../course-assessment'
import {assessmentDurationLanguage,durationLanguage} from '../duration-language'
import {gradeQuestionScore} from '@/lib/quiz/grading'
it('uses lesson-specific module-five banks without legacy pitch questions and preserves grading',()=>{
 for(const prefix of ['solfeo-course/book-audit/local-solfeo-','solfeo-infantil-course/books/local-solfeo-kids-'])for(const n of [2,3,4,5,6,7,8,9]){
  const book=JSON.parse(readFileSync(`local-artifacts/${prefix}m04-c${String(n).padStart(2,'0')}.json`,'utf8'))
  expect(book.replaceLegacyQuiz).toBe(true)
  if(n===9)expect(book.questions).toHaveLength(20)
  for(const locale of ['es','en'])for(const raw of courseQuestions(book,locale)){
   const q=assessmentDurationLanguage(raw,locale)
   expect(q.question).not.toMatch(/qué nota suena|tonos y semitonos|what note sounds/i)
   expect(gradeQuestionScore(q,q.correct_answer)).toBe(1)
   expect(gradeQuestionScore(q,'wrong')).toBe(0)
  }
 }
})
it('spells every bare numeric duration choice in the existing question banks',()=>{
 for(const folder of ['solfeo-course','solfeo-infantil-course']){
  const bank=JSON.parse(readFileSync(`local-artifacts/${folder}/questions.json`,'utf8'))
  for(const qs of Object.values(bank) as any[])for(const q of qs){
   if(!/tiempo|duraci[oó]n|dura\b|puntillo|negras?|corcheas?|beats?|duration|dotted|quarter note/i.test(q.question))continue
   for(const key of ['options','options_es'])for(const choice of q[key]?.choices??[]){
    if(/^\d+(?:[.,]\d+)?$/.test(choice.text))expect(durationLanguage(choice.text,key==='options_es'?'es':'en',true)).not.toMatch(/\d/)
   }
  }
 }
})
