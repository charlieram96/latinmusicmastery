'use client'

import {createContext,useCallback,useContext,useEffect,useState,type ReactNode} from 'react'
import {BOOK_SOUND_STOP} from '@/lib/solfeo/book-playback'
import {hasVocalLesson} from '@/lib/solfeo/vocal-playback'

type Sound = {voice:boolean;choose?:(value:boolean)=>void;unavailable?:boolean;fallback?:()=>void}
const Context=createContext<Sound>({voice:false})
export const useCourseVoice=()=>useContext(Context)
const preference='lmm:solfeo:aurielle'

export function AurielleProvider({id,children}:{id:string;children:ReactNode}){
  const enabled=hasVocalLesson(id)
  const [voice,setVoice]=useState(true)
  const [unavailable,setUnavailable]=useState(false)
  useEffect(()=>{
    try{setVoice(sessionStorage.getItem(preference)!=='piano')}catch{}
    const clear=()=>setUnavailable(false)
    window.addEventListener(BOOK_SOUND_STOP,clear)
    return ()=>window.removeEventListener(BOOK_SOUND_STOP,clear)
  },[])
  const choose=useCallback((on:boolean)=>{
    window.dispatchEvent(new Event(BOOK_SOUND_STOP))
    setVoice(on)
    try{sessionStorage.setItem(preference,on?'aurielle':'piano')}catch{}
  },[])
  return <Context.Provider value={{voice:enabled&&voice,choose:enabled?choose:undefined,unavailable,fallback:()=>setUnavailable(true)}}>{children}</Context.Provider>
}
