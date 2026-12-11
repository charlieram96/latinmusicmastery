import {readFileSync} from 'node:fs'
import {describe,expect,it} from 'vitest'
import {courseQuestions,type CourseQuestion} from '../course-assessment'
import {gradeQuestion,type Pair,type OrderItem} from '@/lib/quiz/grading'

const load=(file:string)=>JSON.parse(readFileSync(file,'utf8')) as {id:string;questions:CourseQuestion[]}
const classic=load('local-artifacts/solfeo-course/book-audit/local-solfeo-m09-c06.json')
const kids=load('local-artifacts/solfeo-infantil-course/books/local-solfeo-kids-m09-c06.json')

describe('module eight final exam',()=>{
 it('grades all twenty tasks in both languages and worlds',()=>{
  expect(classic.questions).toEqual(kids.questions)
  for(const locale of ['es','en']){
   const questions=courseQuestions(classic,locale)
   expect(questions).toHaveLength(20)
   expect(new Set(questions.map(q=>q.question_type)).size).toBe(5)
   for(const q of questions){
    const options=q.options as {pairs?:Pair[];items?:OrderItem[]}
    const correct=options.pairs?Object.fromEntries(options.pairs.map(p=>[p.id,p.right])):options.items?options.items.map(item=>item.id):q.correct_answer
    expect(gradeQuestion(q,correct)).toBe(true)
    expect(gradeQuestion(q,null)).toBe(false)
    if(q.image_url)expect(readFileSync('public'+q.image_url,'utf8')).toContain('<svg')
   }
  }
 })
 it('uses four distinct clips with complete two-beat measures at the authored tempo',()=>{
  const audio=classic.questions.filter(q=>q.audio_url)
  expect(new Set(audio.map(q=>q.audio_url)).size).toBe(4)
  for(const [index,q] of audio.entries()){
   const wav=readFileSync('public'+q.audio_url)
   const seconds=wav.readUInt32LE(40)/wav.readUInt32LE(28)
   expect(q.metronome).toEqual({bpm:80,beatsPerBar:2})
   expect(seconds).toBeCloseTo([4,5,1,1][index]*2*60/80)
  }
 })
})
