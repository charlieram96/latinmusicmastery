import {chromaticFragment,chromaticRounds} from '../chromatic-practice'
import {courseQuestions} from '../course-assessment'
import {lessonDictations} from '../dictation-course'
import {it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
import {bookText} from '../book-translation'
import {lessonNote} from '../notes'
import {bookAudioSections,bookAudioTimeline} from '../book-audio-timeline'
const read=(p:string)=>JSON.parse(readFileSync(p,'utf8'))
const book=read('local-artifacts/solfeo-course/book-audit/local-solfeo-m03-c14.json')
const diagram=book.pages[0].blocks.at(-1)
const vector=book.vectors[diagram.vector]
it('opens module three with the chromatic scale in both course outlines',()=>{
 for(const root of ['solfeo-course','solfeo-infantil-course']){
  const module=read(`local-artifacts/${root}/structure.json`).sections.find((s:{id:string})=>s.id.endsWith('-m03'))
  expect(module.classes.slice(0,4).map((c:{id:string})=>c.id.slice(-3))).toEqual(['c14','c01','c03','c13'])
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

for(const base of ['solfeo-course/book-audit/local-solfeo','solfeo-infantil-course/books/local-solfeo-kids']){
 it('introduces accidentals with the interactive 4.1 staff before the scale in '+base,()=>{
  const lesson=read('local-artifacts/'+base+'-m03-c14.json')
  const reference=read('local-artifacts/'+base+'-m03-c02.json')
  const page=lesson.pages[0],blocks=page.blocks
  expect(page.layout).toBe('source-sections')
  const diagrams=blocks.filter((b:{type:string})=>b.type==='diagram')
  expect(diagrams.map((d:{vector:string})=>d.vector)).toEqual(['m03-c02-accidental-effects','m03-c14-octave-pairs',diagram.vector])
  const id=diagrams[0].vector, notes=lesson.vectors[id].notes
  expect(lesson.vectors[id]).toEqual(reference.vectors[id])
  expect(notes.map((n:{pitch:string})=>lessonNote(n.pitch).midi)).toEqual([65,66,71,70,68,67])
  for(const i of [0,2,4]) expect(notes[i].y).toBe(notes[i+1].y)
  const table=blocks.find((b:{text?:string})=>b.text?.includes('<table>'))
  expect(blocks.indexOf(table)).toBeLessThan(blocks.indexOf(diagrams[0]))
  for(const name of ['Sostenido','Bemol','Becuadro'])expect(table.text).toContain(name)
  for(const block of blocks)if(block.text)expect(bookText(block.text,'en')).not.toBe(block.text)
  expect(blocks.at(-4).text).toMatch(/se sostiene durante cuatro tiempos\.$/)
  expect(blocks.at(-3).text).toContain('de Do4 a Do5 hay una octava')
  const pairs=blocks.at(-2), staff=lesson.vectors[pairs.vector]
  expect(pairs.rows).toHaveLength(1)
  expect(pairs.rows[0].meter).toBe('4/4')
  expect(pairs.rows[0].bars).toEqual(['C4','C5','E4','E5','F4','F5'].map(pitch=>[{pitch,dur:1}]))
  expect(staff.illustrationOnly).toBe(true)
  expect(staff.notes.map((n:{pitch:string})=>lessonNote(n.pitch).midi)).toEqual([60,72,64,76,65,77])
  for(const i of [0,2,4]) expect(staff.notes[i].y-staff.notes[i+1].y).toBeCloseTo(7*3.4)
  expect(staff.svg.match(/>1 octava</g)).toHaveLength(3)
  expect(lesson.vectors[blocks.at(-1).vector].continuousScale).toBe(true)
 })
}

it('keeps a single exercise before the dictation and a four-question quiz in both worlds',()=>{
 for(const root of ['solfeo-course','solfeo-infantil-course']){
  const outline=read('local-artifacts/'+root+'/structure.json')
  const first=outline.sections.find((s:{id:string})=>s.id.endsWith('-m03')).classes[0]
  expect(first.items.map((item:{item_type:string})=>item.item_type)).toEqual(['VIDEO','EXERCISE','QUIZ'])
  const lesson=read('local-artifacts/'+root+(root==='solfeo-course'?'/book-audit/':'/books/')+first.id+'.json')
  expect(lesson.chromaticPractice).toBe(true)
  expect(lesson.lessonOnly).toBe(false)
  expect(lesson.dictationPracticeOnly).toBe(true)
  expect(lessonDictations(lesson.module,lesson.displayNumber)?.slice(0,3)).toHaveLength(3)
  for(const locale of ['es','en']){
   const quiz=courseQuestions(lesson,locale)
   expect(quiz).toHaveLength(4)
   expect(quiz.map(q=>q.correct_answer)).toEqual(['1','0','2','1'])
  }
 }
})

it('uses two trace rounds and two singing rounds in complete chromatic 4/4 measures',()=>{
 expect(chromaticRounds.map(r=>r.trace)).toEqual([true,true,false,false])
 for(const [i,round] of chromaticRounds.entries()){
  const {notes,bars,strokes}=chromaticFragment(round)
  expect(notes.length*round.beats).toBe(bars.length*4)
  expect(strokes.length).toBe([8,4,0,0][i])
  for(const [j,n] of notes.entries()){
   if(j) expect(lessonNote(n.pitch).midi-lessonNote(notes[j-1].pitch).midi).toBe(i%2?-1:1)
   if(n.sign)expect(n.sign).toBe(i%2?'flat':'sharp')
   expect(n.x-32).toBeGreaterThan(bars[Math.floor(j*round.beats/4)-1]??74)
  }
 }
})
