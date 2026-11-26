'use client'

import {createContext, useContext, useEffect, useState, type ReactNode, type RefObject} from 'react'
import {useTranslation} from '@/components/language-provider'
import {watchDemonstrationWindow} from '@/lib/playsense-studio/watch-demonstration-timing'
import './watch-demonstration-banner.css'

/** Explicit Watch scope; React context also follows the classroom/monitor portals. */
export const ExerciseWatchScope = createContext(false)
export function ExerciseWatchProvider({value,children}:{value:boolean;children:ReactNode}) {
 return <ExerciseWatchScope.Provider value={value}>{children}</ExerciseWatchScope.Provider>
}

export function WatchDemonstrationBanner({videoRef, enabled=false, instructorStartSeconds}: {videoRef:RefObject<HTMLVideoElement|null>;enabled?:boolean;instructorStartSeconds?:number}) {
 const watch=useContext(ExerciseWatchScope)||enabled
 const {locale}=useTranslation()
 const [show,setShow]=useState(false)
 const [dismissed,setDismissed]=useState(false)
 useEffect(()=>{
  const video=videoRef.current
  if(!watch||!video)return
  let started=false
  const update=()=>{
   const {start,end}=watchDemonstrationWindow(video.currentSrc||video.src,instructorStartSeconds)
   setShow(started&&!video.ended&&video.currentTime>=start&&video.currentTime<end)
  }
  const play=()=>{started=true;update()}
  const seek=()=>{started=video.currentTime>0;setDismissed(false);update()}
  for(const event of ['timeupdate','loadedmetadata','ended'])video.addEventListener(event,update)
  video.addEventListener('play',play);video.addEventListener('seeked',seek)
  if(!video.paused)play()
  return ()=>{
   for(const event of ['timeupdate','loadedmetadata','ended'])video.removeEventListener(event,update)
   video.removeEventListener('play',play);video.removeEventListener('seeked',seek)
  }
 },[watch,videoRef,instructorStartSeconds])
 if(!watch||!show||dismissed)return null
 const es=locale==='es'
 return <div className="lmm-watch-demonstration" data-watch-demonstration role="status">
  <span><strong>{es?'Te muestro cómo hacerlo':'Let me show you how'}</strong><small>{es?'Observa al instructor':'Watch the instructor'}</small></span>
  <button type="button" onClick={()=>setDismissed(true)} aria-label={es?'Ocultar cartel de demostración':'Hide demonstration banner'}>×</button>
 </div>
}
