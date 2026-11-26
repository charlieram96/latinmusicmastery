'use client'
import {useId} from 'react'
import s from './ordering-workshop.module.css'

/** Layered wood, braided rope and a metal axle; rotation follows actual reorder actions. */
export function RusticPulley({turn}:{turn:number}){
 const id=useId().replace(/:/g,'')
 return <svg viewBox="0 0 120 126" className={s.wheel} aria-hidden="true">
  <defs>
   <linearGradient id={`${id}-wood`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f0cd8e"/><stop offset=".28" stopColor="#bd8243"/><stop offset=".53" stopColor="#e6b875"/><stop offset=".78" stopColor="#a76c34"/><stop offset="1" stopColor="#704520"/></linearGradient>
   <radialGradient id={`${id}-rim`} cx=".35" cy=".25" r=".8"><stop stopColor="#d6a462"/><stop offset=".6" stopColor="#ad7438"/><stop offset=".86" stopColor="#684324"/><stop offset="1" stopColor="#ba854b"/></radialGradient>
   <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#faf0d7"/><stop offset=".3" stopColor="#a6a89b"/><stop offset=".5" stopColor="#e1dcc8"/><stop offset=".7" stopColor="#72786f"/><stop offset="1" stopColor="#393f3c"/></linearGradient>
   <pattern id={`${id}-grain`} width="20" height="52" patternUnits="userSpaceOnUse"><path d="M2 0q8 13 1 27t1 25M12 0q-5 17 1 28t-1 24M18 0v52" fill="none" stroke="#57321c" strokeWidth=".7" opacity=".28"/></pattern>
   <filter id={`${id}-shadow`} x="-30%" y="-30%" width="170%" height="180%"><feDropShadow dx="2" dy="4" stdDeviation="2" floodColor="#573d26" floodOpacity=".28"/></filter>
  </defs>
  <ellipse cx="63" cy="118" rx="44" ry="5" fill="#624226" opacity=".09"/>
  <path d="M19 118V51a41 41 0 0 1 82 0v67" fill="none" stroke="#795331" strokeWidth="8"/>
  <path d="M19 118V51a41 41 0 0 1 82 0v67" fill="none" stroke="#d6b77d" strokeWidth="5"/>
  <path d="M19 118V51a41 41 0 0 1 82 0v67" fill="none" stroke="#8e6a3d" strokeWidth="4" strokeDasharray="1 4"/>
  <g filter={`url(#${id}-shadow)`}>
   <circle cx="62" cy="56" r="37" fill="#5d3e24"/>
   <g className={s.rotor} style={{transform:`rotate(${turn}deg)`,transformOrigin:'60px 52px'}}>
    <circle cx="60" cy="52" r="37" fill={`url(#${id}-rim)`} stroke="#754a26" strokeWidth="1.5"/>
    <circle cx="60" cy="52" r="31" fill={`url(#${id}-wood)`} stroke="#f3cf8f" strokeWidth="2"/>
    <circle cx="60" cy="52" r="30" fill={`url(#${id}-grain)`}/>
    <path d="M39 30v44M60 22v60M81 30v44" stroke="#734520" strokeWidth="1.3" opacity=".65"/>
    <path d="M41 30v44M62 22v60M83 30v44" stroke="#ffdead" strokeWidth="1" opacity=".55"/>
    {[0,90,180,270].map(a=><g key={a} transform={`rotate(${a} 60 52)`}><circle cx="60" cy="27" r="2.5" fill={`url(#${id}-metal)`}/><path d="M59 26l2 2" stroke="#53534b" strokeWidth=".7"/></g>)}
    <circle cx="60" cy="52" r="11" fill={`url(#${id}-metal)`} stroke="#69644d" strokeWidth="1.5"/>
    <path d="M60 52l23 14" stroke="#393f3c" strokeWidth="9" strokeLinecap="round"/>
    <path d="M60 50l23 14" stroke={`url(#${id}-metal)`} strokeWidth="6" strokeLinecap="round"/>
    <rect x="78" y="58" width="12" height="23" rx="5" fill={`url(#${id}-wood)`} stroke="#714323" strokeWidth="1.5"/>
    <path d="M82 61v16" stroke="#f8d39b" strokeWidth="1.5"/>
    <circle cx="60" cy="52" r="4" fill="#dfd9bb" stroke="#5b5f55"/>
   </g>
  </g>
 </svg>
}
