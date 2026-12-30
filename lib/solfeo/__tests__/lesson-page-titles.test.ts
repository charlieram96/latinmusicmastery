import {describe,it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
import {lessonPageOrder,lessonPageTitles} from '../lesson-page-titles'
import {moduleOneTeachingLessons} from '../module-one-assessment'
import en from '../book-en.json'
import search from '../course-search-index.json'
describe('shared lesson page navigation',()=>{
 it.each(['course/book-audit/local-solfeo-', 'infantil-course/books/local-solfeo-kids-'])('keeps the clef comparison in 9.2 and goes directly to two parts on 9.3 page 3 (%s)',prefix=>{
  const {pages,module,number}=JSON.parse(readFileSync('local-artifacts/solfeo-'+prefix+'m10-c03.json','utf8'))
  const titles:string[]=pages.map((p:{title:string})=>p.title)
  const menu=lessonPageTitles(titles,module,number,true)
  expect(menu).toHaveLength(7)
  expect(menu.slice(1,3)).toEqual(['La llave y el pulso común','Ocho compases · dos voces'])
  expect(menu).not.toContain('Do central en todas las claves')
  const entries=search['local-solfeo-kids-m10-c03']
  expect(entries.map(entry=>entry.es[0])).toEqual(titles)
  expect(entries.map(entry=>entry.en[0])).toEqual(titles.map(title=>(en as Record<string,string>)[title]))
  const previous=JSON.parse(readFileSync('local-artifacts/solfeo-'+prefix+'m10-c02.json','utf8'))
  expect(previous.pages[3].blocks).toContainEqual({type:'applied-clefs',kind:'reference'})
 })
 it.each(['course/book-audit/local-solfeo-', 'infantil-course/books/local-solfeo-kids-'])('opens 8.1 with measure repeats and keeps the rests together in 2.6 (%s)',prefix=>{
  const read=(id:string)=>JSON.parse(readFileSync('local-artifacts/solfeo-'+prefix+id+'.json','utf8'))
  const durations=read('m02-c05'), repeats=read('m09-c01')
  const titles=(book:typeof durations)=>lessonPageTitles(book.pages.map((p:{title:string})=>p.title),book.module,book.number,true)
  const title='Signos de repetición de compás'
  expect(titles(durations)).not.toContain(title)
  expect(titles(durations)[4]).toBe('Silencio de varios compases')
  expect(titles(repeats).slice(0,3)).toEqual(['Presentación',title,'¿Para qué sirven los signos de repetición?'])
  expect(titles(repeats).filter(t=>t===title)).toHaveLength(1)
  expect(repeats.pages[0].blocks).toContainEqual(expect.objectContaining({type:'measure-shorthand',kind:'repeat'}))
  expect((en as Record<string,string>)[title]).toBe('Measure repeat signs')
 })
 it('includes the cover, every authored page and conclusion without dropping duplicate titles',()=>{expect(lessonPageTitles(['A','B','B'],2,2,true)).toEqual(['Presentación','A','B','B','Cierre de la lección'])})
 it('matches special introductory page offsets in module one',()=>{expect(lessonPageTitles(['A'],1,2,true)[2]).toBe('A');expect(lessonPageTitles(['A'],1,3,true)[3]).toBe('A');expect(lessonPageTitles(['A'],1,5,true)[3]).toBe('A')})
 it('uses English labels with localized authored titles',()=>{expect(lessonPageTitles(['Notes'],3,1,false)).toEqual(['Introduction','Notes','Lesson conclusion'])})
 it.each(['classic','kids'])('teaches the clef stroke just after history in 1.3, in both languages (%s)',world=>{
  const pages=moduleOneTeachingLessons[2].pages.filter(p=>!p.world||p.world===world)
  const writing=pages.findIndex(p=>p.blocks.some(b=>b.type==='treble-writing'))
  const order=lessonPageOrder(pages.map(p=>p.title),1,3,true,writing)
  expect(order.map(p=>p.title)).toEqual(['Presentación','Historia de las claves','Así se escribe la clave de Sol','El nombre y la altura de las notas musicales','Clave de Sol y ubicación de las notas','Cierre de la lección'])
  expect(order.map(p=>p.contentIndex??p.kind)).toEqual(['cover','history',writing,'octave',0,'conclusion'])
  const english=pages.map(p=>(en as Record<string,string>)[p.title])
  expect(lessonPageTitles(english,1,3,false)).toEqual(['Introduction','History of clefs','How to write the treble clef','Note names and pitch','Treble clef and note positions','Lesson conclusion'])
 })
})
