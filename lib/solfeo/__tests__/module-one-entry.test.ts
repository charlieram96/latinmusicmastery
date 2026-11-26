import {expect,it} from 'vitest'
import source from '../module-one-book.json'
import {moduleOneTeachingLessons} from '../module-one-assessment'
it('keeps manual front matter separate from the first lesson without losing its interactive pages',()=>{
 expect(source.lessons[0].pages[0].blocks[0].type).toBe('manual-cover')
 expect(moduleOneTeachingLessons[0].pages).toEqual(source.lessons[0].pages.slice(3))
 expect(moduleOneTeachingLessons[0].pages.filter(p=>p.blocks.some(b=>b.type==='interactive'))).toHaveLength(4)
 expect(moduleOneTeachingLessons[0].practice).toEqual(source.lessons[0].practice)
 expect(moduleOneTeachingLessons[1].pages).toEqual(source.lessons[1].pages)
})
