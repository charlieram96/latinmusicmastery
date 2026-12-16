'use client'
import {WorldMedal} from '@/components/course/illustrations/world-medal'
import {Play, Sparkles} from 'lucide-react'
import {useTranslation} from '@/components/language-provider'
import {VideoWatermark} from '@/components/playsense-studio/shared/video-watermark'
import {GardenFrame} from './first-garden'
import {KidsCorcheita} from './answer-reaction'
import s from './welcome-cover.module.css'

/** The module's front cover. The conversation mounts only after the reader starts. */
export function WelcomeCover({onStart}:{onStart:()=>void}){
 const {locale}=useTranslation(),es=locale==='es'
 const begin=<div className={s.begin}>
   <WorldMedal course="solfeo" title="Elementos de la notación musical" number={1} width={44}/>
   <p><small>{es?'MÓDULO 1':'MODULE 1'}</small>{es?'El jardín de las notas':'The garden of notes'}</p>
   <button onClick={onStart}><Play size={20} fill="currentColor" aria-hidden="true"/>{es?'Comenzar':'Begin'}</button>
 </div>
 return <>
  <div className={s.cover}>
   <GardenFrame scene="welcome" tools={begin} hideMascot label="LATIN MUSIC MASTERY" title={es?'Solfeo Aplicado':'Applied Solfege'} detail={es?'Lectura y comprensión del lenguaje musical':'Reading and understanding musical language'}>
    <p className={s.edition}><Sparkles size={18}/>{es?'MI PRIMERA AVENTURA MUSICAL':'MY FIRST MUSICAL ADVENTURE'}</p>
    <div className={s.illustration} aria-hidden="true">
     <svg viewBox="0 0 740 180" className={s.staff}>
      {[55,77,99,121,143].map(y=><path key={y} d={`M8 ${y} Q370 ${y-34} 732 ${y}`} fill="none" stroke="currentColor" opacity=".6" strokeWidth="3"/>)}
      {['#ffcf8f','#a9cdf8','#c8b2ec','#8cddd5','#ffa3b0'].map((fill,i)=>
        <g key={fill} transform={`translate(${138+i*120} ${135-i*11})`}>
         <path d="M16 0V-56" stroke={['#c98432','#4377b8','#7251b1','#27877d','#c9566a'][i]} strokeWidth="5" strokeLinecap="round"/>
         <ellipse rx="17" ry="13" fill={fill} transform="rotate(-17)" stroke={['#c98432','#4377b8','#7251b1','#27877d','#c9566a'][i]} strokeWidth="3"/>
         <circle cx="-6" cy="-2" r="2.4" fill="#283852"/><circle cx="5" cy="-4" r="2.4" fill="#283852"/>
         <path d="M-3 3q4 5 9 -1" stroke="#283852" strokeWidth="2" fill="none"/>
        </g>)}
     </svg>
     <span className={`${s.sparkle} ${s.sparkleLeft}`}>✦</span>
     <span className={`${s.sparkle} ${s.sparkleRight}`}>✧</span>
     <span className={`${s.sparkle} ${s.sparkleSmall}`}>✦</span>
     <div className={s.mascot}><KidsCorcheita/></div>
    </div>
    <div className={s.details}>
     <div><strong>{es?'Manual de estudio':'Study manual'}</strong><p>{es?'Teoría · lectura · escritura · entonación':'Theory · reading · writing · singing'}</p></div>
     <div><strong>{es?'Dirección pedagógica':'Pedagogical direction'}</strong><p>Raffy Pérez</p><small>{es?'Edición de trabajo 0.3 · Octubre 2026':'Working edition 0.3 · October 2026'}</small></div>
    </div>
   </GardenFrame><VideoWatermark staticStage/>
  </div>
 </>
}
