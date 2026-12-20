'use client'
import {createContext,useContext,useState} from 'react'
import dynamic from 'next/dynamic'
import {usePulseScore} from './use-pulse-score'
import type {ScoreDocument} from '@/components/playsense-studio/shared/score-model/types'
import {ScoreHeading} from '@/components/playsense-studio/shared/score-heading'
import {LessonStartCard} from '@/components/playsense-studio/shared/lesson-start-card'
const PulseStaff=dynamic(()=>import('@/components/playsense-studio/player/notation/renderers/staff-renderer').then(m=>m.StaffRenderer),{ssr:false})
import {useTranslation} from '@/components/language-provider'
import {useLearningMode} from '@/components/learning-mode/store'
import {Button} from '@/components/ui/button'
import {GardenFrame} from '@/components/solfeo-kids/first-garden'
import {useRoutinePlayback} from './use-routine-playback'
import {ListenExampleCard} from './listen-example-card'
import styles from './note-names-practice.module.css'
import {MeterStaff,type MeterNote} from './meter-score'
import pulseStyles from './pulse-practice.module.css'
const titles=[['Conserva el pulso','Keep the beat'],['Escucha y repite el ritmo','Listen and repeat the rhythm'],['Un mismo ritmo, tres tempos','One rhythm, three tempos']]
const instructions=[
 ['Después de un compás de preparación (cuatro clics), marca cuatro negras por compás a negra = 80 durante ocho compases. Escucha la referencia auditiva en los compases 1 y 2. Del compás 3 al 7, continúa por tu cuenta, sin clic ni acompañamiento. En el compás 8 vuelve el clic: sigue dando palmadas y comprueba si coinciden con la referencia. Puedes repetir la rutina.','After one count-in measure (four clicks), tap four quarter notes per measure at quarter note = 80 for eight measures. Listen to the reference in measures 1 and 2. Continue on your own through measures 3–7 without a click or accompaniment. The click returns in measure 8: keep clapping and check whether your claps align with it. You can repeat the routine.'],
 ['Mantén el pulso con el pie. Después de cuatro clics de preparación, escucha el modelo rítmico de un compás y repítelo con palmas en el compás siguiente. El clic agudo mantiene la referencia; el golpe seco más grave representa el ritmo. Hay tres modelos distintos, cada uno con dos turnos de escucha y repetición. Respeta los espacios sin golpes.','Keep the beat with your foot. After four preparation clicks, listen to the one-measure rhythm and clap it in the next measure. The high click keeps the beat; the lower dry tap plays the rhythm. There are three different models, each with two listen-and-repeat turns. Observe the gaps between taps.'],
 ['Escucha y repite con palmas el mismo patrón a negra = 80, 120 y 140. Cada velocidad empieza con cuatro clics de preparación, seguidos de dos turnos de modelo y repetición. Conserva las proporciones del ritmo: cambia la velocidad, no la distribución de los golpes. Repite la rutina cuando lo necesites.','Listen and clap back the same pattern at quarter note = 80, 120 and 140. Each tempo begins with four preparation clicks, followed by two model-and-repeat turns. Keep the rhythm’s proportions: change the speed, not the arrangement of taps. Replay whenever you need.']]
export function PulsePractice({routine,onComplete,score}:{routine:number;onComplete:()=>void;score?:ScoreDocument}){
 const {locale}=useTranslation(),lang=locale==='es'?0:1,kids=useLearningMode()==='kids'
 const audio=useRoutinePlayback(routine)
 const {playing,stage,timeline}=audio
 const status=audio.error?(lang===0?'No se pudo iniciar el audio. Inténtalo de nuevo.':'Audio could not start. Try again.'):audio.position>=timeline.duration?(lang===0?'Rutina terminada. Puedes volver a practicar; esta actividad no califica tu ejecución.':'Routine finished. Practise again; this activity does not grade your performance.'):stage>=0?timeline.stages[stage].label[lang]:''
 const actions=<div className="flex flex-wrap gap-2">
  <Button variant="outline" onClick={()=>{audio.pause();onComplete()}}>{lang===0?(routine===2?'Ir al quiz':'Siguiente ejercicio'):(routine===2?'Go to quiz':'Next exercise')} →</Button>
 </div>
 const explanation=<div className={pulseStyles.explanation}>
  <p>{instructions[routine][lang]}</p>
 </div>
 const baseBpm=timeline.stages[Math.max(0,stage)]?.bpm??80
 const patterns:MeterNote[][]=[
  [{denominator:4},{denominator:8},{denominator:8},{denominator:4,rest:true},{denominator:4}],
  [{denominator:8},{denominator:8},{denominator:4},{denominator:4},{denominator:8},{denominator:8}],
  [{denominator:4},{denominator:8,rest:true},{denominator:8},{denominator:8},{denominator:8},{denominator:4}],
 ]
 const content=<div className={pulseStyles.workspace} data-kids={kids} data-solfeo-manual-practice>
  {explanation}
  {score?<section className={pulseStyles.score} aria-label={lang===0?'Partitura del ejercicio':'Exercise score'}><ScoreHeading score={score}/><PulseStaff score={score} trackIndex={0} currentMs={Math.max(0,audio.position-timeline.countInSeconds)*1000} showCursor={audio.position>=timeline.countInSeconds&&(playing||audio.position>0)} autoFollow={false} zoom={1} onSeek={target=>audio.seek(timeline.countInSeconds+target.qn*60/(score.initialTempo??80))} layoutMode="wrapped" helpers={false}/></section>:
   <div className="space-y-4">{(routine===1?patterns:[patterns[0]]).map((bar,i)=><section key={i}><h3 className="font-semibold">{lang===0?'Modelo':'Model'} {i+1}</h3><MeterStaff meter={[4,4]} bars={[bar]}/></section>)}</div>}
  <div className={pulseStyles.explanation}>
  <ListenExampleCard playing={playing} onClick={audio.toggle} detail={lang===0?'Escucha y practica. Puedes pausar, repetir o cambiar la velocidad.':'Listen and practise. Pause, repeat or change speed below.'}/>
  <p className={styles.status} role="status" aria-live="polite">{status}</p>
  </div>
  <div className="flex flex-wrap items-center gap-4 rounded-xl border p-4">
   <Button variant="outline" onClick={()=>{audio.pause();audio.seek(0)}}>{lang===0?'Volver al inicio':'Restart'}</Button>
   <label className="flex items-center gap-2">{lang===0?'Velocidad':'Speed'}<select className="rounded border bg-background p-2" value={audio.rate} onChange={e=>audio.setRate(Number(e.target.value))}>{[.5,.75,1,1.25,1.5].map(rate=><option key={rate} value={rate}>{rate}×</option>)}</select></label>
   <span>♩ = {Math.round(baseBpm*audio.rate)} BPM</span>
   <label className="flex items-center gap-2">{lang===0?'Volumen':'Volume'}<input type="range" min={0} max={1} step={.05} value={audio.volume} onChange={e=>audio.setVolume(Number(e.target.value))}/></label>
  </div>
  {actions}
 </div>
 const title=titles[routine][lang]
 return kids?<GardenFrame title={title} detail={lang===0?'Escucha · practica · vuelve a intentarlo':'Listen · practise · try again'} mascotMessage={lang===0?'Escucha con atención y practica a tu ritmo. ¡Puedes repetir las veces que quieras!':'Listen carefully and practise at your own pace. Repeat as often as you like!'}>{content}</GardenFrame>:<section className={pulseStyles.practiceFrame}><header><small>{lang===0?'PULSO, RITMO Y TEMPO':'PULSE, RHYTHM AND TEMPO'}</small><h2>{title}</h2></header>{content}</section>
}
export const PulseScoreContext=createContext<ScoreDocument|null|undefined>(undefined)
function Pulse(p:{onComplete:()=>void}){
 const {locale}=useTranslation(),es=locale==='es'
 const [phase,setPhase]=useState<'intro'|'demo'>('intro')
 const initialScore=useContext(PulseScoreContext)
 const {score,error,retry}=usePulseScore(initialScore)
 if(error)return <div role="alert">{es?'No se pudo cargar la partitura guardada.':'The saved score could not be loaded.'}<Button onClick={retry}>{es?'Reintentar':'Retry'}</Button></div>
 if(phase==='intro')return <LessonStartCard inFlow title={es?'Conserva el pulso':'Keep the beat'} label={es?'Ejercicio 1 · Palmadas':'Exercise 1 · Clapping'} pills={['4/4','♩ = 80',es?'8 compases':'8 measures']} action={es?'Comenzar':'Start'} onStart={()=>setPhase('demo')}/>
 if(!score)return <p role="status">{es?'Cargando la partitura…':'Loading the score…'}</p>
 return <PulsePractice {...p} routine={0} score={score}/>
}
function Rhythm(p:{onComplete:()=>void}){return <PulsePractice {...p} routine={1}/>}
function Tempo(p:{onComplete:()=>void}){return <PulsePractice {...p} routine={2}/>}
export const pulsePractices=[Pulse,Rhythm,Tempo]
