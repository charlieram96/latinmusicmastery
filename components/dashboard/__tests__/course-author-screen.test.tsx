// @vitest-environment jsdom
import React, { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { CourseAuthorScreen, StudentFullscreenSlot } from '../dashboard-layout-client'
import { useJournal } from '@/components/learning-progress/session'

vi.mock('@/components/language-provider', () => ({ useTranslation: () => ({locale: 'es'}) }))
vi.mock('@/components/language-toggle', () => ({ LanguageToggle: () => <button>Idioma</button> }))

function AuthorPage() {
  const [page, setPage] = useState(1)
  const { enabled } = useJournal()
  return <>
    <StudentFullscreenSlot />
    <button data-reading data-journal={enabled} onClick={() => setPage(page + 1)}>{page}</button>
  </>
}

it('keeps the author on the same page through full screen and Escape without enabling student tracking', () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const host = document.createElement('main')
  const root = createRoot(host)
  document.body.appendChild(host)
  try {
    act(() => root.render(<CourseAuthorScreen><AuthorPage /></CourseAuthorScreen>))
    const reader = host.querySelector<HTMLButtonElement>('[data-reading]')!
    expect(reader.dataset.journal).toBe('false')
    act(() => reader.click())
    const toggle = () => host.querySelector<HTMLButtonElement>('[data-student-fullscreen-slot] button')!
    expect(toggle().getAttribute('aria-label')).toBe('Pantalla completa')
    act(() => toggle().click())
    expect(host.querySelector('[data-course-preview][data-student-fullscreen=true]')).toBeTruthy()
    expect(host.querySelector('button[aria-label="Salir de pantalla completa"]')).toBeTruthy()
    act(() => document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape'})))
    expect(toggle().getAttribute('aria-pressed')).toBe('false')
    expect(host.querySelector('[data-reading]')).toBe(reader)
    expect(reader.textContent).toBe('2')
  } finally {
    act(() => root.unmount())
    host.remove()
    vi.unstubAllGlobals()
  }
})
