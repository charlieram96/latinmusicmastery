import {describe,it,expect} from 'vitest'
import {advanceTrace} from '../trace-guide'
import {mergePracticeQuestions,routinePages,transferredPracticeQuestions} from '../practice-policy'
import type {QuizQuestion} from '@/types/modules'
describe('guided practice policy',()=>{
 it('keeps questions and media in the quiz and removes exact duplicates',()=>{
  const q={id:'q',question:'¿Dónde?',question_es:'¿Dónde?',audio_url:'/note.mp3',options:{choices:[]}} as unknown as QuizQuestion
  const other={...q,id:'p',question:'¿Qué?',question_es:'¿Qué?'}
  expect(mergePracticeQuestions([q],[q,other])).toEqual([{...q,order_index:0},{...other,order_index:1}])
 })
 it('replaces written questions with a bilingual routine, retaining diagrams',()=>{
  const pages=[{title:'Práctica',blocks:[{type:'p',text:'¿Cuántas?'},{type:'diagram',vector:'original'}]}]
  const result=routinePages(pages,1,6,'en')
  expect(result[0].blocks[0].text).toContain('trace equivalent notes with your mouse or finger')
  expect(result[0].blocks[1].vector).toBe('original')
  expect(transferredPracticeQuestions(1,6,'es','class')).toHaveLength(3)
  expect(pages[0].blocks[0].text).toBe('¿Cuántas?')
 })
 it('accepts forward tracing, rejects excursions and shortcuts',()=>{
  const points=Array.from({length:200},(_,x)=>({x,y:0}))
  expect(advanceTrace(points,0,{x:12,y:2})).toBe(12)
  expect(advanceTrace(points,12,{x:14,y:30})).toBeNull()
  expect(advanceTrace(points,12,{x:100,y:0})).toBeNull()
  expect(advanceTrace(points,90,{x:20,y:0})).toBeNull()
 })
})
