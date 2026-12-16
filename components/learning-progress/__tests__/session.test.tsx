// @vitest-environment jsdom
import React, { StrictMode, act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { beforeEach, afterEach, expect, it, vi } from 'vitest'
import { SOLFEO_ID } from '@/lib/solfeo/hybrid'
import { createLearningStore } from '@/lib/courses/learning-store'
import { observeFocus } from '@/lib/courses/focus-clock'
import { LearningProgressProvider, LearningSession, useJournal, useRecorder } from '../session'

Object.assign(globalThis,{ React, IS_REACT_ACT_ENVIRONMENT:true })
const position = { course: SOLFEO_ID, lesson:'test', title:'Lesson', items:['lesson','quiz'],current:'quiz', pages: 3 }
let root:Root, host:HTMLElement
beforeEach(() => {
  const entries = new Map<string,string>()
  vi.stubGlobal('localStorage', {
    get length() { return entries.size },
    key: (i: number) => [...entries.keys()][i] ?? null,
    getItem: (key:string) => entries.get(key) ?? null,
    setItem: (key:string, value:string) => entries.set(key,value),
    removeItem: (key:string) => entries.delete(key),
  })
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 2, 2, 12))
  vi.spyOn(document,'hasFocus').mockReturnValue(true)
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function Probe() {
  const record = useRecorder()
  const { records } = useJournal()
  const state = Object.values(records)[0]
  return <button onClick={() => record?.({type:'score', kind:'questions', score:70})}>{state?.results[0]?.count ?? 0}</button>
}
function render(user?:string, preview=false) {
  const child = <LearningSession position={preview ? null : position}><Probe/></LearningSession>
  act(() => root.render(<StrictMode>{user ? <LearningProgressProvider userId={user} key={user}>{child}</LearningProgressProvider> : child}</StrictMode>))
}
const submit = () => act(() => host.querySelector('button')!.click())

it('isolates accounts on the same device and never awards a second attempt on remount', () => {
  render('a'); submit()
  expect(host.textContent).toBe('1')
  render('b')
  expect(host.textContent).toBe('0')
  render('a')
  expect(host.textContent).toBe('1')
  submit()
  expect(host.textContent).toBe('2')
})
it('does not track authors or locked and preview screens, even after interaction', () => {
  render(); submit()
  render('a',true); submit()
  act(() => vi.advanceTimersByTime(60000))
  expect(localStorage.length).toBe(0)
})
it('loads valid classes despite corrupted entries and syncs changes from another tab', () => {
  localStorage.setItem('lmm:learning:v1:a:bad', '{')
  render('a')
  const store=createLearningStore('a')
  store.dispatch(position, {type:'score', kind:'questions', score:99})
  const key='lmm:learning:v1:a:'+SOLFEO_ID+'/test'
  act(() => window.dispatchEvent(new StorageEvent('storage',{key})))
  expect(host.textContent).toBe('1')
  localStorage.removeItem(key)
  act(() => window.dispatchEvent(new StorageEvent('storage',{key})))
  expect(host.textContent).toBe('0')
})
it('preserves session activity on quota failure and reports that it cannot persist', () => {
  vi.spyOn(localStorage,'setItem').mockImplementation(() => {throw new Error('quota')})
  const store=createLearningStore('a')
  store.dispatch(position,{type:'score',kind:'questions',score:85})
  store.dispatch(position,{type:'visit'})
  expect(store.snapshot().temporary).toBe(true)
  expect(Object.values(store.snapshot().records)[0].results[0].best).toBe(85)
})
it('stops at idle, resumes on input, pauses on blur and flushes only once on teardown', () => {
  let ms=0
  const stop=observeFocus((_,elapsed)=>{ms+=elapsed})
  vi.advanceTimersByTime(150000)
  expect(ms).toBe(90000)
  window.dispatchEvent(new Event('keydown'))
  vi.advanceTimersByTime(5000)
  window.dispatchEvent(new Event('blur'))
  vi.advanceTimersByTime(60000)
  expect(ms).toBe(95000)
  window.dispatchEvent(new Event('focus'))
  vi.advanceTimersByTime(9000)
  stop()
  vi.advanceTimersByTime(60000)
  expect(ms).toBe(104000)
})
it('splits active time across local midnight and discards a suspended timer', () => {
  vi.setSystemTime(new Date(2026, 1, 28, 23, 59, 55))
  const save=vi.fn()
  const stop=observeFocus(save)
  vi.advanceTimersByTime(15000)
  vi.setSystemTime(new Date(2026, 2, 1, 6))
  stop()
  expect(save.mock.calls).toEqual([['2026-02-28',5000],['2026-03-01',10000]])
})
