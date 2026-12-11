import {expect,it} from 'vitest'
import {agogicSample,AGOGIC_REFERENCES} from '../agogic-samples'
import {bookAudioTimeline} from '../book-audio-timeline'
it('keeps four complete measures, one count-in and matching variable audio pulse times',()=>{
 for(let i=0;i<AGOGIC_REFERENCES.length;i++){
  const {score,tempos}=agogicSample(i),timeline=bookAudioTimeline(score)
  expect(score.pulses).toHaveLength(16);expect(timeline.clicks).toHaveLength(20)
  expect(timeline.precount).toBeCloseTo(4*60/tempos[0])
  for(let n=0;n<16;n++){
   expect(timeline.clicks[n+4].start).toBeCloseTo(timeline.precount+score.pulses![n].start)
   expect(score.pulses![n].beat).toBe(n%4+1)
  }
  expect(score.events.every(e=>e.start+e.duration<=score.duration)).toBe(true)
 }
})
it('distinguishes progressive changes, immediate changes and both kinds of return',()=>{
 const up=agogicSample(0).tempos,down=agogicSample(1).tempos
 expect(up[0]).toBe(100);expect(up.at(-1)).toBe(130)
 expect(up.every((v,i)=>i===0||v>up[i-1])).toBe(true)
 expect(down.every((v,i)=>i===0||v<down[i-1])).toBe(true)
 expect(agogicSample(3).tempos.slice(3,6)).toEqual([100,70,70])
 expect(agogicSample(7).tempos.slice(7,10)).toEqual([70,100,100])
 expect(agogicSample(8).tempos.filter((_,i)=>i%4===0)).toEqual([100,120,80,100])
})
it('separates breath without stretching the beat and suspends time for fermata/caesura',()=>{
 const breath=agogicSample(10).score,hold=agogicSample(9).score,pause=agogicSample(11).score
 expect(breath.pulses![8].start-breath.pulses![7].start).toBeCloseTo(.6)
 expect(breath.events[7].duration).toBe(.24)
 expect(pause.pulses![8].start-pause.pulses![7].start).toBeCloseTo(1.8)
 expect(hold.pulses![8].start-hold.pulses![7].start).toBeCloseTo(8*.6)
 expect(hold.events[7].duration).toBeCloseTo(8*.6-.02)
 expect(pause.events[7].duration).toBeCloseTo(.51)
})
