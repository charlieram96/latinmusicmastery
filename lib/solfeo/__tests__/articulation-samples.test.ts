import {it,expect} from 'vitest'
import {articulationSample} from '../articulation-samples'
it('preserves four measures and pitch/onset identity across articulations',()=>{
 const reference=articulationSample(7).score
 for(let i=0;i<9;i++){
  const {score}=articulationSample(i)
  expect(score.pulses).toHaveLength(16)
  expect(score.duration).toBe(16)
  expect(score.events.map(n=>[n.pitch,n.start,n.frequency])).toEqual(reference.events.map(n=>[n.pitch,n.start,n.frequency]))
  expect(score.events.every(n=>n.duration>0&&n.start+n.duration<=16)).toBe(true)
  expect(score.events.at(-1)?.pitch).toBe('C4')
 }
})
it('distinguishes teaching separations without changing the click or making every note accented',()=>{
 const duration=(i:number)=>articulationSample(i).score.events[0].duration
 expect(duration(1)).toBeLessThan(duration(0))
 expect(duration(0)).toBeLessThan(duration(8))
 expect(duration(8)).toBeLessThan(duration(6))
 expect(duration(6)).toBeLessThan(duration(7))
 const accent=articulationSample(3).score.events
 expect(accent[0].gain).toBeGreaterThan(accent[1].gain!)
 expect(articulationSample(4).score.events[0].gain).toBeGreaterThan(accent[0].gain!)
})
it('connects slur and legato samples across every note and bar boundary',()=>{
 const slur=articulationSample(5).score,legato=articulationSample(7).score
 expect(slur.events).toEqual(legato.events)
 for(let i=0;i<legato.events.length-1;i++){
  const note=legato.events[i],next=legato.events[i+1]
  expect(note.connected).toBe(true)
  expect(note.start+note.duration-next.start).toBeCloseTo(.008)
 }
 expect(legato.events.at(-1)!.start+legato.events.at(-1)!.duration).toBe(16)
})
