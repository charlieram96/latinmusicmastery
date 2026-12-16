// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { makeDemoExercise } from '@/lib/play-sense/demo-exercises'
import { useStageDemoSession } from '../use-stage-demo-session'

afterEach(() => { vi.unstubAllGlobals() })

it('pauses the simulated clock, resumes the same take and restarts at the lead-in', () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  let frame: FrameRequestCallback | null = null
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => { frame = callback; return 1 })
  vi.stubGlobal('cancelAnimationFrame', () => { frame = null })
  const phrases = [makeDemoExercise('timbale')]
  const demo = React.createRef<ReturnType<typeof useStageDemoSession>>()
  function Probe() {
    const session = useStageDemoSession(phrases, true)
    React.useImperativeHandle(demo, () => session, [session])
    return null
  }
  const root = createRoot(document.createElement('div'))
  try {
    act(() => root.render(<Probe />))
    const position = () => demo.current!.overrides.getElapsedSeconds!()
    const start = position()
    act(() => { for (let i = 1; i <= 40; i++) frame?.(i * 100) })
    const elapsed = position()
    expect(elapsed).toBeGreaterThan(0)
    const hits = demo.current!.overrides.eventResults
    expect(hits?.length).toBeGreaterThan(0)
    act(() => { demo.current!.overrides.pauseExercise!() })
    expect(frame).toBeNull()
    expect(demo.current!.overrides.sessionState).toBe('paused')
    act(() => { demo.current!.overrides.resumeExercise!() })
    act(() => { frame?.(9000) })
    expect(position()).toBe(elapsed)
    expect(demo.current!.overrides.eventResults).toBe(hits)
    act(() => { frame?.(9050) })
    expect(position()).toBeCloseTo(elapsed + .05)
    act(() => { void demo.current!.overrides.restartExercise!() })
    expect(position()).toBe(start)
    expect(demo.current!.overrides.eventResults).toEqual([])
    expect(demo.current!.attempt).toBe(1)
  } finally {
    act(() => root.unmount())
  }
})
