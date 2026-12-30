import {readFileSync} from 'node:fs'
import {expect,it} from 'vitest'
import {readingInfo,assessmentTempo,dictationTempo,figureTempo,initialScoreTempo,scoreTempoDefault,markedTempoBpm} from '../course-tempo'
import {bookAudioSections,bookAudioTimeline} from '../book-audio-timeline'
import {courseQuestions} from '../course-assessment'
import {quizClickSettings} from '@/lib/quiz/audio-metronome'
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

it('gives a written marking priority only on the corresponding reading',()=>{
  const score={notes:[{dur:32}]}
  const block={rows:[{tempo:' Grave '},{tempo:'ALLEGRO'}]}
  expect([0,1].map(i=>scoreTempoDefault(score,undefined,true,readingInfo(block,i,2).tempo))).toEqual([30,144])
  expect(initialScoreTempo(score,'x',{rows:[{title:'Registro grave'}]})).toBe(80)
  expect(initialScoreTempo({notes:[]},'x',{rows:[{tempo:'Allegretto'}]})).toBe(116)
})

for(const [folder,prefix] of [['solfeo-course/book-audit','local-solfeo-'],['solfeo-infantil-course/books','local-solfeo-kids-']]){
  const read=(id:string):CourseBookLesson=>JSON.parse(readFileSync('local-artifacts/'+folder+'/'+prefix+id+'.json','utf8'))
  it('matches the 7.3 table, every lesson and practice score, and the recorded quiz and exam in '+folder,()=>{
    const book=read('m08-c03')
    const table=book.pages[0].blocks.find(b=>b.text?.includes('data-tempo-bpm'))!.text!
    const rows=table.split('<th scope="row">').slice(1)
    expect(rows).toHaveLength(14)
    for(const row of rows){
      const name=row.split('</th>')[0].replace(/<[^>]+>/g,'')
      const [,start,end]=row.match(/♩ = (\d+)(?:–(\d+))?/)!
      expect(markedTempoBpm(name),name).toBe(Math.round((Number(start)+Number(end??start))/2))
    }
    const tempos=(page:typeof book.pages[number])=>page.blocks.flatMap(b=>b.vector?
      [initialScoreTempo(book.vectors[b.vector],b.vector,b)]:[])
    expect(book.pages.slice(3).map(tempos)).toEqual([
      [30,50,53,71,63,92],[94,114,116,144,166,184],[92,92,92,92,30,92],
    ])
    expect(book.practice.flatMap(tempos)).toEqual([50,63,94,144,92,92,92,92])
    const timeline=(page:number,index:number)=>{
      const block=book.pages[page].blocks.filter(b=>b.vector)[index]
      const score=book.vectors[block.vector!]
      return bookAudioTimeline(score.audio!,initialScoreTempo(score,block.vector!,block))
    }
    const grave=timeline(3,0)
    expect(grave.precount).toBeCloseTo(8)
    expect(grave.score.duration).toBeCloseTo(32)
    expect(grave.clicks.map(c=>c.start)).toEqual(Array.from({length:20},(_,i)=>expect.closeTo(i*2,3)))
    const rit=timeline(5,0).score.pulses!,accel=timeline(5,1).score.pulses!
    expect(Math.max(...rit.map(p=>p.beatSeconds))).toBeGreaterThan(60/92+.1)
    expect(Math.min(...accel.map(p=>p.beatSeconds))).toBeLessThan(60/92-.1)
    for(const pulses of [rit,accel])expect(pulses.at(-1)!.beatSeconds).toBeCloseTo(60/92)
    for(const source of [book,read('m08-c07')])for(const lang of ['es','en']){
      const clip=courseQuestions(source,lang).find(q=>q.audio_url?.endsWith('expression-3-2.wav'))!
      expect(quizClickSettings(clip.options)).toMatchObject({bpm:60,playbackBpm:63})
    }
  })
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
