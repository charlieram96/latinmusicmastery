import {flatOrder,sharpOrder} from './key-signature-routines'
import {pitchClass} from './scale-lessons'

// The manual exports outlines, not Unicode. Each treble clef starts a
// system. Signature signs precede the numbered manual-note groups, while
// a courtesy or chromatic accidental belongs to its individual group.
export function prepareScaleSigns(svg:string){
 let row=-1,slot=0,index=-1
 const rows:number[]=[]
 const marks=svg.replace(/<g class="manual-note" style="--note-order:(\d+)">|<path d="(M376 415|M237 118|M12 -170|M141 181|M190 -32) [^>]*>/g,
  (tag,order,outline)=>{
   if(order!==undefined){index=Number(order);rows[index]=row;return tag}
   if(outline==='M376 415'){row++;slot=0;index=-1;return tag}
   if(row<0)return tag
   const sharp=outline==='M237 118'
   const letter=(sharp?sharpOrder:flatOrder)[slot]
   if(index<0&&(!letter||(!sharp&&outline!=='M12 -170')))return tag
   const sign=letter+(sharp?'#':'b')
   const attr=index<0?'data-key-sign="'+sign+'"':'data-local-sign="'+index+'"'
   const token=index<0?'key-'+row+'-'+letter:'local-'+index
   if(index<0)slot++
   return tag.replace('fill="#252723"',attr+' fill="var(--'+token+',var(--notation-ink,currentColor))"')
  })
 return {svg:marks,rows}
}

// Use the accidentals of the actual written pitch. For instance a G double
// sharp must not activate G sharp, even if G sharp is in the key signature.
export function scaleSignColors(rows:number[],notes:{pitch:string}[],heard:number[],signs:string[]){
 const style:Record<string,string>={}
 for(const i of heard){
  const pitch=notes[i]?.pitch
  if(!pitch||rows[i]===undefined)continue
  style['--local-'+i]='var(--notation-accent)'
  if(signs.includes(pitchClass(pitch)))style['--key-'+rows[i]+'-'+pitch[0]]='var(--notation-accent)'
 }
 return style
}
