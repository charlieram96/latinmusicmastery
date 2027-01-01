// @vitest-environment jsdom
import React, {act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect, it, vi} from 'vitest'
import {JourneyButton} from '../journey-film'

vi.mock('@/components/language-provider', () => ({useTranslation: () => ({locale:'es'})}))
vi.mock('next/dynamic', () => ({default: () => (props: React.ComponentProps<'video'>) => <video {...props}/> }))

it('opens the original film only on request and returns to the cover on finish, exit or retry', async () => {
  Object.assign(globalThis,{React, IS_REACT_ACT_ENVIRONMENT:true})
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  const video = () => document.querySelector('video')
  const close = () => act(async () => document.querySelector<HTMLButtonElement>('[role=dialog] button')!.click())
  try {
    await act(async () => root.render(<JourneyButton/>))
    const open = () => act(async () => host.querySelector<HTMLButtonElement>('[data-watch-journey]')!.click())
    expect(video()).toBeNull()
    await open()
    expect(video()?.getAttribute('src')).toBe('/solfeo-kids/corcheita-vuelo-2.mp4')
    expect(video()?.autoplay).toBe(true)
    await act(async () => {video()!.dispatchEvent(new Event('ended'))})
    expect(video()).toBeNull()
    await open()
    await act(async () => {video()!.dispatchEvent(new Event('error'))})
    expect(document.querySelector('[role=alert]')?.textContent).toContain('Vuelve al inicio')
    await close()
    await open()
    expect(video()).not.toBeNull()
    await close()
    expect(video()).toBeNull()
  } finally {
    await act(async () => root.unmount())
    host.remove()
  }
})
