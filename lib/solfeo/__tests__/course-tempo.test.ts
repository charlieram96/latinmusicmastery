import {readFileSync} from 'node:fs'
import {expect,it} from 'vitest'
import {readingInfo,assessmentTempo,dictationTempo,figureTempo,initialScoreTempo,scoreTempoDefault} from '../course-tempo'
import {bookAudioSections} from '../book-audio-timeline'
import type {CourseBookLesson} from '@/components/solfeo/first-document-lesson'

it('uses the written subdivision, including rests and dotted notes, even once',()=>{
  expect(figureTempo([])).toBe(100)
  expect(figureTempo([1,2,4,8,16])).toBe(100)
  expect(dictationTempo(['E4/16','F4/16','|','G4/4'])).toBe(100)
  for(const value of [32,64,128,256]){
    expect(figureTempo([4,value,16])).toBe(80)
    expect(dictationTempo(['C4/4','|','rest/'+value+'.','G4/2'])).toBe(80)
    expect(assessmentTempo([value],undefined,72)).toBe(80)
    expect(assessmentTempo(undefined,[['E4',0,4/value*60/90,.2]],90)).toBe(80)
  }
  expect(assessmentTempo([16],[['E4',0,.125,.2]],60)).toBe(100)
  expect(assessmentTempo(undefined,[['E4',0,.25,.2]],60)).toBe(100)
  expect(assessmentTempo(undefined,[['E4',0,1/6,.2]],60)).toBe(100)
  expect(assessmentTempo(undefined,undefined,80)).toBe(100)
})

for(const [folder,prefix] of [['solfeo-course/book-audit','local-solfeo-'],['solfeo-infantil-course/books','local-solfeo-kids-']]){
  const read=(id:string):CourseBookLesson=>JSON.parse(readFileSync('local-artifacts/'+folder+'/'+prefix+id+'.json','utf8'))
  it('sets 5.1 page 4 independently for each button in '+folder,()=>{
    const book=read('m04-c12')
    const ids=book.pages[2].blocks.flatMap(b=>b.vector?[b.vector]:[])
    expect(ids.map(id=>initialScoreTempo(book.vectors[id],id))).toEqual([100,100,80])
  })
  it('slows every sextuplet, even when no note is shorter than a sixteenth in '+folder,()=>{
    const book=read('m04-c07')
    const block=book.pages[5].blocks.find(b=>b.vector&&book.vectors[b.vector].audio?.stops?.length===5)!
    const id=block.vector!
    const score=book.vectors[id]
    expect(initialScoreTempo(score,id,block)).toBe(80)
    const sections=bookAudioSections(score.audio!,id)
    expect(sections.map((section,i)=>scoreTempoDefault(score,section,readingInfo(block,i,sections.length).irregular))).toEqual([80,80,80,80,80])
    const practice=read('m04-c02')
    const examples=practice.practice[2].blocks.flatMap(b=>b.vector?[b.vector]:[])
    expect(examples.map(key=>initialScoreTempo(practice.vectors[key],key))).toEqual([100,100,80])
  })
}
