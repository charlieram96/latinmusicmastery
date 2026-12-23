'use client'
import { useContext, useEffect, useState } from 'react'
import { useTranslation } from '@/components/language-provider'
import { cueSteps, quizCue,type EarCue } from '@/lib/solfeo/ear-training'
import { lessonNote } from '@/lib/solfeo/notes'
import { pickEarTimbre } from '@/lib/solfeo/ear-timbres'
import type { QuizQuestion } from '@/types/modules'
import { LessonSoundChoice } from './human-voice-placeholder'
import { ListenExampleCard } from './listen-example-card'
import { useNoteDemonstration } from './use-note-demonstration'
import { ActivitySound, useCourseVoice } from './aurielle-provider'
import { Button } from '@/components/ui/button'
import { EarTracker,timbreName } from './ear-progress'

export function useEarInstrument(){
  const {instrument,singer,voice}=useCourseVoice()
  return instrument||(voice?singer:'piano')
}
export function chooseInstrument(id:string,pitches:string[],previous?:string){
  if(id==='piano')return 'grand'
  return id==='random'?pickEarTimbre(pitches.map(p=>lessonNote(p).midi),previous):id
}
export function EarListen({sound,pitches,bpm=75,onComplete,cue,reference=false,blind=false,onHear}:{
  sound:ReturnType<typeof useNoteDemonstration>
  pitches:string[]
  bpm?:number
  onComplete?:()=>void
  cue?:EarCue
  reference?:boolean
  blind?:boolean
  onHear?:(instrument:string)=>void
}){
  const es=useTranslation().locale==='es'
  const selection=useEarInstrument()
  const [error,setError]=useState(false)
  const [last,setLast]=useState('')
  const [referenceOnly,setReferenceOnly]=useState(false)
  const [picks,setPicks]=useState<string[]>([])
  const activity=!!useCourseVoice().enableVoices
  const changeTimbre=!activity&&cue?.changeTimbre
  const choice=activity?(selection==='piano'&&cue?.timbre&&!['aurielle','liam'].includes(cue.timbre)?cue.timbre:selection):cue?.timbre||(reference?'piano':selection)
  function toggle(onlyC=false){
    setError(false)
    if(sound.playing&&referenceOnly===onlyC)return sound.stop()
    setReferenceOnly(onlyC)
    if(onlyC){
      void sound.play([],{referenceC4:true,timbre:'piano'}).catch(()=>{sound.stop();setError(true)})
      return
    }
    const actual=chooseInstrument(choice,pitches,last)
    const arrangement=picks.length?picks:[]
    if(changeTimbre&&!picks.length){
      for(const p of pitches)arrangement.push(chooseInstrument('random',[p],arrangement.at(-1)))
      setPicks(arrangement)
    }
    setLast(actual)
    void sound.play(cueSteps(cue??{pitches}),{neutral:blind,holdNamed:reference&&!blind,referenceC4:reference,timbre:actual,
      instruments:changeTimbre?arrangement:undefined,onFirstNote:()=>onHear?.(actual),onComplete
    }).catch(()=>{sound.stop();setError(true)})
  }
  const current=changeTimbre?picks[sound.active??0]:last
  const label=reference?(es?'Un compás con Do4 de referencia.':'One bar of reference C4.'):(es?'Un compás de preparación de dos pulsos.':'One two-beat count-in measure.')
  return <div className="grid justify-items-center gap-2">
    <div className="flex flex-wrap items-center justify-center gap-2">
    <ListenExampleCard playing={!referenceOnly&&sound.playing} onClick={()=>toggle()}
      title={reference?(es?'Escuchar dictado':'Listen to dictation'):es?'Escuchar modelo':'Listen to model'} detail={'2/4 · '+(sound.tempo??bpm)+' BPM'}/>
    {reference&&<Button type="button" variant="outline" className="border-primary/70" aria-pressed={referenceOnly&&sound.playing} onClick={()=>toggle(true)}>
      {referenceOnly&&sound.playing?(es?'Detener Do4':'Stop C4'):(es?'Do4 de referencia':'Reference C4')}
    </Button>}
    </div>
    <div role="status" className="text-sm font-medium">
      {error?(es?'Vuelve a intentar la reproducción.':'Please try playing again.'):
        sound.count?(es?'Preparación · ':'Count-in · ')+(3-sound.count)+' / 2':
        label}
      {!blind&&!referenceOnly&&current&&<span> · {timbreName(current,es)}</span>}
      {blind&&choice==='liam'&&pitches.length>1&&<small>{es?' La voz masculina canta una octava por debajo de las opciones escritas.':' The male voice sings one octave below the written choices.'}</small>}
    </div>
  </div>
}

export function EarPrompt({question,graded}:{question:QuizQuestion;graded:boolean}){
  return <ActivitySound scope={question.id}><EarQuestion question={question} graded={graded}/></ActivitySound>
}
function EarQuestion({question,graded}:{question:QuizQuestion;graded:boolean}){
  const cue=quizCue(question)
  const sound=useNoteDemonstration({bpm:cue.bpm??75,beatsPerBar:2,countInBars:1})
  const {stop}=sound,stats=useContext(EarTracker)
  useEffect(()=>{
    if(graded)return
    const used=()=>stats.assist(question.id)
    window.addEventListener('lmm:reference-played',used)
    return()=>window.removeEventListener('lmm:reference-played',used)
  },[stats,question.id,graded])
  useEffect(()=>{if(graded)stop()},[graded,stop])
  return <div className="grid justify-items-center gap-3">
    <LessonSoundChoice digital/>
    <EarListen sound={sound} pitches={cue.pitches} cue={cue} bpm={cue.bpm} blind
      onHear={id=>{stats.play(question.id,id)}}/>
  </div>
}
