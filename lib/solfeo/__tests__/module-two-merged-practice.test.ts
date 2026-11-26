import {describe,it,expect} from 'vitest'
import {readFileSync,existsSync} from 'node:fs'
import {moduleTwoQuiz} from '../module-two-assessment'
const read=(p:string)=>JSON.parse(readFileSync(p,'utf8'))
describe('module two practice transfer',()=>{
 for(const [root,prefix,folder] of [['solfeo-course','local-solfeo','book-audit'],['solfeo-infantil-course','local-solfeo-kids','books']]){
  it(`keeps practice assets and direct exam navigation in ${root}`,()=>{
   const base=`local-artifacts/${root}`
   const classes=read(`${base}/structure.json`).sections.flatMap((s:any)=>s.classes)
   const index=classes.findIndex((c:any)=>c.id===`${prefix}-m02-c07`)
   expect(classes[index+1].id).toBe(`${prefix}-m02-c10`)
   expect(classes.some((c:any)=>c.id===`${prefix}-m02-c09`)).toBe(false)
   expect(classes[index].items.map((i:any)=>i.item_type)).toEqual(['VIDEO','EXERCISE','QUIZ'])
   const book=read(`${base}/${folder}/${prefix}-m02-c07.json`)
   expect(book.lessonOnly).toBe(false)
   expect(book.practice).toHaveLength(3)
   for(const page of book.practice)for(const block of page.blocks)if(block.vector)expect(book.vectors[block.vector]).toBeDefined()
   expect(book.nextHref).toContain('m02-c10')
   expect(existsSync(`${base}/${folder}/${prefix}-m02-c09.json`)).toBe(false)
  })
 }
 it('retains the metric equivalence quiz in both languages',()=>{
  for(const locale of ['es','en'])expect(moduleTwoQuiz(7,locale).map(q=>q.question)).toEqual(moduleTwoQuiz(9,locale).map(q=>q.question))
 })
})
it('provides varied authored questions and timed listening prompts',()=>{
 const questions=read('local-artifacts/solfeo-course/questions.json')['local-solfeo-m02-c07-quiz']
 expect(questions).toHaveLength(8)
 expect(questions.filter((q:any)=>q.question_type==='ordering_sequence')).toHaveLength(1)
 expect(questions.filter((q:any)=>q.options?.presentation==='rhythm-drawing')).toHaveLength(1)
 for(const q of questions.filter((q:any)=>q.audio_url)){
  expect(q.options.metronome.bpm).toBe(100)
  expect(existsSync('public'+q.audio_url)).toBe(true)
 }
})
