import {C_MAJOR_OCTAVE} from './notes'
import excerpts from './dictation-excerpts.json'

export const dictationPitches = C_MAJOR_OCTAVE.map(note => note.name)
export const scales = {
  C: [...dictationPitches,'D5','E5'],
  G: ['D4','E4','F#4','G4','A4','B4','C5','D5','E5','F#5','G5'],
  D: ['D4','E4','F#4','G4','A4','B4','C#5','D5','E5'],
}
export type Excerpt = {
  source:string; page:number; example:number; first:number
  take:string; seconds:number; offset:number
}
export type DictationPlan = {
  key: keyof typeof scales
  beats: 2 | 3 | 4
  compound?: boolean
  bars: number
  bpm: number
  rhythm: boolean
  introductory?: boolean
  excerpt?: Excerpt
  advanced?: boolean
}
export type Dictation = {plan: DictationPlan; notes: readonly string[]}
export const meterName=(plan:DictationPlan)=>plan.compound?'6/8':plan.beats+'/4'
export const pulseSize=(plan:DictationPlan)=>plan.compound?1.5:1
export const capacity=(plan:DictationPlan)=>plan.beats*pulseSize(plan)

// The manifest is built offline from lesson scores and the corresponding
// recordings. A stable draw also keeps saved quiz answers and backups aligned.
type Entry=Excerpt & {bpm:number;meter:string;key:string;music:string}
const catalog:Record<string,Entry[]>=excerpts
export function makeDictation(module:number,lesson:number,version:number,exam=false):Dictation {
  const entry=catalog[module+'.'+(exam?'exam':lesson)]?.[exam?0:version]
  if(!entry)throw Error('Unknown dictation '+[module,lesson,version,exam].join('/'))
  const {music,meter,key,bpm,...excerpt}=entry
  // 1.5 in the original files is now the first dictation (displayed as 1.2).
  // Hold two familiar scale pitches individually before moving to pairs.
  if(module===1 && lesson===5 && !exam && version<2){
    return {notes:[dictationPitches[version*4]+'/1'],
      plan:{key:'C',beats:4,bars:1,bpm:80,rhythm:true,introductory:true}}
  }
  const introductory=!music.includes('/')
  const notes=music.split(' ').map(token=>introductory?token+'/4':token)
  const compound=meter==='6/8'
  return {notes,plan:{key:key as DictationPlan['key'],beats:compound?2:Number(meter[0]) as 2|3|4,
    compound,bars:music.split('|').length,bpm,rhythm:true,introductory,excerpt,advanced:module>=5}}
}
export function lessonDictations(module:number,lesson:number) {
  if(!catalog[module+'.'+lesson])return null
  return [0,1,2,3].map(version=>makeDictation(module,lesson,version))
}
export const initialRounds=lessonDictations(1,3)!.slice(0,3)
export const firstPlan=initialRounds[0].plan
export const practicePairs=initialRounds.map(r=>r.notes)
