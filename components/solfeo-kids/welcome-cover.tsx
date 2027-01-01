'use client'

import {BookOpen, GraduationCap, Play, Star} from 'lucide-react'
import {useTranslation} from '@/components/language-provider'
import {VideoWatermark} from '@/components/playsense-studio/shared/video-watermark'
import {adventureThemes} from './adventure-theme'
import {GardenFrame} from './first-garden'
import {JourneyButton} from './journey-film'
import s from './welcome-cover.module.css'

export function WelcomeCover({onStart}:{onStart:()=>void}){
 const {locale}=useTranslation(),es=locale==='es'
 return <div className={s.cover}>
  <GardenFrame presentation="front" scene="welcome" hideMascot
    label={<><Star size={18} fill="currentColor"/>{es?'Mi primera aventura musical':'My first musical adventure'}</>}
    title={<>{es?'Solfeo':'Applied'} <span>{es?'Aplicado':'Solfege'}</span></>}
    detail={es?'Lectura y comprensión del lenguaje musical':'Reading and understanding musical language'}>
   <div className={s.illustration} aria-hidden="true">
    <i/><i/><i/><i/>
    <div className={s.mascot}/>
   </div>
   <div className={s.begin}>
    <span>{es?adventureThemes[0].es:adventureThemes[0].en}</span>
    <JourneyButton/>
    <button type="button" onClick={onStart}><Play size={21} fill="currentColor" aria-hidden="true"/>{es?'Comenzar':'Begin'}</button>
   </div>
   <div className={s.details}>
    <div><BookOpen aria-hidden="true"/><strong>{es?'Manual de estudio':'Study manual'}</strong><p>{es?'Teoría · lectura · escritura · entonación':'Theory · reading · writing · singing'}</p></div>
    <div><GraduationCap aria-hidden="true"/><strong>{es?'Dirección pedagógica':'Pedagogical direction'}</strong><p>Raffy Pérez</p></div>
    <small>Latin Music Mastery · {es?'Edición de trabajo 0.3 · Octubre 2026':'Working edition 0.3 · October 2026'}</small>
   </div>
  </GardenFrame>
  <VideoWatermark staticStage/>
 </div>
}
