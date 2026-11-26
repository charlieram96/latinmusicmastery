// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {it,expect,vi} from 'vitest'
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
import {StaffDrawingInput} from '../staff-drawing-input'
import {gradeQuestion} from '@/lib/quiz/grading'
import type {QuizQuestion} from '@/types/modules'
it('traces five separate lines by pointer, requires Finish, and rejects a sixth line',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true,DOMPoint:class{constructor(public x:number,public y:number){}matrixTransform(){return this}}})
 Object.defineProperties(SVGElement.prototype,{getScreenCTM:{configurable:true,value:()=>({inverse:()=>({})})},setPointerCapture:{configurable:true,value:vi.fn()}})
 const host=document.createElement('div'),root=createRoot(host),change=vi.fn()
 const question={id:'staff',question_type:'text_answer',correct_answer:'5',options:{presentation:'staff-drawing',answerLabel:'Cinco líneas'}} as QuizQuestion
 await act(async()=>root.render(<StaffDrawingInput question={question} answer="" isGraded={false} onChange={change}/>))
 const svg=host.querySelector('svg')!
 const event=(type:string,x:number,y:number)=>svg.dispatchEvent(new MouseEvent(type,{bubbles:true,clientX:x,clientY:y}))
 for(let n=0;n<5;n++){
  await act(async()=>event('pointerdown',30,40+n*30))
  for(let x=40;x<=370;x+=10)await act(async()=>event('pointermove',x,40+n*30))
  await act(async()=>event('pointerup',370,40+n*30))
 }
 expect(change).not.toHaveBeenCalled()
 const button=(name:string)=>Array.from(host.querySelectorAll('button')).find(b=>b.textContent===name)!
 await act(async()=>button('Terminar').click());expect(change).toHaveBeenLastCalledWith('5');expect(gradeQuestion(question,'5')).toBe(true)
 await act(async()=>button('Añadir línea con teclado').click());await act(async()=>button('Terminar').click());expect(change).toHaveBeenLastCalledWith('6');expect(gradeQuestion(question,'6')).toBe(false)
 await act(async()=>root.unmount())
})
