'use client'
import {createContext, useContext, useId} from 'react'
import {useTranslation} from '@/components/language-provider'
import {useCourseVoice} from './aurielle-provider'
import {Mic2, Piano} from 'lucide-react'

export const LessonSoundInHeader = createContext(false)

export function LessonSoundChoice({voice:override, onChange:change}:{
  voice?:boolean
  onChange?:(voice:boolean)=>void
}){
 const es=useTranslation().locale==='es'
 const course=useCourseVoice()
 const voice=override??course.voice
 const onChange=override===undefined?course.choose:change
 const name=useId()
 return <fieldset data-narration-ignore className="flex min-w-0 flex-wrap items-center gap-1 rounded-xl border border-primary/70 bg-background p-1 text-sm text-foreground">
  <legend className="sr-only">{es?'Sonido de las notas':'Note sound'}</legend>
  {[false,true].map(singing=>{
   const disabled=singing&&!onChange
   const selected=singing===voice
   const Icon=singing?Mic2:Piano
   const label=singing?(es?'Voz humana':'Human voice'):(es?'Piano digital':'Digital piano')
   return <label key={label} className={`flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 font-medium focus-within:ring-2 focus-within:ring-primary ${disabled?'text-muted-foreground':selected?'bg-primary text-primary-foreground':'cursor-pointer hover:bg-primary/10'}`}>
    <input type="radio" className="sr-only" name={name} aria-label={label} aria-description={singing?(es?'Voz cantada generada por IA':'AI-generated singing voice'):undefined} checked={selected} disabled={disabled} onChange={()=>onChange?.(singing)}/>
    <Icon aria-hidden size={16}/>{label}
    {disabled&&<span className="text-xs font-normal">{es?'(pendiente)':'(pending)'}</span>}
   </label>
  })}
  {voice&&course.unavailable&&<span className="px-2 text-xs" role="status">{es?'No se pudo cargar la voz. Inténtalo de nuevo o elige Piano digital.':'Could not load the voice. Try again or choose Digital piano.'}</span>}
 </fieldset>
}

/** Standalone exercises also have a sound choice, without duplicating the lesson toolbar. */
export function HumanVoicePlaceholder(){
 return useContext(LessonSoundInHeader)?null:<LessonSoundChoice/>
}
