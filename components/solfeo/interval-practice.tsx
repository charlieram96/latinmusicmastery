'use client'
import {PracticeCompletionButton} from './practice-completion-button'
import {useState} from 'react'
import {Button} from '@/components/ui/button'
import {INTERVAL_PRACTICE} from '@/lib/solfeo/interval-practice'
import {intervalFrequencies,intervalLabel} from '@/lib/solfeo/interval-examples'
import {IntervalExampleView} from './interval-example'
import {useBookTranslation} from './use-book-translation'
import {useNoteDemonstration} from './use-note-demonstration'
import type {ManualPage} from './manual-book-page'
import s from './interval-family.module.css'
export function IntervalPractice({page,onComplete}:{page:ManualPage;onComplete:()=>void}){
 const {es}=useBookTranslation(),group=INTERVAL_PRACTICE[Number(page.blocks.find(b=>b.type==='interval-practice')?.kind??0)]
 const [index,setIndex]=useState(0),[model,setModel]=useState(true),[done,setDone]=useState<number[]>([]),[error,setError]=useState(false)
 const demo=useNoteDemonstration({bpm:80,volume:.5}),item=group.items[index]
 async function listen(down:boolean){setError(false);try{const frequencies=intervalFrequencies(item);await demo.play(item.id==='P1'?[{frequencies,pitches:[item.lower??"C4",item.upper],beats:4,index:2}]:(down?[1,0]:[0,1]).map(i=>({pitch:i?item.upper:item.lower??"C4",frequency:frequencies[i],beats:4,index:i})),{preview:false})}catch{setError(true)}}
 function select(i:number){demo.stop();setIndex(i);setModel(true);setError(false)}
 const skip=index<group.items.length-1?()=>select(index+1):undefined
 return <section className={`${s.family} ${s.practice}`}>
 <h2>{group.title[es?0:1]}</h2>
 <p>{es?'Escucha, imita y compara. Canta o tararea las dos alturas en un registro cómodo. Lee las notas y tócalas en el piano. Puedes ocultar el modelo para practicar de oído. Repite ascendiendo, descendiendo y juntas. Esta práctica no tiene preguntas ni puntuación.':'Listen, imitate and compare. Sing or hum both pitches in a comfortable register. Read the notes and play them on the piano. You can hide the model to practice by ear. Repeat ascending, descending and together. This practice has no questions or score.'}</p>
 <nav className={s.actions} aria-label={es?'Rutinas del ejercicio':'Exercise routines'}>{group.items.map((_,i)=><Button key={i} variant={i===index?'default':'outline'} aria-pressed={i===index} onClick={()=>select(i)}>{es?'Rutina':'Routine'} {i+1}{done.includes(i)?' ✓':''}</Button>)}</nav>
 <div className={s.card}>
 <h3>{es?'Escucha y practica en 4/4':'Listen and practice in 4/4'}</h3>
 <p>{es?'Cada redonda dura cuatro tiempos. En los recorridos melódicos, cada nota ocupa un compás; en los armónicos, las dos suenan juntas durante un compás. Puedes ocultar el modelo y comparar después.':'Each whole note lasts four beats. In melodic paths, each note occupies one measure; in harmonic intervals, both sound together for one measure. You can hide the model and compare afterward.'}</p>
 <div className={s.actions}><Button variant="outline" onClick={()=>void listen(false)}>{es?'Escuchar modelo':'Listen to model'}</Button>{item.id!=='P1'&&<Button variant="outline" onClick={()=>void listen(true)}>{es?'Escuchar recorrido inverso':'Listen in reverse'}</Button>}<Button variant="outline" onClick={demo.stop} disabled={!demo.playing}>{es?'Detener':'Stop'}</Button><Button variant="outline" aria-expanded={model} onClick={()=>{demo.stop();setModel(v=>!v)}}>{model?(es?'Ocultar piano y pentagramas':'Hide piano and staves'):(es?'Revelar piano y pentagramas':'Reveal piano and staves')}</Button></div>
 {error&&<p role="alert">{es?'No se pudo iniciar el audio. Inténtalo de nuevo.':'Audio could not start. Try again.'}</p>}
 </div>
 {model&&<div key={index}><p>{es?'Lee y toca':'Read and play'}: <strong>{intervalLabel(item.lower!,es)} – {intervalLabel(item.upper,es)}</strong>. {es?'Alterna escuchar, cantar y tocar; repite sin el modelo cuando te sientas preparado.':'Alternate listening, singing and playing; repeat without the model when ready.'}</p><IntervalExampleView item={item} playback={{active:demo.active,playing:demo.playing,stop:demo.stop}} settings={{bpm:80,volume:.5}}/></div>}
 <div className={s.actions}><PracticeCompletionButton onSkip={skip} disabled={!model} onClick={()=>{demo.stop();setDone(d=>[...new Set([...d,index])]);if(index<group.items.length-1)select(index+1)}}>{es?'Ya practiqué esta rutina':'I practiced this routine'}</PracticeCompletionButton><span>{done.length} / {group.items.length} {es?'rutinas practicadas':'routines practiced'}</span><PracticeCompletionButton onSkip={skip} disabled={done.length<group.items.length} onClick={()=>{demo.stop();onComplete()}}>{es?'Terminar ejercicio':'Finish exercise'}</PracticeCompletionButton></div>
 </section>
}
