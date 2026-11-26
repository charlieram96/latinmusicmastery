import type {BookAudio} from '@/components/solfeo/use-book-audio'
const names:Record<string,string>={C4:'do',D4:'re',E4:'mi',F4:'fa',G4:'sol',A4:'la'}
/** Book renderer gives tones 92% of their written value; the prepared clips are at 90 BPM. */
export function lessonVoiceSample(event:BookAudio['events'][number]){
 const name=names[event.pitch];if(!name)return undefined
 const beats=event.duration/(60/90)/.92
 const value=[1,2,3,4].find(n=>Math.abs(n-beats)<.05)
 const figure=value===1?'quarter':value===2?'half':value===3?'dotted-half':value===4?'whole':undefined
 return figure?`/local-course-assets/solfeo/voice-pilot/${name}4-${figure}-90.wav`:undefined
}

/** Alternative singer is intentionally scoped to lesson 2.5, example 2 only. */
export function exampleVoiceSample(vectorId:string,exampleIndex:number,event:BookAudio['events'][number]){
 const original=lessonVoiceSample(event)
 if(vectorId!=='16ca5bde1b7f5192'||exampleIndex!==1||!original)return original
 const figure=original.match(/4-(.+)-90\.wav$/)?.[1]
 return figure?`/local-course-assets/solfeo/voice-katy-90/${event.pitch}-${figure}.wav`:undefined
}
