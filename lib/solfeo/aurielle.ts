import type {BookAudio} from '@/components/solfeo/use-book-audio'

// Identify the entire authored phrase, not its first pitch or the page where it appears.
// A change in spelling, articulation, repeats or rests must invalidate an older take.
export function sungEvents(score: BookAudio){
  return score.events.filter(e => e.gain !== 0 && e.frequency > 0 && e.duration > 0 && !e.pitch.startsWith('click') && e.pitch !== 'rest')
}
export function performanceKey(score: BookAudio, neutral=false){
  const ms = (s:number) => Math.round(s*10000)
  const data = (neutral ? "la/" : "") + JSON.stringify([ms(score.duration), ...sungEvents(score).map(e =>
    [e.pitch, Math.round(e.frequency*100), ms(e.start), ms(e.duration), ms(e.gain), e.endFrequency, e.gainAfterAttack])])
  let a=0x811c9dc5, b=0x27d4eb2d
  for (let i=0; i<data.length; i++){
    a = Math.imul(a ^ data.charCodeAt(i), 0x01000193)
    b = Math.imul(b ^ data.charCodeAt(i), 0x5bd1e995)
  }
  return [a,b].map(n=>(n>>>0).toString(16).padStart(8,'0')).join('')
}

export type DemoStep = {
  frequency?: number
  pitch?: string
  frequencies?: number[]
  pitches?: string[]
  tones?: {frequency:number;beats:number;pitch?:string}[]
  beats:number
  index:number
  gain?:number
  tiedHeads?: {index:number;offset:number}[]
}

// Preserve the written name for enharmonic notes. Never infer a sharp or flat
// from an ambiguous frequency in a manuscript without a spelling.
export function demonstrationScore(steps:DemoStep[],bpm:number):BookAudio {
  const beat=60/bpm
  let start=0
  const events:BookAudio['events']=[]
  for(const step of steps){
    const pitches=step.frequencies??(step.frequency?[step.frequency]:[])
    const add=(frequency:number,pitch:string|undefined,beats:number)=>{
      const midi=Math.round(69+12*Math.log2(frequency/440))
      const letter=['C','','D','','E','F','','G','','A','','B'][midi%12]
      events.push({pitch:pitch??(letter?letter+(Math.floor(midi/12)-1):''),frequency,start,
        duration:beats*beat,gain:step.gain??.17,visualIndex:step.index})
    }
    for(const tone of step.tones??[])add(tone.frequency,tone.pitch,tone.beats)
    pitches.forEach((f,i)=>add(f,step.pitches?.[i]??step.pitch,step.beats))
    start+=step.beats*beat
  }
  return {bpm,duration:start,events}
}
