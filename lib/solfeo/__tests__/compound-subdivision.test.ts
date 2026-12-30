import {it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
import {hasTernaryBeats,pulseClicks} from '../compound-subdivision'
import {readingInfo,initialScoreTempo} from '../course-tempo'
import {courseQuestions} from '../course-assessment'
import {quizClickSettings} from '@/lib/quiz/audio-metronome'
import type {CourseBookLesson} from '@/components/solfeo/first-document-lesson'

it('subdivides the dotted beat without changing beat boundaries',()=>{
  for(const beats of [2,3,4]){
    expect(hasTernaryBeats(beats*3+'/8',beats)).toBe(true)
    expect(hasTernaryBeats(beats+'/4',beats)).toBe(false)
    expect(pulseClicks(0,.75)).toEqual([0])
    expect(pulseClicks(.75,.75,true)).toEqual([.75,1,1.25])
  }
  expect(hasTernaryBeats('3/8',3)).toBe(false)
  expect(hasTernaryBeats('6/4',6)).toBe(false)
  expect(hasTernaryBeats(undefined,2)).toBe(false)
})

it('keeps the 2/4 triplet and regular 6/8 controls independent within a comparison',()=>{
  const rows=[{meter:'2/4',tupletGroups:[{indices:[0,1,2]}]},{meter:'6/8'}]
  expect(readingInfo({rows},0,2)).toEqual({meter:'2/4',irregular:true})
  expect(readingInfo({rows},1,2)).toEqual({meter:'6/8',irregular:false})
})

it('recognizes the second reading on 5.6 page 11 and its matching bilingual quiz',()=>{
  const book:CourseBookLesson=JSON.parse(readFileSync('local-artifacts/solfeo-infantil-course/books/local-solfeo-kids-m04-c06.json','utf8'))
  const block=book.pages[9].blocks.find(b=>b.vector&&readingInfo(b).meter==='6/8')!
  const id=block.vector!
  expect(initialScoreTempo(book.vectors[id],id,block)).toBe(80)
  for(const lang of ['es','en']){
    const questions=courseQuestions(book,lang)
    const metronome=quizClickSettings(questions.find(q=>q.audio_url?.endsWith('tuplets/q3.wav'))!.options)
    expect(metronome).toMatchObject({meter:'6/8',irregular:true,beatsPerBar:2})
  }
})
