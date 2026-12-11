import type {BookAudio} from '@/components/solfeo/use-book-audio'
import {lessonNote} from './notes'

// Related "dying away" terms overlap; curves below illustrate, not define, them.
// Grove, Perdendosi: https://en.wikisource.org/wiki/A_Dictionary_of_Music_and_Musicians/Perdendosi
export const MIXED_REFERENCES=[
 ['mf → ppp · ♩ = 90 → 65','El sonido se extingue y el movimiento cede. Modelo ilustrativo, próximo a smorzando y perdendosi.','Sound dies away and motion relaxes. Illustrative model, close to smorzando and perdendosi.'],
 ['mf → ppp · ♩ = 90 → 65','Se apaga gradualmente. Usamos el mismo modelo que morendo para mostrar su equivalencia habitual.','Gradually dies away. The same model as morendo demonstrates their usual overlap.'],
 ['mf → p · ♩ = 90 → 70','Disminuyen intensidad y velocidad; aquí la frase termina suave, sin extinguirse.','Intensity and speed decrease; here the phrase ends softly without dying away.'],
 ['mf → ppp · ♩ = 90 → 65','La frase va perdiendo fuerza hasta casi desaparecer. Modelo compartido con morendo, no una diferencia obligatoria.','The phrase loses strength until almost disappearing. A shared model with morendo, not a mandatory difference.'],
 ['poco a poco crescendo · p → mf · ♩ = 90','Aumento gradual durante cuatro compases, con tempo constante. Poco a poco describe cómo cambia.','Gradual increase over four measures at a steady tempo. Poco a poco describes how it changes.'],
 ['molto crescendo · p → ff · ♩ = 90','Aumento considerable en los mismos cuatro compases. Molto indica el grado, no mayor rapidez.','A substantial increase over the same four measures. Molto specifies degree, not greater speed.'],
] as const
export function mixedExpressionSample(index:number){
 const fade=[0,1,3].includes(index),endBpm=fade?65:index===2?70:90
 const startGain= index<4?.14:.044,endGain=fade?.003:index===2?.044:index===4?.14:.395
 const tempos=Array.from({length:16},(_,i)=>90+(endBpm-90)*i/15)
 const gains=tempos.map((_,i)=>startGain*Math.pow(endGain/startGain,i/15))
 const pitches=['C5','D5','E5','G5','F5','E5','D5','C5','E5','F5','G5','E5','D5','B4','D5','C5']
 let elapsed=0
 const pulses=tempos.map((bpm,i)=>{const pulse={start:elapsed,beat:i%4+1,beatsPerBar:4,beatSeconds:60/bpm};elapsed+=pulse.beatSeconds;return pulse})
 const score:BookAudio={dynamicGainCeiling:.6,authoredTempo:true,bpm:90,duration:elapsed,pulses,events:pulses.map((p,i)=>({
  start:p.start,duration:p.beatSeconds*.94,gain:gains[i],visualIndex:i,pitch:pitches[i],frequency:lessonNote(pitches[i]).frequency,
 }))}
 return {score,tempos,gains}
}
