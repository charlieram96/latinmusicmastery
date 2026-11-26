import {describe,it,expect} from 'vitest'
import {lessonPageTitles} from '../lesson-page-titles'
describe('shared lesson page navigation',()=>{
 it('includes the cover, every authored page and conclusion without dropping duplicate titles',()=>{expect(lessonPageTitles(['A','B','B'],2,2,true)).toEqual(['Presentación','A','B','B','Cierre de la lección'])})
 it('matches special introductory page offsets in module one',()=>{expect(lessonPageTitles(['A'],1,2,true)[2]).toBe('A');expect(lessonPageTitles(['A'],1,3,true)[3]).toBe('A');expect(lessonPageTitles(['A'],1,5,true)[3]).toBe('A')})
 it('uses English labels with localized authored titles',()=>{expect(lessonPageTitles(['Notes'],3,1,false)).toEqual(['Introduction','Notes','Lesson conclusion'])})
})
