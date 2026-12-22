import {it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
import {lessonNote} from '../notes'
import {bookAudioSections,bookAudioTimeline} from '../book-audio-timeline'
const read=(p:string)=>JSON.parse(readFileSync(p,'utf8'))
const book=read('local-artifacts/solfeo-course/book-audit/local-solfeo-m03-c14.json')
const diagram=book.pages[0].blocks.find((b:{type:string})=>b.type==='diagram')
const vector=book.vectors[diagram.vector]
it('opens module three with the chromatic scale in both course outlines',()=>{
 for(const root of ['solfeo-course','solfeo-infantil-course']){
  const module=read(`local-artifacts/${root}/structure.json`).sections.find((s:{id:string})=>s.id.endsWith('-m03'))
  expect(module.classes.slice(0,4).map((c:{id:string})=>c.id.slice(-3))).toEqual(['c14','c01','c02','c03'])
  expect(module.classes.map((c:{order_index:number})=>c.order_index)).toEqual(module.classes.map((_:unknown,i:number)=>i))
 }
})
it('engraves 13 whole notes per direction, spelling sharps up and flats down',()=>{
 expect(vector.scaleDirectionLength).toBe(13)
 expect(diagram.rows).toHaveLength(2)
 for(const [direction,row] of diagram.rows.entries()){
  expect(row.meter).toBe('4/4');expect(row.bars).toHaveLength(13);expect(row.intervals).toEqual(Array(12).fill('S'))
  const pitches=row.bars.map((bar:{pitch:string;dur:number}[])=>{expect(bar).toHaveLength(1);expect(bar[0].dur).toBe(1);return bar[0].pitch})
  const midi=pitches.map((p:string)=>lessonNote(p).midi)
  expect(new Set(midi.map((m:number)=>m%12)).size).toBe(12)
  for(let i=1;i<midi.length;i++)expect(midi[i]-midi[i-1]).toBe(direction===0?1:-1)
  expect(pitches.filter((p:string)=>p.includes(direction===0?'#':'b'))).toHaveLength(5)
 }
 // Enharmonic pairs have distinct written staff positions but the same sound.
 const sharp=vector.notes[1],flat=vector.notes[24]
 expect(lessonNote(sharp.pitch).midi).toBe(lessonNote(flat.pitch).midi)
 expect(sharp.y-vector.notes[0].y).toBeCloseTo(0)
 expect(flat.y-vector.notes[25].y).toBeCloseTo(-3.4)
})
it('plays each direction as thirteen complete 4/4 bars at any selected tempo',()=>{
 const split=vector.audio.events.find((e:{visualIndex:number})=>e.visualIndex===13).start
 const sections=bookAudioSections({...vector.audio,stops:[split,vector.audio.duration]},diagram.vector)
 expect(sections).toHaveLength(2)
 for(const section of sections){
  expect(section.events).toHaveLength(13)
  for(const bpm of [60,100,140]){
   const {score,clicks}=bookAudioTimeline(section,bpm)
   expect(score.duration).toBeCloseTo(52*60/bpm)
   expect(clicks.filter(c=>!c.count)).toHaveLength(52)
   score.events.forEach(e=>expect(e.duration).toBeCloseTo(4*60/bpm))
  }
 }
})

it('explains the octave in text just before the chromatic staff in both worlds',()=>{
 const kids=read('local-artifacts/solfeo-infantil-course/books/local-solfeo-kids-m03-c14.json')
 for(const lesson of [book,kids]){
  const blocks=lesson.pages[0].blocks
  expect(blocks[3].text).toMatch(/se sostiene durante cuatro tiempos\.$/)
  expect(blocks[4].type).toBe('p')
  expect(blocks[4].text).toContain('de Do4 a Do5 hay una octava')
  expect(blocks[5].type).toBe('diagram')
 }
})
