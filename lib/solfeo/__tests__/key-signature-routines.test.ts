import {describe,it,expect} from 'vitest'
import {readFileSync,existsSync} from 'node:fs'
import {keyRoutineGroups,majorScale,majorScaleDirections,staffStep} from '../key-signature-routines'
import {lessonNote} from '../notes'
import {gradeQuestion} from '@/lib/quiz/grading'
const read=(p:string)=>JSON.parse(readFileSync(p,'utf8'))
const root='local-artifacts/solfeo-course/'
describe('3.3 progressive routines',()=>{
 it('follows increasing sharp and flat counts and preserves diatonic spelling across octaves',()=>{
  const scales=['sharps-a','sharps-b','flats-a','flats-b'].flatMap(k=>keyRoutineGroups[k]);expect(scales).toHaveLength(16)
  expect(scales.map(s=>s.notes[0])).toEqual(['C4','G4','D4','A4','E4','B4','F#4','C#4','C4','F4','Bb4','Eb4','Ab4','Db4','Gb4','Cb4'])
  expect(scales.map(s=>s.signature)).toEqual([0,1,2,3,4,5,6,7,0,-1,-2,-3,-4,-5,-6,-7])
  for(const r of scales){const midi=r.notes.map(p=>lessonNote(p).midi);expect(midi.slice(1).map((v,i)=>v-midi[i])).toEqual([2,2,1,2,2,2,1]);expect(r.notes.slice(1).map((p,i)=>staffStep(p)-staffStep(r.notes[i]))).toEqual([1,1,1,1,1,1,1]);expect(midi[7]-midi[0]).toBe(12)}
  expect(majorScale('C',-7)[0]).toBe('Cb4');expect(lessonNote('Cb4').midi).toBe(59)
  expect(majorScale('F',6)).toContain('E#5');expect(staffStep('F4')-staffStep('E4')).toBe(1)
 })
 it('shows and plays every major scale in both directions with matching intervals and degrees',()=>{
  for(const key of ['sharps-a','sharps-b','flats-a','flats-b'])for(const routine of keyRoutineGroups[key]){
   const [up,down]=majorScaleDirections(routine.notes)
   expect(up.pitches).toEqual(routine.notes);expect(down.pitches).toEqual([...routine.notes].reverse())
   expect(up.intervals).toEqual(['T','T','ST','T','T','T','ST'])
   expect(down.intervals).toEqual(['ST','T','T','T','ST','T','T'])
   expect(down.degrees).toEqual([...up.degrees].reverse())
   expect(down.pitches.at(-1)).toBe(up.pitches[0])
   expect(up.pitches.concat(down.pitches)).toHaveLength(16)
  }
 })
 it('moves content without losing source scores, media or translations',()=>{
  const a=read(root+'book-audit/local-solfeo-m03-c01.json'),b=read(root+'book-audit/local-solfeo-m03-c02.json'),old=read(root+'backups/m03-routines-20261122/c02.json')
  expect(a.practice).toHaveLength(3);expect(b.practice).toHaveLength(10);expect(b.pages).toHaveLength(5);expect(b.practicePerTab).toBe(true)
  expect(b.practice.slice(8).map((p:any)=>p.blocks[0].type)).toEqual(['symbol-trace','symbol-trace'])
  expect(b.practice[4].title).toBe('Semitonos cromáticos y diatónicos');expect(b.practice[4].blocks.filter((x:any)=>x.vector)).toHaveLength(4)
  const archived=read(root+'backups/m03-c02-exercises-09-10-20261123/classic.json')
  expect(archived.practice).toHaveLength(2)
  for(let i=0;i<2;i++){
   const current=archived.practice[i].blocks[1],original=old.pages[5+i].blocks[0]
   const normalize=(bars:any[])=>bars.map(bar=>bar.map(({showAcc,...n}:any)=>n))
   const expected=original.rows.flatMap((r:any)=>[...r.bars,[{pitch:'C4',dur:1}]])
   expect(normalize(current.rows.flatMap((r:any)=>r.bars))).toEqual(normalize(expected))
   const audio=archived.vectors[current.vector].audio,previous=old.vectors[original.vector].audio
   expect(audio.duration-previous.duration).toBeCloseTo(original.rows.length*4*60/audio.bpm)
   for(const end of audio.stops){const last=audio.events.filter((e:any)=>e.start<end).at(-1);expect(last.pitch).toBe('C4');expect(end-last.start).toBeCloseTo(4*60/audio.bpm)}
   for(const e of audio.events)expect(lessonNote(e.pitch).midi).toBe(lessonNote(archived.vectors[current.vector].notes[e.visualIndex].pitch).midi)
   for(const row of current.rows)for(const bar of row.bars){const active=new Map();for(const n of bar){if(!n.pitch)continue;if(active.get(n.pitch[0]+n.pitch.slice(-1))===n.pitch)expect(n.showAcc).not.toBe(true);active.set(n.pitch[0]+n.pitch.slice(-1),n.pitch)}}
   expect(archived.vectors[current.vector].examples).toHaveLength(original.rows.length)
  }
  for(const p of b.practice){for(const block of p.blocks)if(block.vector)expect(b.vectors[block.vector]).toBeTruthy()}
  const kids=read('local-artifacts/solfeo-infantil-course/books/local-solfeo-kids-m03-c02.json');expect(kids.practice).toEqual(b.practice)
 })
 it('contains four ungraded routines per new group and correct enharmonic audio pitches',()=>{
  for(const group of Object.values(keyRoutineGroups)){expect(group).toHaveLength(4);for(const r of group)r.notes.forEach(p=>expect(lessonNote(p).frequency).toBeGreaterThan(0))}
  for(const r of keyRoutineGroups.enharmonic)expect(lessonNote(r.notes[0]).midi).toBe(lessonNote(r.notes[1]).midi)
 })
 it('grades all 20 bilingual quiz questions and resolves their media',()=>{
  const qs=read(root+'questions.json')['local-solfeo-m03-c02-quiz'];expect(qs).toHaveLength(20);expect(new Set(qs.map((q:any)=>q.question_type)).size).toBeGreaterThanOrEqual(6)
  for(const q of qs){for(const field of ['image_url','audio_url'])if(q[field])expect(existsSync('public'+q[field])).toBe(true)
   for(const es of [false,true]){const localized={...q,options:es?q.options_es:q.options};const opts=localized.options;const answer=q.question_type==='matching_pairs'?Object.fromEntries(opts.pairs.map((p:any)=>[p.id,p.right])):q.question_type==='ordering_sequence'?opts.items.map((p:any)=>p.id):q.question_type==='fill_in_blank'?Object.fromEntries(opts.blanks.map((p:any)=>[p.id,p.answer])):q.correct_answer;expect(gradeQuestion(localized,answer)).toBe(true);expect(gradeQuestion(localized,'wrong')).toBe(false)}
  }
 })
})
