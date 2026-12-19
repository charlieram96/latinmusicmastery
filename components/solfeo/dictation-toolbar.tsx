'use client'

import {useEffect,useRef,useState,type ReactNode,type RefObject} from 'react'
import {useTranslation} from '@/components/language-provider'
import {LessonNarration} from '@/components/lesson-narration/lesson-narration'
import {useMetronome} from '@/hooks/use-metronome'
import {useExampleClick} from '@/lib/solfeo/example-click'
import {BOOK_SOUND_STOP} from '@/lib/solfeo/book-playback'
import {LessonSoundButtons} from './lesson-sound-buttons'
import styles from './pitch-dictation.module.css'

export type DictationMix={tempo?:number;volume:number}

export function DictationToolbar({target,beats,bpm,volume,change,playing,beat,children}:{
  target:RefObject<HTMLDivElement|null>; beats:number; bpm:number; volume:number
  change:(edit:Partial<DictationMix>)=>void; playing:boolean; beat:number; children?:ReactNode
}){
  const {locale}=useTranslation()
  const es=locale==='es'
  const [click,setClick]=useExampleClick()
  const metro=useMetronome({bpm,timeSignature:[beats,4],countInBeats:0,silent:false,volume,liveTempo:true})
  const ctx=useRef<AudioContext|null>(null)
  const generation=useRef(0)
  const [error,setError]=useState(false)
  const stop=metro.stopMetronome
  useEffect(()=>{
    const cancel=()=>{generation.current++;stop()}
    window.addEventListener(BOOK_SOUND_STOP,cancel)
    return ()=>{
      window.removeEventListener(BOOK_SOUND_STOP,cancel)
      cancel()
      void ctx.current?.close()
      ctx.current=null
    }
  },[stop])
  useEffect(()=>{if(!click&&metro.isPlaying){generation.current++;stop()}},[click,metro.isPlaying,stop])
  async function toggle(){
    // While listening, the melodic player already supplies a synchronized click.
    if(playing){setClick(!click);return}
    window.dispatchEvent(new Event(BOOK_SOUND_STOP))
    if(metro.isPlaying)return
    setClick(true)
    const id=++generation.current
    try{
      setError(false)
      const audio=ctx.current??=new AudioContext()
      await audio.resume()
      if(id===generation.current)metro.startMetronome(audio)
    }catch{if(id===generation.current)setError(true)}
  }
  const pulse=playing?beat:metro.currentBeat
  return <div className={styles.toolbar} data-narration-ignore>
    <div data-book-controls className="cf-book-bar">
      <div className="cf-book-tools">
        <LessonSoundButtons dictation playing={playing?click:metro.isPlaying} toggleMetronome={toggle}
          bpm={bpm} changeTempo={tempo=>change({tempo})} volume={volume} setVolume={volume=>change({volume})}/>
        <LessonNarration showToolNames target={target} resetKey="dictation" language={locale}/>
        {pulse>0 && <span className="text-sm tabular-nums">{pulse} / {beats}</span>}
        {error && <p role="alert">{es?'No se pudo iniciar el metrónomo.':'Could not start the metronome.'}</p>}
      </div>
      {children}
    </div>
  </div>
}
