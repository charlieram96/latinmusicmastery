// @vitest-environment jsdom
import React, { act, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import type { QuizQuestion } from '@/types/modules'
import { Recorder } from '../session'
import { QuizRunner } from '@/components/class-viewer/lesson-viewer/quiz-runner'

Object.assign(globalThis, { React, IS_REACT_ACT_ENVIRONMENT: true })
const { mode, complete } = vi.hoisted(() => ({ mode: { kids:false }, complete:vi.fn() }))
vi.mock('@/components/language-provider', () => ({ useTranslation: () => ({t:(key:string) => key}) }))
vi.mock('@/components/learning-mode/store', () => ({ useLearningMode: () => mode.kids ? 'kids' : 'classic' }))
vi.mock('@/components/class-viewer/lesson-viewer/lesson-progress-context', () => ({ useLessonActivity: () => complete }))
vi.mock('@/components/class-viewer/lesson-viewer/lesson-mode/lesson-frame', () => ({ useLessonFrame: () => null }))
vi.mock('@/hooks/use-quiz-engine', () => ({
  useQuizEngine: () => ({ state: { graded: { one:1, two:0.5 }, answers: {one:'private'} }, reset:vi.fn() }),
}))
vi.mock('@/components/class-viewer/lesson-viewer/quiz/focus-stage', () => ({
  FocusStage: ({onFinish}:{onFinish:()=>void}) => <button onClick={() => {onFinish();onFinish()}}>Finish</button>,
}))
vi.mock('@/components/class-viewer/lesson-viewer/quiz/results-screen', () => ({
  ResultsScreen: ({onRestart}:{onRestart:()=>void}) => <button onClick={onRestart}>Retry</button>,
}))
vi.mock('@/components/class-viewer/lesson-viewer/quiz/kids-quiz', () => ({
  KidsQuiz: ({onFinish}:{onFinish:(n:number)=>void}) => <button onClick={()=>onFinish(25)}>First answers</button>,
}))
vi.mock('@/components/class-viewer/lesson-viewer/quiz/exam-sheet', () => ({
  ExamSheet: ({onSubmit}:{onSubmit:(n:number)=>void}) => <button onClick={()=>onSubmit(80)}>Submit</button>,
}))

const questions = [{id:'one', order_index:1},{id:'two',order_index:2}] as QuizQuestion[]
function mount(sheet=false) {
  const host = document.createElement('div')
  const root = createRoot(host)
  const record = vi.fn()
  const render = () => act(() => root.render(<StrictMode><Recorder.Provider value={record}>
    <QuizRunner classItemId="test" questions={questions} settings={sheet ? {mode:'sheet'} : undefined}/>
  </Recorder.Provider></StrictMode>))
  render()
  expect(record).not.toHaveBeenCalled()
  return { record, render, click: () => act(() => host.querySelector('button')!.click()), done: () => act(() => root.unmount()) }
}
afterEach(() => { mode.kids=false; vi.clearAllMocks() })
it('records partial credit once per submission without storing answers, then allows a retry', () => {
  const quiz = mount()
  quiz.click()
  quiz.render()
  expect(complete).toHaveBeenCalledOnce()
  expect(quiz.record.mock.calls).toEqual([[{type:'score',kind:'questions',score:75}]])
  quiz.click()
  quiz.click()
  expect(quiz.record).toHaveBeenCalledTimes(2)
  quiz.done()
})
it('uses the kids first-answer evaluation even when corrections change the engine grade', () => {
  mode.kids=true
  const quiz=mount()
  quiz.click()
  expect(quiz.record.mock.calls).toEqual([[{type:'score',kind:'questions',score:25}]])
  quiz.done()
})
it('uses the submitted exam score without waiting for an engine rerender', () => {
  const quiz=mount(true)
  quiz.click()
  expect(quiz.record.mock.calls).toEqual([[{type:'score',kind:'questions',score:80}]])
  quiz.done()
})
