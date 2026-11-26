import {describe,it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
import {moduleTwoQuiz} from '../module-two-assessment'
const read=(p:string)=>JSON.parse(readFileSync(p,'utf8'))
const root='local-artifacts/'
describe('Combined conducting lesson',()=>{
 it('has one class in both course outlines and preserves the next destination',()=>{
  for(const [folder,prefix] of [['solfeo-course','local-solfeo-'],['solfeo-infantil-course','local-solfeo-kids-']]){
   const classes=read(root+folder+'/structure.json').sections[1].classes
   expect(classes.filter((c:{id:string})=>[6,8].some(n=>c.id===prefix+`m02-c0${n}`)).map((c:{id:string})=>c.id)).toEqual([prefix+'m02-c06'])
   expect(classes[6].id).toBe(prefix+'m02-c07');expect(classes[7].id).toBe(prefix+'m02-c09')
  }
 })
 it('keeps all source pages, practices, notation and audio in the combined book',()=>{
  const merged=read(root+'solfeo-course/book-audit/local-solfeo-m02-c06.json')
  const sources=[6,7,8].map(n=>read(root+'solfeo-course/revisions/2026-11-20/merge-conducting/local-artifacts__solfeo-course__book-audit__local-solfeo-m02-c06.json'.replace('c06.json',`c0${n}.json`)))
  const reading=read(root+'solfeo-course/book-audit/local-solfeo-m02-c07.json')
  expect(merged.pages).toHaveLength(4);expect(reading.pages).toHaveLength(7)
  expect([...merged.pages.slice(0,3),...reading.pages].map(p=>p.blocks.filter((b:{type:string})=>!b.type.startsWith('meter-conducting-')))).toEqual(sources.flatMap(b=>b.pages).map(p=>p.blocks))
  expect(reading.lessonOnly).toBe(true);expect(reading.pages.every((p:{title:string})=>!p.title.includes('LECCIÓN 21'))).toBe(true)
  expect(merged.practice).toHaveLength(sources.reduce((n,b)=>n+b.practice.length,0))
  for(const source of sources)for(const [id,vector] of Object.entries(source.vectors))expect(merged.vectors[id]).toEqual(vector)
  expect(merged.nextHref).toContain('m02-c04');expect(reading.nextHref).toContain('m02-c09')
 })
 it('includes quiz coverage of all three meters with unique IDs',()=>{
  for(const locale of ['es','en']){const quiz=moduleTwoQuiz(6,locale);expect(quiz).toHaveLength(6);expect(new Set(quiz.map(q=>q.id)).size).toBe(6);for(const meter of ['2/4','3/4','4/4'])expect(quiz.some(q=>q.question.includes(meter))).toBe(true)}
 })
})
