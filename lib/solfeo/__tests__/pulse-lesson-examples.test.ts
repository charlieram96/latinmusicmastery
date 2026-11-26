import {it,expect} from 'vitest'
import fs from 'node:fs'
import {bookAudioSections,bookAudioTimeline} from '../book-audio-timeline'
it('plays three complete examples with a count-in and continuous reference clicks at 60, 60 and 120',()=>{
 const book=JSON.parse(fs.readFileSync('local-artifacts/solfeo-course/book-audit/local-solfeo-m02-c01.json','utf8'))
 const audio=book.vectors.c84cf1294a47dd4b.audio
 expect(audio.authoredTempo).toBe(true)
 const sections=bookAudioSections(audio,'c84cf1294a47dd4b')
 expect(sections).toHaveLength(3)
 sections.forEach((s,i)=>{
  const t=bookAudioTimeline(s);expect(t.precount).toBe(i===2?2:4);expect(t.clicks).toHaveLength(8)
  expect(t.clicks.slice(4).map(c=>c.start-t.precount)).toEqual(i===2?[0,.5,1,1.5]:[0,1,2,3])
 })
 expect(sections[2].events.map(e=>e.pitch)).toEqual(sections[1].events.map(e=>e.pitch))
 expect(sections[2].events.map(e=>e.duration)).toEqual(sections[1].events.map(e=>e.duration/2))
})
