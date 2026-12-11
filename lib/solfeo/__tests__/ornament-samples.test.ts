import {expect,it} from 'vitest'
import {ornamentSample} from '../ornament-samples'
import {lessonNote} from '../notes'
it('plays six distinct ornaments at 100 BPM without extending the four measures',()=>{
 for(let i=0;i<6;i++){
  const {score}=ornamentSample(i)
  expect(score.bpm).toBe(100);expect(score.pulses).toHaveLength(16);expect(score.duration).toBe(9.6)
  for(const e of score.events){expect(e.frequency).toBeCloseTo(lessonNote(e.pitch).frequency);expect(e.start+e.duration).toBeLessThanOrEqual(9.6)}
 }
 const first=(i:number)=>ornamentSample(i).score.events.filter(e=>e.visualIndex===0)
 expect(first(0).map(e=>e.pitch)).toEqual(['A4','G4'])
 expect(first(1)[0].duration).toBeLessThan(first(0)[0].duration/3)
 expect(first(2).map(e=>e.pitch)).toEqual(['G4','A4','G4','A4','G4','A4','G4','A4'])
 expect(first(3).map(e=>e.pitch)).toEqual(['G4','F4','G4'])
 expect(first(4).map(e=>e.pitch)).toEqual(['C5','D5','C5'])
 expect(first(5).map(e=>e.pitch)).toEqual(['D5','C5','B4','C5'])
})
it('rolls the reference chord from low to high while holding its tones',()=>{
 const {score}=ornamentSample(6)
 expect(score.events.slice(0,4).map(e=>e.pitch)).toEqual(['C4','E4','G4','C5'])
 expect(score.events[0].start).toBeLessThan(score.events[1].start)
 expect(score.events[1].start).toBeLessThan(score.events[2].start)
 expect(score.events[0].duration).toBeGreaterThan(score.events[2].start)
 expect(score.pulses).toHaveLength(16)
})
