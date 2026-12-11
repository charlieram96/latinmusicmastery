'use client'
import {RepeatTracePractice} from './repeat-trace-practice'
import {SymbolTracePractice} from './symbol-trace-practice'
import {IntervalPractice} from './interval-practice'
import {IntegratedReadingRoutine} from './integrated-reading-routine'
import {KeySignaturePractice} from './key-signature-practice'
import {IntervalRoutine} from './interval-routine'
import {useState} from 'react'
import {LessonStartCard} from '@/components/playsense-studio/shared/lesson-start-card'
import {ManualBookPage,type ManualPage} from './manual-book-page'
import {useBookTranslation} from './use-book-translation'
import {Button} from '@/components/ui/button'
export function ScoreReadingPractice({page,onComplete}:{page:ManualPage;onComplete:()=>void}){
 const [started,setStarted]=useState(false)
 const {t,es}=useBookTranslation()
 if(!started)return <LessonStartCard inFlow title={t(page.title)} label={es?'Rutina de solfeo':'Solfege routine'} detail={page.blocks.some(b=>b.type==='symbol-trace'||b.type==='repeat-trace')?(es?'Traza los modelos grises con mouse o dedo. Completa todos los signos de esta rutina.':'Trace the grey models with mouse or finger. Complete all markings in this routine.'):page.blocks.some(b=>b.type==='interval-practice')?(es?'Escucha, canta y toca cuatro intervalos. Sigue el modelo en 4/4 y repite sin calificación.':'Listen, sing and play four intervals. Follow the model in 4/4 and repeat without grading.'):es?'Escucha, marca el pulso y canta cada frase. Repite sin calificación.':'Listen, keep the beat and sing each phrase. Repeat without grading.'} pills={[]} action={es?'Comenzar':'Start'} onStart={()=>setStarted(true)}/>
 const repeatTrace=page.blocks.find(b=>b.type==='repeat-trace')
 if(repeatTrace)return <RepeatTracePractice key={repeatTrace.kind} kind={repeatTrace.kind??''} title={t(page.title)} onComplete={onComplete}/>
 if(page.blocks.some(b=>b.type==='symbol-trace'))return <SymbolTracePractice group={page.blocks.find(b=>b.type==='symbol-trace')?.kind??''} onComplete={onComplete}/>
 if(page.blocks.some(b=>b.type==='interval-practice'))return <IntervalPractice page={page} onComplete={onComplete}/>
 if(page.blocks.some(b=>b.type==='reading-routines'))return <IntegratedReadingRoutine page={page} onComplete={onComplete}/>
 if(page.blocks.some(b=>b.type==='interval-routine'))return <IntervalRoutine page={page} onComplete={onComplete}/>
 if(page.blocks.some(b=>b.type==='key-routines'))return <KeySignaturePractice page={page} onComplete={onComplete}/>
 return <section className="space-y-4"><h2 className="text-center text-xl font-semibold">{t(page.title)}</h2>{page.blocks.some(b=>b.type==='interval-routine')?<IntervalRoutine page={page}/>:<ManualBookPage page={page} practice settings={{bpm:90,volume:.5,metronome:true,countInBars:1}}/>}<Button onClick={onComplete}>{es?'Terminar práctica':'Finish practice'}</Button></section>
}
