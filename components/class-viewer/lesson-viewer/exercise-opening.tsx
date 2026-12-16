'use client'
import { useState, type ReactNode } from 'react'
import { useTranslation } from '@/components/language-provider'
import { LessonStartCard } from '@/components/playsense-studio/shared/lesson-start-card'
import { useLessonFrame } from './lesson-mode/lesson-frame'

/** Exercise videos start through the player's own user-gesture callback. */
export function WatchOpening({start}:{start:()=>void}) {
  const {locale}=useTranslation()
  const frame=useLessonFrame()
  const es=locale==='es'
  return <LessonStartCard title={frame?.activity?.title || (es?'Ejercicio':'Exercise')}
    label={es?'Prepárate':'Get ready'}
    detail={es?'Escucha al instructor y sigue el pulso.':'Listen to the instructor and follow the beat.'}
    pills={es?['Precisión','Tiempo','Control']:['Precision','Timing','Control']}
    action={es?'Comenzar':'Start'} onStart={start}/>
}

/** For playable exercises without a film, leave the setup and assessment intact. */
export function ExerciseOpening({children,title,detail,enabled}:{enabled:boolean;children:ReactNode;title:string;detail?:string|null}) {
  const [started,setStarted]=useState(false)
  const es=useTranslation().locale==='es'
  if (!enabled || started) return children
  return <LessonStartCard inFlow title={title} label={es?'Prepárate':'Get ready'} detail={detail??undefined}
    pills={[]} action={es?'Comenzar':'Start'} onStart={()=>setStarted(true)}/>
}
