import {balanceRecording,dynamics,expressiveScore} from './expressive-playback'
import {preparePiano,pianoKey} from './acoustic-piano'
import prompts from './piano-prompts.json'
import recordings from './aurielle-recordings.json'
import { lessonNote } from './notes'

type WrittenScore = [bpm:number,meter:number,seconds:number,notes:[pitch:string,start:number,length:number,gain:number][]]
const images:Record<string,WrittenScore> = (recordings as unknown as {images?: Record<string,WrittenScore>}).images ?? {}
export const assessmentScore = (src:string) => Object.hasOwn(images,src) ? images[src] : undefined

/** Give previously silent engravings the same two playback modes on the quiz clock. */
export function imagePiano(ctx:AudioContext, src:string) {
  const score=assessmentScore(src)
  if (!score) return null
  const [,,seconds,notes]=score
  const rate=ctx.sampleRate
  const buffer=ctx.createBuffer(1,Math.ceil(seconds*rate),rate)
  const output=buffer.getChannelData(0)
  for (const [pitch,start,length,gain] of notes) {
    const step=2*Math.PI*lessonNote(pitch).frequency/rate
    const at=Math.round(start*rate)
    const frames=Math.min(Math.round(length*rate),output.length-at)
    for(let i=0;i<frames;i++){
      const phase=step*i
      const envelope=Math.min(1,i/(rate*.008),(frames-i)/(rate*.045))*Math.exp(-.6*i/rate)
      output[at+i]+=gain*envelope*(Math.sin(phase)+.24*Math.sin(2*phase)+.08*Math.sin(3*phase))
    }
  }
  return buffer
}

// Same timed transcriptions as the vocal takes (Aurielle/prompts.json).
// Render on the original time axis, including leading rests and any count-in
// offset. The quiz transport supplies its own click and supports seeking.
type Prompt = [seconds:number,notes:WrittenScore[3]]
const clips = prompts as unknown as Record<string,Prompt>
export function assessmentClip(src:string):Prompt|undefined{
  const score=assessmentScore(src)
  return score ? [score[2],score[3]] : Object.hasOwn(clips,src)?clips[src]:undefined
}

// Use the same interpretation for both singers, the piano and fallback WAV. The A/B prompt was normalized to .2 in
// both halves, losing the contrast between the two four-measure phrases.
export function expressionPrompt(src:string){
  const score=assessmentScore(src)
  if(score&&/\/reading-expression\/expression-[12]-/.test(src)){
    return expressiveScore({
      bpm:score[0],duration:score[2],dynamicGainCeiling:.6,readingDurations:[],
      events:score[3].map(([pitch,start,duration,gain],visualIndex)=>({
        pitch,start,duration,gain,visualIndex,frequency:lessonNote(pitch).frequency
      }))
    }).events
  }
  const clip=clips[src]
  if(!clip||!src.includes('/reading-expression/expression-'))return
  const [seconds,notes]=clip
  const id=src.split('/').at(-1)
  const {p,mf,f,ff}=dynamics
  if(!['expression-1-2.wav','expression-1-5.wav','expression-2-2.wav','expression-2-5.wav','expression-2-8.wav'].includes(id!))return
  return notes.map(([,start,duration,level],i)=>{
    if(id==='expression-1-2.wav')return {start,duration,gain:start<seconds/2?mf:f}
    if(id==='expression-1-5.wav')return {start,duration,gain:f*(p/f)**(i/(notes.length-1))}
    if(id==='expression-2-8.wav' && i===0)return {start,duration,gain:ff,gainAfterAttack:mf}
    return {start,duration,gain:level===.2?f:mf}
  })
}

export function balancePrompt(ctx:AudioContext,src:string,buffer:AudioBuffer){
  const take=src.match(/\/(?:aurielle|liam)\/([a-f0-9]+)\.mp3(?:\?|$)/)?.[1]
  const name=take?Object.keys(recordings.quiz).find(key=>recordings.quiz[key as keyof typeof recordings.quiz]===take):src
  const notes=name&&expressionPrompt(name)
  return notes?balanceRecording(ctx,buffer,notes):buffer
}

export async function renderPianoPrompt(ctx:AudioContext,src:string) {
  const clip=assessmentClip(src)
  if (!clip) return null
  if (typeof OfflineAudioContext!=='undefined') {
    try {
      const [seconds,notes]=clip
      const expression=expressionPrompt(src)
      const pitches=notes.map(([pitch])=>lessonNote(pitch).frequency)
      const bank=await preparePiano(ctx,pitches)
      const mix=new OfflineAudioContext(2,Math.ceil(seconds*ctx.sampleRate),ctx.sampleRate)
      for (const [i,[,at,length,volume]] of notes.entries()) {
        const key=pianoKey(mix,bank,pitches[i],at,length)
        if (!key) throw new Error('Incomplete piano bank')
        const gain=mix.createGain()
        const attack=expression?.[i].gain??volume
        const sustain=expression?.[i].gainAfterAttack??attack
        gain.gain.setValueAtTime(attack*key.level,at)
        if(sustain!==attack)gain.gain.linearRampToValueAtTime(sustain*key.level,at+Math.min(.08,length*.3))
        gain.gain.setValueAtTime(sustain*key.level,at+length-Math.min(.12,length*.2))
        gain.gain.linearRampToValueAtTime(0,at+length)
        key.node.connect(gain)
        gain.connect(mix.destination)
        key.node.start(at)
        key.node.stop(at+length)
      }
      return await mix.startRendering()
    } catch {
      // Preserve the entire original prompt if even one sample was unavailable.
    }
  }
  return imagePiano(ctx,src)
}
