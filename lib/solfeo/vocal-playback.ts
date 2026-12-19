import {prepareRecording} from './prepare-recording'
import type { BookAudio } from '@/components/solfeo/use-book-audio'
import {performanceKey} from './aurielle'
import favoriteTakes from '../solfeo-kids/favorite-takes.json'
import recordings from './aurielle-recordings.json'

export type Singer = 'aurielle' | 'liam'
export type CourseSound = 'piano' | Singer

const recorded = new Set<string>([...recordings.keys,...favoriteTakes])
const lessons = new Set<string>(recordings.lessons)
const clips: Record<string,string> = recordings.quiz
export const hasVocalLesson = (id='') => /^local-solfeo-kids-m13-c(0[1-9]|[1-4][0-9]|50)$/.test(id) || lessons.has(id.replace('local-solfeo-kids-', 'local-solfeo-'))
export function vocalUrl(key:string,singer:Singer='aurielle') {
  if (!recorded.has(key)) return null
  const version = singer === 'liam' ? '?v=grave1' : ''
  return '/local-course-assets/solfeo/'+singer+'/'+key+'.mp3'+version
}
export const assessmentVoice = (src:string,singer?:Singer) => vocalUrl(clips[src],singer)
export const performanceUrl = (score:BookAudio,singer?:Singer) => vocalUrl(performanceKey(score),singer)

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

// Share an in-flight decode between repeated taps. Keep only a few recent
// full takes, with a frame budget so long repertoire tracks cannot pile up.
const recent=new Map<string,{seconds:number;pending:Promise<AudioBuffer>}>()
const maxSeconds=150
export async function loadPerformance(ctx:AudioContext,url:string,seconds:number,ratio:number) {
  const key=ctx.sampleRate+':'+seconds+':'+url
  let pending=recent.get(key)?.pending
  if (!pending) {
    pending=(async()=>{
      const response=await fetch(url)
      if(!response.ok)throw Error('Voice unavailable')
      const audio=await ctx.decodeAudioData(await response.arrayBuffer())
      if(Math.abs(audio.duration-seconds)>.12)throw Error('Wrong performance duration')
      return prepareRecording(audio,url)
    })()
  }
  recent.delete(key)
  recent.set(key,{seconds,pending})
  let total=0, count=0
  for(const [id,entry] of Array.from(recent).reverse()){
    total+=entry.seconds
    if(total>maxSeconds || ++count>8)recent.delete(id)
  }
  try{
    return followTempo(ctx,await pending,ratio)
  }catch(error){
    if(recent.get(key)?.pending===pending)recent.delete(key)
    throw error
  }
}

export type VoiceExcerpt={take:string;seconds:number;offset:number;length:number}
export function startPerformance(ctx:AudioContext,buffer:AudioBuffer,at:number,volume:number,clip?:VoiceExcerpt,output:AudioNode=ctx.destination){
  const node=ctx.createBufferSource(),gain=ctx.createGain()
  node.buffer=buffer
  gain.gain.value=volume
  node.connect(gain)
  gain.connect(output)
  node.onended=()=>{node.disconnect();gain.disconnect()}
  const when=Math.max(ctx.currentTime,at)
  if(clip){
    const length=Math.max(0,clip.length-(when-at))
    gain.gain.setValueAtTime(0,when)
    gain.gain.linearRampToValueAtTime(volume,when+Math.min(.008,length/4))
    gain.gain.setValueAtTime(volume,when+length-Math.min(.04,length/3))
    gain.gain.linearRampToValueAtTime(0,when+length)
    node.start(when,clip.offset+(when-at),length)
  }else node.start(when,when-at)
  return node
}
