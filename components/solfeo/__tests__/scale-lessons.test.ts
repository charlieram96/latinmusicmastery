import {readFileSync} from 'node:fs'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {TriadTypes} from '../g-major-comparison'
import {it,expect} from 'vitest'
import {scaleLessons,localSign,pitchClass,noteLabel} from '@/lib/solfeo/scale-lessons'
import {prepareScaleSigns,scaleSignColors} from '@/lib/solfeo/scale-accidentals'
import {bookAudioSections} from '@/lib/solfeo/book-audio-timeline'
import {lessonNote} from '@/lib/solfeo/notes'
import {chordLesson,mergeGMajorScale,comparisonPage,minorDegreeVector,blockChord,chordPositions,demonstrationChord} from '../g-major-comparison'
import type {Vector,ManualPage} from '../manual-book-page'

const editions=['solfeo-course/book-audit/local-solfeo','solfeo-infantil-course/books/local-solfeo-kids']
it('spells all four triads from the same root, retaining double accidentals',()=>{
 for(const [tonic,notes] of [
  ['C',['Do–Mi–Sol','Do–Mi♭–Sol','Do–Mi♭–Sol♭','Do–Mi–Sol♯']],
  ['Ab',['La♭–Do–Mi♭','La♭–Do♭–Mi♭','La♭–Do♭–Mi𝄫','La♭–Do–Mi']],
  ['A#',['La♯–Do𝄪–Mi♯','La♯–Do♯–Mi♯','La♯–Do♯–Mi','La♯–Do𝄪–Mi𝄪']],
 ] as const){
  const table=renderToStaticMarkup(createElement(TriadTypes,{tonic,es:true}))
  expect([...table.matchAll(/<td>([^<]+–[^<]+)<\/td>/g)].map(m=>m[1])).toEqual(notes)
 }
})
const offsets=(notes:{pitch:string}[])=>notes.map(n=>lessonNote(n.pitch).midi-lessonNote(notes[0].pitch).midi)
for(const edition of editions)it.each(scaleLessons)('matches the book, both languages and the two playback directions for key $signature in '+edition,k=>{
 const file=edition+'-m05-c'+String(k.number).padStart(2,'0')
 const book:{id:string;vectors:Record<string,Vector>;pages:ManualPage[]}=JSON.parse(readFileSync('local-artifacts/'+file+'.json','utf8'))
 const merged=mergeGMajorScale(book.id,book.pages)
 expect(merged).toHaveLength(5)
 const {vectors}=book
 for(const es of [true,false]){
  const pages=merged.map(p=>comparisonPage(p,es))
  const introduction=pages[1].blocks[0].text
  expect(introduction).toContain(es?'estructura interválica':'pattern of intervals')
  expect(introduction).toContain(es?'desarrollo melódico y armónico de la música tonal':'melody and harmony in tonal music')
  expect(pages.map(p=>p.blocks.map(b=>b.vector).filter(Boolean))).toEqual([
   [k.majorDegrees,k.major],[k.majorChords],[k.minorDegrees,k.natural,k.minorChords],
   [k.harmonic+'-degrees',k.harmonic],[k.melodic+'-degrees',k.melodic],
  ])
  const label=(p:string)=>noteLabel(p,es)
  const root=label(k.majorNotes[0])
  expect(pages[1].blocks.map(b=>b.conceptHeading).filter(Boolean)).toEqual(es
   ?['Escala','Acorde','Tríada','Arpegio','Tríada perfecta mayor de '+root]
   :['Scale','Chord','Triad','Arpeggio','The '+root+' major triad'])
  const [i,ii,iii,iv,v]=k.minorNotes
  const text=pages[3].blocks.at(-1)!
  expect(text).toEqual(pages[4].blocks.at(-1))
  expect(text.text).toContain([i,iii,v].map(label).join('–'))
  expect(text.text).toContain([v,k.leading,ii,iv].map(label).join('–'))
  expect(pages[2].blocks.map(b=>b.text).join(' ')).toContain(k.majorNotes.slice(0,6).map(label).join('–'))
  expect(pages[4].blocks.map(b=>b.text).join(' ')).toContain([...k.minorNotes].reverse().map(label).join('–'))
  for(const [j,id] of [k.majorChords,k.minorChords].entries()){
   const l=chordLesson(id,es)!
   const references=pages[j+1].blocks.filter(b=>b.triadRoot)
   expect(references.map(b=>b.triadRoot)).toEqual([l.tonic])
   expect(references[0].text).toContain(es?'tercera':'third')
   const table=renderToStaticMarkup(createElement(TriadTypes,{tonic:l.tonic,es}))
   const rows=[...table.matchAll(/<td>([^<]+–[^<]+)<\/td>/g)].map(m=>m[1])
   expect(rows).toHaveLength(4)
   expect(rows[j]).toEqual([l.root,l.third,l.fifth].join('–'))
   expect(table).toContain(es?'Tipos de tríada sobre '+l.root:'Types of triads on '+l.root)
   expect(l.review).toEqual(j?k.harmonic:k.major)
   const [triad,dom]=bookAudioSections(vectors[id].audio!,id)
   expect(triad.events.slice(0,3).map(e=>label(e.pitch))).toEqual([l.root,l.third,l.fifth])
   expect(offsets(dom.events.slice(0,4))).toEqual([0,4,7,10])
   expect(offsets(triad.events.slice(0,3))).toEqual([0,j?3:4,7])
   if(!j){
    const base=blockChord(triad,false,id)
    expect([0,1,2].map(n=>offsets(demonstrationChord(base,n).events))).toEqual([[0,3,7],[0,3,6],[0,4,8]])
   }
   for(const [d,source] of [triad,dom].entries()){
    const tones=source.events.slice(0,d?4:3).map(e=>pitchClass(e.pitch))
    chordPositions(source,!!d,id).forEach((chord,n)=>{
     expect(chord.events.map(e=>pitchClass(e.pitch))).toEqual([0,1,2,3].map(i=>tones[(n+i)%tones.length]))
     chord.events.forEach(e=>expect(e.frequency).toBeCloseTo(lessonNote(e.pitch).frequency))
    })
   }
  }
 }
 const harmonic=[...k.minorNotes.slice(0,6),k.leading,k.minorNotes[0]]
 const melodic=[...k.minorNotes.slice(0,5),k.raisedSix,k.leading,k.minorNotes[0]]
 for(const [id,asc] of [[k.major,k.majorNotes],[k.natural,k.minorNotes],[k.harmonic,harmonic],[k.melodic,melodic]] as const){
  const scale=vectors[id]
  expect(scale.notes.map(n=>pitchClass(n.pitch))).toEqual([...asc,...[...id===k.melodic?k.minorNotes:asc].reverse()])
  if(id===k.harmonic||id===k.melodic){
   const degrees=minorDegreeVector(id+'-degrees',vectors,true)!
   expect(degrees.notes.map(n=>pitchClass(n.pitch))).toEqual(asc)
   expect(degrees.svg).toContain('>Sensible<')
   expect(degrees.svg).not.toContain('Subtónica')
   for(const n of degrees.notes)if(localSign(n.pitch,k))expect(degrees.svg).toContain(localSign(n.pitch,k))
   vectors[id+'-degrees']=degrees
  }
 }
 for(const v of Object.values(vectors)){
  const {svg,rows}=prepareScaleSigns(v.svg)
  const systems=new Set(rows).size
  expect(rows.length).toEqual(v.notes.length)
  expect([...svg.matchAll(/data-key-sign="([^"]+)"/g)].map(m=>m[1])).toEqual(Array.from({length:systems},()=>k.signs).flat())
  for(const e of v.audio!.events){
   const n=v.notes[e.visualIndex]
   if(!n||n.pitch==='rest')continue
   expect(e.frequency).toBeCloseTo(lessonNote(n.pitch).frequency)
   if(localSign(n.pitch,k))expect(svg.includes('data-local-sign="'+e.visualIndex+'"')).toBe(true)
  }
 }
})
it('retains only heard signs in each system, including cancellations and octave changes',()=>{
 const notes=['F#4','G4','F##4','F#5','Fn5','F#4'].map(pitch=>({pitch}))
 const style=(heard:number[])=>scaleSignColors([0,0,0,0,1,1],notes,heard,['F#'])
 expect(style([])).toEqual({})
 expect(style([0,1,2,3,4])).toHaveProperty('--key-0-F')
 expect(style([0,1,2,3,4])).not.toHaveProperty('--key-1-F')
 expect(style([0,1,2,3,4])).toHaveProperty('--local-4')
 expect(style([2])).not.toHaveProperty('--key-0-F')
 expect(style([3])).toHaveProperty('--key-0-F')
 expect(style([4,5])).toHaveProperty('--key-1-F')
 expect(style([4,5])).not.toHaveProperty('--key-0-F')
})
