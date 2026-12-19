'use client'
import {PracticeSkipButton} from './practice-completion-button'
import {useState} from 'react'
import {Button} from '@/components/ui/button'
import {ManualBookPage,type ManualPage} from './manual-book-page'
import {useBookTranslation} from './use-book-translation'
const passes=[
 ['Observa y escucha','Observe and listen','Recorre la partitura, señala las alteraciones y escucha el modelo completo.','Follow the score, point out the accidentals and listen to the whole model.'],
 ['Nombra y marca el pulso','Name notes and keep the beat','Lee los nombres con sus alteraciones y marca cuatro pulsos por compás. Repite despacio.','Read the note names with their accidentals and mark four beats per measure. Repeat slowly.'],
 ['Canta y compara','Sing and compare','Canta cada frase después del modelo. Escucha cómo los becuadros recuperan la altura natural.','Sing each phrase after the model. Hear how naturals restore the natural pitch.'],
 ['Interpreta la lectura completa','Perform the whole reading','Canta toda la lectura con el pulso. Respeta silencios y duraciones; repite las frases que necesites.','Sing the whole reading in time. Respect rests and durations; repeat any phrases you need.']
]
export function IntegratedReadingRoutine({page,onComplete}:{page:ManualPage;onComplete:()=>void}){
 const {es}=useBookTranslation();const [index,setIndex]=useState(0),[done,setDone]=useState<number[]>([]),[notice,setNotice]=useState(false)
 return <section className="space-y-5"><nav className="flex flex-wrap justify-center gap-2">{passes.map((p,i)=><Button key={i} variant={i===index?'default':'outline'} onClick={()=>setIndex(i)}>{i+1}. {p[es?0:1]}{done.includes(i)?' ✓':''}</Button>)}</nav><p className="rounded-lg border p-4 text-center text-lg">{passes[index][es?2:3]}</p><ManualBookPage key={index} page={{...page,blocks:page.blocks.filter(b=>b.type!=='reading-routines')}} practice settings={{bpm:72,volume:.5,metronome:true,countInBars:1}}/><div className="flex flex-wrap justify-center gap-3"><Button onClick={()=>{setDone(d=>[...new Set([...d,index])]);setNotice(false);if(index<3)setIndex(index+1)}}>{es?'Ya practiqué esta rutina':'I practiced this routine'}</Button><Button variant="outline" onClick={()=>done.length===4?onComplete():setNotice(true)}>{es?'Terminar ejercicio':'Finish exercise'}</Button></div>{notice&&<div className="flex flex-wrap items-center justify-center gap-2"><p role="alert" className="text-center text-primary">{es?'Completa las cuatro rutinas antes de continuar.':'Complete all four routines before continuing.'}</p><PracticeSkipButton onSkip={index<passes.length-1?()=>setIndex(index+1):undefined} close={()=>setNotice(false)}/></div>}</section>
}
