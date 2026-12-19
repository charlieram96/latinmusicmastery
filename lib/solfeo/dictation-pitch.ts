import {lessonNote} from './notes'
import type {DictationPlan} from './dictation-course'

type Key = DictationPlan['key']
export type Accidental = '#'|'b'|'n'

// The guide tones are a starting point. Written answers may also use
// chromatic pitches and the two ledger lines above and below the staff.
export function isDictationPitch(pitch:string) {
  return /^(?:[AB][#bn]?3|[A-G][#bn]?[45]|C[#bn]?6)$/.test(pitch)
}

export function soundingName(pitch:string) {
  return pitch.replace('n','')
}

function inSignature(letter:string,key:Key) {
  return (letter==='F' && key!=='C') || (letter==='C' && key==='D')
}

export function semitone(pitch:string,direction:1|-1,key:Key) {
  const midi=lessonNote(pitch).midi+direction
  const chroma=midi%12
  const sharp=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'][chroma]
  const flat=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'][chroma]
  const name=direction>0 || inSignature(sharp[0],key)?sharp:flat
  const next=name+(Math.floor(midi/12)-1)
  return isDictationPitch(next)?next:undefined
}

// Tokens store absolute pitches. Print cancellations without ever retuning
// later notes, and reset the accidental state at each barline.
export function writtenAccidentals(bar:readonly string[],key:Key) {
  const overrides=new Map<string,Accidental>()
  return bar.map((token):Accidental|undefined=>{
    const pitch=token.split('/')[0]
    if(pitch==='R' || token.endsWith('~'))return
    const position=pitch[0]+pitch.slice(-1)
    const prior=overrides.get(position)??(inSignature(pitch[0],key)?'#':'n')
    const mark:Accidental=pitch[1]==='#'?'#':pitch[1]==='b'?'b':'n'
    overrides.set(position,mark)
    if(prior!==mark || pitch[1]==='n')return mark
  })
}

// Each tied chain is one sounding note, even across a barline. Retune it
// in a single history entry, keeping every duration, dot and tie intact.
export function retuneNote(bars:string[][],index:number,slot:number,pitch:string) {
  const tokens=bars.flatMap((bar,i)=>i?['|',...bar]:bar)
  const locations=tokens.flatMap((token,i)=>token==='|'?[]:[i])
  const selected=bars.slice(0,index).flat().length+slot
  let first=selected,last=selected
  while(first>0 && tokens[locations[first]].endsWith('~'))first--
  while(last+1<locations.length && tokens[locations[last+1]].endsWith('~'))last++
  for(let i=first;i<=last;i++){
    const at=locations[i]
    tokens[at]=pitch+tokens[at].slice(tokens[at].indexOf('/'))
  }
  return tokens
}
