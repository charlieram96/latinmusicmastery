// @vitest-environment jsdom
import React, { StrictMode, act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { beforeEach, afterEach, expect, it, vi } from 'vitest'
import { makeDemoExercise } from '@/lib/play-sense/demo-exercises'
import { computeStats } from '@/lib/play-sense/scoring'
import type { EventResult } from '@/lib/play-sense/types'
import { PracticeLocation, PracticeLogProvider, useCompletedTake, usePracticeLog } from '../practice-log'

Object.assign(globalThis, { React, IS_REACT_ACT_ENVIRONMENT: true })
const location = { course: 'course', lesson: 'lesson', item: 'item' }
const exercise = makeDemoExercise('piano')
const eventResults: EventResult[] = [-20, 20, null].map((offsetMs, eventIndex) => ({
  eventIndex, offsetMs, grade: offsetMs === null ? 'miss' : 'perfect', timing: null, onsetEnergy: null,
}))
const attemptStats = computeStats(eventResults, 0, 8)
const entries = new Map<string, string>()
let root: Root, host: HTMLElement

beforeEach(() => {
  entries.clear()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => entries.set(key, value),
  })
  host = document.createElement('div')
  root = createRoot(host)
})
afterEach(() => {
  act(() => root.unmount())
  vi.unstubAllGlobals()
})

function Result({ state, progress, preview }: { state: string; progress: number; preview: boolean }) {
  useCompletedTake({ exercise, sessionState: state, playheadProgress: progress, eventResults, attemptStats }, preview)
  const { takes, temporary } = usePracticeLog()
  return <output>{temporary ? 'temporary' : 'saved'} {takes.length}</output>
}

function render(state = 'results', progress = 1, preview = false, user = 'first') {
  act(() => root.render(
    <StrictMode>
      <PracticeLogProvider key={user} userId={user}>
        <PracticeLocation.Provider value={location}>
          <Result state={state} progress={progress} preview={preview} />
        </PracticeLocation.Provider>
      </PracticeLogProvider>
    </StrictMode>,
  ))
  return host.textContent
}

it('logs once per completed performance, even when effects replay, and retains the lesson deep link', () => {
  expect(render()).toBe('saved 1')
  expect(render()).toBe('saved 1')
  expect(JSON.parse([...entries.values()][0])).toMatchObject([{ location, spread: 20, played: 2, missed: 1 }])
  render('playing')
  expect(render()).toBe('saved 2')
})

it('excludes incomplete attempts and ungraded sessions', () => {
  expect(render('results', .6)).toBe('saved 0')
  render('playing')
  expect(render('results', 1, true)).toBe('saved 0')
  expect(entries.size).toBe(0)
})

it('restores only the current student’s takes when changing accounts', () => {
  render()
  expect(render('selecting', 0, false, 'second')).toBe('saved 0')
  expect(render('selecting')).toBe('saved 1')
})

it('keeps a usable in-memory history when writes are blocked', () => {
  localStorage.setItem = () => { throw new Error('quota exceeded') }
  expect(render()).toBe('temporary 1')
  render('playing')
  expect(render()).toBe('temporary 2')
  expect(entries.size).toBe(0)
})
