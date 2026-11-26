import manifest from '@/public/local-course-assets/solfeo/intervalos-33/manifest.json'
import {INTERVAL_FAMILIES} from './interval-examples'
import {lessonNote} from './notes'
export function intervalQuizAudio(src:string){
 const prefix='/local-course-assets/solfeo/intervalos-33/'
 if(!src.startsWith(prefix))return null
 const id=src.slice(prefix.length).replace(/\.wav(?:\?.*)?$/,'')
 const clip=manifest[id as keyof typeof manifest]
 if(!clip)return null
 const [first,second]=clip.notes,descending=lessonNote(first).midi>lessonNote(second).midi
 const [lower,upper]=descending?[second,first]:[first,second]
 const semitones=lessonNote(upper).midi-lessonNote(lower).midi
 const diatonic=(p:string)=>Number(p.at(-1))*7+'CDEFGAB'.indexOf(p[0])
 const number=diatonic(upper)-diatonic(lower)+1
 const template=Object.values(INTERVAL_FAMILIES).flat().find(i=>i.semitones===semitones&&i.number===number)
 if(!template)return null
 const beats=4,seconds=beats*60/clip.bpm,start=.15
 return {item:{...template,lower,upper},bpm:clip.bpm,mode:clip.together?'together' as const:descending?'down' as const:'up' as const,
  beatTimes:Array.from({length:clip.together?4:8},(_,i)=>start+i*60/clip.bpm),
  active:(time:number):number|null=>{
   if(time<start||time>=start+seconds*(clip.together?1:2))return null
   if(clip.together)return 2
   const index=Math.floor((time-start)/seconds)
   return descending?1-index:index
  }}
}
