// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {it,expect,vi} from 'vitest'
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
import {RhythmDrawingInput,RhythmDrawingGridInput} from '../rhythm-drawing-input'
import {drawingGuides,drawingAnswer} from '@/lib/solfeo/rhythm-drawing'
import {moduleOneExam} from '@/lib/solfeo/module-one-assessment'
import {gradeQuestion,hasAnswer} from '@/lib/quiz/grading'
const drawings=moduleOneExam.filter(q=>(q.options as {presentation?:string})?.presentation?.startsWith('rhythm-drawing'))
it('grades selected strokes, fill and extra flags, and includes all alternatives',()=>{
 expect(moduleOneExam).toHaveLength(15);expect(drawings).toHaveLength(2)
 expect(drawingGuides(false).filter(g=>g.part==='flag')).toHaveLength(6)
 expect(drawingGuides(true)).toHaveLength(9)
 const whole=drawingGuides(true).find(g=>g.id==='whole-rest')!
 expect(whole.points.every(p=>p.y-whole.width/2===120)).toBe(true)
 expect(drawingGuides(true).some(g=>g.id==='half-rest')).toBe(false)
 for(const q of drawings){expect(gradeQuestion(q,q.correct_answer)).toBe(true);expect(hasAnswer(q,'')).toBe(false)}
 const answers=JSON.parse(drawings[0].correct_answer!);answers[2]=drawingAnswer(['head','stem','flag-1','flag-2','flag-3'],true);expect(gradeQuestion(drawings[0],JSON.stringify(answers))).toBe(false)
 expect(gradeQuestion(drawings[0],drawingAnswer(['head','stem','flag-1','flag-2'],false))).toBe(false)
 expect(gradeQuestion(drawings[1],drawingAnswer(['rest-stem','rest-flag-1','rest-flag-2'],false))).toBe(false)
})
it('accepts actual pointer tracing and center fill, but saves only on Finish',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true,DOMPoint:class{constructor(public x:number,public y:number){}matrixTransform(){return this}}})
 Object.defineProperties(SVGElement.prototype,{getScreenCTM:{configurable:true,value:()=>({inverse:()=>({})})},setPointerCapture:{configurable:true,value:vi.fn()}})
 const host=document.createElement('div'),root=createRoot(host),change=vi.fn()
 await act(async()=>root.render(<RhythmDrawingInput question={{...drawings[0],options:{presentation:'rhythm-drawing',rest:false,answerLabel:'Semicorchea'}}} answer="" isGraded={false} onChange={change}/>))
 const svg=host.querySelector('svg[role=group]')!
 const event=(type:string,x:number,y:number)=>{const e=new MouseEvent(type,{clientX:x,clientY:y,bubbles:true});Object.assign(e,{pointerId:1,pointerType:'touch'});svg.dispatchEvent(e)}
 for(const guide of drawingGuides(false).slice(0,4)){
  await act(async()=>event('pointerdown',guide.points[0].x,guide.points[0].y))
  for(let i=1;i<guide.points.length;i+=4)await act(async()=>event('pointermove',guide.points[i].x,guide.points[i].y))
  await act(async()=>event('pointermove',guide.points.at(-1)!.x,guide.points.at(-1)!.y))
  await act(async()=>event('pointerup',0,0))
 }
 await act(async()=>event('pointerdown',110,220))
 expect(change).not.toHaveBeenCalled()
 const finish=Array.from(host.querySelectorAll('button')).find(b=>b.textContent==='Terminar')!
 await act(async()=>finish.click())
 expect(change).toHaveBeenLastCalledWith(drawingAnswer(['head','stem','flag-1','flag-2'],true))
 expect(host.querySelectorAll('[data-drawing-staff] line')).toHaveLength(5)
 await act(async()=>root.unmount())
})

it('keeps four independent drawings and submits them together only when finished',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div'),root=createRoot(host),change=vi.fn()
 await act(async()=>root.render(<RhythmDrawingGridInput question={drawings[0]} answer="" isGraded={false} onChange={change}/>))
 const cells=Array.from(host.querySelectorAll('section'))
 expect(cells).toHaveLength(4);expect(host.querySelectorAll('[data-drawing-staff] line')).toHaveLength(20)
 const targets=[['Cabeza'],['Cabeza','Plica','Corchete 1','Corchete 2','Corchete 3','Rellenar/vaciar cabeza'],['Cabeza','Plica','Corchete 1','Corchete 2','Rellenar/vaciar cabeza'],['Cabeza','Plica','Rellenar/vaciar cabeza']]
 for(let i=0;i<4;i++)for(const label of targets[i])await act(async()=>Array.from(cells[i].querySelectorAll('button')).find(b=>b.textContent===label)!.click())
 expect(change).not.toHaveBeenCalled()
 await act(async()=>Array.from(host.querySelectorAll('button')).find(b=>b.textContent==='Terminar')!.click())
 expect(change).toHaveBeenLastCalledWith(drawings[0].correct_answer)
 await act(async()=>root.unmount())
})
