import type {BookAudio} from '@/components/solfeo/use-book-audio'
import {dynamicMap,recordingLevel} from './expressive-playback'
import {sungEvents} from './aurielle'
import {lessonNote} from './notes'
import {followTempo,loadPerformance,performanceUrl,vocalUrl,type Singer} from './vocal-playback'
import recordings from './aurielle-recordings.json'

type Note = BookAudio['events'][number]
type Cue = {url:string;seconds:number;from:number;to:number;rate:number}
export type Audition = {score:BookAudio;event:Note}

// Always use the written syllable. C# and Db sound at the same frequency,
// but the singer uses "do" for the former and "re" for the latter.
const bookmarks=Object.entries(recordings.cues).map(([name,[key,seconds,from,to]])=>{
  const neutral=name.startsWith('la/')
  const midi=neutral?Number(name.slice(3)):lessonNote(name).midi
  return {name,neutral,midi,key:String(key),seconds:Number(seconds),from:Number(from),to:Number(to)}
})

export function auditionCue(note:Note,neutral=false,original?:Audition,singer?:Singer):Cue {
  const written=lessonNote(note.pitch)
  if(!neutral && original){
    const {score,event}=original
    const end=event.start+event.duration
    const notes=sungEvents(score)
    const solo=event.gain>0 && !event.endFrequency && event.duration>=.32 &&
      event.pitch===note.pitch && Math.abs(event.frequency-note.frequency)<.6 &&
      notes.includes(event) && !notes.some(e=>e!==event && e.start<end-.001 && e.start+e.duration>event.start+.001)
    const url=solo && performanceUrl(score,singer)
    if(url){
      // Consonants can precede the beat (especially "sol" and "si").
      // Use the available gap without including the preceding vowel.
      const previous=notes.reduce((t,e)=>e.start<event.start?Math.max(t,e.start+e.duration):t,0)
      const from=Math.max(previous,event.start-.14)
      // A legato cut at the beat would drop the anticipatory S. Use the
      // isolated sung Sol below if there is no room for its consonant.
      if(written.name[0]!=='G'||event.start===0||event.start-from>=.055)
        return {url,seconds:score.duration,from,to:Math.min(end,score.duration),rate:1}
    }
  }
  // A diagram or one voice of a harmonic interval has no isolated passage
  // of its own. Seek the same syllable in a released course performance.
  let best:typeof bookmarks[number]|undefined
  for(const entry of bookmarks){
    if(entry.neutral!==neutral || (!neutral && entry.name[0]!==written.name[0]))continue
    if(!best || Math.abs(entry.midi-written.midi)<Math.abs(best.midi-written.midi))best=entry
    if(best.midi===written.midi)break
  }
  const url=best&&vocalUrl(best.key,singer)
  if(!best||!url)throw Error('Missing vocal passage')
  const {seconds,from,to,midi}=best
  return {url,seconds,from:Math.max(0,from-.035),to,rate:2**((written.midi-midi)/12)}
}

export type VocalPassage = {note:Note;buffer:AudioBuffer;cue:Cue;level:number}
export async function loadPassages(ctx:AudioContext,score:BookAudio,neutral=false,original?:Audition,singer?:Singer,holdRatio=1,expressive=false,holdNamed=false){
  const buffers=new Map<string,Promise<AudioBuffer>>()
  const sustained=new Map<string,AudioBuffer>()
  const notes=sungEvents(score)
  const voices=new Map<number,number>()
  for(const note of notes)voices.set(note.start,(voices.get(note.start)??0)+1)
  return Promise.all(notes.map(async note=>{
    const cue=auditionCue(note,neutral,original,singer)
    let pending=buffers.get(cue.url)
    if(!pending){
      pending=loadPerformance(ctx,cue.url,cue.seconds,1)
      buffers.set(cue.url,pending)
    }
    const buffer=await pending
    const map=original&&dynamicMap(original.score)
    const target=original&&map?map(original.event.gain):expressive?note.gain:undefined
    const level=target!==undefined
      ? recordingLevel(buffer,cue.from,Math.min(cue.to-cue.from,note.duration),target)/(voices.get(note.start)??1)
      : original?1:Math.min(1.25,note.gain/.17)/(voices.get(note.start)??1)
    // A slow whole note can outlast a sung cue. Stretch only its
    // isolated vowel, never the next syllable or the playback pitch.
    const available=cue.to-cue.from-.24
    // Reserve enough vowel for live tempo decreases without reloading the sample.
    const required=note.duration*cue.rate*holdRatio
    if((neutral||holdNamed) && available>0 && required>available){
      const key=cue.url+':'+cue.from+':'+required
      let held=sustained.get(key)
      if(!held){
        const rate=buffer.sampleRate
        const clip=ctx.createBuffer(1,Math.floor(available*rate),rate)
        buffer.copyFromChannel(clip.getChannelData(0),0,Math.round(cue.from*rate))
        if(holdNamed){
          // Keep the consonant and the onset at their original speed.
          const prefix=Math.floor(Math.min(.14,available*.4)*rate)
          const vowel=ctx.createBuffer(1,clip.length-prefix,rate)
          vowel.copyToChannel(clip.getChannelData(0).subarray(prefix),0)
          const stretch=followTempo(ctx,vowel,(Math.ceil(required*rate)-prefix)/vowel.length)
          held=ctx.createBuffer(1,prefix+stretch.length,rate)
          held.copyToChannel(clip.getChannelData(0).subarray(0,prefix),0)
          held.copyToChannel(stretch.getChannelData(0),0,prefix)
        }else held=followTempo(ctx,clip,required/available)
        sustained.set(key,held)
      }
      return {cue:{...cue,from:0,to:held.duration,seconds:held.duration},note,buffer:held,level}
    }
    return {cue,note,buffer,level}
  }))
}

// Seek within the original performance. Bound the release before the next
// syllable, even if a long note is requested or playback resumes mid-note.
export function startPassage(ctx:BaseAudioContext,{note,buffer,cue,level}:VocalPassage,at:number,volume:number,output:AudioNode=ctx.destination){
  const {from,to,seconds,rate}=cue
  const when=Math.max(ctx.currentTime,at)
  const offset=from+(when-at)*rate
  const limit=to<seconds-.001?to-Math.min(.08,(to-from)*.15):to
  const length=Math.min(note.duration-(when-at),(limit-offset)/rate)
  if(length<=0)return
  const source=ctx.createBufferSource(), gain=ctx.createGain()
  source.buffer=buffer
  source.playbackRate.value=rate
  gain.gain.setValueAtTime(0,when)
  gain.gain.linearRampToValueAtTime(volume*level,when+Math.min(.008,length*.2))
  const sustain=note.gainAfterAttack!==undefined&&note.gain>0?level*note.gainAfterAttack/note.gain:level
  if(sustain!==level)gain.gain.linearRampToValueAtTime(volume*sustain,when+Math.min(.08,length*.3))
  gain.gain.setValueAtTime(volume*sustain,when+length-Math.min(.07,length*.3))
  gain.gain.linearRampToValueAtTime(0,when+length)
  source.connect(gain)
  gain.connect(output)
  source.onended=()=>{source.disconnect();gain.disconnect()}
  source.start(when,offset,length*rate)
  return source
}
