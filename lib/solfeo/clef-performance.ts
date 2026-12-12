import {lessonNote} from './notes'
const high='C4 D4 E4 G4 F4 E4 D4 C4'.split(' ')
const low='C3 G2 C3 E3 F3 C3 G2 C3'.split(' ')
const halfNotePhrase='F3 A3 C4 C4 D4 E4 F4 E4 D4 C4 E4 E4 G4 F4 E4 C4'.split(' ')
const rising='C3 F3 A3 C4 D4 E4 F4 G4'.split(' ')
const scale='C4 D4 E4 F4 G4 A4 B4 C5'.split(' ')
const violet='E4 F4 G4 A4 G4 F4 E4 D4'.split(' ')
const bass='F3 G3 A3 C4 B3 A3 G3 F3'.split(' ')
// First eight measures of the module’s dance. Durations are in eighth notes.
const danceParts=[
 [
  "C4:1 E4:1 G4:1 A4:1 G4:1 E4:1",
  "E4:1 F4:1 G4:1 F4:1 E4:1 D4:1",
  "C4:1 D4:1 E4:1 F4:1 G4:1 F4:1",
  "E4:3 G4:3",
  "G4:1 A4:1 G4:1 F4:1 E4:1 D4:1",
  "-:1 E4:1 G4:2 F4:1 E4:1",
  "E4:1 D4:1 E4:1 D4:1 C4:1 D4:1",
  "G4:3 G4:3"
 ],
 [
  "C3:2 E3:2 G3:2",
  "G2:2 B2:2 D3:2",
  "C3:2 E3:2 G3:2",
  "G2:2 D3:2 B2:2",
  "F2:2 A2:2 C3:2",
  "C3:2 E3:2 G3:2",
  "G2:2 B2:2 D3:2",
  "G2:2 D3:2 G2:2"
 ]
].map(part=>part.map(bar=>bar.split(' ').map(token=>{const [pitch,length]=token.split(':');return {pitch,length:Number(length)}})))

export function clefPerformance(kind:string,part=-1,reference=false){
 const dance=kind==='dance',midBar=kind==='change-midbar'
 const orchestral=kind==='ensemble',change=kind==='change',paired=dance||['system','voices','motion','cadence'].includes(kind)
 const clefs=orchestral?['G2','G2','C3','F4']:paired?['G2','F4']:[change||midBar?'F4':kind]
 const sequences=orchestral?[violet,high,'G3 A3 C4 B3 A3 G3 F3 E3'.split(' '),low]:paired?[high,low]:[change?rising:reference?scale:kind[0]==='F'?bass:kind==='G2'?high:scale]
 const divided=midBar||kind==='motion'||kind==='cadence'
 const getNotes=(voice:number,bar:number)=>{
  if(midBar)return halfNotePhrase.slice(bar*2,bar*2+2)
  const p=sequences[voice][bar]
  if(divided&&(voice===0||kind==='cadence'))return [p,sequences[voice][(bar+1)%8]]
  return [p]
 }
 // A pulse slice carries all sounding pitches. Sustain the lower voice across upper attacks.
 const slices=dance?6:divided?2:1
 const beatsPerSlice=(dance?2:4)/slices
 function notesInBar(v:number,n:number){
  const pitches=getNotes(v,n)
  const entries=dance?danceParts[v][n]:pitches.map(pitch=>({pitch,length:slices/pitches.length}))
  let offset=0
  return entries.map(entry=>{const note={...entry,offset};offset+=entry.length;return note})
 }
 const events=Array.from({length:8*slices},(_,index)=>{
  const bar=Math.floor(index/slices),slot=index%slices
  return {index,beats:beatsPerSlice,tones:clefs.flatMap((_,v)=>{
   if(part!==-1&&v!==part)return []
   return notesInBar(v,bar).filter(n=>n.offset===slot&&n.pitch!=='-').map(n=>({pitch:n.pitch,frequency:lessonNote(n.pitch).frequency,beats:beatsPerSlice*n.length}))
  })}
 })
 return {orchestral,change,paired,clefs,slices,notesInBar,events}
}
