'use client'

import {useEffect,useState} from 'react'
import {useTranslation} from '@/components/language-provider'
import {useLearningMode} from '@/components/learning-mode/store'
import {Button} from '@/components/ui/button'
import {Play,Square,Volume2} from 'lucide-react'
import {lessonNote} from '@/lib/solfeo/notes'
import {noteNameRoutines} from '@/lib/solfeo/note-names-activities'
import {useNoteDemonstration} from './use-note-demonstration'
import {GardenFrame} from '@/components/solfeo-kids/first-garden'
import styles from './note-names-practice.module.css'
const names:Record<string,string>={C:'Do',D:'Re',E:'Mi',F:'Fa',G:'Sol',A:'La',B:'Si'}

export function NoteNamesPractice({onComplete,routine=0,authoredNotes}:{onComplete:()=>void;routine?:number;authoredNotes?:string[]}){
 const {locale}=useTranslation(),es=locale==='es',kids=useLearningMode()==='kids'
 const [error,setError]=useState(false),[heard,setHeard]=useState(false)
 const sound=useNoteDemonstration({bpm:60,metronome:false,countInBars:0,volume:.7})
 const entry={...noteNameRoutines[routine],notes:authoredNotes??noteNameRoutines[routine].notes}
 useEffect(()=>{setHeard(false);setError(false);sound.stop()},[routine,sound.stop])
 async function listen(index?:number){
  setError(false)
  try{await sound.play(entry.notes.flatMap((note,i)=>index===undefined||index===i?[{pitch:note,frequency:lessonNote(note).frequency,beats:1.35,index:i}]:[]),{preview:true});setHeard(true)}catch{setError(true)}
 }
 const title=`${es?'Ejercicio':'Exercise'} ${routine+1} · ${es?'Escucha y repite':'Listen and repeat'}`
 const detail=es?'Escucha los sonidos y canta sus nombres a tu ritmo. Puedes escuchar la secuencia o tocar cada nota por separado.':'Listen to the sounds and sing their names at your own pace. Play the sequence or tap each note separately.'
 const content=<div data-echo-practice="" className={styles.practice} data-kids={kids}>
  <h3>{entry.title[es?0:1]}</h3>
  <div className={styles.controls}><Button onClick={()=>void listen()}><Play size={17}/>{es?'Escuchar secuencia':'Listen to sequence'}</Button><Button variant="outline" disabled={!sound.playing} onClick={sound.stop}><Square size={16}/>{es?'Detener':'Stop'}</Button></div>
  <div data-echo-keys="" className={styles.notes}>{entry.notes.map((note,i)=><button key={`${routine}-${i}`} aria-label={`${es?'Escuchar':'Listen to'} ${names[note[0]]}, ${es?'sonido':'sound'} ${i+1}`} aria-pressed={sound.active===i} onClick={()=>void listen(i)}><small>{i+1}</small><strong>{names[note[0]]}</strong><Volume2 size={19}/></button>)}</div>
  <p className={styles.status} role="status">{error?(es?'No se pudo iniciar el sonido. Vuelve a tocar para escuchar.':'Audio could not start. Tap again to listen.'):sound.playing?(es?'Escucha y sigue los nombres.':'Listen and follow the names.'):heard?(es?'Ahora canta los nombres que escuchaste. Puedes volver a escuchar las veces que quieras.':'Now sing the names you heard. Listen again as often as you like.'):(es?'Cuando quieras, empieza a escuchar.':'Start listening whenever you are ready.')}</p>
  <Button variant="outline" onClick={()=>{sound.stop();onComplete()}}>{routine===3?(es?'Ir al quiz':'Go to quiz'):(es?'Siguiente ejercicio':'Next exercise')} →</Button>
 </div>
 return kids?<GardenFrame title={title} detail={detail} mascotMessage={es?'Escucha con calma y después repite cantando. Si lo necesitas, toca una nota para escucharla otra vez.':'Listen carefully, then repeat by singing. Tap a note to hear it again whenever you need.'}>{content}</GardenFrame>:<section className={styles.frame}><header><small>{es?'ORIGEN Y NOMBRES DE LAS NOTAS':'ORIGINS AND NOTE NAMES'}</small><h2>{title}</h2><p>{detail}</p></header>{content}</section>
}
function PracticeOne(p:{onComplete:()=>void}){return <NoteNamesPractice {...p} routine={0}/>}
function PracticeTwo(p:{onComplete:()=>void}){return <NoteNamesPractice {...p} routine={1}/>}
function PracticeThree(p:{onComplete:()=>void}){return <NoteNamesPractice {...p} routine={2}/>}
function PracticeFour(p:{onComplete:()=>void}){return <NoteNamesPractice {...p} routine={3}/>}
export const noteNamesPractices=[PracticeOne,PracticeTwo,PracticeThree,PracticeFour]
