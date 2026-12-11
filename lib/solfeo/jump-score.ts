import {lessonNote} from './notes'
import type {BookAudio} from '@/components/solfeo/use-book-audio'

export type JumpMark = 'D.C.'|'D.S.'|'D.C. al Fine'|'D.S. al Fine'|'D.C. al Coda'|'D.S. al Coda'|'Segno'|'Coda'|'Fine'|'To Coda'|'repeatStart'|'repeatEnd'
export const jumpExamples:Record<string,JumpMark[][]>={
 dc:[[],[],[],['D.C.']],
 ds:[[],['Segno'],[],['D.S.']],
 dcfine:[[],['Fine'],[],['D.C. al Fine']],
 dsfine:[[],['Segno'],['Fine'],['D.S. al Fine']],
 dccoda:[[],['To Coda'],['D.C. al Coda'],['Coda']],
 dscoda:[['repeatStart'],['Segno','repeatEnd'],['To Coda'],['D.S. al Coda'],['Coda'],[]],
 practiceDC:[[],[],['D.C.'],[]],
 practiceDS:[[],['Segno'],[],[],['D.S.'],[]],
 practiceFine:[[],['Segno','Fine'],[],['D.S. al Fine']],
 practiceCoda:[[],['Segno'],['To Coda'],[],['D.S. al Coda'],['Coda']],
}
const extendedMarks:Record<string,JumpMark[][]>={
 longDCFine:[[],[],[],['Fine'],[],[],[],['D.C. al Fine']],
 longDSFine:[[],['Segno'],[],[],['Fine'],[],[],['D.S. al Fine']],
 longDCCoda:[[],[],['To Coda'],[],[],['D.C. al Coda'],['Coda'],[]],
 longDSCoda:[[],['Segno'],[],['To Coda'],[],['D.S. al Coda'],['Coda'],[]],
 longTacet:[['repeatStart'],[],[],['repeatEnd'],[],[],[],[]],
 longVolta:[['repeatStart'],[],['repeatEnd'],[],[],[],[],[]]
}
export function readJumpOrder(score:JumpMark[][]){
 const order:number[]=[], usedRepeats=new Set<number>()
 let returned:JumpMark|undefined, repeatStart=0, bar=0
 while(bar<score.length){
  const marks=score[bar]
  order.push(bar)
  if(marks.includes('repeatStart'))repeatStart=bar
  if(!returned&&marks.includes('repeatEnd')&&!usedRepeats.has(bar)){usedRepeats.add(bar);bar=repeatStart;continue}
  if(returned?.endsWith('Fine')&&marks.includes('Fine'))break
  if(returned?.endsWith('Coda')&&marks.includes('To Coda')){
   const destination=score.findIndex((m,i)=>i>bar&&m.includes('Coda'))
   if(destination>=0){bar=destination;continue}
  }
  const jump=marks.find(m=>m.startsWith('D.'))
  if(jump&&!returned){
   returned=jump
   const destination=jump.startsWith('D.C.')?0:score.findIndex(m=>m.includes('Segno'))
   if(destination>=0){bar=destination;continue}
  }
  bar++
 }
 return order
}
// Each inner group fills one beat, or two beats for a half note.
const phrases=[
 [[0,1],[2],[3,2,1,0],[2]],
 [[3],[4,3],[2,1],[0]],
 [[1,2,3,4],[3],[2],[1]],
 [[2],[1],[0]],
 [[4,3],[2],[3,2],[1]],
 [[1,2,3,2],[1],[0]],
]
const pitches=['E4','F4','G4','A4','B4']
export function jumpScore(kind:string){
 const extended=extendedMarks[kind]
 const marks=extended??jumpExamples[kind]
 const order=kind==='longVolta'?[0,1,2,0,1,3,4,5,6,7]:readJumpOrder(marks)
 let index=0
 const bars=marks.map((_,bar)=>{
  const motif=bar+(extended?Object.keys(extendedMarks):Object.keys(jumpExamples)).indexOf(kind)
  const phrase=extended?[
   [motif%5,(motif+1)%5,(motif+2)%5],
   motif%2?[3]:[3,2],
   motif%3?[2,1,0,1]:[1,2,3],
   bar===7?[0]:[1,2]
  ]:phrases[motif%phrases.length]
  let onset=0
  return phrase.flatMap((group,g)=>{
   const equalBeats=(phrase.length===3&&g===2?2:1)/group.length
   return group.map((degree,j)=>{
    const beats=extended&&group.length===3?(j===(motif%2?2:0)?.5:.25):equalBeats
    const note={index:index++,pitch:pitches[degree],degree,beats,onset,group:g,beam:j<group.length-1}
    onset+=beats
    return note
   })
  })
 })
 const beat=.75
 const audio:BookAudio={bpm:80,authoredTempo:true,duration:order.length*4*beat,
  pulses:order.flatMap((_,i)=>[0,1,2,3].map(b=>({start:(i*4+b)*beat,beat:b+1,beatsPerBar:4,beatSeconds:beat}))),
  events:order.flatMap((bar,i)=>kind==='longTacet'&&i<4?[]:bars[bar].map(n=>({start:(4*i+n.onset)*beat,duration:n.beats*beat*.97,pitch:n.pitch,frequency:lessonNote(n.pitch).frequency,gain:.15,visualIndex:n.index})))}
 return {bars,order,marks,audio}
}
