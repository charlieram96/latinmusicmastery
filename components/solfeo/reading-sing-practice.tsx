'use client'
import {modelTypography} from './model-typography'
import {PracticeCompletionButton} from './practice-completion-button'
import {staffDisplayWidth,staffSize} from '@/lib/solfeo/staff-display'
import {notationInk} from '@/lib/solfeo/notation-ink'
import {useMemo,useState} from 'react'
import {Button} from '@/components/ui/button'
import {useTranslation} from '@/components/language-provider'
import {lessonNote} from '@/lib/solfeo/notes'
import data from '@/lib/solfeo/reading-sing-data.json'
import {useBookAudio,type BookAudio} from './use-book-audio'
const names:Record<string,string>={C:'Do',D:'Re',E:'Mi',F:'Fa',G:'Sol',A:'La'}
import {HumanVoicePlaceholder} from './human-voice-placeholder'
export function ReadingSingPractice({routine,onComplete}:{routine:number;onComplete:()=>void}){
 const {locale}=useTranslation(),es=locale==='es',entry=data[routine]
 const [answers,setAnswers]=useState<string[]>(Array(8).fill('')),[hints,setHints]=useState(false),[mode,setMode]=useState('digital'),[sung,setSung]=useState(false)
 const sound=useBookAudio(.7),ready=answers.every(a=>a.trim().length>0)
 const score=useMemo<BookAudio>(()=>({bpm:90,authoredTempo:true,duration:32*60/90,pulses:Array.from({length:32},(_,i)=>({start:i*60/90,beat:i%4+1,beatsPerBar:4,beatSeconds:60/90,bar:Math.floor(i/4)})),events:entry.pitches.map((pitch,i)=>({pitch,frequency:lessonNote(pitch).frequency,start:i*4*60/90,duration:4*60/90,gain:.17,visualIndex:i}))}),[entry])
 const [skippedNames,setSkippedNames]=useState(false)
 const canSing=ready||skippedNames
 function listen(){setSung(false);void sound.play(mode==='click'?{...score,events:score.events.map(e=>({...e,gain:0}))}:score,'reading',undefined)}
 return <div className="space-y-4">
  <p>{es?'1. Escribe los nombres debajo de las notas. Cada redonda dura cuatro tiempos y llena un compás. Puedes consultar el modelo sin calificación.':'1. Name the notes below. Each whole note lasts four beats and fills one measure. Consult the model without grading.'}</p>
  <label className="flex items-center gap-2"><input type="checkbox" checked={hints} onChange={e=>setHints(e.target.checked)}/>{es?'Mostrar modelo de nombres':'Show name model'}</label>
  {entry.rows.map((row,r)=><div key={r} data-staff-viewport tabIndex={0} className="rounded-xl border p-2"><div className="mx-auto" style={staffSize(staffDisplayWidth(row.width-40,6.8))}>
   <svg {...modelTypography} data-standard-staff viewBox={`20 10 ${row.width-40} 110`} role="img" aria-label={es?`Pentagrama: compases ${r*4+1} a ${r*4+4}`:`Staff: measures ${r*4+1} to ${r*4+4}`} style={{width:'100%',maxWidth:'none',height:'auto'}}>
    <g dangerouslySetInnerHTML={{__html:notationInk(row.svg)}}/>
    {row.notes.map((n,i)=><g key={i}>{sound.active.includes(r*4+i)&&<circle cx={n.x} cy={n.y} r={12} fill="#ff820033" stroke="#ff8200"/>}{hints&&<text x={n.x} y={96} textAnchor="middle" fill="currentColor" fontSize={9}>{names[n.pitch[0]]}</text>}</g>)}
   </svg>
   <div className="grid grid-cols-4 gap-2">{Array.from({length:4},(_,bar)=><fieldset className="rounded-lg border p-2" key={bar}><legend className="px-1 text-xs">{es?'Compás':'Measure'} {r*4+bar+1}</legend><div className="flex gap-2">{[0].map(j=>{const index=r*4+bar+j;return <label key={j} className="min-w-0 flex-1 text-xs">{es?'Nota':'Note'} {j+1}<input aria-label={`${es?'Compás':'Measure'} ${r*4+bar+1}, ${es?'nota':'note'} ${j+1}`} className="mt-1 w-full rounded border bg-background p-2 text-base" value={answers[index]} placeholder="…" maxLength={12} onChange={e=>{setAnswers(a=>a.map((v,k)=>k===index?e.target.value:v));setSung(false)}}/></label>})}</div></fieldset>)}</div>
  </div></div>)}
  <p>{es?'2. Después de escribir los 8 nombres, canta los ocho compases. Escucha la melodía como referencia o elige solo metrónomo para cantar por tu cuenta.':'2. After writing all 8 names, sing the eight measures. Follow the melody or sing with the metronome alone.'}</p>
  <HumanVoicePlaceholder/>
  <div className="flex flex-wrap items-center gap-3"><label className="flex items-center gap-2">{es?'Acompañamiento':'Accompaniment'}<select className="rounded border bg-background p-2" value={mode} onChange={e=>{sound.stop();setMode(e.target.value)}}><option value="digital">{es?'Melodía':'Melody'}</option><option value="click">{es?'Solo metrónomo':'Metronome only'}</option></select></label><span>♩ = {sound.tempoFor(score.bpm,'reading')} BPM</span><Button disabled={!canSing} onClick={()=>sound.playing?sound.stop():listen()}>{sound.playing?(es?'Detener':'Stop'):(es?'Escuchar y cantar':'Listen and sing')}</Button></div>
  {!canSing&&<p className="text-sm text-muted-foreground">{es?'Completa los nombres para comenzar a cantar.':'Fill in the names to begin singing.'}</p>}
  {sound.error&&<p role="alert">{es?'No se pudo reproducir. Inténtalo otra vez.':'Playback failed. Try again.'}</p>}
  <label className="flex items-center gap-2"><input type="checkbox" disabled={!canSing} checked={sung} onChange={e=>setSung(e.target.checked)}/>{es?'Ya canté la frase completa':'I sang the complete phrase'}</label>
  <p className="text-sm text-muted-foreground">{es?'Práctica libre: el canto no se graba ni se califica. Compara tus nombres con el modelo y repite a tu ritmo.':'Free practice: singing is not recorded or graded. Compare your names with the model and repeat.'}</p>
  <div className="flex gap-2"><Button variant="outline" onClick={()=>{sound.stop();setAnswers(Array(8).fill(''));setSung(false);setHints(false);setSkippedNames(false)}}>{es?'Repetir rutina':'Repeat routine'}</Button><PracticeCompletionButton disabled={!ready||!sung}
   onSkip={canSing?undefined:()=>setSkippedNames(true)}
   reminder={!canSing?(es?'Si omites la escritura de los nombres, podrás escuchar y cantar la frase.':'Skip naming the notes to listen and sing next.'):undefined} onClick={()=>{sound.stop();onComplete()}}>{es?'Completar ejercicio':'Complete exercise'}</PracticeCompletionButton></div>
 </div>
}
