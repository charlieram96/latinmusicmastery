'use client'
import {staffDisplayWidth} from '@/lib/solfeo/staff-display'
import {ConductingBeatGuide} from './conducting-beat-guide'
import {RhythmGlyph} from './rhythm-value-symbol'
import {TREBLE_CLEF_PATH} from './treble-clef-path'
import {useBookTranslation} from './use-book-translation'
export type MeterNote={denominator:number;rest?:boolean;dot?:boolean}
export function MeterStaff({meter,bars,activeBar,onBar,activeNote,onNote,final=true,conducting=false,activeBeat}:{activeBeat?:number;conducting?:boolean;meter:number[];bars:MeterNote[][];activeBar?:number;onBar?:(i:number)=>void;final?:boolean;activeNote?:number;onNote?:(i:number)=>void}){
 const {es}=useBookTranslation()
 return <div className="grid grid-cols-1 gap-4">{Array.from({length:Math.ceil(bars.length/4)},(_,row)=>{const barWidth=728/Math.min(4,bars.length-row*4);return <div key={row} className="min-w-0 overflow-x-auto"><svg viewBox={`0 14 818 ${conducting?140:110}`} className="meter-staff" style={{width:'100%',height:'auto',maxHeight:'none',minWidth:staffDisplayWidth(818,10),maxWidth:1100,display:'block',margin:'0 auto'}} role="group" aria-label={es?`Pentagrama ${row+1}`:`Staff ${row+1}`}>
 <g stroke="currentColor" opacity=".4">{[55,65,75,85,95].map(y=><line key={y} x1="10" x2={805} y1={y} y2={y}/>)}</g>
 <path d={TREBLE_CLEF_PATH} transform="translate(-61 8.2) scale(.32)" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round"/>
 {row===0&&<g fill="currentColor" fontFamily="serif" fontSize="26" fontWeight="bold" textAnchor="middle"><text x="52" y="75">{meter[0]}</text><text x="52" y="95">{meter[1]}</text></g>}
 {bars.slice(row*4,row*4+4).map((bar,col)=>{const i=row*4+col,x=72+col*barWidth;return <g key={i} role={onBar?'button':undefined} tabIndex={onBar?0:undefined} aria-label={es?`Compás ${i+1}`:`Measure ${i+1}`} onClick={()=>onBar?.(i)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onBar?.(i)}}}>
 <rect x={x} y="32" width={barWidth-2} height="88" fill={activeBar===i?'hsl(var(--primary)/.12)':'transparent'}/><text x={x+barWidth/2} y="25" textAnchor="middle" fontSize="13" fill="currentColor">{i+1}</text>
 {bar.map((n,j)=>{const capacity=meter[0]/meter[1],q=bar.slice(0,j).reduce((sum,v)=>sum+(v.dot?1.5:1)/v.denominator,0)/capacity,nx=x+12+(q+(n.dot?1.5:1)/n.denominator/capacity/2)*(barWidth-26),ni=bars.slice(0,i).reduce((sum,b)=>sum+b.length,0)+j;return <g key={j} role={onNote?'button':undefined} tabIndex={onNote?0:undefined} aria-label={`${es?'Figura':'Note'} 1/${n.denominator}`} style={{cursor:onNote?'pointer':undefined,color:activeNote===ni?'hsl(var(--primary))':undefined}} onClick={e=>{if(onNote){e.stopPropagation();onNote(ni)}}} onKeyDown={e=>{if(onNote&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopPropagation();onNote(ni)}}}><rect x={nx-12} y="43" width="24" height="60" rx="5" fill={activeNote===ni?'hsl(var(--primary)/.12)':'transparent'}/><RhythmGlyph index={Math.log2(n.denominator)} rest={n.rest} dots={n.dot?1:0} x={nx} y={n.rest?(n.denominator===1?65:n.denominator===2?75:78):85} size={32} centerHead/></g>})}
 {conducting&&Array.from({length:meter[0]===6?2:meter[0]},(_,beat)=>{
 const beats=meter[0]===6?2:meter[0],directions=beats===2?['down','up']:beats===3?['down','right','up']:['down','left','right','up']
 // In 6/8 each beat starts on its first eighth, not the middle of its three-note group.
 const position=meter[0]===6?(beat*3+.5)/6:(beat+.5)/beats
 return <ConductingBeatGuide key={beat} active={activeBeat===i*beats+beat} x={x+12+position*(barWidth-26)} y={130} top={0} beat={beat+1} direction={directions[beat]} compound={meter[0]===6}/>
 })}
 <line x1={x+barWidth-2} x2={x+barWidth-2} y1="55" y2="95" stroke="currentColor"/>{final&&i===bars.length-1&&<line x1={x+barWidth+3} x2={x+barWidth+3} y1="55" y2="95" stroke="currentColor" strokeWidth="3"/>}
 </g>})}</svg></div>})}<style>{'.meter-staff{height:auto!important;max-height:none!important}'}</style></div>
}
