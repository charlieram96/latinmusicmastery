import type {BookAudio} from '@/components/solfeo/use-book-audio'
import {lessonNote} from './notes'
// Illustrative gates, not universal performance ratios. Sources: Open Music Theory,
// Other Aspects of Notation; Maricopa, Second String, Articulations & Voicings.
export const ARTICULATION_REFERENCES=[
 ['· · ♩ = 60','Sonidos breves y separados; el pulso continúa.','Short, detached sounds; the beat continues.'],
 ['▾ · ♩ = 60','Mayor separación que el staccato de este modelo.','More detached than this model’s staccato.'],
 ['— · ♩ = 60','Sostiene cada valor; escucha el apoyo individual de las notas.','Sustains each value; listen for each note’s individual weight.'],
 ['> · ♩ = 60','La primera nota de cada compás destaca; las demás conservan su intensidad.','The first note of each measure stands out; other notes keep their level.'],
 ['^ · ♩ = 60','Ataques más marcados en esas mismas notas; comparación ilustrativa.','More marked attacks on those same notes; an illustrative comparison.'],
 ['⌒ · ♩ = 60','Notas enlazadas sin separación: la curva indica el grupo que se ejecuta legato.','Connected notes without gaps: the curve identifies the group played legato.'],
 ['⌒ + · · ♩ = 60','Pequeñas separaciones suaves dentro de una línea sostenida.','Small, gentle separations within a sustained line.'],
 ['legato · ♩ = 60','La melodía fluye enlazada; cambia la altura sin interrumpir la línea.','The melody flows smoothly; pitch changes without interrupting the line.'],
 ['non legato · ♩ = 60','Separación perceptible, menos breve que el staccato de este modelo.','Audible separation, less short than this model’s staccato.'],
] as const
export function articulationSample(index:number){
 const pitches=['C4','D4','E4','F4','G4','E4','D4','C4','D4','E4','F4','E4','D4','B3','C4']
 const values=[1,.5,.5,1,1,2,1,1,.5,.5,1,1,1,2,2]
 let start=0
 const events=values.map((value,i)=>{
  const connected=index===5||index===7,accent=(index===3||index===4)&&start%4===0
  const gate=[.42,.22,1,.94,.82,1,.82,1,.68][index]
  const event={pitch:pitches[i],frequency:lessonNote(pitches[i]).frequency,start,duration:value*gate+(connected&&i<values.length-1?.008:0),connected,gain:accent?(index===4?.32:.24):.14,visualIndex:i,
   ...(accent?{gainAfterAttack:.14}:index===2?{gainAfterAttack:.125}:{})}
  start+=value;return event
 })
 const score:BookAudio={authoredTempo:true,bpm:60,duration:16,dynamicGainCeiling:.6,events,pulses:Array.from({length:16},(_,i)=>({start:i,beat:i%4+1,beatsPerBar:4,beatSeconds:1}))}
 return {score,tempos:Array(16).fill(60) as number[]}
}
