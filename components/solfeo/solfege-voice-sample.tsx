'use client'
import {useState,type ReactNode} from 'react'
import {Music2,Square} from 'lucide-react'
import {useTranslation} from '@/components/language-provider'
import {Button} from '@/components/ui/button'
import {lessonNote} from '@/lib/solfeo/notes'
import {useNoteDemonstration,type DemonstrationSettings} from './use-note-demonstration'
import {HumanVoicePlaceholder} from './human-voice-placeholder'
import s from './solfege-voice-sample.module.css'
const pitches=['C4','D4','E4','F4','G4','A4','B4','C5']
const names=['Do','Re','Mi','Fa','Sol','La','Si','Do']
type NoteControls={onPlay:(index:number)=>void;active:number|null}
export function SolfegeVoiceSample({settings={},renderNotes}:{settings?:DemonstrationSettings&{volume?:number};renderNotes?:(controls:NoteControls)=>ReactNode}){
 const {locale}=useTranslation(),es=locale==='es'
 const [error,setError]=useState(false)
 const keyboard=useNoteDemonstration({...settings,bpm:100,metronome:false,countInBars:0})
 async function play(index:number){if(!pitches[index])return;keyboard.stop();setError(false);try{await keyboard.play([{pitch:pitches[index],frequency:lessonNote(pitches[index]).frequency,beats:1,index}],{preview:true})}catch{setError(true)}}
 async function scale(){
  setError(false)
  try{await keyboard.play(pitches.map((pitch,index)=>({pitch,index,frequency:lessonNote(pitch).frequency,beats:1})))}
  catch{setError(true)}
 }
 return <section className={s.root} aria-label={es?'Escuchar la escala de Do mayor':'Listen to the C major scale'}>
  <div className={s.controls} role="group" aria-label={es?'Sonido de las notas':'Note sound'}>
   <HumanVoicePlaceholder/>
   <Button disabled={keyboard.playing} onClick={()=>void scale()}><Music2 size={17}/>{es?'Escuchar la escala':'Listen to the scale'}</Button>
   {!!keyboard.count&&<span role="status">{es?'Preparación':'Count-in'} {keyboard.count}</span>}
   <Button variant="ghost" disabled={!keyboard.playing} onClick={()=>keyboard.stop()}><Square size={15}/>{es?'Detener':'Stop'}</Button>
  </div>
  <p className={s.hint}>{es?'Toca una nota para escucharla con el sonido elegido.':'Tap a note to hear it with the selected sound.'}</p>
  {renderNotes?renderNotes({onPlay:i=>void play(i),active:keyboard.active}):<div className={s.notes}>{names.map((name,i)=><button key={pitches[i]} onClick={()=>void play(i)} aria-label={`${name} ${pitches[i]}`} aria-pressed={keyboard.active===i}><strong>{name}</strong>{i===7&&<span aria-hidden="true">↑</span>}</button>)}</div>}
  {error&&<p role="alert">{es?'No se pudo reproducir el sonido. Toca la nota para reintentar.':'The sound could not play. Tap the note to retry.'}</p>}
 </section>
}
