import {it,expect} from 'vitest'
import {listeningTempo,tempoTitle} from '../reading-tempo'
import fs from 'node:fs'
import {bookAudioSections,bookAudioTimeline} from '../book-audio-timeline'
it.each(['solfeo-course/book-audit/local-solfeo','solfeo-infantil-course/books/local-solfeo-kids'])('plays complete examples at 60, 60 and 120 with synchronized count-ins in %s',path=>{
 const book=JSON.parse(fs.readFileSync('local-artifacts/'+path+'-m02-c01.json','utf8'))
 const {audio,examples,notes}=book.vectors.c84cf1294a47dd4b
 expect(audio.authoredTempo).toBe(true)
 const sections=bookAudioSections(audio,'c84cf1294a47dd4b')
 expect(sections).toHaveLength(3)
 sections.forEach((s,i)=>{
  const model=listeningTempo(s,notes,examples[i].title)
  expect(model.bpm).toBe(i===2?120:60)
  expect(tempoTitle(examples[i].title,83)).toBe(examples[i].title.replace(/\d+$/,'83'))
  const t=bookAudioTimeline(model.audio,model.bpm)
  expect(t.score.duration).toBeCloseTo(i===2?2:4)
  expect(t.precount).toBe(i===2?2:4);expect(t.clicks).toHaveLength(8)
  t.clicks.slice(4).forEach((click,j)=>expect(click.start-t.precount).toBeCloseTo(j*(i===2?.5:1)))
 })
 expect(sections[2].events.map(e=>e.pitch)).toEqual(sections[1].events.map(e=>e.pitch))
 expect(sections[2].events.map(e=>e.duration)).toEqual(sections[1].events.map(e=>e.duration/2))
})
