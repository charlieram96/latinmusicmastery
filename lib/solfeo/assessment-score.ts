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
