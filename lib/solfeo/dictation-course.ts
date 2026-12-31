import {C_MAJOR_OCTAVE} from './notes'
import {moduleOneSequence} from './hybrid'
import excerpts from './dictation-excerpts.json'

export const dictationPitches = C_MAJOR_OCTAVE.map(note => note.name)
export const scales = {
  C: [...dictationPitches,'D5','E5'],
  G: ['D4','E4','F#4','G4','A4','B4','C5','D5','E5','F#5','G5'],
  D: ['D4','E4','F#4','G4','A4','B4','C#5','D5','E5'],
}
export type Excerpt = {
  source:string; page:number; exercise?:number; example:number; first:number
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
  const [sourceModule,sourceLesson]=excerpt.source.split('.').map(Number)
  if(sourceModule===1) excerpt.source='1.'+(moduleOneSequence.indexOf(sourceLesson)+1)
  // The recording catalog predates the split of sevenths and octaves.
  if(excerpt.source==='3.10'&&!excerpt.exercise){
    if(excerpt.page===4) excerpt.page=3
    else if(excerpt.page>=5&&excerpt.page<=9){
      excerpt.source='3.11'
      excerpt.page-=2
    }
  }
  // Page 4 used to replay the same major scale as page 3.
  if(sourceModule===4 && sourceLesson>=2 && sourceLesson<=16 && !excerpt.exercise && excerpt.page===4) excerpt.page=3
  const bare=!music.includes('/')
  const introductory=bare || (module===1 && lesson===5 && !exam && version<2)
  const notes=music.split(' ').map(token=>bare?token+'/4':token)
  const compound=meter==='6/8'
  return {notes,plan:{key:key as DictationPlan['key'],beats:compound?2:Number(meter[0]) as 2|3|4,
    compound,bars:music.split('|').length,bpm,rhythm:true,introductory,excerpt,advanced:module>=5}}
}
// Keep the original catalog and take IDs intact for recordings and backups.
// [former study, one-based practice round]. No quiz draws or overlapping bars.
const finalSelection = [
  [53,3], [29,3], [55,3], [49,3], [54,3],
  [37,3], [50,1], [21,3], [39,3], [60,2],
] as const

export function lessonDictations(module:number,lesson:number) {
  if(module===10) return lesson===61
    ? finalSelection.map(([study,round])=>makeDictation(10,study,round-1))
    : null
  const rounds=catalog[module+'.'+lesson]
  return rounds?.map((_,version)=>makeDictation(module,lesson,version))??null
}
export const initialRounds=lessonDictations(1,3)!.slice(0,3)
export const firstPlan=initialRounds[0].plan
export const practicePairs=initialRounds.map(r=>r.notes)
