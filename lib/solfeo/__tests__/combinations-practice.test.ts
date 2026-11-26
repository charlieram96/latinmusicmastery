import {describe,it,expect} from 'vitest'
import {readFileSync,existsSync} from 'node:fs'
const book=JSON.parse(readFileSync('local-artifacts/solfeo-course/book-audit/local-solfeo-m02-c05.json','utf8'))
const before=JSON.parse(readFileSync('local-artifacts/solfeo-course/revisions/2026-11-20/class-2-5-before-practice.json','utf8'))
describe('2.5 melodic practice',()=>{
 it('preserves the first practice and offers four routines',()=>{expect(book.practice).toHaveLength(4);expect(book.practice[0]).toEqual(before.practice[0]);expect(book.practicePerTab).toBe(true)})
 it('uses complete bars, no dots, maximum thirds and tonic endings in three staves per new routine',()=>{
  for(const page of book.practice.slice(1)){
   const block=page.blocks.find((b:any)=>b.vector);expect(block.rows).toHaveLength(3)
   for(const row of block.rows){
    const notes=row.bars.flat().filter((n:any)=>!n.rest)
    for(const bar of row.bars){expect(bar.reduce((sum:number,n:any)=>sum+4/n.dur,0)).toBe(4);for(const n of bar)expect(n.dot).toBeUndefined()}
    for(let i=1;i<notes.length;i++)expect(Math.abs('CDEFGAB'.indexOf(notes[i].pitch[0])-'CDEFGAB'.indexOf(notes[i-1].pitch[0]))).toBeLessThanOrEqual(2)
    expect(notes.at(-1)).toEqual({pitch:'C4',dur:1})
   }
   const audio=book.vectors[block.vector].audio;expect(audio.stops).toHaveLength(3);expect(audio.pulses).toHaveLength(36)
  }
 })
 it('provides four digital listening questions with click and two comparison scores',()=>{
  const q=JSON.parse(readFileSync('local-artifacts/solfeo-course/questions.json','utf8'))['local-solfeo-m02-c05-quiz'];expect(q).toHaveLength(4)
  for(const question of q){expect(question.question_type).toBe('audio_choice');expect(question.options.metronome.bpm).toBe(90);expect(existsSync('public'+question.audio_url)).toBe(true)}
  expect(q.filter((q:any)=>q.image_url)).toHaveLength(2)
 })
})
