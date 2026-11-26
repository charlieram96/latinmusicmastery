export type ConductingBeatGuideData={x:number;y:number;direction:string;beat:number;top:number;compound?:boolean}
/** One gesture per pulse, including pulses sustained by longer notes or rests. */
export function ConductingBeatGuide({x,y,direction,compound,active=false}:ConductingBeatGuideData&{active?:boolean}){
 const rotation=direction==='up'?180:direction==='left'?90:direction==='right'?-90:0
 return <g data-conducting-beat-guide="true" data-active-beat={active||undefined} pointerEvents="none" aria-hidden="true">
  {active&&<rect x={x-12} y={y-13} width="24" height={compound?32:26} rx="7" fill="#ff820033" stroke="#f58215" strokeWidth="1"/>}
  <path d="M0 -7 V7 M-3 3 L0 7 L3 3" transform={`translate(${x} ${y}) rotate(${rotation})`} fill="none" stroke={active?'#b34d00':'#d76b08'} strokeWidth={active?2.5:1.3} strokeLinecap="round" strokeLinejoin="round"/>
  {compound&&[-3,0,3].map(dx=><circle key={dx} cx={x+dx} cy={y+12} r=".8" fill="#d76b08"/>)}
 </g>
}
