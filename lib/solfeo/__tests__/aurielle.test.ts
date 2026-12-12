import {describe,expect,it} from 'vitest'
import {demonstrationScore,performanceKey,sungEvents} from '../aurielle'
import {followTempo,hasVocalLesson,performanceUrl} from '../vocal-playback'
import {lessonNote} from '../notes'

const tone=(pitch:string,index=0)=>({pitch,frequency:lessonNote(pitch).frequency,index,beats:1})
const model=demonstrationScore([tone('C4'),tone('Db4',1)],100)
describe('Aurielle score identity',()=>{
 it('requires the written syllable, octave, rests, rhythm and lyric mode',()=>{
  const key=performanceKey(model)
  expect(key).toMatch(/^[a-f0-9]{16}$/)
  expect(performanceKey(model,true)).not.toEqual(key)
  expect(performanceKey({...model,duration:2})).not.toEqual(key)
  for(const pitch of ['C#4','Db5']){
   expect(performanceKey(demonstrationScore([tone('C4'),tone(pitch,1)],100))).not.toEqual(key)
  }
  const rest={beats:1,index:1}
  const delayed=demonstrationScore([tone('C4'),rest,tone('Db4')],100)
  expect(sungEvents(delayed)).toHaveLength(2)
  expect(delayed.events[1].start).toBeCloseTo(1.2)
  expect(performanceKey(delayed)).not.toEqual(key)
  expect(performanceKey(demonstrationScore([tone('C4'),tone('Db4')],80))).not.toEqual(key)
 })
 it('keeps both written pitches simultaneous and separate from metronome clicks',()=>{
  const pitches=['B#3','Ebb4']
  const chord=demonstrationScore([{frequencies:pitches.map(p=>lessonNote(p).frequency),pitches,index:2,beats:4}],80)
  expect(chord.events.map(e=>[e.start,e.pitch,e.duration])).toEqual([[0,'B#3',3],[0,'Ebb4',3]])
  expect(performanceKey({...chord,events:[...chord.events,{...chord.events[0],pitch:'click'}]})).toEqual(performanceKey(chord))
 })
 it('shares repertoire in both worlds and rejects an unknown take',()=>{
  for(const id of ['local-solfeo-m11-c43','local-solfeo-kids-m11-c43'])expect(hasVocalLesson(id)).toBe(true)
  expect(performanceUrl({...model,duration:1.5647})).toBeNull()
 })
 it('changes duration while preserving the number of cycles per second',()=>{
  const rate=24000
  const createBuffer=(_:number,length:number)=>{
   const data=new Float32Array(length)
   return {sampleRate:rate,getChannelData:()=>data} as unknown as AudioBuffer
  }
  const input=createBuffer(1,rate)
  const data=input.getChannelData(0)
  for(let i=0;i<rate;i++)data[i]=Math.sin(2*Math.PI*i*440/rate)
  for(const ratio of [.75,1,1.5]){
   const output=followTempo({createBuffer} as unknown as AudioContext,input,ratio).getChannelData(0)
   expect(output.length).toBe(Math.round(rate*ratio))
   const cycles=output.filter((v,i)=>v>0&&output[i-1]<=0).length
   expect(Math.abs(cycles/ratio-440)).toBeLessThan(6)
  }
 })
})
