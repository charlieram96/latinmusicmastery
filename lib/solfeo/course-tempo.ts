import type {BookAudio} from '@/components/solfeo/use-book-audio'
import {bookAudioSections} from './book-audio-timeline'

// Playback defaults only. Source tempos still define the timing of recordings and scores.
export const SOLFEO_DEFAULT_BPM = 100
export const SOLFEO_SHORT_BPM = 80

// Quarter-note ranges from the Tempo chart in 7.3. Match only a written
// indication, never words in prose such as "registro grave".
const tempoRanges = new Map<string, [number, number?]>([
  ['grave',[20,40]], ['largo',[40,60]], ['larghetto',[60,66]], ['lento',[45,60]],
  ['adagio',[66,76]], ['adagietto',[70,80]], ['andante',[76,108]], ['andantino',[80,108]],
  ['moderato',[108,120]], ['allegretto',[112,120]], ['allegro',[120,168]],
  ['vivace',[156,176]], ['presto',[168,200]], ['prestissimo',[200]],
])

export function representativeTempo(min:number,max=min){
  return Math.round((min+max)/2)
}

export function markedTempoBpm(mark?:string){
  const range=mark && tempoRanges.get(mark.trim().toLowerCase())
  return range ? representativeTempo(...range) : undefined
}

// An irregular group is identified in the written score, never by the length
// of a sounding note (staccato, rubato and rests can all shorten an attack).
type WrittenNote = {dur?: number; mark?: string | null; tuplet?: readonly number[] | null}
export type ReadingRow = {
  repeatStart?: boolean
  title?: string
  tempo?: string
  key?: number
  meter?: string
  durationEquivalence?: boolean
  beams?: readonly number[][]
  tupletGroups?: readonly {indices:number[]}[]
  bars?: readonly (readonly WrittenNote[])[]
  events?: readonly WrittenNote[]
}
export type ReadingBlock = {rowHeights?:readonly number[]; supplementId?:string; sourceGeometry?:readonly {beamLevels?:number[][][]}[]; rows?: readonly ReadingRow[]; upperRow?: ReadingRow; lowerRow?: ReadingRow}

export function readingInfo(block?: ReadingBlock, section?: number, sections = 1) {
  const rows = block?.rows ?? [block?.upperRow, block?.lowerRow]
  // A single reading can cover several systems. Separate Play buttons in the
  // comparison charts each belong to one row, sometimes in different meters.
  const split = section !== undefined && sections > 1 && rows.length === sections
  const selected = split ? [rows[section]] : rows
  const meter = selected.find(row=>row?.meter)?.meter ??
    (split ? rows.slice(0, section).findLast(row=>row?.meter)?.meter : undefined)
  const irregular = selected.some(row=>row?.tupletGroups?.length ||
    row?.events?.some(n=>n.tuplet?.length) ||
    row?.bars?.some(bar=>Array.isArray(bar) && bar.some(n=>n?.tuplet?.length)))
  const tempo=selected.find(row=>row?.tempo)?.tempo ??
    (split ? rows.slice(0, section).findLast(row=>row?.tempo)?.tempo : undefined)
  return {meter, irregular, tempo}
}

export function figureTempo(durations:readonly number[]){
  return durations.some(value=>value>=32) ? SOLFEO_SHORT_BPM : SOLFEO_DEFAULT_BPM
}

type Score = {
  notes:readonly {dur:number}[]
  audio?:BookAudio
  continuousScale?:boolean
  repertoire?:boolean
}

export function scoreTempoDefault(score:Score,section?:BookAudio,irregular=false,tempo?:string){
  const marked=markedTempoBpm(tempo)
  if(marked)return marked
  if(irregular)return SOLFEO_SHORT_BPM
  if(!section){
    return figureTempo(score.notes.map(n=>n.dur).concat(score.audio?.readingDurations??[]))
  }
  // Sections inherit the whole recording's readingDurations. Limit the test
  // to this Play button, including tied notes without a separate attack.
  const indices=section.events.flatMap(e=>[e.visualIndex,...(e.continuations??[]).map(c=>c.visualIndex)])
  return figureTempo(indices.map(i=>score.notes[i]?.dur??0))
}

export function initialScoreTempo(score:Score|undefined,id:string,block?:ReadingBlock){
  if(!score)return SOLFEO_DEFAULT_BPM
  const sections=score.audio?.stops?.length&&!score.continuousScale&&!score.repertoire
    ?bookAudioSections(score.audio,id):[]
  const reading=readingInfo(block,0,sections.length)
  return scoreTempoDefault(score,sections.length>1?sections[0]:undefined,reading.irregular,reading.tempo)
}

export function dictationTempo(tokens:readonly string[]){
  return figureTempo(tokens.map(token=>parseInt(token.split('/')[1]??'4',10)))
}

// Legacy audio-only assessments have a timed transcription instead of a
// written score. Match metrical values, never the raw length of a sample.
export function assessmentTempo(written:readonly number[]|undefined,
  notes:readonly (readonly [string,number,number,number])[]|undefined,sourceBpm:number,irregular=false){
  if(irregular)return SOLFEO_SHORT_BPM
  if(written?.length)return figureTempo(written)
  if(!notes?.length||!Number.isFinite(sourceBpm)||sourceBpm<=0)return SOLFEO_DEFAULT_BPM
  const beat=60/sourceBpm
  const attacks=Array.from(new Set(notes.map(n=>n[1]))).sort((a,b)=>a-b)
  for(const dur of [32,64,128,256]){
    const matches=(seconds:number)=>[4,6].some(n=>Math.abs(seconds/beat-n/dur)<.001)
    if(attacks.some((time,i)=>i>0&&matches(time-attacks[i-1]))||
      notes.some(n=>matches(n[2])))return SOLFEO_SHORT_BPM
  }
  return SOLFEO_DEFAULT_BPM
}
