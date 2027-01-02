'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {useRouter} from 'next/navigation'
import {KidCharacter} from '@/components/learning-mode/art'
import {MascotEntrance} from './mascot-entrance'
import {WelcomeCover} from './welcome-cover'
import {useNoteDemonstration} from '@/components/solfeo/use-note-demonstration'
import {VideoWatermark} from '@/components/playsense-studio/shared/video-watermark'
import { useTranslation } from '@/components/language-provider'
import { LessonHeader, type LessonHeaderContext } from '@/components/solfeo/lesson-header'
import { LessonNarration } from '@/components/lesson-narration/lesson-narration'
import { CourseSequenceNavigation } from '@/components/solfeo/course-sequence-navigation'
import {NoteStar} from './note-star'
import { VoyageScene } from './voyage-scene'
import { GardenFrame } from './first-garden'
import { AdventureThemeContext, adventureThemes, expeditionTheme } from './adventure-theme'
import s from './module-welcome.module.css'
import {bookText} from '@/lib/solfeo/book-translation'

export function ModuleWelcome({moduleNumber,displayModule=moduleNumber,startHref,lessons,headerContext,favorites=false}:{favorites?:boolean;moduleNumber:number;displayModule?:number;startHref:string;lessons:string[];headerContext:LessonHeaderContext}) {
 const {locale}=useTranslation(),es=locale==='es'
 const router=useRouter()
 const welcomeTop=useRef<HTMLDivElement>(null)
 const [started,setStarted]=useState(false)
 useEffect(()=>setStarted(false),[moduleNumber])
 useEffect(()=>{if(started)welcomeTop.current?.scrollIntoView({block:'start',behavior:'instant'})},[started])
 const [discovery,setDiscovery]=useState(0)
 const music=useNoteDemonstration({bpm:140,metronome:false,countInBars:0,volume:.3})
 const playEntrance=()=>{void music.play([523.25,659.25,783.99,659.25,698.46,880,783.99,1046.5].map((frequency,index)=>({frequency,index,beats:index===7?1.5:.5})),{preview:true}).catch(()=>{})}
 const narration=useRef<HTMLDivElement>(null)
 const moduleTheme=adventureThemes[moduleNumber-1]??adventureThemes[0]
 const expedition=expeditionTheme(displayModule)
 const theme=expedition??moduleTheme
 const sceneName=expedition?(es?expedition.moduleEs:expedition.moduleEn):(es?moduleTheme.es:moduleTheme.en)
 const name=favorites?(es?'Escucha, lee y canta':'Listen, read and sing'):sceneName
 const officialTitle=bookText(headerContext.module,locale)
 const discoveries=favorites?[
  {icon:'🎵',title:es?'Tus lecciones favoritas':'Your favorite songs',text:es?'Elige una de las 50 partituras. Toca una nota para descubrir cómo suena.':'Pick one of the 50 scores. Tap a note to hear it.'},
  {icon:'🎤',title:es?'Canta conmigo':'Sing along',text:es?'Escucha la voz femenina o masculina y canta los nombres de las notas.':'Listen to the female or male voice and sing the note names.'},
  {icon:'🎹',title:es?'Ahora con el piano':'Now with piano',text:es?'Vuelve al piano. ¿Puedes cantar la melodía sin ayuda de la voz?':'Switch to piano. Can you sing the melody without the voice?'},
 ]:moduleNumber===1?[
  {icon:'🌱',title:es?'Las notas tienen nombre':'Notes have names',text:es?'Conoceremos a Do, Re, Mi, Fa, Sol, La y Si. Escucharemos sus sonidos y haremos crecer flores musicales.':'Meet Do, Re, Mi, Fa, Sol, La and Si. We will hear their sounds and grow musical flowers.'},
  {icon:'🏡',title:es?'Una casita para las notas':'A home for notes',text:es?'Construiremos cinco líneas y descubriremos cuatro espacios. Esa casita se llama pentagrama.':'We will build five lines and discover four spaces. This home is called the staff.'},
  {icon:'🗝️',title:es?'Signos que nos cuentan música':'Symbols that tell us music',text:es?'La clave nos ayudará a leer las notas. Después conoceremos figuras y silencios: cuándo suena la música y cuándo descansa.':'The clef will help us read notes. Then we will meet note values and rests: when music sounds and when it rests.'}
 ]:[
  {icon:theme.icon,title:name,text:es?theme.missionEs:theme.missionEn},
  {icon:theme.friends[0],title:es?'Primero miramos y escuchamos':'First we look and listen',text:es?`Corcheíta te mostrará cada idea. Nuestro primer descubrimiento será: ${lessons[0]}.`:`Corcheita will show you each idea. Our first discovery will be: ${lessons[0]}.`},
  {icon:theme.friends[1],title:es?'Después lo probamos juntos':'Then we try together',text:es?'Practicaremos paso a paso y jugaremos con preguntas. Puedes repetir y pedir ayuda; cada intento te ayuda a aprender.':'We will practise step by step and play with questions. You can repeat and ask for help; every try helps you learn.'}
 ]
 const selected=discoveries[discovery]
 return <AdventureThemeContext.Provider value={theme}><div ref={welcomeTop} className={s.stage} data-kids-course>
  <LessonHeader title={officialTitle} context={{...headerContext,title:officialTitle}} tabs={null}/>
  {moduleNumber===1&&!started?<WelcomeCover onStart={()=>setStarted(true)}/>:moduleNumber===1?<MascotEntrance onMusic={playEntrance} onEnter={()=>router.push(startHref)}/>:<>
  <div ref={narration} className={s.welcome} data-expedition-activity="lesson">
   <VoyageScene stop="lesson"/>
   <GardenFrame presentation="module" label={es?`SOLFEO INFANTIL APLICADO · BIENVENIDA AL MÓDULO ${displayModule}`:`APPLIED SOLFEGE FOR KIDS · WELCOME TO MODULE ${displayModule}`} title={officialTitle} detail={name} mascotMessage={selected?.text??(es?theme.missionEs:theme.missionEn)} onDreamReplay={()=>setDiscovery(i=>(i+1)%discoveries.length)}>
    {discovery<0&&<div className={s.publication}><p>{es?'MANUAL DE ESTUDIO':'STUDY MANUAL'}</p><p>{es?'Teoría · lectura · escritura · entonación':'Theory · reading · writing · singing'}</p><p>{es?'Dirección pedagógica: Raffy Pérez':'Pedagogical direction: Raffy Pérez'}</p><small>{es?'Edición de trabajo 0.3 · Octubre 2026':'Working edition 0.3 · October 2026'}</small></div>}
    {discovery>=0&&<>
    <p className={s.promise}>{es?'Toca una sorpresa para conocer lo que aprenderemos. Toca a Corcheíta para seguir descubriendo.':'Tap a surprise to discover what we will learn. Tap Corcheita to keep exploring.'}</p>
    <div className={s.path} role="group" aria-label={es?'Descubre el módulo':'Discover the module'}>{discoveries.map((item,i)=><button key={item.title} onClick={()=>setDiscovery(i)} aria-pressed={discovery===i} className={s.stop}><NoteStar className={s.discoveryStar} index={((displayModule-1)+i*3)%8}/><strong>{item.title}</strong></button>)}</div>
    <p className={s.promise} aria-live="polite">{selected?.text}</p></>}
    {!favorites&&<p className={s.promise}>{es?'Primero te enseñamos. Después practicamos. Y al final, ¡jugamos a descubrir!':'First we teach you. Then we practise. Finally, we play and discover!'}</p>}
    <div className={s.actions}><button className={s.explore} onClick={()=>setDiscovery(discovery<0?0:-1)}>{discovery<0?(es?'🌱 Descubrir el módulo':'🌱 Discover the module'):(es?'Volver a la bienvenida':'Back to welcome')}</button><Link className={s.start} href={startHref}>{es?'Empezar':'Start'} <span aria-hidden="true">→</span><small>{lessons[0]}</small></Link></div>
   </GardenFrame><VideoWatermark staticStage/>
  </div>
  <div className="flex items-center gap-3"><LessonNarration target={narration} resetKey={`${moduleNumber}:${discovery}`} language={locale}/><span className="text-sm">{es?'Escuchar la bienvenida':'Listen to the welcome'}</span></div>
  <details className={s.map}><summary><KidCharacter name="journey" index={3} className={s.mapIcon}/><span>{es?'Nuestro camino por este módulo':'Our path through this module'}</span><span className={s.mapToggle} aria-hidden="true">＋</span></summary><ol className="mt-3 space-y-2">{lessons.map((title,i)=><li key={title}><KidCharacter name="music" index={i} className={s.mapIcon}/><span>{title}</span></li>)}</ol></details>
  </>}
  <CourseSequenceNavigation currentTitle={name} activity={es?'Bienvenida':'Welcome'} nextActivity={{title:lessons[0],href:startHref}}/>
 </div></AdventureThemeContext.Provider>
}
