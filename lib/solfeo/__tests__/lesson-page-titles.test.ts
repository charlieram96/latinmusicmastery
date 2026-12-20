import {describe,it,expect} from 'vitest'
import {lessonPageOrder,lessonPageTitles} from '../lesson-page-titles'
import {moduleOneTeachingLessons} from '../module-one-assessment'
import en from '../book-en.json'
describe('shared lesson page navigation',()=>{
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
