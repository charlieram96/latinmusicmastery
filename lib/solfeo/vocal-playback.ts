import type { BookAudio } from '@/components/solfeo/use-book-audio'
import {performanceKey} from './aurielle'
import recordings from './aurielle-recordings.json'

const recorded = new Set<string>(recordings.keys)
const lessons = new Set<string>(recordings.lessons)
const clips: Record<string,string> = recordings.quiz
export const hasVocalLesson = (id='') => lessons.has(id.replace('local-solfeo-kids-', 'local-solfeo-'))
function vocalUrl(key:string) {
  return recorded.has(key) ? '/local-course-assets/solfeo/aurielle/'+key+'.mp3' : null
}
export const assessmentVoice = (src:string) => vocalUrl(clips[src])
export const performanceUrl = (score:BookAudio) => vocalUrl(performanceKey(score))

// Align neighbouring grains at the best matching waveform phase. Changing the
// AudioBufferSource playbackRate directly would transpose the exercise.
export function followTempo(ctx:AudioContext, input:AudioBuffer, ratio:number) {
  if (Math.abs(ratio-1)<.00001) return input
  if (!Number.isFinite(ratio) || ratio<=0) throw Error('Invalid tempo')
  const rate=input.sampleRate, src=input.getChannelData(0)
  const output=ctx.createBuffer(1,Math.round(src.length*ratio),rate), dst=output.getChannelData(0)
  const hop=Math.round(rate*.02), search=Math.round(rate*.008)
  for(let i=0;i<dst.length;i+=hop){
    const expected=Math.round(i/ratio)
    let best=expected, similarity=-Infinity
    if(i>0 && i+hop<dst.length && expected+hop<src.length){
      for(let pos=Math.max(0,expected-search);pos<=Math.min(src.length-hop,expected+search);pos+=4){
        let dot=0,power=1e-9
        for(let j=0;j<hop;j+=16){
          dot+=dst[i+j]*src[pos+j]
          power+=src[pos+j]**2
        }
        const match=dot/Math.sqrt(power)
        if(match>similarity){similarity=match;best=pos}
      }
    }
    for(let j=0;j<2*hop&&i+j<dst.length;j++){
      const value=src[best+j]??0
      dst[i+j]=i&&j<hop?dst[i+j]+(value-dst[i+j])*j/hop:value
    }
  }
  return output
}

export async function loadPerformance(ctx:AudioContext,url:string,seconds:number,ratio:number) {
  const response=await fetch(url)
  if(!response.ok)throw Error('Voice unavailable')
  const audio=await ctx.decodeAudioData(await response.arrayBuffer())
  if(Math.abs(audio.duration-seconds)>.12)throw Error('Wrong performance duration')
  return followTempo(ctx,audio,ratio)
}

export function startPerformance(ctx:AudioContext,buffer:AudioBuffer,at:number,volume:number){
  const node=ctx.createBufferSource(),gain=ctx.createGain()
  node.buffer=buffer
  gain.gain.value=volume
  node.connect(gain)
  gain.connect(ctx.destination)
  node.onended=()=>{node.disconnect();gain.disconnect()}
  const when=Math.max(ctx.currentTime,at)
  node.start(when,when-at)
  return node
}
