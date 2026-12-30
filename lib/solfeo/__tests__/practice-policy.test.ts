import {describe,it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
import {advanceTrace} from '../trace-guide'
import {mergePracticeQuestions,practicePages,routinePages,transferredPracticeQuestions} from '../practice-policy'
import type {QuizQuestion} from '@/types/modules'
describe('guided practice policy',()=>{
 it('keeps questions and media in the quiz and removes exact duplicates',()=>{
  const q={id:'q',question:'¿Dónde?',question_es:'¿Dónde?',audio_url:'/note.mp3',options:{choices:[]}} as unknown as QuizQuestion
  const other={...q,id:'p',question:'¿Qué?',question_es:'¿Qué?'}
  expect(mergePracticeQuestions([q],[q,other])).toEqual([{...q,order_index:0},{...other,order_index:1}])
 })
 it('keeps distinct audio cues and ignores the order of distractors',()=>{
  const choices=[{id:'0',text:'Do'},{id:'1',text:'Re'}]
  const q={question:'¿Qué nota suena?',correct_answer:'0',options:{choices,earCue:{pitches:['C4']}}} as unknown as QuizQuestion
  const reordered={...q,options:{choices:[...choices].reverse(),earCue:{pitches:['C4']}}}
  const higher={...q,options:{choices,earCue:{pitches:['C5']}}}
  expect(mergePracticeQuestions([q],[reordered,higher])).toEqual([{...q,order_index:0},{...higher,order_index:1}])
 })
 it('keeps the two shared articulation and phrasing scores only once, with both traces last',()=>{
  const scores:string[]=[]
  for(const id of ['local-solfeo-m08-c04','local-solfeo-m08-c05']){
   const book=JSON.parse(readFileSync('local-artifacts/solfeo-course/book-audit/'+id+'.json','utf8'))
   const pages=practicePages(book.practice,id,t=>t)
   expect(pages).toHaveLength(8)
   expect(practicePages(pages,id,t=>t)).toBe(pages)
   expect(pages[7].title).toMatch(/^Traza/)
   pages.slice(0,7).forEach((page,i)=>{
    expect(page.title).toContain('Rutina '+(i+1)+' ·')
    const diagrams=page.blocks.filter(b=>b.type==='diagram')
    expect(diagrams.length).toBeGreaterThan(0)
    scores.push(JSON.stringify(diagrams))
   })
  }
  expect(new Set(scores).size).toBe(14)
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
