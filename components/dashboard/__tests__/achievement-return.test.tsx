// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { AchievementReturnTracker, AchievementReturnButton } from '../achievement-return'
import { useAchievementReturnState } from '@/hooks/use-achievement-return-state'
import { readAchievementReturn, safeReturnHref } from '@/lib/navigation/achievement-return'
vi.mock('next/navigation', () => ({ usePathname: () => location.pathname }))
vi.mock('@/components/language-provider', () => ({ useTranslation: () => ({ locale: 'es' }) }))
let root: Root, host: HTMLDivElement
function Activity() {
  const [page, setPage] = useAchievementReturnState('lesson:page', 0)
  return <><button onClick={() => setPage(4)}>Página {page + 1}</button><a href="/dashboard/achievements" onClick={e => e.preventDefault()}>Logros</a></>
}
beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  sessionStorage.clear()
  history.replaceState(null, '', '/dashboard/course/solfeo-aplicado?class=lesson2')
  host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
})
afterEach(() => { act(() => root.unmount()); host.remove() })
it('returns to the exact class and restores its page, including after a reload of Logros', () => {
  act(() => root.render(<><AchievementReturnTracker /><Activity /></>))
  act(() => host.querySelector('button')!.click())
  act(() => host.querySelector('a')!.click())
  expect(readAchievementReturn()?.href).toBe('/dashboard/course/solfeo-aplicado?class=lesson2')
  act(() => root.render(<AchievementReturnButton />))
  const back = host.querySelector('a')!
  expect(back.textContent).toContain('Regresar a la clase')
  back.addEventListener('click', event => event.preventDefault())
  act(() => back.click())
  act(() => root.render(<Activity />))
  expect(host.querySelector('button')!.textContent).toBe('Página 5')
  // Ordinary re-entry starts fresh; return snapshots are consumed once.
  act(() => root.render(<div />))
  act(() => root.render(<Activity />))
  expect(host.querySelector('button')!.textContent).toBe('Página 1')
})
it('has no misleading return button without a source and rejects outside URLs', () => {
  act(() => root.render(<AchievementReturnButton />))
  expect(host.querySelector('a')).toBeNull()
  for (const href of ['https://evil.test', '//evil.test', '/dashboard/achievements', 'javascript:alert(1)']) expect(safeReturnHref(href)).toBe(false)
})

it('keeps completed quiz answers and grading on the return trip', () => {
  act(() => root.render(<><AchievementReturnTracker /><QuizActivity /></>))
  act(() => host.querySelector<HTMLButtonElement>('[data-answer]')!.click())
  act(() => host.querySelector<HTMLButtonElement>('[data-check]')!.click())
  act(() => host.querySelector('a')!.click())
  act(() => root.render(<AchievementReturnButton />))
  host.querySelector('a')!.addEventListener('click', event => event.preventDefault())
  act(() => host.querySelector('a')!.click())
  act(() => root.render(<QuizActivity />))
  expect(host.querySelector('output')!.textContent).toBe('true:1')
})

import { useQuizEngine } from '@/hooks/use-quiz-engine'
import type { QuizQuestion } from '@/types/modules'
const questions = [{ id: 'test-note', question_type: 'true_false', correct_answer: 'true' }] as QuizQuestion[]
function QuizActivity() {
  const engine = useQuizEngine(questions)
  const [finished, finish] = useAchievementReturnState('quiz-finished:test', false)
  return <><button data-answer onClick={() => engine.setAnswer('test-note', 'true')}>Answer</button><button data-check onClick={() => { engine.check('test-note'); finish(true) }}>Check</button><output>{`${finished}:${engine.state.graded['test-note']}`}</output><a href="/dashboard/achievements" onClick={e => e.preventDefault()}>Logros</a></>
}
