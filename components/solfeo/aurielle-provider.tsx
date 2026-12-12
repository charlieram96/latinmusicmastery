'use client'

import {createContext,useCallback,useContext,useEffect,useState,type ReactNode} from 'react'
import {BOOK_SOUND_STOP} from '@/lib/solfeo/book-playback'
import {hasVocalLesson,type CourseSound,type Singer} from '@/lib/solfeo/vocal-playback'

type Sound = {
  voice:boolean
  singer:Singer
  choose?:(sound:CourseSound)=>void
  unavailable?:boolean
  fallback?:()=>void
}
const Context=createContext<Sound>({voice:false,singer:'aurielle'})
export const useCourseVoice=()=>useContext(Context)
// Keep the existing key so returning students retain their piano preference.
const preference='lmm:solfeo:aurielle'

export function AurielleProvider({id,children}:{id:string;children:ReactNode}){
  const enabled=hasVocalLesson(id)
  const [sound,setSound]=useState<CourseSound>('aurielle')
  const [unavailable,setUnavailable]=useState(false)
  useEffect(()=>{
    try{
      const stored=sessionStorage.getItem(preference)
      if(stored==='piano'||stored==='aurielle'||stored==='liam')setSound(stored)
    }catch{}
    const clear=()=>setUnavailable(false)
    window.addEventListener(BOOK_SOUND_STOP,clear)
    return ()=>window.removeEventListener(BOOK_SOUND_STOP,clear)
  },[])
  const choose=useCallback((next:CourseSound)=>{
    window.dispatchEvent(new Event(BOOK_SOUND_STOP))
    setSound(next)
    try{sessionStorage.setItem(preference,next)}catch{}
  },[])
  return <Context.Provider value={{
    voice:enabled&&sound!=='piano',singer:sound==='liam'?'liam':'aurielle',
    choose:enabled?choose:undefined,unavailable,fallback:()=>setUnavailable(true),
  }}>{children}</Context.Provider>
}
