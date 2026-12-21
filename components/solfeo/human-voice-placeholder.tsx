'use client'
import {createContext, useContext, useId, useCallback, useState, type ReactNode} from 'react'
import {useTranslation} from '@/components/language-provider'
import type { CourseSound } from '@/lib/solfeo/vocal-playback'
import {useCourseVoice} from './aurielle-provider'
import {RegisterLessonPlayer} from './use-live-sound'
import {Mic2, Piano} from 'lucide-react'

export const LessonSoundInHeader = createContext(false)
const choices = [
 ['piano','Piano','Piano'],
 ['aurielle','Voz femenina humana','Female singing voice'],
 ['liam','Voz masculina humana','Male singing voice'],
] as const

export function LessonSoundChoice({names,sound:override, onChange:change, maleAvailable=true}:{
  names?:ReactNode
  sound?:CourseSound
  onChange?:(sound:CourseSound)=>void
  maleAvailable?:boolean
}){
 const es=useTranslation().locale==='es'
 const course=useCourseVoice()
 const locked=course.voicesEnabled===false
 const sound=locked?'piano':override??(course.voice?course.singer:'piano')
 const onChange=override===undefined?course.choose:change
 const name=useId()
 const picker=<fieldset data-narration-ignore className="flex min-w-0 max-w-full flex-wrap items-center gap-1 rounded-xl border border-primary/70 bg-background p-1 text-sm text-foreground">
  <legend className="sr-only">{es?'Sonido de las notas':'Note sound'}</legend>
  {choices.map(([value,spanish,english])=>{
   const singing=value!=='piano'
   const disabled=singing&&(locked||!onChange||(value==='liam'&&!maleAvailable))
   const selected=value===sound
   const Icon=singing?Mic2:Piano
   const label=es?spanish:english
   return <label key={value} className={`flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 font-medium focus-within:ring-2 focus-within:ring-primary ${disabled?'text-muted-foreground':selected?'bg-primary text-primary-foreground':'cursor-pointer hover:bg-primary/10'}`}>
    <input type="radio" className="sr-only" name={name} aria-label={label} aria-description={singing?(es?'Voz cantada generada por IA':'AI-generated singing voice'):undefined} checked={selected} disabled={disabled} onChange={()=>onChange?.(value)}/>
    <Icon aria-hidden size={16}/>{label}
    {disabled&&!locked&&<span className="text-xs font-normal">{es?'(pendiente)':'(pending)'}</span>}
   </label>
  })}
  {sound!=='piano'&&course.unavailable&&<span className="px-2 text-xs" role="status">{es?'No se pudo cargar la voz. Inténtalo de nuevo o elige Piano.':'Could not load the voice. Try again or choose Piano.'}</span>}
 </fieldset>
 if(!course.enableVoices)return <>{picker}{names}</>
 return <>{picker}
   <div data-narration-ignore className="flex flex-col items-start gap-1 text-sm">
     {names}
     <label className="flex cursor-pointer items-center gap-2">
       <input type="checkbox" className="accent-blue-600" checked={course.voicesEnabled} onChange={e=>course.enableVoices?.(e.target.checked)}/>
       {es?'Habilitar voz humana':'Enable human voices'}
     </label>
   </div>
 </>
}

/** Standalone exercises also have a sound choice, without duplicating the lesson toolbar. */
export function HumanVoicePlaceholder(){
 return useContext(LessonSoundInHeader)?null:<LessonSoundChoice/>
}

// In the course frame the header picker lives behind a popover. Offer one
// visible choice for the current page, even when it has several players.
export function SoundPickerForPlayers({enabled,children}:{enabled:boolean;children:ReactNode}){
 const {choose}=useCourseVoice()
 const [players,setPlayers]=useState(0)
 const register=useCallback(()=>{
   setPlayers(count=>count+1)
   return ()=>setPlayers(count=>count-1)
 },[])
 const active=enabled && !!choose
 return <RegisterLessonPlayer.Provider value={active?register:null}>
   {active && players>0 && <div className="flex flex-wrap items-center justify-center gap-3 py-2"><LessonSoundChoice/></div>}
   {children}
 </RegisterLessonPlayer.Provider>
}
