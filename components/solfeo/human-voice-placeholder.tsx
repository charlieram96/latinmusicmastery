'use client'
import {createContext, useContext, useId, useCallback, useState, type ReactNode} from 'react'
import {useTranslation} from '@/components/language-provider'
import type { CourseSound } from '@/lib/solfeo/vocal-playback'
import {IllustratedReader} from '@/components/course/illustrated-reader'
import {useCourseVoice} from './aurielle-provider'
import {RegisterLessonPlayer} from './use-live-sound'
import {earTimbres} from '@/lib/solfeo/ear-timbres'
import {Mic2, Piano} from 'lucide-react'

export const LessonSoundInHeader = createContext(false)
const choices = [
 ['piano','Piano','Piano'],
 ['aurielle','Voz femenina humana','Female singing voice'],
 ['liam','Voz masculina humana','Male singing voice'],
] as const

export function LessonSoundChoice({names,sound:override, onChange:change, maleAvailable=true,digital=false}:{
  digital?:boolean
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
 const compact=!!useContext(IllustratedReader) && !override && !course.enableVoices
 // Keep the two primary timbres in the activity bar, with the singer beside the active voice.
 if(compact&&!digital)return <><fieldset data-compact-sound="" data-narration-ignore>
  <legend className="sr-only">{es?'Sonido de las notas':'Note sound'}</legend>
  <button type="button" aria-pressed={sound==='piano'} onClick={()=>onChange?.('piano')}>{es?'Piano digital':'Digital piano'}</button>
  <button type="button" aria-pressed={sound!=='piano'} disabled={locked||!onChange} onClick={()=>onChange?.(course.singer)}>{es?'Voz humana':'Human voice'}</button>
  {sound!=='piano'&&<select aria-label={es?'Voz cantada':'Singing voice'} value={sound} onChange={e=>onChange?.(e.target.value==='liam'?'liam':'aurielle')}>
    <option value="aurielle">{es?'Femenina':'Female'}</option>
    {maleAvailable&&<option value="liam">{es?'Masculina':'Male'}</option>}
  </select>}
  {sound!=='piano'&&course.unavailable&&<span role="status">{es?'No se pudo cargar la voz. Inténtalo de nuevo o elige Piano.':'Could not load the voice. Try again or choose Piano.'}</span>}
 </fieldset>
 {names}
 </>
 const picker=<fieldset data-note-sound="" data-narration-ignore className="flex min-w-0 max-w-full flex-wrap items-center gap-1 rounded-xl border border-primary/70 bg-background p-1 text-sm text-foreground">
  <legend className="sr-only">{es?'Sonido de las notas':'Note sound'}</legend>
  {choices.map(([value,spanish,english])=>{
   const singing=value!=='piano'
   const disabled=singing&&(locked||!onChange||(value==='liam'&&!maleAvailable))
   const selected=value===sound&&!(digital&&course.instrument)
   const Icon=singing?Mic2:Piano
   const label=digital&&value==='piano'?(es?'Piano digital':'Digital piano'):es?spanish:english
   return <label key={value} className={`flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 font-medium focus-within:ring-2 focus-within:ring-primary ${disabled?'text-muted-foreground':selected?'bg-primary text-primary-foreground':'cursor-pointer hover:bg-primary/10'}`}>
    <input type="radio" className="sr-only" name={name} aria-label={label} aria-description={singing?(es?'Voz cantada generada por IA':'AI-generated singing voice'):undefined} checked={selected} disabled={disabled} onChange={()=>onChange?.(value)}/>
    <Icon aria-hidden size={16}/>{label}
    {disabled&&!locked&&<span className="text-xs font-normal">{es?'(pendiente)':'(pending)'}</span>}
   </label>
  })}
  {digital&&!course.enableVoices&&<select aria-label={es?'Instrumentos sintetizados':'Synthesized instruments'} className="min-h-10 max-w-full rounded-lg border border-primary/70 bg-background px-2 text-sm font-medium aria-[current=true]:bg-primary aria-[current=true]:text-primary-foreground" aria-current={!!course.instrument} value={course.instrument??''}
    onChange={e=>course.selectInstrument?.(e.target.value)}>
    <option value="">{es?'Instrumentos':'Instruments'}</option>
    <option value="random">{es?'Aleatorio':'Random'}</option>
    {[...new Set(earTimbres.map(t=>t.familyEn))].map(family=>{
      const group=earTimbres.filter(t=>t.familyEn===family)
      return <optgroup key={family} label={es?group[0].familyEs:family}>{group.map(t=><option value={t.id} key={t.id}>{es?t.es:t.en}</option>)}</optgroup>
    })}
  </select>}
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
   {active && players>0 && <div data-reader-timbre="" className="flex flex-wrap items-center justify-center gap-3 py-2"><LessonSoundChoice/></div>}
   {children}
 </RegisterLessonPlayer.Provider>
}
