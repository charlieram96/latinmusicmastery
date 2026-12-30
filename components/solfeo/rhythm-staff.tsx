import {STAFF_LINE_GAP_PX} from '@/lib/solfeo/staff-display'
import surface from './notation-surface.module.css'

/** Same G-line anchor and numeral baselines as the engraved manual. */
export function RhythmHeader({left,top,space=STAFF_LINE_GAP_PX,meter,meterX=left+42*space/6.8}:{
  left:number; top:number; space?:number; meter?:string; meterX?:number
}){
  return <g data-rhythm-header="" fill="currentColor" stroke="none">
    <text className={surface.music} style={{fontFamily:'Bravura',fontWeight:400}} x={left+7*space/6.8} y={top+3*space} fontSize={4*space} textAnchor="start">{'\uE050'}</text>
    {meter&&<TimeSignature top={top} space={space} meter={meter} x={meterX}/>}
  </g>
}

export function TimeSignature({top,space=STAFF_LINE_GAP_PX,meter,x}:{
  top:number; space?:number; meter:string; x:number
}){
  return <g data-time-signature={meter} aria-label={meter} fill="currentColor" stroke="none" fontFamily="Arial,sans-serif" fontWeight="700" fontSize={2.25*space} textAnchor="middle">
    {meter.split('/').map((digit,i)=><text key={i} x={x} y={top+(1.7875+2*i)*space}>{digit}</text>)}
  </g>
}
