import type {BookAudio} from '@/components/solfeo/use-book-audio'
import {bookAudioTimeline} from './book-audio-timeline'
/** Written values, not sounding lengths: tuplets and articulation do not redefine a figure. */
export function readingTempo(values:readonly {dur:number}[]):60|75 {
 return values.some(n=>n.dur>=8)?60:75
}
export function withReadingTempo(audio:BookAudio,values:readonly {dur:number}[]):BookAudio {
 if(audio.preserveTempo)return audio
 const bpm=readingTempo(audio.readingDurations?.map(dur=>({dur}))??values)
 const ratio=audio.bpm/bpm
 return {...bookAudioTimeline(audio,bpm).score,authoredTempo:true,stops:audio.stops?.map(t=>t*ratio)}
}
