import type {BookAudio} from '@/components/solfeo/use-book-audio'
import {lessonNote} from './notes'

// These are the same illustrative realizations used by the ornament lesson.
// Grace-note timing and trill starts vary by style; these are not universal rules.
export const ORNAMENT_REFERENCES=[
 ['♩ = 100 · la–sol','La auxiliar ocupa la primera mitad del sol; después suena la principal.','The auxiliary takes the first half of G; the main note follows.'],
 ['♩ = 100 · la–sol','La auxiliar es muy breve; escucha la diferencia con la apoyatura.','The auxiliary is very brief; compare it with the appoggiatura.'],
 ['♩ = 100 · sol–la','Alternancia rápida que empieza en sol y conserva la duración escrita.','Rapid alternation starting on G within the written duration.'],
 ['♩ = 100 · sol–fa–sol','Vecina inferior y regreso a la principal dentro del mismo tiempo.','Lower neighbour and return to the main note within the same beat.'],
 ['♩ = 100 · do–re–do','Vecina superior y regreso a la principal; una alternancia breve.','Upper neighbour and return to the main note; one brief alternation.'],
 ['♩ = 100 · re–do–si–do','Superior, principal, inferior y principal, sin añadir tiempos.','Upper, main, lower and main, without adding beats.'],
 ['♩ = 100 · do–mi–sol–do','El acorde se despliega de grave a agudo, manteniendo sus sonidos.','The chord unfolds from low to high with its tones held.'],
 ['♩ = 100 · 8va','Suena una octava por encima de lo escrito.','Sounds one octave above the written notes.'],
 ['♩ = 100 · 8va bassa','Suena una octava por debajo de lo escrito.','Sounds one octave below the written notes.'],
 ['♩ = 100 · do → do agudo','Deslizamiento continuo ascendente entre los extremos.','Continuous ascending glide between the endpoints.'],
 ['♩ = 100 · do agudo → do','Deslizamiento continuo descendente entre los extremos.','Continuous descending glide between the endpoints.'],
] as const
export function ornamentSample(index:number){
 if(index>=7){
  const down=index===8||index===10,gliss=index>=9
  const pitches=gliss?(down?['C5','C4']:['C4','C5']):(down?['C4','E4']:['C5','E5'])
  const events:BookAudio['events']=[]
  for(let bar=0;bar<4;bar++){
   if(gliss){events.push({pitch:pitches[0],frequency:lessonNote(pitches[0]).frequency,endFrequency:lessonNote(pitches[1]).frequency,start:bar*2.4,duration:1.8,gain:.12,visualIndex:bar*2});events.push({pitch:pitches[1],frequency:lessonNote(pitches[1]).frequency,start:bar*2.4+1.8,duration:.55,gain:.12,visualIndex:bar*2+1})}
   else pitches.forEach((pitch,i)=>events.push({pitch,frequency:lessonNote(pitch).frequency,start:bar*2.4+i*1.2,duration:1.15,gain:.14,visualIndex:bar*2+i}))
  }
  return {score:{authoredTempo:true,bpm:100,duration:9.6,events,pulses:Array.from({length:16},(_,i)=>({start:i*.6,beat:i%4+1,beatsPerBar:4,beatSeconds:.6}))} as BookAudio,tempos:Array(16).fill(100) as number[]}
 }
 if(index===6){
  const events:BookAudio['events']=[]
  for(let bar=0;bar<4;bar++)['C4','E4','G4','C5'].forEach((pitch,i)=>events.push({pitch,frequency:lessonNote(pitch).frequency,start:bar*2.4+i*.08,duration:2.3-i*.08,gain:.09,visualIndex:bar*4+i}))
  const score:BookAudio={authoredTempo:true,bpm:100,duration:9.6,events,pulses:Array.from({length:16},(_,i)=>({start:i*.6,beat:i%4+1,beatsPerBar:4,beatSeconds:.6}))}
  return {score,tempos:Array(16).fill(100) as number[]}
 }

 const sequences=[['A4','G4'],['A4','G4'],['G4','A4','G4','A4','G4','A4','G4','A4'],['G4','F4','G4'],['C5','D5','C5'],['D5','C5','B4','C5']]
 const sequence=sequences[index]
 const weights=index===1?[.12,.88]:(index===3||index===4)?[.25,.25,.5]:sequence.map(()=>1/sequence.length)
 const melody=['G4','E4','D4','C4','G4','A4','G4','E4','G4','F4','E4','D4','E4','D4','C4','C4']
 const events:BookAudio['events']=[]
 melody.forEach((pitch,beat)=>{
  const notes=beat===0||beat===8?sequence:[pitch],parts=notes===sequence?weights:[1]
  let start=beat*.6
  notes.forEach((name,i)=>{const duration=parts[i]*.6;events.push({pitch:name,frequency:lessonNote(name).frequency,start,duration:duration*.96,gain:index===0&&notes===sequence&&i===0?.21:.14,...(index===0&&notes===sequence&&i===0?{gainAfterAttack:.17}:{}),visualIndex:beat});start+=duration})
 })
 const score:BookAudio={authoredTempo:true,bpm:100,duration:9.6,events,pulses:Array.from({length:16},(_,i)=>({start:i*.6,beat:i%4+1,beatsPerBar:4,beatSeconds:.6}))}
 return {score,tempos:Array(16).fill(100) as number[]}
}
