import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { PerspectiveCamera, Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { makeDemoExercise } from '@/lib/play-sense/demo-exercises'
import { frameRunway } from '../framing'
import { laneColors } from '../lane-colors'
import { createStageModel, HIT_Z, type VisualResult } from '../model'
import { STAGE_THEMES } from '../themes'
import { HitFeedback } from '../hit-feedback'

describe('performance camera', () => {
  it.each([
    [1664, 740, 10, false], [665, 169, 15.05, false],
    [356, 262, 15.05, false], [366, 514, 15.05, false],
    [340, 510, 20, false], [366, 514, 10, true], [1100, 480, 10, true],
  ] as const)('frames the targets in a %i × %i pane, deck %f', (width, height, deck, piano) => {
    const camera = new PerspectiveCamera(52, 1, 1, 1600)
    const surface = -.17
    const { laneSpan, gateY } = frameRunway(camera, width, height, deck, surface, -25, piano)
    camera.updateMatrixWorld()
    const project = (x: number, z: number) => new Vector3(x, surface, z).project(camera)
    const hit = project(0, HIT_Z)
    expect((1 - hit.y) / 2).toBeCloseTo(piano ? .7 : .735)
    expect((1 - project(0, -25).y) / 2).toBeCloseTo(gateY)
    expect(gateY).toBeGreaterThan(.22)
    expect((project(0, -25).y - hit.y) / 2).toBeGreaterThan(.28)
    expect(laneSpan).toBeCloseTo(project(deck / 2, HIT_Z + 1.45).x)
    const front = project(deck / 2, HIT_Z + (piano ? 3.8 : 2.1))
    expect(front.x).toBeLessThan(1)
    expect(front.y).toBeGreaterThan(-1)
    if (width < 400) expect(laneSpan).toBeGreaterThan(.67)
  })
})

it('retains the colour of each drum after reordering, hiding and translation', () => {
  const exercise = makeDemoExercise('timbale')
  const original = createStageModel(exercise)
  const colors = laneColors(original.lanes, STAGE_THEMES.studio)
  const revised = createStageModel(exercise, ['paila-high', 'paila-low'], 'es', 15, ['reserved-snare'])
  expect(new Set(colors.values()).size).toBe(original.lanes.length)
  expect(revised.lanes[0].label).toBe('Paila aguda')
  const high = original.lanes.find(lane => lane.id === 'paila-high')!
  expect(colors.get(revised.lanes[0].id)).toBe(colors.get(high.id))
  expect(revised.notes.map(n => [n.index, n.time])).toEqual(original.notes.map(n => [n.index, n.time]))
})

describe('scorer feedback', () => {
  const cue = (result: Omit<VisualResult, 'eventIndex'>, locale: 'en' | 'es' = 'en') =>
    renderToStaticMarkup(<HitFeedback result={{ eventIndex: 2, ...result }} locale={locale} />)
  it('uses the reported direction and absolute milliseconds for early and late hits', () => {
    expect(cue({ grade: 'good', timing: 'early', offsetMs: -27.8 })).toMatch(/Early.*28 ms/)
    expect(cue({ grade: 'ok', timing: 'late', offsetMs: 71 }, 'es')).toMatch(/Tarde.*71 ms/)
  })
  it('respects the existing on-time window even with a nonzero offset', () => {
    expect(cue({ grade: 'perfect', timing: 'on_time', offsetMs: 4 }, 'es')).toContain('A tiempo')
  })
  it('does not invent precision for grade-only results or show timing on a miss', () => {
    expect(cue({ grade: 'good' })).not.toMatch(/Early|Late|On time| ms/)
    const miss = cue({ grade: 'miss', timing: 'on_time', offsetMs: 0 })
    expect(miss).toContain('Missed')
    expect(miss).not.toMatch(/On time| ms/)
  })
})
