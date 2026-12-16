// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { makeDemoExercise } from '@/lib/play-sense/demo-exercises'
import { buildTimingReview } from '@/lib/play-sense/timing-review'
import { computeStats } from '@/lib/play-sense/scoring'
import type { EventResult } from '@/lib/play-sense/types'
import { TimingReview } from '../timing-review'
import { PerformanceResults } from '../performance-results'

let locale = 'en'
vi.mock('@/components/language-provider', () => ({ useTranslation: () => ({ locale, t: (key: string) => key }) }))
vi.mock('next/image', () => ({ default: () => null }))
vi.mock('framer-motion', () => ({
  useReducedMotion: () => true,
  motion: {
    section: ({ children }: React.PropsWithChildren) => <section>{children}</section>,
    circle: () => null,
  },
}))

const exercise = makeDemoExercise('timbale')
const results: EventResult[] = [
  { eventIndex: 0, grade: 'perfect', timing: 'on_time', offsetMs: 2, onsetEnergy: 1 },
  { eventIndex: 32, grade: 'miss', timing: 'early', offsetMs: -55, surfaceCorrect: false, onsetEnergy: 1 },
  { eventIndex: 33, grade: 'good', timing: 'early', offsetMs: -27.6, onsetEnergy: 1 },
  { eventIndex: 34, grade: 'ok', timing: 'late', offsetMs: 83, onsetEnergy: 1 },
]
const review = buildTimingReview(exercise, results)
let host: HTMLDivElement
let root: Root

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  locale = 'en'
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.unstubAllGlobals()
})

it('opens the problem measure, explains wrong drums and allows keyboard note inspection', () => {
  const practice = vi.fn()
  act(() => root.render(<TimingReview review={review} onPractice={() => practice} />))
  expect(host.querySelector('select')?.selectedOptions[0].textContent).toContain('Pass 2 · Measure 1')
  const readout = host.querySelector('.ps-timing-readout')!
  expect(readout.textContent).toContain('High paila')
  expect(readout.textContent).toContain('Wrong drum')
  expect(readout.textContent).not.toContain('55 ms')
  const notes = host.querySelectorAll<HTMLButtonElement>('.ps-timing-track button')
  act(() => { notes[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })) })
  expect(document.activeElement).toBe(notes[1])
  expect(readout.textContent).toContain('28 ms early')
  act(() => notes[2].click())
  expect(readout.textContent).toContain('83 ms late')
  act(() => host.querySelector<HTMLButtonElement>('.ps-timing-hint button')!.click())
  expect(practice).toHaveBeenCalledOnce()
  act(() => host.querySelector<HTMLButtonElement>('[aria-label="Previous measure"]')!.click())
  expect(host.querySelector('.ps-timing-readout')?.textContent).toContain('Perfect · On time')
})
it('localizes the review, coaching, controls, and target drum in Spanish', () => {
  locale = 'es'
  const retry = vi.fn()
  act(() => root.render(<PerformanceResults stats={computeStats(results, 0, 12)} exerciseTitle="Cáscara"
    onRetry={retry} timingReview={review} local partial />))
  expect(host.textContent).toContain('Toma parcial')
  expect(host.textContent).toContain('Práctica local · sin guardar')
  expect(host.textContent).toContain('Paila aguda')
  expect(host.textContent).toContain('Practica el compás 1 de la vuelta 2')
  expect(host.textContent).not.toMatch(/Average timing|Perfect streak|Session complete|Play again/)
  expect(host.querySelector('.ps-medallion-grade')).toBeNull()
  act(() => host.querySelector<HTMLButtonElement>('.ps-review-actions button')!.click())
  expect(retry).toHaveBeenCalledOnce()
})
it('labels simulated hits, omits personal advice and avoids synthetic timing when no notes exist', () => {
  act(() => root.render(<PerformanceResults stats={computeStats([],0,0)} exerciseTitle="Demo"
    timingReview={buildTimingReview(exercise, [])} onRetry={vi.fn()} demo />))
  expect(host.textContent).toContain('Simulated hits')
  expect(host.querySelector('.ps-timing')).toBeNull()
  expect(host.querySelector('.ps-review-coach')).toBeNull()
  expect(host.textContent).not.toContain('0 ms')
})
