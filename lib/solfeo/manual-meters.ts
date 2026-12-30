import {engravedStaves} from './staff-display'
import type {ReadingBlock,ReadingRow} from './course-tempo'
import type {BookAudio} from '@/components/solfeo/use-book-audio'

/** Legacy scale and interval readings use flat event lists. A time signature
 * belongs to each independent example, never to the next system of a phrase.
 * Only restore it when the actual click track confirms four quarter beats. */
export function missingMeters(block: ReadingBlock | undefined, score: {
  svg: string; kind?:string; audio?: BookAudio; notes: readonly {x:number;dur?:number}[]
}){
  const audio=score.audio
  if (!audio?.pulses?.length || !audio.pulses.some(p=>p.beatsPerBar===4)) return []
  const wholeNotes=audio.pulses.every(p=>p.beatsPerBar===4) && !block?.rows && !block?.upperRow && !block?.lowerRow &&
    score.notes.length>0 && score.notes.every(n=>n.dur===1) &&
    !/(?:data-time-signature|>\s*\d{1,2}\s*<\/text>)/.test(score.svg)
  const rows:readonly ReadingRow[]|undefined=block?.rows ?? (wholeNotes && score.kind==='score' ? [{events:score.notes}] : undefined)
  if (!wholeNotes && !rows?.some(r=>r.events?.length&&!r.meter&&!r.durationEquivalence)) return []
  const {staves,lines}=engravedStaves(score.svg)
  // The imported PDF coordinates may have an inverted y-axis.
  const staffTop=({transform,first,last}:typeof staves[number])=>{
    const m=transform.match(/matrix\(([^)]+)\)/)?.[1].trim().split(/[ ,]+/).map(Number)
    return m ? m[5]+Math.min(m[3]*last.y1,m[3]*first.y1) : first.y1
  }
  staves.sort((a,b)=>staffTop(a)-staffTop(b))
  // Paired clefs sound simultaneously. The small steps in an interval
  // diagram are untimed annotations, not notes to divide with a barline.
  if (wholeNotes && (score.kind==='interval-walks'||score.kind==='grand')){
    return staves.map((staff,index)=>({
      index,top:staffTop(staff),spacing:staff.spacing,x:staff.first.x1+35,
      bars:[] as number[],rest:undefined,
    }))
  }
  const stops=audio.stops
  if (!rows || rows.length!==stops?.length || staves.length!==rows.length) return []
  return rows.flatMap((row,i)=>{
    const {first,last,transform,spacing}=staves[i]
    const top=staffTop(staves[i])
    const from=i?stops[i-1]:0
    const pulse=audio.pulses?.find(p=>Math.abs(p.start-from)<1e-6)
    if (row.meter||!row.events?.length||row.durationEquivalence||pulse?.beatsPerBar!==4) return []
    const events=audio.events.filter(e=>e.start>=from-1e-6&&e.start<stops[i]-1e-6)
    const positions=events.map(e=>score.notes[e.visualIndex]?.x)
    // The tone/semitone lesson has updated excerpts with older row metadata.
    // Use the note positions linked to the current playback.
    if (!positions.length || positions.some(x=>!Number.isFinite(x))) return []
    const x=first.x1+42+Math.abs(row.key??0)*9
    if (positions[0]-x<spacing*2) return []
    const bars:number[]=[]
    for (let j=1;j<positions.length;j++){
      const beat=(events[j].start-from)/pulse.beatSeconds
      if (Math.abs(beat/4-Math.round(beat/4))>1e-6) continue
      const a=positions[j-1], b=positions[j]
      const drawn=lines.some(l=>l.attrs.transform===transform && l.x1===l.x2 && l.x1>a && l.x1<b &&
        Math.abs(l.y1-first.y1)<.1 && Math.abs(l.y2-last.y1)<.1)
      if (!drawn) bars.push((a+b)/2)
    }
    const length=(stops[i]-from)/pulse.beatSeconds
    const rest=Math.abs(length%4-3.5)<1e-6 ? first.x2-13 : undefined
    return [{x,top,spacing,bars,rest,index:i}]
  })
}
