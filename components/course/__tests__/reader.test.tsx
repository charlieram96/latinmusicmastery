// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { getTranslation } from '@/lib/i18n'
import type { QuizQuestion } from '@/types/modules'
import { QuizRunner } from '@/components/class-viewer/lesson-viewer/quiz-runner'
import { BookCover } from '@/components/solfeo/book-cover'
import { Recorder } from '@/components/learning-progress/session'

vi.mock('@/components/language-provider', () => ({
  useTranslation: () => ({ locale: 'en', t: (key:string, params?:Record<string,string|number>) => getTranslation('en',key,params) }),
}))
vi.mock('@/lib/quiz/sounds', () => ({playCue:vi.fn()}))
vi.mock('@/hooks/use-quiz-prefs', () => ({useQuizPrefs:()=>[{sound:false},vi.fn()]}))
vi.mock('@/hooks/use-container-width', () => ({useContainerWidth:()=>[() => {},260]}))
vi.mock('@/app/actions/progress', () => ({markClassItemComplete:vi.fn()}))

let root: Root
let host: HTMLDivElement
beforeEach(() => {
  Object.assign(globalThis,{IS_REACT_ACT_ENVIRONMENT:true})
  host=document.createElement('div')
  document.body.appendChild(host)
  root=createRoot(host)
})
afterEach(() => {act(()=>root.unmount());host.remove()})
const button = (label:string) => [...host.querySelectorAll('button')].find(el=>el.textContent?.includes(label))!
const click = (label:string) => act(()=>button(label).click())

it('uses real page counts, omits unavailable sections, and starts via the original handler',()=>{
  const start=vi.fn()
  act(()=>root.render(<BookCover es title="Notas" moduleNumber={1} number="1.1" octave pages={7} exercises={4} quiz onStart={start}/>))
  expect([...host.querySelectorAll('dd')].map(el=>el.textContent)).toEqual(['7','4','1'])
  expect(host.querySelectorAll('figure svg text')).toHaveLength(23)
  click('Empezar lección')
  expect(start).toHaveBeenCalledOnce()
  act(()=>root.render(<BookCover es={false} title="Rhythm" moduleNumber={2} number="2.2" octave={false} pages={3} exercises={0} quiz={false} onStart={start}/>))
  expect(host.querySelectorAll('dd')).toHaveLength(1)
  expect(host.querySelector('dd')?.textContent).toBe('3')
  expect(button('Start lesson')).toBeTruthy()
})

it('preserves incomplete answers, grading, review, recording and retry in the reader',()=>{
  const questions=['first','second'].map((id,i)=>({
    id,question:id,order_index:i,question_type:'true_false',correct_answer:'true',explanation:'Explanation '+id,
  })) as QuizQuestion[]
  const record=vi.fn()
  act(()=>root.render(<Recorder.Provider value={record}>
    <QuizRunner courseBook classItemId="reader-test" questions={questions} nextHref="/next"/>
  </Recorder.Provider>))
  expect(button('Check').disabled).toBe(true)
  expect(host.querySelector('details')?.open).toBe(true)
  click('False')
  expect(host.querySelector('[data-answer-state=selected]')).toBeTruthy()
  click('second')
  click('first')
  expect(button('False').getAttribute('aria-checked')).toBe('true')
  click('Check')
  expect(host.querySelector('[data-answer-state=wrong]')).toBeTruthy()
  expect(host.querySelector('[role=status]')?.textContent).toContain('Explanation first')
  click('Continue')
  click('True')
  click('Check')
  expect(host.querySelector('[data-answer-state=correct]')).toBeTruthy()
  click('Continue')
  expect(record).not.toHaveBeenCalled()
  click('Review answers')
  expect(host.querySelector('[data-question-review-map]')).toBeTruthy()
  click('View grade')
  expect(record).toHaveBeenCalledWith({type:'score',kind:'questions',score:50})
  expect(host.querySelector('.cf-summary')).toBeTruthy()
  expect(host.querySelector('.cf-results-bar a')?.getAttribute('href')).toBe('/next')
  click('Try again')
  expect(button('Check').disabled).toBe(true)
  expect(record).toHaveBeenCalledOnce()
})
