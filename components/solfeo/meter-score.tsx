'use client'
import {useLayoutEffect,useRef} from 'react'
import catalog from '@/lib/solfeo/rhythm-symbols.json'
import {staffDisplayWidth,staffSize} from '@/lib/solfeo/staff-display'
import {ConductingBeatGuide} from './conducting-beat-guide'
import {RhythmGlyph} from './rhythm-value-symbol'
import {TREBLE_CLEF_PATH} from './treble-clef-path'
import {useBookTranslation} from './use-book-translation'
export type MeterNote={denominator:number;rest?:boolean;dot?:boolean}
const glyphSize=32
// Allow a flagged note with a dot plus a gap, even for sixteenths in 4/1.
const slotWidth=32
const inset=12
function glyphOrigin(note:MeterNote,center:number){
 const glyph=(note.rest?catalog.rests:catalog.notes)[Math.log2(note.denominator)]
 if(!glyph)return center
 const right=glyph.bounds[2]+(note.dot?100+catalog.dot.bounds[2]:0)
 return center-(glyph.bounds[0]+right)*glyphSize/(2*catalog.unitsPerEm)
}

export function MeterStaff({meter,bars,activeBar,onBar,activeNote,onNote,final=true,conducting=false,activeBeat}:{activeBeat?:number;conducting?:boolean;meter:number[];bars:MeterNote[][];activeBar?:number;onBar?:(i:number)=>void;final?:boolean;activeNote?:number;onNote?:(i:number)=>void}){
 const {es}=useBookTranslation()
 const selected=activeBar??0
 const count=bars[selected]?.length
 const previousCount=useRef(count)
 const selection=useRef<SVGGElement>(null)
 useLayoutEffect(()=>{
  const edited=previousCount.current!==count
  previousCount.current=count
  if(!edited&&activeBar===undefined)return
  const bar=selection.current,viewport=bar?.ownerSVGElement?.parentElement
  if(!bar||!viewport||viewport.scrollWidth<=viewport.clientWidth)return
  // Follow the last written figure horizontally, without moving the lesson vertically.
  const frame=viewport.getBoundingClientRect(),bounds=bar.getBoundingClientRect()
  if(!count&&bounds.width>frame.width){viewport.scrollLeft=0;return}
  const target=bounds.width>frame.width?bar.querySelector('[data-last-figure]')?.getBoundingClientRect()??bounds:bounds
  if(target.right>frame.right)viewport.scrollLeft+=target.right-frame.right+12
  else if(target.left<frame.left)viewport.scrollLeft+=target.left-frame.left-12
 },[selected,count,activeBar])
 return <div className="grid min-w-0 grid-cols-1 gap-4">{Array.from({length:Math.ceil(bars.length/4)},(_,row)=>{
 const measures=bars.slice(row*4,row*4+4)
 const baseWidth=728/measures.length
 let end=72,noteIndex=bars.slice(0,row*4).reduce((sum,bar)=>sum+bar.length,0)
 const layout=measures.map(bar=>{
  const x=end,firstNote=noteIndex
  const barWidth=Math.max(baseWidth,2*inset+2+bar.length*slotWidth)
  end+=barWidth
  noteIndex+=bar.length
  return {bar,x,barWidth,firstNote}
 })
 const width=end+18,readingWidth=staffDisplayWidth(width,10)
 const size=staffSize(readingWidth,Math.round(width*1100/818))
 return <div key={row} data-staff-viewport tabIndex={0}><svg data-standard-staff viewBox={`0 14 ${width} ${conducting?140:110}`} className="meter-staff" style={{...size,minWidth:readingWidth}} role="group" aria-label={es?`Pentagrama ${row+1}`:`Staff ${row+1}`}>
 <g stroke="currentColor" opacity=".4">{[55,65,75,85,95].map(y=><line key={y} x1="10" x2={end+5} y1={y} y2={y}/>)}</g>
 <path d={TREBLE_CLEF_PATH} transform="translate(-61 8.2) scale(.32)" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round"/>
 {row===0&&<g fill="currentColor" fontFamily="serif" fontSize="26" fontWeight="bold" textAnchor="middle"><text x="52" y="75">{meter[0]}</text><text x="52" y="95">{meter[1]}</text></g>}
 {layout.map(({bar,x,barWidth,firstNote},col)=>{
 const i=row*4+col
 return <g key={i} ref={i===selected?selection:undefined} role={onBar?'button':undefined} tabIndex={onBar?0:undefined} aria-label={es?`Compás ${i+1}`:`Measure ${i+1}`} onClick={()=>onBar?.(i)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onBar?.(i)}}}>
 <rect x={x} y="32" width={barWidth-2} height="88" fill={activeBar===i?'hsl(var(--primary)/.12)':'transparent'}/><text x={x+(barWidth-2)/2} y="25" textAnchor="middle" fontSize="13" fill="currentColor">{i+1}</text>
 {bar.map((n,j)=>{
 // Reserve one slot per glyph, including rests, even when the measure is incomplete.
 const position=(j+.5)/bar.length
 const nx=x+inset+position*(barWidth-2*inset-2),ni=firstNote+j
 return <g key={j} data-last-figure={j===bar.length-1?'':undefined} role={onNote?'button':undefined} tabIndex={onNote?0:undefined} aria-label={`${es?'Figura':'Note'} 1/${n.denominator}`} style={{cursor:onNote?'pointer':undefined,color:activeNote===ni?'hsl(var(--primary))':undefined}} onClick={e=>{if(onNote){e.stopPropagation();onNote(ni)}}} onKeyDown={e=>{if(onNote&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopPropagation();onNote(ni)}}}><rect x={nx-12} y="43" width="24" height="60" rx="5" fill={activeNote===ni?'hsl(var(--primary)/.12)':'transparent'}/><RhythmGlyph index={Math.log2(n.denominator)} rest={n.rest} dots={n.dot?1:0} x={conducting?nx:glyphOrigin(n,nx)} y={n.rest?(n.denominator===1?65:n.denominator===2?75:78):85} size={glyphSize} centerHead={conducting}/></g>})}
 {conducting&&Array.from({length:meter[0]===6?2:meter[0]},(_,beat)=>{
 const beats=meter[0]===6?2:meter[0],directions=beats===2?['down','up']:beats===3?['down','right','up']:['down','left','right','up']
 // In 6/8 each beat starts on its first eighth, not the middle of its three-note group.
 const position=meter[0]===6?(beat*3+.5)/6:(beat+.5)/beats
 return <ConductingBeatGuide key={beat} active={activeBeat===i*beats+beat} x={x+12+position*(barWidth-26)} y={130} top={0} beat={beat+1} direction={directions[beat]} compound={meter[0]===6}/>
 })}
 <line x1={x+barWidth-2} x2={x+barWidth-2} y1="55" y2="95" stroke="currentColor"/>{final&&i===bars.length-1&&<line x1={x+barWidth+3} x2={x+barWidth+3} y1="55" y2="95" stroke="currentColor" strokeWidth="3"/>}
 </g>})}</svg></div>})}<style>{'.meter-staff{height:auto!important;max-height:none!important}'}</style></div>
}
