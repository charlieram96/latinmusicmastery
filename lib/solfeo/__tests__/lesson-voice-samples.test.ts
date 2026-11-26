import {expect,it} from 'vitest'
import {readFileSync,existsSync} from 'node:fs'
import {lessonVoiceSample} from '../lesson-voice-samples'
import {bookAudioTimeline} from '../book-audio-timeline'
it('selects the uploaded note and written duration for every event in lessons 2.4 and 2.5',()=>{
 for(const [lesson,id] of [['04','dfda5ecabaca1e4c'],['05','16ca5bde1b7f5192']]){
  const vector=JSON.parse(readFileSync(`local-artifacts/solfeo-course/book-audit/local-solfeo-m02-c${lesson}.json`,'utf8')).vectors[id]
  const score=bookAudioTimeline(vector.audio,90).score
  for(const event of score.events){
   const url=lessonVoiceSample(event);expect(url).toBeTruthy();expect(existsSync('public'+url)).toBe(true)
   const wav=readFileSync('public'+url);const data=wav.indexOf(Buffer.from('data'));const seconds=wav.readUInt32LE(data+4)/88200
   expect(seconds).toBeCloseTo(event.duration/.92,3)
  }
 }
})

import {exampleVoiceSample} from '../lesson-voice-samples'
it('uses Katy only for the second example, preserving pitch and every written duration',()=>{
 const id='16ca5bde1b7f5192'
 const vector=JSON.parse(readFileSync('local-artifacts/solfeo-course/book-audit/local-solfeo-m02-c05.json','utf8')).vectors[id]
 const score=bookAudioTimeline(vector.audio,90).score
 for(const event of score.events.slice(7,16)){
  const url=exampleVoiceSample(id,1,event)!;expect(url).toContain('/voice-katy-90/')
  const wav=readFileSync('public'+url);const data=wav.indexOf(Buffer.from('data'))
  expect(wav.readUInt32LE(data+4)/88200).toBeCloseTo(event.duration/.92,3)
  expect(exampleVoiceSample(id,0,event)).toBe(lessonVoiceSample(event))
  expect(exampleVoiceSample(id,2,event)).toBe(lessonVoiceSample(event))
  expect(exampleVoiceSample('dfda5ecabaca1e4c',1,event)).toBe(lessonVoiceSample(event))
 }
})
