import type {ReadingBlock} from './course-tempo'
import {bookAudioSections} from './book-audio-timeline'
import type {BookAudio} from '@/components/solfeo/use-book-audio'
export type ListeningExample={title:string;order?:number;detail?:string;top:number;bottom:number;contentTop?:number;svg?:string}
/** Only crop separate vertical examples; simultaneous staves and shared-row examples stay together. */
export function listeningExamples(vector:{showPlaybackNames?:boolean;audio?:BookAudio;height:number;svg?:string;notes:{y:number}[];examples?:ListeningExample[]},id:string,block?:ReadingBlock){
 if(!vector.audio)return []
 const sections=bookAudioSections(vector.audio,id)
 if(sections.length<2&&!vector.examples)return []
 const ranges=sections.map(s=>{const ys=s.events.filter(e=>!e.vectorId||e.vectorId===id).map(e=>vector.notes[e.visualIndex]?.y).filter((n):n is number=>n!==undefined);return ys.length?{min:Math.min(...ys),max:Math.max(...ys)}:null})
 // Staff geometry is stable across pitches; note extrema are not row boundaries.
 const staffLines=[...(vector.svg??'').matchAll(/<line\b[^>]*>/g)].map(m=>Object.fromEntries([...m[0].matchAll(/([\w-]+)="([^"]*)"/g)].map(a=>[a[1],a[2]]))).filter(a=>a.y1===a.y2&&Number(a.x2)-Number(a.x1)>100).map(a=>{const m=a.transform?.match(/matrix\(([^)]+)\)/);const v=m?m[1].split(/[ ,]+/).map(Number):[1,0,0,1,0,0];return Number(a.y1)*v[3]+v[5]}).sort((a,b)=>a-b)
 const staves:Array<{top:number;bottom:number}>=[]
 for(let i=0;i+4<staffLines.length;i++){const gap=staffLines[i+1]-staffLines[i];if(gap>0&&[2,3,4].every(n=>Math.abs(staffLines[i+n]-staffLines[i]-gap*n)<.1)){staves.push({top:staffLines[i],bottom:staffLines[i+4]});i+=4}}
 const separated=ranges.every((r,i)=>r!==null&&(i===0||r.min>(ranges[i-1]?.max??Infinity)+45))
 // Printed titles belong to the row above their staff. Use the authored
 // row sizes instead of cutting through the next title at a fixed offset.
 const heights=block?.rowHeights
 const framed=heights?.length===sections.length && block?.rows?.length===sections.length &&
   block.rows.every(row=>row.title) && staves.length===sections.length &&
   Math.abs(heights.reduce((sum,h)=>sum+h,0)+24-vector.height)<.1
 return sections.map((audio,index)=>{
  const authored=vector.examples?.[index]
  const staff=staves.length===sections.length?staves[index]:undefined
  const frameTop=framed ? 12+heights.slice(0,index).reduce((sum,h)=>sum+h,0) : undefined
  const titleTop=frameTop!==undefined && staff && staff.top>=frameTop+24 ? frameTop-5 : undefined
  const top=authored?.contentTop??authored?.top??titleTop??(staff?Math.max(0,staff.top-30):index===0?0:(ranges[index]?.min??0)-65)
  // Leave room below the lowest note for its ledger line, focus ring and hit area.
  // Inferring the boundary solely from the next row clips low C in ascending examples.
  const bottom=authored?.bottom??(staff?Math.max(staff.bottom+30,(ranges[index]?.max??0)+32):undefined)??Math.max(index===sections.length-1?vector.height:(ranges[index+1]?.min??vector.height)-65,(ranges[index]?.max??0)+(vector.showPlaybackNames?32:20))
  const frameEnd=frameTop!==undefined&&heights ? frameTop+heights[index]+1 : undefined
  const engravingBottom=authored?.bottom??frameEnd??(staff?Math.min(staves[index+1]?staves[index+1].top-30:vector.height,bottom):undefined)??Math.max(index===sections.length-1?vector.height:(ranges[index+1]?.min??vector.height)-65,(ranges[index]?.max??0)+20)
  return {audio,index,authored,crop:authored||separated?{top,bottom,engravingBottom,svg:authored?.svg}:undefined}
 })
}
