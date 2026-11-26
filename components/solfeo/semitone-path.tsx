'use client'
import {useEffect,useId,useRef,useState} from 'react'
import {intervalLabel,intervalSemitoneSteps,type IntervalExample} from '@/lib/solfeo/interval-examples'
import s from './interval-family.module.css'

/** Row-major reading order; connectors occupy only the gaps between steps. */
export function SemitonePath({item,descending,es}:{item:IntervalExample;descending:boolean;es:boolean}){
 const list=useRef<HTMLOListElement>(null),[width,setWidth]=useState(660)
 useEffect(()=>{const el=list.current;if(!el||typeof ResizeObserver==='undefined')return;const observer=new ResizeObserver(([entry])=>setWidth(entry.contentRect.width));observer.observe(el);return()=>observer.disconnect()},[])
 const id=useId().replace(/:/g,''),steps=intervalSemitoneSteps(item,descending)
 return <ol ref={list} className={s.stepPath} aria-label={es?'Recorrido ordenado de semitonos':'Ordered half-step path'}>
 {steps.map((step,i)=><li key={i} className={s.stepItem}>
 <span>{intervalLabel(step.from,es)}–{intervalLabel(step.to,es)}: <strong>{es?(step.chromatic?'semitono cromático':'semitono diatónico'):(step.chromatic?'chromatic half step':'diatonic half step')}</strong></span>
 {i<steps.length-1&&<>
 <svg aria-hidden="true" className={i%2===0?s.stepAcross:s.stepDiagonal} viewBox={i%2===0?'0 0 36 20':`0 0 ${width} 36`} preserveAspectRatio="none">
 <defs><marker id={`${id}-${i}`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto" markerUnits="userSpaceOnUse"><path d="M1 1 L7 4 L1 7" fill="none" stroke="var(--notation-accent)" strokeWidth="1.2"/></marker></defs>
 <path d={i%2===0?'M4 10 H31':`M${width*.75} 3 L${width*.25} 32`} fill="none" stroke="var(--notation-accent)" strokeWidth="1.3" vectorEffect="non-scaling-stroke" markerEnd={`url(#${id}-${i})`}/>
 </svg>
 <svg aria-hidden="true" className={s.stepDown} viewBox="0 0 20 32"><path d="M10 2 V27 M6 23 L10 27 L14 23" fill="none" stroke="var(--notation-accent)" strokeWidth="1.3"/></svg>
 </>}
 </li>)}
 </ol>
}
