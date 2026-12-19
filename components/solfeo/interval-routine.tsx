'use client'
import {PracticeCompletionButton,PracticeSkipButton} from './practice-completion-button'

import {useContext,useState} from 'react'
import {Button} from '@/components/ui/button'
import {ManualBookPage,ManualVectorContext,type ManualPage} from './manual-book-page'
import {useBookTranslation} from './use-book-translation'
import {useBookAudio} from './use-book-audio'

function IntervalExample({block,index,listening,onDone,onSkip}:{onSkip?:()=>void;onDone?:()=>void;block:ManualPage['blocks'][number];index:number;listening:boolean}){
 const {es,t}=useBookTranslation()
 const vectors=useContext(ManualVectorContext)
 const [mark,setMark]=useState(''),[model,setModel]=useState(false)
 const player=useBookAudio(.5,undefined,90)
 const vector=vectors[block.vector??'']
 return <section id={onDone?"practice-interval-"+index:undefined} tabIndex={onDone?-1:undefined} className="space-y-5 rounded-xl border p-4 sm:p-6">
  <h3 className="text-center text-lg font-semibold">{es?'Ejemplo':'Example'} {index+1}</h3>
  {listening&&!model?<div className="flex flex-col items-center gap-3"><p>{es?'Escucha sin mirar la partitura; después canta las dos notas.':'Listen without looking at the score, then sing both notes.'}</p><Button onClick={()=>player.playing?player.stop():vector?.audio&&void player.play(vector.audio,block.vector!)}>{player.playing?(es?'Detener':'Stop'):(es?'Escuchar ejemplo':'Listen to example')}</Button><p aria-live="polite">{player.count>0?`${es?'Cuenta previa':'Count-in'}: ${player.count}`:''}</p></div>:<ManualBookPage page={{title:'',blocks:[{...block,text:undefined}]}} practice settings={{bpm:90,volume:.5,metronome:true,countInBars:1}}/>}
  <p className="text-center">{es?'Marca lo que percibes y compáralo con el modelo. Puedes cambiar tu marca.':'Mark what you hear and compare it with the model. You can change your mark.'}</p>
  <div className="flex flex-wrap justify-center gap-3">{['T','ST'].map(value=><Button key={value} variant={mark===value?'default':'outline'} aria-pressed={mark===value} onClick={()=>setMark(value)}>{value==='T'?(es?'T · Tono':'T · Tone'):(es?'ST · Semitono':'ST · Semitone')}</Button>)}<Button variant="outline" aria-expanded={model} onClick={()=>{player.stop();setModel(!model)}}>{model?(es?'Ocultar modelo':'Hide model'):(es?'Ver modelo':'Show model')}</Button></div>
  {model&&<p className="rounded-lg bg-muted p-4 text-center">{t(block.text??'')}</p>}
  {onDone&&<div className="text-center"><PracticeCompletionButton onSkip={onSkip} disabled={!mark||!model} onClick={onDone}>{es?'Ya comparé y practiqué':'I compared and practiced'}</PracticeCompletionButton></div>}
 </section>
}
export function IntervalRoutine({page,onComplete}:{page:ManualPage;onComplete?:()=>void}){
 const [done,setDone]=useState<number[]>([]),[notice,setNotice]=useState(false)
 const {t,es}=useBookTranslation();const intro=page.blocks.find(b=>b.type==='interval-routine')
 return <div className="space-y-6"><p className="mx-auto max-w-3xl text-center">{t(intro?.text??'')}</p>{page.blocks.filter(b=>b.type==='diagram').map((b,i)=><IntervalExample key={b.vector} onSkip={i+1<page.blocks.filter(block=>block.type==='diagram').length?()=>{
 const next=document.getElementById('practice-interval-'+(i+1))
 next?.focus()
 next?.scrollIntoView({block:'center'})
 }:undefined} block={b} index={i} listening={intro?.kind==='listening'} onDone={onComplete?()=>{setDone(d=>[...new Set([...d,i])]);setNotice(false)}:undefined}/>)}{onComplete&&<div className="space-y-3 text-center"><p>{done.length} / {page.blocks.filter(b=>b.type==='diagram').length} {es?'rutinas practicadas':'routines practiced'}</p><Button onClick={()=>done.length===page.blocks.filter(b=>b.type==='diagram').length?onComplete():setNotice(true)}>{es?'Terminar ejercicio':'Finish exercise'}</Button>{notice&&<div className="space-y-2"><p role="alert">{es?'Completa todas las rutinas antes de continuar.':'Complete all routines before continuing.'}</p><PracticeSkipButton close={()=>setNotice(false)}/></div>}</div>}</div>
}
