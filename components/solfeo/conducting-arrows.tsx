import type {WritingStroke} from '@/lib/solfeo/rhythm-writing'
/** Arrowheads follow the local tangent, not the chord of curved gestures. */
export function StrokeArrow({stroke}:{stroke:WritingStroke}){
 const b=stroke.points.at(-1)!,a=stroke.points[Math.max(0,stroke.points.length-10)],angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI
 return <path d="M-10 -5 L0 0 L-10 5" transform={`translate(${b.x} ${b.y}) rotate(${angle})`} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round"/>
}
export function ConductingLabels({beats,compound=false,curvedThree=false}:{beats:number;compound?:boolean;curvedThree?:boolean}){
 const positions=beats===2?[[180,216],[220,20]]:beats===3?[[190,218],[345,curvedThree?110:197],[200,20]]:[[200,218],[46,121],[345,106],[200,20]]
 return <g fill="currentColor" fontSize="16" textAnchor="middle">{positions.map(([x,y],i)=><text key={i} x={x} y={y}>{i+1}</text>)}{compound&&<g fontSize="13">{[1,2,3].map((n,i)=><g key={n}><text x="156" y={65+i*48}>{n}</text><text x="245" y={165-i*48}>{n}</text></g>)}</g>}</g>
}
