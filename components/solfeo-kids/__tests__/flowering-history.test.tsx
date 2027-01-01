// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { FloweringHistory } from '../flowering-history'

const context = vi.hoisted(() => ({locale: 'es'}))
vi.mock('@/components/language-provider', () => ({useTranslation: () => context}))
vi.mock('@/components/learning-mode/store', () => ({useLearningMode: () => 'kids'}))
vi.mock('../first-garden', () => ({
  GardenFrame: ({children,withControls}: React.ComponentProps<typeof import('../first-garden').GardenFrame>) =>
    <section>{children}{withControls?.(null)}</section>
}))

it.each(['es','en'])('keeps Ut until the last step and comes back from the hymn to the same flowers in %s', async locale => {
  context.locale = locale
  Object.assign(globalThis,{React, IS_REACT_ACT_ENVIRONMENT: true})
  const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(()=>{})
  const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
  const host = document.createElement('div')
  const root = createRoot(host)
  const syllables = () => Array.from(host.querySelectorAll('[data-syllables] span'), e=>e.textContent)
  const tap = async (btn: HTMLButtonElement) => act(async()=>btn.click())
  const switchView = () => tap([...host.querySelectorAll('button')].find(b=>/Explora el himno|Volver al jardín|Explore the hymn|Back to the garden/.test(b.textContent??''))!)
  try {
    await act(async()=>root.render(<FloweringHistory/>))
    const initial = ['Ut','Re','Mi','Fa','Sol','La']
    expect(syllables()).toEqual(initial)
    const signs = () => host.querySelectorAll<HTMLButtonElement>('button[aria-pressed]')
    await tap(signs()[1])
    expect(syllables()).toEqual([...initial, 'Si'])
    await switchView()
    expect(host.querySelectorAll('[data-hymn-book] [lang=la] div b')[0].textContent).toBe('Ut')
    expect(host.querySelector('audio')?.getAttribute('src')).toBe('/local-course-assets/hymnus-ut-queant-laxis.mp3')
    const reference = [...host.querySelectorAll('button')].find(btn=>/Referencia del himno|Hymn reference/.test(btn.textContent??''))
    expect(reference).toBeDefined()
    expect(play).not.toHaveBeenCalled()
    await switchView()
    expect(pause).toHaveBeenCalled()
    expect(syllables()).toEqual([...initial, 'Si'])
    await tap(signs()[2])
    expect(syllables()).toEqual(['Do','Re','Mi','Fa','Sol','La','Si'])
    await tap(signs()[0])
    expect(syllables()).toEqual(initial)
  } finally {
    await act(async()=>root.unmount())
    vi.restoreAllMocks()
  }
})
