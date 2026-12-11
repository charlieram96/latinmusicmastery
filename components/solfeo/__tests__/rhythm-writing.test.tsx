// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
vi.mock('@/components/learning-mode/store',()=>({useLearningMode:()=> 'classic'}))
vi.mock('../use-book-translation',()=>({useBookTranslation:()=>({t:(s:string)=>s,es:true})}))
vi.mock('@/components/solfeo-kids/first-garden',()=>({GardenFrame:({children}:{children:React.ReactNode})=>children}))
import {RhythmWriting,RHYTHM_GROUPS} from '../rhythm-writing-practice'
import {rhythmWritingStrokes} from '@/lib/solfeo/rhythm-writing'
import {moduleOneQuiz} from '@/lib/solfeo/module-one-assessment'
import {gradeQuestion} from '@/lib/quiz/grading'
import {bookQuestions} from '@/lib/solfeo/book-translation'
import type {MatchingPairsOptions} from '@/types/modules'
it('covers all nine values once and grades visual relationships in both languages',()=>{
 expect(RHYTHM_GROUPS.flat()).toEqual([0,1,2,3,4,5,6,7,8])
 for(const locale of ['es','en']){
  const questions=bookQuestions(moduleOneQuiz(5),locale).filter(q=>q.question_type==='matching_pairs')
  expect(questions).toHaveLength(2)
  expect(new Set(questions.map(q=>q.question)).size).toBe(2)
  const indices:number[]=[]
  for(const q of questions){const pairs=(q.options as MatchingPairsOptions).pairs
   indices.push(...pairs.map(p=>p.leftRhythm!))
   expect(pairs.every(p=>p.leftRhythm===p.rightRhythm)).toBe(true)
   const answers=Object.fromEntries(pairs.map(p=>[p.id,p.right]))
   expect(gradeQuestion(q,answers)).toBe(true)
   answers[pairs[0].id]=pairs[1].right
   expect(gradeQuestion(q,answers)).toBe(false)
   if(locale==='en')expect(q.question).toMatch(/^Connect/)
  }
  expect(indices).toEqual([0,1,2,3,4,5,6,7,8])
 }
})
it('uses one oval per notehead and one center line per stem and flag',()=>{
 for(let index=0;index<9;index++){
 const strokes=rhythmWritingStrokes(index,false,180,195)
 expect(strokes.filter(s=>s.part==='head')).toHaveLength(1)
 expect(strokes.filter(s=>s.part==='stem')).toHaveLength(index===0?0:1)
 expect(strokes.filter(s=>s.part==='flag')).toHaveLength(Math.max(0,index-2))
 expect(strokes[0].fill).toBe(index>=2)
 expect(strokes.every(s=>s.points.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)))).toBe(true)
 }
 expect(rhythmWritingStrokes(0,true,460,195)).toHaveLength(1)
 expect(rhythmWritingStrokes(1,true,460,435)).toHaveLength(1)
})
it('requires tracing both symbols, rejects off-guide touch, supports resuming, and resets',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true,DOMMatrix:class{},DOMPoint:class{constructor(public x:number,public y:number){}matrixTransform(){return this}}})
 Object.defineProperties(SVGElement.prototype,{
  getBBox:{configurable:true,value:()=>({x:0,y:0,width:100,height:100})},
  transform:{configurable:true,get:()=>({baseVal:{consolidate:()=>({matrix:{a:1,b:0}})}})},
  getTotalLength:{configurable:true,value:()=>100},getPointAtLength:{configurable:true,value:(n:number)=>({x:n,y:50})},
  getScreenCTM:{configurable:true,value:()=>({inverse:()=>({})})},setPointerCapture:{configurable:true,value:vi.fn()},
 })
 const host=document.createElement('div'),root=createRoot(host),complete=vi.fn()
 await act(async()=>root.render(<RhythmWriting routine={4} onComplete={complete}/>))
 const svg=host.querySelector('svg')!
 const event=(type:string,x:number,y:number)=>{const e=new MouseEvent(type,{clientX:x,clientY:y,bubbles:true});Object.assign(e,{pointerId:1,pointerType:'touch'});svg.dispatchEvent(e)}
 const guide=()=>svg.querySelector('polyline[stroke-width="11"]')!.getAttribute('points')!.split(' ').map(p=>p.split(',').map(Number))
 const next=()=>Array.from(host.querySelectorAll('button')).find(b=>b.textContent?.includes('Continuar'))!
 await act(async()=>next().click());expect(complete).toHaveBeenCalledTimes(0)
 await act(async()=>document.querySelector<HTMLElement>('[role="dialog"] button')?.click())
 let points=guide()
 await act(async()=>{event('pointerdown',...points[0] as [number,number]);event('pointermove',0,0)})
 expect(host.textContent).toContain('Vuelve al punto naranja')
 await act(async()=>next().click());expect(complete).toHaveBeenCalledTimes(0)
 await act(async()=>document.querySelector<HTMLElement>('[role="dialog"] button')?.click())
 let strokes=0
 while(svg.querySelector('polyline[stroke-width="11"]')&&strokes++<50){points=guide();await act(async()=>{event('pointerdown',...points[0] as [number,number]);for(const p of points)event('pointermove',...p as [number,number]);event('pointerup',...points.at(-1)! as [number,number])})}
 expect(strokes).toBeGreaterThan(2)
 expect(host.textContent).toContain('¡Rutina completada!')
 expect(next().disabled).toBe(false)
 await act(async()=>next().click());expect(complete).toHaveBeenCalledOnce()
 await act(async()=>Array.from(host.querySelectorAll('button')).find(b=>b.textContent==='Limpiar y repetir')!.click())
 await act(async()=>next().click());expect(complete).toHaveBeenCalledOnce()
 expect(svg.querySelector('polyline[stroke-width="11"]')).not.toBeNull()
 await act(async()=>root.unmount())
})
it('draws an equivalent group digitally without adding rests or duplicate noteheads',()=>{
 const host=document.createElement('div'),root=createRoot(host)
 act(()=>root.render(<RhythmWriting routine={0} sequence={[0,1,1]} instruction="1 redonda = 2 blancas" onComplete={()=>{}}/>))
 expect(host.textContent).toContain('1 redonda = 2 blancas')
 expect(host.textContent).not.toContain('Su silencio')
 expect(host.querySelectorAll('polyline[stroke="#a2aab0"]')).toHaveLength(5)
 expect(host.querySelector('svg')?.getAttribute('viewBox')).toBe('0 0 640 500')
 act(()=>root.unmount())
})
it('offers all nine standalone figures in two writing routines with full-height drawing space',async()=>{
 const {durationPractices,durationWritingGroups}=await import('../duration-practice')
 expect(durationWritingGroups.flat()).toEqual([0,1,2,3,4,5,6,7,8])
 for(const part of [2,3]){
  const host=document.createElement('div'),root=createRoot(host),Routine=durationPractices[part]
  act(()=>root.render(<Routine onComplete={()=>{}}/>))
  expect(host.textContent).toContain('Practica tu escritura musical')
  expect(host.textContent).not.toContain('Su silencio')
  expect(host.textContent).not.toContain('Comprobar respuesta')
  expect(host.querySelectorAll('[data-rhythm-glyph]')).toHaveLength(durationWritingGroups[part-2].length)
  expect(host.querySelector('svg')?.getAttribute('viewBox')).toBe(`0 0 640 ${durationWritingGroups[part-2].length*240+20}`)
  const strokes=host.querySelectorAll('polyline[stroke="#a2aab0"]')
  expect(strokes).toHaveLength(part===2?12:26)
  expect(new Set(Array.from(strokes).map(p=>p.getAttribute('points'))).size).toBe(strokes.length)
  act(()=>root.unmount())
 }
})
