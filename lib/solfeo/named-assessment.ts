import type {BookAudio} from '@/components/solfeo/use-book-audio'
import {assessmentClip,assessmentScore,expressionPrompt} from './assessment-score'
import {balanceRecording} from './expressive-playback'
import {lessonNote} from './notes'
import {loadPassages,startPassage} from './vocal-audition'
import {loadPerformance,performanceUrl,type Singer} from './vocal-playback'

// Use the written transcription, never the answer or the old all-"la" quiz take.
export function namedScore(src:string):BookAudio|undefined{
  const clip=assessmentClip(src)
  if(!clip)return
  const [duration,notes]=clip
  return {duration,bpm:assessmentScore(src)?.[0]??60,
    events:notes.map(([pitch,start,length,gain],visualIndex)=>({
      pitch,start,duration:length,gain,visualIndex,frequency:lessonNote(pitch).frequency
    }))}
}

export async function renderNamedPrompt(ctx:AudioContext,src:string,singer:Singer){
  const score=namedScore(src)
  if(!score)throw Error('Missing assessment transcription')
  const url=performanceUrl(score,singer)
  const expression=expressionPrompt(src)
  if(url){
    const take=await loadPerformance(ctx,url,score.duration,1)
    return expression?balanceRecording(ctx,take,expression):take
  }
  // Keep all rests, simultaneous entries, leading silence and articulation
  // on the same clock as the engraving. Cache the rendered result in the player.
  if(expression)score.events.forEach((e,i)=>Object.assign(e,expression[i]))
  const parts=await loadPassages(ctx,score,false,undefined,singer,1,!!expression,true)
  const mix=new OfflineAudioContext(1,Math.ceil(ctx.sampleRate*score.duration),ctx.sampleRate)
  for(const part of parts)startPassage(mix,part,part.note.start,1)
  return mix.startRendering()
}
