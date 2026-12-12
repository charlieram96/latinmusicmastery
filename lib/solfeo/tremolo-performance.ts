import {lessonNote} from './notes'
export const tremoloPair = ['E4','G4'] as const
// A possible performance. Normalize each group to exactly one quarter-note beat.
const rollWeights = [[11,10,9,11,10,9,10,11,10,9], [10,9,8,10,9,9,8,10,9,9,9]]
export const rollAttacks = rollWeights.flatMap((weights, beat) => {
 const total = weights.reduce((sum, weight) => sum + weight, 0)
 let elapsed = 0
 return weights.map(weight => {
  const beats = weight / total
  const start = beat + elapsed
  elapsed += beats
  return {beat, start, beats}
 })
})

export const staffY = {E4:96, F4:90, G4:84, A4:78}
const flaggedMelodies = {
 eighth:['E4','G4','A4','F4'],
 sixteenth:['E4','F4','G4','A4','G4','F4','G4','E4']
} as const

export function tremoloPerformance(kind:string){
 const roll=kind==='free-roll'||kind==='compare'
 const alternating=kind==='interval',free=kind==='free'
 const flags=kind==='eighth'?1:kind==='sixteenth'?2:0
 const melody=kind==='eighth'||kind==='sixteenth'?flaggedMelodies[kind]:undefined
 const strokes=free||roll?3:alternating?2:Number(kind)||1
 const perBeat=2**(flags+strokes),written=2*2**flags
 const writtenPitch=(i:number):keyof typeof staffY=>melody?.[i]??(alternating?tremoloPair[i%2]:'E4')
 const attackPitch=(i:number)=>writtenPitch(alternating?i:Math.floor(i/2**strokes))
 const events=roll?rollAttacks.map(({beats},index)=>({
  beats,index,tones:[{frequency:lessonNote('E4').frequency,beats:beats*.45}]
 })):Array.from({length:free?25:perBeat*2},(_,i)=>({
  frequency:lessonNote(attackPitch(i)).frequency,
  beats:free?(i%2?0.075:1.1/13):1/perBeat,index:i
 }))
 return {roll,alternating,free,flags,melody,strokes,perBeat,written,writtenPitch,attackPitch,events}
}

export function tremoloVisualPerformance(single:boolean,whole:boolean){
 const phrase=single?
  [['D5',1,11],['A4',.75,8],['G4',.25,1],['F4',2,23]] as const:
  [['F4',4,46],['E5',4,46]] as const
 return phrase.flatMap(([pitch,duration,count],note)=>{
  const weights=Array.from({length:count},(_,i)=>1+.14*Math.sin(i*2.3))
  const total=weights.reduce((sum,weight)=>sum+weight,0)
  let elapsed=0
  return weights.map(weight=>{
   const beats=weight*duration/total
   const index=single||whole?note:note*2+Number(elapsed+beats/2>=2)
   elapsed+=beats
   return {frequency:lessonNote(pitch).frequency,beats,index}
  })
 })
}
