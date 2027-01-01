// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { IllustratedReader } from '@/components/course/illustrated-reader'
import { LessonPageMenu } from '../lesson-page-menu'

Object.assign(globalThis, { React, IS_REACT_ACT_ENVIRONMENT: true })
afterEach(() => { vi.unstubAllGlobals() })

it.each([
  { kids: true, es: true, heading: 'Elige una página' },
  { kids: true, es: false, heading: 'Choose a page' },
  { kids: false, es: false, heading: undefined },
])('preserves the page jump and scopes the illustrated portal (kids=$kids es=$es)', ({ kids, es, heading }) => {
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  const select = vi.fn()
  try {
    act(() => {
      root.render(<IllustratedReader.Provider value={kids ? 'orchard' : undefined}>
        <LessonPageMenu page={1} titles={['A','B','C']} es={es} onSelect={select}/>
      </IllustratedReader.Provider>)
    })
    const trigger = host.querySelector('button')!
    expect(trigger.getAttribute('aria-label')).toContain(es ? 'Página 2 / 3' : 'Page 2 / 3')
    act(() => {
      trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    })
    const menu = document.querySelector('[role="menu"]')!
    expect(menu.getAttribute('data-reader-panel')).toBe(kids ? 'pages' : null)
    expect(menu.getAttribute('data-reader-world')).toBe(kids ? 'orchard' : null)
    expect(menu.querySelector('.cf-page-heading')?.textContent).toBe(heading)
    const items = menu.querySelectorAll<HTMLElement>('[role="menuitem"]')
    expect(items).toHaveLength(3)
    expect(menu.querySelector('[aria-current=page]')).toBe(items[1])
    if (kids) expect(document.activeElement === items[1]).toBe(true)
    act(() => { items[2].click() })
    expect(select).toHaveBeenCalledExactlyOnceWith(2)
  } finally {
    act(() => { root.unmount() })
    host.remove()
  }
}, 15000)
