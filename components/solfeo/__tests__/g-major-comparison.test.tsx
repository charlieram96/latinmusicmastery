import {readFileSync} from 'node:fs'
import {it,expect} from 'vitest'
import {lessonPageTitles} from '@/lib/solfeo/lesson-page-titles'
import {renderToStaticMarkup} from 'react-dom/server'
import {chordLesson,DominantIntro,TriadGuide,chordPositions,gMajorScale,gMajorPlate,eMinorPlate,eHarmonicMinorScale,comparisonPage,blockChord,demonstrationChord,mergeGMajorScale} from '../g-major-comparison'
import {bookAudioSections,bookAudioTimeline} from '@/lib/solfeo/book-audio-timeline'
import {lessonNote} from '@/lib/solfeo/notes'
import type {ManualPage} from '../manual-book-page'
import {minorDegreeVector,eMelodicMinorScale} from '../g-major-comparison'
const editions=['solfeo-course/book-audit/local-solfeo','solfeo-infantil-course/books/local-solfeo-kids']
it.each(editions)('moves the entire G scale after the degrees and keeps one menu entry in %s',base=>{
 const book=JSON.parse(readFileSync('local-artifacts/'+base+'-m05-c20.json','utf8'))
 const [degrees,scale,...following]=book.pages
 const pages=mergeGMajorScale(book.id,book.pages)
 expect(pages[0].blocks).toEqual([...degrees.blocks,{type:'h',text:scale.title},...scale.blocks])
 expect(pages[1]).toEqual(following[0])
 const [,minorDegrees,natural,harmonic,melodic,chords]=following
 expect(pages[2].blocks).toEqual([...minorDegrees.blocks,{type:'h',text:natural.title},...natural.blocks,...chords.blocks])
 expect(pages.slice(3)).toEqual([harmonic,melodic])
 expect(mergeGMajorScale(book.id,pages)).toBe(pages)
 expect(mergeGMajorScale('local-solfeo-m05-c01',book.pages)).toBe(book.pages)
 for(const es of [true,false]){
  const titles=lessonPageTitles(pages.map(page=>comparisonPage(page,es).title),book.module,book.number,es)
  expect(titles).toHaveLength(7)
  expect(titles[3]).toContain(es?'Mi menor':'E minor')
  expect(titles.slice(4,6)).toEqual([harmonic.title,melodic.title])
  expect(titles).not.toContain(natural.title)
  expect(titles[1]).toBe(degrees.title)
  expect(titles).not.toContain(scale.title)
  expect(titles[2]).toContain(es?'Acordes y arpegios':'chords and arpeggios')
 }
})
it.each(editions)('pairs the four-beat chords with the original arpeggios in %s',base=>{
 const book=JSON.parse(readFileSync('local-artifacts/'+base+'-m05-c20.json','utf8'))
 book.pages.forEach((page:ManualPage,i:number)=>{
  if(i===5||i===6)return // The two minor scale pages have their own degree models.
  if(i!==2&&i!==7)expect(comparisonPage(page,true)).toBe(page)
  else{
   expect(comparisonPage(page,true).title).toContain('Acordes y arpegios')
   expect(comparisonPage(page,false).title).toContain('chords and arpeggios')
  }
 })
 const sections=bookAudioSections(book.vectors[gMajorPlate].audio,gMajorPlate)
 expect(sections).toHaveLength(2)
 sections.forEach((a,i)=>{
  const chord=blockChord(a,i===1)
  const expected=i?['D4','F#4','A4','C5']:['G4','B4','D5']
  if(!i)expect(a.events.slice(0,3).map(e=>e.pitch)).toEqual(['G3','B3','D4'])
  chord.events.forEach((e,k)=>expect(e.frequency).toBeCloseTo(a.events[k].frequency*(i?1:2)))
  expect(chord.events.map(e=>e.pitch)).toEqual(expected)
  expect(a.events).toHaveLength(7)
  expect(a.events[1].start).toBeGreaterThan(0)
  for(const bpm of [60,100]){
   const {precount,score,clicks}=bookAudioTimeline(chord,bpm)
   expect(precount).toBeCloseTo(240/bpm)
   expect(clicks).toHaveLength(8)
   for(const e of score.events){
    expect(e.start).toBe(0)
    expect(e.duration).toBeCloseTo(240/bpm)
    expect(e.frequency).toBe(lessonNote(e.pitch).frequency)
   }
  }
 })
})

it.each(editions)('plays the altered degrees before each complete minor scale and ends with a harmony note in %s',base=>{
 const book=JSON.parse(readFileSync('local-artifacts/'+base+'-m05-c20.json','utf8'))
 const merged=mergeGMajorScale(book.id,book.pages)
 for(const es of [true,false])for(const melodic of [false,true]){
  const scale=melodic?eMelodicMinorScale:eHarmonicMinorScale
  const page=comparisonPage(merged[melodic?4:3],es)
  const diagrams=page.blocks.filter(b=>b.vector)
  expect(diagrams.map(b=>b.vector)).toEqual([scale+'-degrees',scale])
  expect(page.layout).toBe('full-width')
  const v=minorDegreeVector(diagrams[0].vector!,book.vectors,es)!
  const ascent=['E4','F#4','G4','A4','B4',melodic?'C#5':'C5','D#5','E5']
  const descent=['E5',melodic?'D5':'D#5','C5','B4','A4','G4','F#4','E4']
  expect(v.notes.map(n=>n.pitch)).toEqual(ascent)
  expect(v.svg).toContain('>Sensible<')
  expect(v.svg).not.toContain('>Subtónica<')
  expect(v.svg.split('\uE262').length-1).toBe(melodic?2:1)
  expect(v.svg).toContain(es?'Grados de Mi menor':'Degrees I to VIII')
  const {score,precount}=bookAudioTimeline(v.audio!,100)
  expect(precount).toBeCloseTo(2.4)
  expect(score.events.map(n=>n.pitch)).toEqual(ascent)
  score.events.forEach((n,i)=>{
   expect(n.visualIndex).toBe(i)
   expect(n.frequency).toBeCloseTo(lessonNote(ascent[i]).frequency)
   expect(n.start).toBeCloseTo(2.4*i)
  })
  expect(book.vectors[scale].audio.events.map((n:{pitch:string})=>n.pitch)).toEqual([...ascent,...descent])
  expect(page.blocks.at(-1)?.kind).toBe('course-note')
  expect(page.blocks.at(-1)?.text).toContain(es?'Si–Re♯–Fa♯–La':'B–D♯–F♯–A')
  const paragraphs=page.blocks.at(-1)!.text!.split('\n\n')
  expect(paragraphs).toHaveLength(4)
  expect(paragraphs[0]).toContain(es?'Mi–Sol–Si':'E–G–B')
  expect(paragraphs[1]).toContain(es?'tercera mayor, una quinta justa y una séptima menor':'major third, a perfect fifth and a minor seventh')
  expect(paragraphs[2]).toContain(es?'sensible':'leading tone')
  for(const interval of (es?['Si–Re♯','Si–Fa♯','Si–La']:['B–D♯','B–F♯','B–A']))expect(paragraphs[2]).toContain('('+interval+')')
  expect(paragraphs[3]).toContain(es?'menor melódica ascendente':'ascending E melodic minor')
  expect(paragraphs[3]).toContain(es?'página 4':'page 4')
  expect(page.blocks.at(-1)).toEqual(comparisonPage(merged[melodic?3:4],es).blocks.at(-1))
  const intro=page.blocks.slice(0,page.blocks.indexOf(diagrams[0])).map(b=>b.text).join(' ')
  expect(intro).toContain(melodic?'T–ST–T–T–T–T–ST':'T–ST–T–T–ST–(T + ST)–ST')
  expect(intro).toContain(melodic?(es?'Mi–Re–Do–Si–La–Sol–Fa♯–Mi':'E–D–C–B–A–G–F♯–E'):(es?'tanto al subir como al bajar':'both ascending and descending'))
 }
})

it.each(editions)('keeps the introduction and three independent comparison triads on the G major page in %s',base=>{
 const book=JSON.parse(readFileSync('local-artifacts/'+base+'-m05-c20.json','utf8'))
 const original=book.pages[2]
 for(const es of [true,false]){
  const page=comparisonPage(original,es)
  expect(page.blocks.slice(0,-1)).toHaveLength(6)
  expect(page.blocks[0].text).toContain(es?'escala mayor o menor':'major or minor scale')
  expect(page.blocks.at(-2)?.text).toContain(es?'demostración':'demonstration')
  expect(page.blocks.at(-1)).toBe(original.blocks[1])
 }
 const major=blockChord(bookAudioSections(book.vectors[gMajorPlate].audio,gMajorPlate)[0],false)
 const variants=[['G4','Bb4','D5'],['G4','Bb4','Db5'],['G4','B4','D#5']]
 const intervals=[[0,3,7],[0,3,6],[0,4,8]]
 variants.forEach((notes,i)=>{
  const chord=demonstrationChord(major,i)
  expect(chord.events.map(e=>e.pitch)).toEqual(notes)
  chord.events.forEach((event,j)=>{
   expect(event.frequency).toBeCloseTo(lessonNote('G4').frequency*2**(intervals[i][j]/12))
   expect(event.start).toBe(0)
   expect(event.duration).toBeCloseTo(240/chord.bpm)
  })
 })
 expect(major.events.map(e=>e.pitch)).toEqual(['G4','B4','D5'])
})

it.each(editions)('introduces each dominant in its own key and preserves the original arpeggios in %s',base=>{
 for(const [id,index,tonic,dominant,name,leading] of [
  ['20',2,['G4','B4','D5'],['D4','F#4','A4','C5'],'Sol mayor','Fa♯'],
  ['20',7,['E4','G4','B4'],['B3','D#4','F#4','A4'],'Mi menor','Re♯'],
  ['01',7,['A3','C4','E4'],['E4','G#4','B4','D5'],'La menor','Sol♯'],
 ] as const){
  const book=JSON.parse(readFileSync('local-artifacts/'+base+'-m05-c'+id+'.json','utf8'))
  const page=book.pages[index]
  const plate=page.blocks.at(-1).vector
  const [first,second]=bookAudioSections(book.vectors[plate].audio,plate)
  for(const es of [true,false]){
   const lesson=chordLesson(plate,es)!
   const content=comparisonPage(page,es)
   expect(content.title).toContain(es?name:lesson.name)
   expect(content.blocks.at(-1)).toBe(page.blocks.at(-1))
   expect(JSON.stringify(content.blocks.slice(0,-1))).not.toContain(es?'sensible':'leading tone')
   const html=renderToStaticMarkup(<DominantIntro lesson={lesson} arpeggio={second} es={es}/>)
   expect(html).toContain('<summary><span>'+(es?'Notas y grados del V7 de ':'Notes and degrees of V7 in ')+lesson.name)
   expect(html).toContain(es?leading:dominant[1][0]+'♯')
   expect(html.includes(es?'escala de '+name+' armónica':'harmonic minor scale')).toBe(index===7)
   expect(html.match(/scope="row"/g)).toHaveLength(4)
   expect(html).toContain(es?'Séptima menor':'Minor seventh')
  }
  for(const [arpeggio,isV7,expected] of [[first,false,tonic],[second,true,dominant]] as const){
   const chord=blockChord(arpeggio,isV7,plate)
   expect(chord.events.map(n=>n.pitch)).toEqual(expected)
   expect(arpeggio.events).toHaveLength(7)
   expect(arpeggio.events[1].start).toBeGreaterThan(0)
   for(const note of bookAudioTimeline(chord,100).score.events){
    expect(note.start).toBe(0)
    expect(note.duration).toBeCloseTo(2.4)
    expect(note.frequency).toBe(lessonNote(note.pitch).frequency)
   }
  }
 }
})

it('names both intervals from the root of each demonstration triad in both languages',()=>{
 const es=renderToStaticMarkup(<TriadGuide es selected={1}/>)
 const en=renderToStaticMarkup(<TriadGuide es={false} selected={2}/>)
 expect(es).toContain('Tercera menor (Sol–Si♭) y quinta justa (Sol–Re).')
 expect(es).toContain('Tercera menor (Sol–Si♭) y quinta disminuida (Sol–Re♭).')
 expect(es).toContain('Tercera mayor (Sol–Si) y quinta aumentada (Sol–Re♯).')
 expect(es).toMatch(/aria-current="true"><dt[^>]*>Tríada disminuida/)
 expect(en).toMatch(/aria-current="true"><dt[^>]*>Augmented triad/)
 expect(en).toContain('Minor third (G–B♭) and perfect fifth (G–D).')
 expect(en).toContain('Minor third (G–B♭) and diminished fifth (G–D♭).')
 expect(en).toContain('Major third (G–B) and augmented fifth (G–D♯).')
})

it.each(editions)('reviews the existing G scale and rotates the bass without changing the chord in %s',base=>{
 const book=JSON.parse(readFileSync('local-artifacts/'+base+'-m05-c20.json','utf8'))
 expect(book.vectors[gMajorScale].continuousScale).toBeTruthy()
 const [tonic,dominant]=bookAudioSections(book.vectors[gMajorPlate].audio,gMajorPlate)
 const triads=chordPositions(tonic,false,gMajorPlate),sevenths=chordPositions(dominant,true,gMajorPlate)
 expect(triads.map(chord=>chord.events.map(e=>e.pitch))).toEqual([
  ['G3','B3','D4','G4'],['B3','D4','G4','B4'],['D4','G4','B4','D5'],['G4','B4','D5','G5']
 ])
 expect(sevenths.map(chord=>chord.events.map(e=>e.pitch))).toEqual([
  ['D4','F#4','A4','C5'],['F#4','A4','C5','D5'],['A4','C5','D5','F#5'],
  ['C5','D5','F#5','A5'],['D5','F#5','A5','C6']
 ])
 for(const chord of [...triads,...sevenths]){
  const {score,precount}=bookAudioTimeline(chord,100)
  expect(precount).toBeCloseTo(2.4)
  score.events.forEach((note,i)=>{
   expect(note.start).toBe(0)
   expect(note.visualIndex).toBe(i)
   expect(note.duration).toBeCloseTo(2.4)
   expect(note.frequency).toBe(lessonNote(note.pitch).frequency)
  })
 }
})

it.each(editions)('places E minor after G major with harmonic scale and correct chord inversions in %s',base=>{
 const book=JSON.parse(readFileSync('local-artifacts/'+base+'-m05-c20.json','utf8'))
 const merged=mergeGMajorScale(book.id,book.pages)
 const lesson=chordLesson(eMinorPlate,true)!
 expect(lesson.review).toBe(eHarmonicMinorScale)
 expect(chordLesson('f766cd70721dc721',true)?.review).toBe('6fd3f1801f510188')
 const scale=book.vectors[eHarmonicMinorScale]
 expect(scale.continuousScale).toBe(true)
 expect(scale.audio.events.map((n:{pitch:string})=>n.pitch).filter((n:string)=>n.startsWith('D'))).toEqual(['D#5','D#5'])
 for(const es of [true,false]){
  const pages=merged.map(p=>comparisonPage(p,es))
  const minor=pages[2]
  const natural='336deb049aec063e'
  const intro=minor.blocks.slice(0,minor.blocks.findIndex(b=>b.vector)).map(b=>b.text).join(' ')
  expect(intro).toContain(es?'sexta mayor':'major sixth')
  expect(intro).toContain(es?'tercera menor':'minor third')
  expect(intro).toContain(es?'Sol–Fa♯–Mi':'G–F♯–E')
  expect(intro).toContain('T–ST–T–T–ST–T–T')
  expect(intro).toContain(es?'subtónica':'subtonic')
  expect(minor.blocks.filter(b=>b.vector).map(b=>b.vector)).toEqual(['d6267c1b4fd2d07c',natural,eMinorPlate])
  expect(pages.flatMap(p=>p.blocks).filter(b=>b.vector===natural)).toHaveLength(1)
  expect(book.vectors[natural].continuousScale).toBe(true)
  const ascent=['E4','F#4','G4','A4','B4','C5','D5','E5']
  expect(book.vectors[natural].audio.events.map((n:{pitch:string})=>n.pitch)).toEqual([...ascent,...ascent.slice().reverse()])
  expect(minor.blocks.at(-5)?.text).toContain(es?'Acordes y arpegios':'chords and arpeggios')
  expect(pages.flatMap(p=>p.blocks).filter(b=>b.vector===eMinorPlate)).toHaveLength(1)
  expect(minor.blocks.at(-4)?.text).toContain(es?'Mi, Sol y Si':'E, G and B')
  expect(minor.blocks.at(-3)?.text).toContain(es?'tercera menor':'minor third')
 }
 const [tonic,dominant]=bookAudioSections(book.vectors[eMinorPlate].audio,eMinorPlate)
 const triads=chordPositions(tonic,false,eMinorPlate),sevenths=chordPositions(dominant,true,eMinorPlate)
 expect(triads.map(chord=>chord.events.map(e=>e.pitch))).toEqual([
  ['E4','G4','B4','E5'],['G4','B4','E5','G5'],['B4','E5','G5','B5'],['E5','G5','B5','E6']
 ])
 expect(sevenths.map(chord=>chord.events.map(e=>e.pitch))).toEqual([
  ['B3','D#4','F#4','A4'],['D#4','F#4','A4','B4'],['F#4','A4','B4','D#5'],
  ['A4','B4','D#5','F#5'],['B4','D#5','F#5','A5']
 ])
 for(const chord of [...triads,...sevenths]){
  const {score,precount}=bookAudioTimeline(chord,100)
  expect(precount).toBeCloseTo(2.4)
  score.events.forEach((note,i)=>{
   expect(note.start).toBe(0)
   expect(note.visualIndex).toBe(i)
   expect(note.duration).toBeCloseTo(2.4)
   expect(note.frequency).toBe(lessonNote(note.pitch).frequency)
  })
 }
})
