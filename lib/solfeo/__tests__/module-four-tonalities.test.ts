import {describe,it,expect} from 'vitest'
import {readFileSync,existsSync} from 'node:fs'
import path from 'node:path'
import {courseQuestions} from '../course-assessment'
import {lessonNote} from '../notes'
const root=process.cwd(),read=(p:string)=>JSON.parse(readFileSync(path.join(root,p),'utf8'))
const outline=read('local-artifacts/solfeo-course/structure.json')
const classes=outline.sections.find((s:any)=>s.id==='local-solfeo-m05').classes.filter((c:any)=>c.id.startsWith('local-solfeo-m05-c'))
const books=classes.map((c:any)=>read(`local-artifacts/solfeo-course/book-audit/${c.id}.json`))
const translations=read('lib/solfeo/book-en.json')
const steps=(ns:any[])=>ns.slice(1).map((n,i)=>lessonNote(n.pitch).midi-lessonNote(ns[i].pitch).midi)
const notes=(r:any)=>r.bars.map((b:any[])=>b[0])
const diagram=(b:any,p:number)=>b.pages[p].blocks.find((x:any)=>x.vector)
describe('Module 4 complete tonality curriculum',()=>{
 it('describes both directions in every melodic minor choice and keeps the right answer after shuffling',()=>{
  for(const b of books){
   const questions=b.questions.filter((q:any)=>q.question_es.includes('menor melódica según el modelo clásico'))
   expect(questions).toHaveLength(b===books[15]?3:1)
   for(const q of questions){
    for(const choice of q.choices){
     expect(choice.es).toMatch(/^Al ascender, .+\. Al descender, .+\.$/)
     expect(choice.en).toMatch(/^On the way up, .+\. On the way down, .+\.$/)
    }
    const answer=q.choices[q.correct]
    expect(answer.es).toMatch(/VI y VII se elevan un semitono\..+ambos recuperan la altura que tienen en la escala menor natural/)
    expect(answer.en).toMatch(/VI and VII are raised by a semitone\..+both return to their pitches in the natural minor scale/)
   }
  }
 })
 it('finishes each mode before moving on and indexes both languages in page order',()=>{
  const index=read('lib/solfeo/course-search-index.json')
  for(const b of books.slice(0,15)){
   const pages=b.pages, search=index[b.id.replace('local-solfeo-','local-solfeo-kids-')]
   expect(pages).toHaveLength(8)
   expect(search.map((r:any)=>r.es[0])).toEqual(pages.map((p:any)=>p.title))
   expect(search.map((r:any)=>r.en[0])).toEqual(pages.map((p:any)=>translations[p.title]))
   expect(pages[3].blocks[1].text).toMatch(/tercera menor.*sexta mayor/)
   for(const [degrees,scale,chords,quality] of [[0,1,2,'mayor'],[3,4,7,'menor']] as const){
    const row=diagram(b,degrees).rows[0]
    expect(row.degreeNames[6]).toBe(degrees===0?'Sensible':'Subtónica')
    expect(notes(row).map((n:any)=>n.pitch)).toEqual(notes(diagram(b,scale).rows[0]).map((n:any)=>n.pitch))
    const pair=diagram(b,chords),v=b.vectors[pair.vector]
    expect(pair.rows).toHaveLength(2)
    expect(pair.rows[0].title).toContain('perfecta '+quality)
    expect(pair.rows[1].title).toContain('V7')
    expect(v.chordPiano).toBe(true)
    expect(v.examples.map((e:any)=>e.title)).toEqual(['Ejemplo 1','Ejemplo 2'])
    expect(v.audio.stops).toHaveLength(2)
    expect(v.audio.stops[0]).toBeCloseTo(v.audio.events[7].start)
    expect(v.audio.events.map((e:any)=>e.visualIndex)).toEqual(v.notes.map((_:any,i:number)=>i))
    expect(v.notes.map((n:any)=>n.pitch)).toEqual(pair.rows.flatMap(notes).map((n:any)=>n.pitch))
   }
  }
 })
 it('uses the requested higher registers without shifting the other major scales',()=>{
  expect(books.slice(0,15).map((b:any)=>notes(diagram(b,1).rows[0])[0].pitch)).toEqual(['C4','G4','D4','A3','E4','B3','F#4','C#4','F4','Bb3','Eb4','Ab3','Db4','Gb4','Cb4'])
  const minorRoots=['A3','E4','B3','F#4','C#4','G#4','D#4','A#3','D4','G4','C4','F4','Bb3','Eb4','Ab3']
  books.slice(0,15).forEach((b:any,i:number)=>{
   for(const page of [4,5,6]) expect(notes(diagram(b,page).rows[0])[0].pitch).toBe(minorRoots[i])
   const chords=[...diagram(b,2).rows,...diagram(b,7).rows]
   expect(lessonNote(notes(chords[2])[0].pitch).midi%12).toBe(lessonNote(minorRoots[i]).midi%12)
   expect((lessonNote(notes(chords[3])[0].pitch).midi-lessonNote(minorRoots[i]).midi+24)%12).toBe(7)
  })
  expect(notes(diagram(books[1],2).rows[1])[0].pitch).toBe('D4')
 })
 it('keeps the requested sharp/flat order, consecutive display numbers and separate routines',()=>{
  expect(books).toHaveLength(16)
  expect(books.slice(0,15).map((b:any)=>b.tonalityModel.major)).toEqual(['C','G','D','A','E','B','F#','C#','F','Bb','Eb','Ab','Db','Gb','Cb'])
  expect(books.slice(0,15).map((b:any)=>b.tonalityModel.fifths)).toEqual([0,1,2,3,4,5,6,7,-1,-2,-3,-4,-5,-6,-7])
  books.forEach((b:any,i:number)=>expect(b.displayNumber).toBe(i+2))
  books.slice(0,15).forEach((b:any,i:number)=>{expect(b.practice).toHaveLength(6);expect(b.practicePerTab).toBe(true);expect(classes[i].items.some((item:any)=>item.item_type==='EXERCISE')).toBe(true);expect(b.sharedPlaybackControls).toBe(true);expect(b.questions).toHaveLength(8);expect(b.practice.every((p:any)=>p.blocks.every((x:any)=>!x.question))).toBe(true)})
  expect(books[15].questions).toHaveLength(20)
  expect(books[15].independentQuestions).toBe(true)
 })
 it('preserves diatonic spelling, the three minor patterns and all four chord structures',()=>{
  for(const b of books.slice(0,15)){
   const scales=[1,4,5,6].map(i=>diagram(b,i))
   const expected=[[2,2,1,2,2,2,1],[2,1,2,2,1,2,2],[2,1,2,2,1,3,1],[2,1,2,2,2,2,1]]
   scales.forEach((s:any,i:number)=>{
    expect(steps(notes(s.rows[0]))).toEqual(expected[i]);expect(steps(notes(s.rows[1]))).toEqual((i===3?expected[1]:expected[i]).slice().reverse().map(n=>-n))
    for(const r of s.rows){expect(new Set(notes(r).slice(0,7).map((n:any)=>n.pitch[0])).size).toBe(7);expect(r.key).toBe(b.tonalityModel.fifths);expect(r.centerWholeMeasures).toBe(true);expect(r.bars.every((bar:any[])=>bar.length===1&&bar[0].dur===1)).toBe(true)}
    expect(s.rows[0].meter).toBe('4/4');expect(s.rows[0].barStyles).toEqual({});expect(s.rows[1].barStyles['7']).toBe('final')
   })
   const chords=[...diagram(b,2).rows,...diagram(b,7).rows]
   chords.forEach((r:any,i:number)=>{
    const pitches=notes(r).slice(0,4).map((n:any)=>lessonNote(n.pitch).midi)
    expect(pitches.map((p:number)=>p-pitches[0])).toEqual(i%2?[0,4,7,10]:i===2?[0,3,7,12]:[0,4,7,12])
    expect(r.meter).toBe('4/4');expect(r.degreeLabels).toEqual(['I','III','V',i%2?'VII':'I','V','III','I']);expect(r.chordNoteLabels).toBeUndefined()
   })
  }
  expect(notes(diagram(books[7],5).rows[0])[6].pitch).toContain('##')
 })
 it('matches every sounding note to its staff position and a four-beat audio grid',()=>{
  const degree=(p:string)=>Number(p.match(/\d+$/)![0])*7+'CDEFGAB'.indexOf(p[0])
  for(const b of books.slice(0,15))for(const page of b.pages)for(const block of page.blocks.filter((x:any)=>x.vector)){
   const v=b.vectors[block.vector],ev=v.audio.events
   expect(v.notes).toHaveLength(ev.length);expect(v.audio.pulses).toHaveLength(ev.length*4)
   expect(v.audio.bpm).toBe(75)
   ev.forEach((e:any,i:number)=>{expect(lessonNote(e.pitch).name).toBe(lessonNote(v.notes[i].pitch).name);expect(e.frequency).toBeCloseTo(lessonNote(e.pitch).frequency,8);expect(e.start).toBeCloseTo(i*4*60/75,6);expect(v.audio.pulses[i*4].beat).toBe(1)})
   let offset=0
   for(const row of block.rows){const ns=v.notes.slice(offset,offset+row.bars.length);ns.slice(1).forEach((n:any,i:number)=>{expect(n.y-ns[i].y).toBeCloseTo(-(degree(n.pitch)-degree(ns[i].pitch))*3.4,5);expect(n.x-ns[i].x).toBeGreaterThan(35)});offset+=ns.length}
  }
 })
 it('has translated material, unique quiz options, existing media and mirrored student books',()=>{
  for(const b of books){
   const mirror=read(`local-artifacts/solfeo-infantil-course/books/${b.id.replace('local-solfeo-','local-solfeo-kids-')}.json`)
   expect(mirror.pages).toEqual(b.pages);expect(mirror.practice).toEqual(b.practice);expect(mirror.questions).toEqual(b.questions)
   for(const locale of ['es','en']) for(const q of courseQuestions(b,locale).filter(q=>q.audio_url)) expect((q.options as any).metronome).toEqual({bpm:80});
   for(const q of b.questions){if(q.audio_url){expect(q.metronome).toEqual({bpm:80});expect(q.audio_url).toContain('-sync.wav');const wav=readFileSync(path.join(root,'public',q.audio_url));const seconds=wav.readUInt32LE(40)/wav.readUInt32LE(28);expect([12,24]).toContain(seconds)}expect(q.question_en).toBeTruthy();expect(q.explanation_en).toBeTruthy();expect(new Set(q.choices.map((c:any)=>c.es)).size).toBe(q.choices.length);expect(q.choices[q.correct]).toBeTruthy();for(const url of [q.image_url,q.audio_url].filter(Boolean))expect(existsSync(path.join(root,'public',url))).toBe(true)}
   for(const p of [...b.pages,...b.practice]){expect(translations[p.title]).toBeTruthy();for(const x of p.blocks)if(x.text)expect(translations[x.text]).toBeTruthy()}
  }
 })
})
