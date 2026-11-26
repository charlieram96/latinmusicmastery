import {describe,it,expect} from 'vitest'
import {pulseRoutine} from '../pulse-routines'
describe('Auditory practice routines',()=>{
 it('provides a separate four-click count-in, then exactly two reference measures followed by five silent measures and an audible final measure at 80',()=>{
  const t=pulseRoutine(0);expect(t.stages).toHaveLength(9)
  expect(t.countInSeconds).toBe(3);expect(t.stages[1].time).toBe(3)
  expect(t.duration).toBe(27);expect(t.events).toHaveLength(16)
  expect(t.events.map(e=>e.time)).toEqual([0,.75,1.5,2.25,3,3.75,4.5,5.25,6,6.75,7.5,8.25,24,24.75,25.5,26.25])
  for(const s of t.stages.slice(3,8)){expect(s.silent).toBe(true);expect(t.events.filter(e=>e.time>=s.time&&e.time<s.time+s.duration)).toEqual([])}
 })
 it('offers three different rhythm models and leaves echo turns free of model sounds',()=>{
  const t=pulseRoutine(1);expect(t.stages).toHaveLength(15)
  const patterns=[1,6,11].map(i=>{const s=t.stages[i];return t.events.filter(e=>e.kind==='rhythm'&&e.time>=s.time&&e.time<s.time+s.duration).map(e=>+(e.time-s.time).toFixed(3))})
  expect(new Set(patterns.map(p=>JSON.stringify(p))).size).toBe(3)
  for(const i of [2,4,7,9,12,14]){const s=t.stages[i];expect(t.events.filter(e=>e.kind==='rhythm'&&e.time>=s.time&&e.time<s.time+s.duration)).toEqual([])}
 })
 it('preserves rhythmic proportions at all three tempos',()=>{
  const t=pulseRoutine(2)
  expect([...new Set(t.stages.map(s=>s.bpm))]).toEqual([80,120,140])
  for(const i of [1,6,11]){const s=t.stages[i];expect(t.events.filter(e=>e.kind==='rhythm'&&e.time>=s.time&&e.time<s.time+s.duration).map(e=>+((e.time-s.time)*s.bpm/60).toFixed(3))).toEqual([0,1,1.5,3])}
  expect(t.events.every(e=>e.time<t.duration)).toBe(true)
 })
})
