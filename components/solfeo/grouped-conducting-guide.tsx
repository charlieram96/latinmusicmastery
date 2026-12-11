'use client'
import {useState} from 'react'
import {ConductingHand} from './conducting-hand'
import {useBookTranslation} from './use-book-translation'

/** Uses the score's audio clock; grouping never inserts extra measures or pulses. */
export function GroupedConductingGuide({groups,seconds,getElapsed,playing,pulseIndex}:{groups:number[];seconds:number;getElapsed:()=>number|null;playing:boolean;pulseIndex:number|null}){
 const {es}=useBookTranslation(),[show,setShow]=useState(true)
 const shapes:Record<number,{x:number;y:number}[]>={2:[{x:125,y:155},{x:125,y:65}],3:[{x:95,y:155},{x:190,y:110},{x:95,y:65}],4:[{x:125,y:155},{x:50,y:110},{x:200,y:110},{x:125,y:65}]}
 const points=groups.flatMap((n,g)=>shapes[n].map(p=>({x:p.x+g*270,y:p.y})))
 const paths=points.map((p,i)=>[points[(i+points.length-1)%points.length],p])
 const active=playing&&pulseIndex!==null?pulseIndex%points.length:-1
 return <div className="my-4 rounded-xl border border-orange-500/60 p-3" data-grouped-conducting>
 <p className="text-center font-semibold">{es?'Un solo compás: dos recorridos de la mano':'One measure: two conducting patterns'} · {groups.join(' + ')}</p>
 <svg viewBox={`0 0 ${groups.length*270} 205`} className="mx-auto" style={{width:'100%',maxWidth:760,height:'auto',minHeight:230}} role="img" aria-label={es?'Marcación por grupos, sincronizada con cada negra':'Grouped conducting, synchronized with each quarter note'}>
 {groups.map((n,g)=>{const offset=groups.slice(0,g).reduce((a,b)=>a+b,0),ps=shapes[n];return <g key={g} transform={`translate(${g*270} 0)`}>
 <text x="125" y="25" textAnchor="middle" fill="currentColor" fontSize="13">{es?'Grupo':'Group'} {g+1}: {n} {es?'negras':'quarter notes'}</text>
 {ps.map((p,i)=>{const prev=ps[(i+n-1)%n],dx=p.x-prev.x,dy=p.y-prev.y,len=Math.hypot(dx,dy),x=p.x-dx/len*17,y=p.y-dy/len*17;return <g key={i}>
 <path d={`M${prev.x} ${prev.y} L${x} ${y}`} stroke="#f58215" strokeWidth="2" fill="none"/>
 <path d="M-6 -4 L0 0 L-6 4" transform={`translate(${x} ${y}) rotate(${Math.atan2(dy,dx)*180/Math.PI})`} stroke="#f58215" strokeWidth="2" fill="none"/>
 <circle cx={p.x} cy={p.y} r="15" fill={active===offset+i?'#f58215':'var(--notation-paper)'} stroke="#f58215"/>
 <text x={p.x} y={p.y+5} textAnchor="middle" fontSize="13" fill={active===offset+i?'#18120c':'currentColor'}>{offset+i+1}</text>
 </g>})}
 <text x="125" y="192" textAnchor="middle" fontSize="12" fill="currentColor">{n===2?'↓ ↑':n===3?'↓ → ↑':'↓ ← → ↑'}</text>
 </g>})}
 {show&&<ConductingHand paths={paths} seconds={seconds} getElapsed={getElapsed} running={playing}/>}
 </svg>
 <label className="flex items-center justify-center gap-2 text-sm"><input type="checkbox" checked={show} onChange={e=>setShow(e.target.checked)}/>{es?'Mostrar mano del director':'Show conducting hand'}</label>
 </div>
}
