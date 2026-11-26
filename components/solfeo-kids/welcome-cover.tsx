'use client'
import {Play} from 'lucide-react'
import {useTranslation} from '@/components/language-provider'
import {VideoWatermark} from '@/components/playsense-studio/shared/video-watermark'
import {GardenFrame} from './first-garden'
import {KidsCorcheita} from './answer-reaction'
import s from './welcome-cover.module.css'

/** The module's front cover. The conversation mounts only after the reader starts. */
export function WelcomeCover({onStart}:{onStart:()=>void}){
 const {locale}=useTranslation(),es=locale==='es'
 return <div>
  <div className={s.cover}>
   <GardenFrame hideMascot label="LATIN MUSIC MASTERY" title={es?'Solfeo Aplicado':'Applied Solfege'} detail={es?'Lectura y comprensión del lenguaje musical':'Reading and understanding musical language'}>
    <p className={s.edition}>{es?'MI PRIMERA AVENTURA MUSICAL':'MY FIRST MUSICAL ADVENTURE'}</p>
    <div className={s.illustration} aria-hidden="true">
     <svg viewBox="0 0 600 140" className={s.staff}>{[38,55,72,89,106].map(y=><path key={y} d={`M20 ${y} Q300 ${y-18} 580 ${y}`} fill="none" stroke="currentColor" strokeWidth="2"/>)}{[95,200,305,410,515].map((x,i)=><g key={x} transform={`translate(${x} ${82-i*9})`} fill={['#f69a30','#83b9ed','#a887d3','#75bfa5','#e991aa'][i]}><ellipse rx="12" ry="9" transform="rotate(-18)"/><path d="M10 0V-42" stroke="currentColor" strokeWidth="4"/></g>)}</svg>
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
  <div className={s.begin}><p>{es?'El jardín de las notas':'The garden of notes'}</p><button onClick={onStart}><Play size={20} fill="currentColor" aria-hidden="true"/>{es?'Comenzar':'Begin'}</button></div>
 </div>
}
