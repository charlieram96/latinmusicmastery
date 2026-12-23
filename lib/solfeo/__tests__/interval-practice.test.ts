import {describe,it,expect} from 'vitest'
import {readFileSync,existsSync} from 'node:fs'
import {INTERVAL_PRACTICE} from '../interval-practice'
import {INTERVAL_FAMILIES,intervalSemitoneSteps,intervalKeyboard,intervalStaffY} from '../interval-examples'
import {lessonNote} from '../notes'
import {gradeQuestion} from '@/lib/quiz/grading'
import {localizeRow} from '@/lib/i18n/localize'
import type {QuizQuestion} from '@/types/modules'
const read=(p:string)=>JSON.parse(readFileSync(p,'utf8'))
describe('3.11 interval practice and assessment',()=>{
 it('covers every taught interval in eight routine groups with varied tonics and valid notation',()=>{
  expect(INTERVAL_PRACTICE).toHaveLength(8)
  expect(INTERVAL_PRACTICE[0].items[0].id).toBe('P1')
  expect(INTERVAL_PRACTICE.flatMap(g=>g.items)).toHaveLength(32)
  const items=INTERVAL_PRACTICE.flatMap(g=>g.items)
  expect(new Set(items.map(i=>i.id))).toEqual(new Set(Object.values(INTERVAL_FAMILIES).flat().map(i=>i.id)))
  expect(new Set(items.map(i=>i.lower)).size).toBeGreaterThanOrEqual(6)
  for(const group of INTERVAL_PRACTICE){for(const item of group.items){
   expect(lessonNote(item.upper).midi-lessonNote(item.lower!).midi).toBe(item.semitones)
   const letterSteps=(p:string)=>Number(p.at(-1))*7+'CDEFGAB'.indexOf(p[0])
   expect(letterSteps(item.upper)-letterSteps(item.lower!)+1).toBe(item.number)
   const keys=intervalKeyboard(item)
   expect(keys.filter(k=>!k.black)).toHaveLength(8)
   expect(keys[0].x).toBe(50)
   expect(keys.at(-1)!.x).toBe(750)
   for(const p of [item.lower!,item.upper])expect(keys.some(k=>k.midi===lessonNote(p).midi)).toBe(true)
   for(const step of intervalSemitoneSteps(item)){expect(lessonNote(step.to).midi-lessonNote(step.from).midi).toBe(1);expect(step.chromatic).toBe(step.from[0]===step.to[0])}
  }}
  expect(intervalStaffY('F5')).toBe(60);expect(intervalStaffY('G5')).toBe(50)
 })
 it('shares eight practice-only pages between worlds and retains a backup',()=>{
  const a=read('local-artifacts/solfeo-course/book-audit/local-solfeo-m03-c16.json'),b=read('local-artifacts/solfeo-infantil-course/books/local-solfeo-kids-m03-c16.json')
  for(const base of ['solfeo-course/book-audit/local-solfeo','solfeo-infantil-course/books/local-solfeo-kids']){
   const source=read('local-artifacts/'+base+'-m03-c03.json')
   expect(source.lessonOnly).toBe(true)
   expect(source.practice).toEqual([])
   expect(read('local-artifacts/'+base+'-m03-c16.json').lessonOnly).toBeFalsy()
  }
  expect(a.practicePerTab).toBe(true);expect(a.practice).toHaveLength(8);expect(a.practice).toEqual(b.practice)
  expect(a.practice.every((p:any)=>p.blocks.every((b:any)=>b.type==='interval-practice'))).toBe(true)
  expect(existsSync('local-artifacts/solfeo-course/backups/m03-c03-practice-20261123/classic.json')).toBe(true)
 })
 it('grades all twenty authored questions in both languages and supplies every asset',()=>{
  const source=read('local-artifacts/solfeo-course/questions.json')['local-solfeo-m03-c16-quiz'] as QuizQuestion[]
  expect(source).toHaveLength(20);expect(new Set(source.map(q=>q.question_type)).size).toBeGreaterThanOrEqual(6)
  for(const lang of ['es','en'] as const)for(const raw of source){
   const q=localizeRow({...raw},lang,['question','explanation','options'])!,o=q.options as any
   const answer=q.question_type==='matching_pairs'?Object.fromEntries(o.pairs.map((p:any)=>[p.id,p.right])):q.question_type==='fill_in_blank'?Object.fromEntries(o.blanks.map((b:any)=>[b.id,b.answer])):q.question_type==='ordering_sequence'?[...o.items].sort((a:any,b:any)=>a.correctPosition-b.correctPosition).map((i:any)=>i.id):q.correct_answer
   expect(gradeQuestion(q,answer),q.id).toBe(true)
   expect(gradeQuestion(q,null),q.id).toBe(false)
   for(const asset of [q.audio_url,q.image_url])if(asset)expect(existsSync('public'+asset)).toBe(true)
  }
  const manifest=read('public/local-course-assets/solfeo/intervalos-33/manifest.json')
  for(const clip of Object.values(manifest) as any[])expect(clip.frequencies).toEqual(clip.notes.map((p:string)=>lessonNote(p).frequency))
 })
})

it('maps authored quiz audio time to the correct written note, including reverse and simultaneous playback',async()=>{
 const {intervalQuizAudio}=await import('../interval-quiz-audio')
 const clip=(id:string)=>intervalQuizAudio(`/local-course-assets/solfeo/intervalos-33/${id}.wav`)!
 expect(clip('second-major').active(0)).toBeNull()
 expect(clip('second-major').active(.15)).toBe(0)
 expect(clip('second-major').active(3.16)).toBe(1)
 expect(clip('second-major').active(6.2)).toBeNull()
 expect(clip('third-down').active(.2)).toBe(1)
 expect(clip('third-down').active(3.2)).toBe(0)
 expect(clip('harmonic').active(.2)).toBe(2)
 expect(clip('harmonic').active(3.2)).toBeNull()
 expect(intervalQuizAudio('/other-course.wav')).toBeNull()
})
