import type {BookAudio} from '@/components/solfeo/use-book-audio'
import {bookAudioTimeline} from './book-audio-timeline'
/** Source grid for score/voice lookup. Playback defaults live in course-tempo.ts.
 * Written values, not sounding lengths: tuplets and articulation do not redefine a figure. */
export function readingTempo(values:readonly {dur:number}[]):60|75 {
 return values.some(n=>n.dur>=8)?60:75
}
export function withReadingTempo(audio:BookAudio,values:readonly {dur:number}[]):BookAudio {
 if(audio.preserveTempo)return audio
 const bpm=readingTempo(audio.readingDurations?.map(dur=>({dur}))??values)
 const ratio=audio.bpm/bpm
 return {...bookAudioTimeline(audio,bpm).score,authoredTempo:true,stops:audio.stops?.map(t=>t*ratio)}
}

// Only explicit metronome marks are tempo instructions. Ignore row numbers and meters.
export function markedTempo(title?:string){
 const match=title?.match(/=\s*(\d+(?:[.,]\d+)?)\s*(?:$|·)|(\d+(?:[.,]\d+)?)\s*BPM\b/i)
 const value=match&&Number((match[1]??match[2]).replace(',','.'))
 return value&&value>0?value:undefined
}

export function tempoTitle(title:string,bpm:number){
 return title.replace(/(=\s*)\d+(?:[.,]\d+)?(?=\s*(?:$|·))|\d+(?:[.,]\d+)?(?=\s*BPM\b)/i,
   (_,prefix)=>(prefix??'')+bpm)
}

export function listeningTempo(source:BookAudio,values:readonly {dur:number}[],title?:string){
 const mark=markedTempo(title)
 if(!mark){
  const audio=withReadingTempo(source,values)
  return {audio,bpm:audio.bpm}
 }
 // A split score may keep the first section's BPM even when the next one
 // was recorded at double speed. Keep recorded times intact for voice lookup.
 const seconds=source.pulses?.[0]?.beatSeconds
 const audio=seconds&&seconds>0?{...source,bpm:60/seconds}:source
 return {audio,bpm:mark}
}
