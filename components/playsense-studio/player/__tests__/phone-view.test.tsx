// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { WATCH_WORKSPACE } from '@/lib/playsense-studio/workspace-layout'
import { useWorkspaceLayout } from '../use-workspace-layout'
import { PhoneViewSheet } from '../phone-view'

vi.mock('@/components/language-provider', () => ({
  useTranslation: () => ({ t: (key: string) => key })
}))

const selectScore = vi.fn()
function View({kids}: {kids: boolean}) {
  const workspace = useWorkspaceLayout('view-test', WATCH_WORKSPACE)
  return <PhoneViewSheet controller={workspace} open onChange={() => {}} kids={kids}
    onSelectLayout={selectScore} staff="layout options" size="zoom" download="download score" />
}

const host = document.createElement('div')
let root: ReturnType<typeof createRoot>
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  vi.stubGlobal('localStorage', {getItem: () => null, setItem: vi.fn()})
  document.body.appendChild(host)
  root = createRoot(host)
})
afterEach(async () => {
  await act(async () => root.unmount())
  host.remove()
  vi.clearAllMocks()
  vi.unstubAllGlobals()
})

const layouts = () => Array.from(document.querySelectorAll<HTMLButtonElement>('.cf-view-options button'))
it('offers the Classic layouts and returns to the score when the learner changes the view', async () => {
  await act(async () => root.render(<View kids={false} />))
  expect(layouts().map(button => button.textContent)).toEqual(['stack','pip','music','video','swap'].map(key => 'lessonWorkspace.' + key))
  expect(document.querySelector('[role=dialog]')?.textContent).toContain('download score')
  const music = layouts().find(button => button.textContent === 'lessonWorkspace.music')!
  await act(async () => music.click())
  expect(music.getAttribute('aria-pressed')).toBe('true')
  expect(selectScore).toHaveBeenCalledOnce()
})
it('limits the phone chalkboard to video or score', async () => {
  await act(async () => root.render(<View kids />))
  expect(layouts().map(button => button.textContent)).toEqual(['lessonWorkspace.music','lessonWorkspace.video'])
})
