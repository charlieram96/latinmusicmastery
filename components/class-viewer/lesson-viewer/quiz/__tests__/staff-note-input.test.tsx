// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {it,expect,vi} from 'vitest'
import {readFileSync} from 'node:fs'
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
import {StaffNoteInput} from '../staff-note-input'
import {gradeQuestion} from '@/lib/quiz/grading'
it('requires pitch and duration, grades both and allows keyboard placement',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const question=JSON.parse(readFileSync('local-artifacts/solfeo-course/questions.json','utf8'))['local-solfeo-m02-c07-quiz'][2]
 const host=document.createElement('div'),root=createRoot(host),change=vi.fn()
 await act(async()=>root.render(<StaffNoteInput question={question} answer="" isGraded={false} onChange={change}/>))
 const button=(text:string)=>Array.from(host.querySelectorAll('button')).find(b=>b.textContent?.includes(text))!
 expect(button('Terminar').disabled).toBe(true)
 await act(async()=>button('Redonda').click())
 await act(async()=>host.querySelector('[aria-label="Posición 5"]')!.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true})))
 await act(async()=>button('Terminar').click())
 expect(change).toHaveBeenLastCalledWith('{"pitch":"G4","dur":1}')
 expect(gradeQuestion(question,change.mock.lastCall![0])).toBe(true)
 expect(gradeQuestion(question,'{"pitch":"F4","dur":1}')).toBe(false)
 expect(gradeQuestion(question,'{"pitch":"G4","dur":2}')).toBe(false)
 await act(async()=>root.unmount())
})
it('requires an articulation when requested and stores the written mark',async()=>{
 const {courseQuestions}=await import('@/lib/solfeo/course-assessment')
 const question=courseQuestions(JSON.parse(readFileSync('local-artifacts/solfeo-course/book-audit/local-solfeo-m08-c04.json','utf8')),'es').at(-1)!
 const host=document.createElement('div'),root=createRoot(host),change=vi.fn()
 await act(async()=>root.render(<StaffNoteInput question={question} answer="" isGraded={false} onChange={change}/>))
 const button=(text:string)=>Array.from(host.querySelectorAll('button')).find(b=>b.textContent?.includes(text))!
 await act(async()=>button('Negra').click());await act(async()=>host.querySelector('[aria-label="Posición 1"]')!.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true})))
 expect(button('Terminar').disabled).toBe(true)
 await act(async()=>button('Staccato').click());await act(async()=>button('Terminar').click())
 expect(change).toHaveBeenLastCalledWith('{"pitch":"C4","dur":4,"mark":"staccato"}')
 expect(gradeQuestion(question,change.mock.lastCall![0])).toBe(true)
 await act(async()=>root.unmount())
})
