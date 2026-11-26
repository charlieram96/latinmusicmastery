// @vitest-environment jsdom
import React,{act,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {it,expect,vi} from 'vitest'
import {moduleOneQuiz} from '@/lib/solfeo/module-one-assessment'
import {seedAnswers} from '@/lib/quiz/engine'
import {gradeQuestionScore,hasAnswer} from '@/lib/quiz/grading'
import {StaffSpacesInput} from '../staff-spaces-input'
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
vi.mock('@/components/learning-mode/store',()=>({useLearningMode:()=> 'kids'}))
it('renders space 4 above space 1 and grades Fa at the bottom correctly',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const q=moduleOneQuiz(3)[1],host=document.createElement('div'),root=createRoot(host)
 let value=seedAnswers([q])[q.id]
 expect(hasAnswer(q,value)).toBe(false)
 function Test(){const [answer,setAnswer]=useState(value);return <StaffSpacesInput question={q} answer={answer} isGraded={false} onChange={v=>{value=v;setAnswer(v)}}/>}
 await act(async()=>root.render(<Test/>))
 const spaces=()=>[...host.querySelectorAll<HTMLButtonElement>('button[aria-label^="Espacio"]')]
 expect(spaces().map(b=>b.getAttribute('aria-label')?.match(/Espacio (\d)/)?.[1])).toEqual(['4','3','2','1'])
 for(const [index,note] of ['Fa','La','Do','Mi'].entries()){
  await act(async()=>[...host.querySelectorAll<HTMLButtonElement>('button[aria-pressed]')].find(b=>b.textContent===note)!.click())
  await act(async()=>spaces().find(b=>b.getAttribute('aria-label')?.startsWith(`Espacio ${index+1}`))!.click())
 }
 expect(value).toEqual(['0','1','2','3']);expect(hasAnswer(q,value)).toBe(true);expect(gradeQuestionScore(q,value)).toBe(1)
 expect(gradeQuestionScore(q,['3','2','1','0'])).toBe(0)
 await act(async()=>root.unmount())
})
