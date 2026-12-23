'use client'

import {createContext,useCallback,useContext,useEffect,useState,type ReactNode} from 'react'
import {BOOK_SOUND_STOP} from '@/lib/solfeo/book-playback'
import {hasVocalLesson,type CourseSound,type Singer} from '@/lib/solfeo/vocal-playback'

type Sound = {
  voicesEnabled?:boolean
  enableVoices?:(value:boolean)=>void
  instrument?:string
  selectInstrument?:(id:string)=>void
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
  const [instrument,setInstrument]=useState('')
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
    setInstrument('')
    setSound(next)
    try{sessionStorage.setItem(preference,next)}catch{}
  },[])
  return <Context.Provider value={{
    instrument,selectInstrument:(id)=>{window.dispatchEvent(new Event(BOOK_SOUND_STOP));setInstrument(id)},
    voice:enabled&&!instrument&&sound!=='piano',singer:sound==='liam'?'liam':'aurielle',
    choose:enabled?choose:undefined,unavailable,fallback:()=>setUnavailable(true),
  }}>{children}</Context.Provider>
}

// Each exercise or listening prompt owns a temporary choice. Never change the
// lesson's stored sound or remount an activity when its checkbox is toggled.
export function ActivitySound({scope,children}:{scope?:string;children:ReactNode}){
  const lesson=useCourseVoice()
  const [state,setState]=useState({scope,enabled:false,sound:'piano' as CourseSound})
  if(state.scope!==scope)setState({scope,enabled:false,sound:'piano'})
  const [unavailable,setUnavailable]=useState(false)
  const choose=useCallback((sound:CourseSound)=>{
    window.dispatchEvent(new Event(BOOK_SOUND_STOP))
    setUnavailable(false)
    setState(current=>sound==='piano'||current.enabled?{...current,sound}:current)
  },[])
  const enableVoices=useCallback((enabled:boolean)=>{
    if(!enabled)choose('piano')
    setState(current=>({...current,enabled}))
  },[choose])
  const sound=state.enabled?state.sound:'piano'
  return <Context.Provider value={scope===undefined?lesson:{
    voice:sound!=='piano',singer:sound==='liam'?'liam':'aurielle',
    voicesEnabled:state.enabled,enableVoices,choose,
    unavailable,fallback:()=>setUnavailable(true),
  }}>{children}</Context.Provider>
}
