'use client'
import {HumanVoicePlaceholder} from './human-voice-placeholder'
import {MetricUnitPair,MetricUnitPractice,SeparateMeterPractice} from './metric-unit-practice'
import {ReadingSingPractice} from './reading-sing-practice'
import {DottedWorkshop} from './dotted-workshop'
import {MeterWorkshop} from './meter-workshop'
import spacing from './practice-spacing.module.css'
import {useState} from 'react'
import {useTranslation} from '@/components/language-provider'
import {LessonStartCard} from '@/components/playsense-studio/shared/lesson-start-card'
import type {PracticeActivity} from '@/lib/solfeo/activity-catalog'
import {NoteNamesPractice} from './note-names-practice'
import {StaffPractice} from './staff-practice'
import {clefPractices} from './clef-practice'
import {ledgerPractices} from './ledger-practice'
import {durationPractices} from './duration-practice'
import {RhythmWriting} from './rhythm-writing-practice'
export function AuthoredPractice({activity:a,onComplete}:{activity:PracticeActivity;onComplete:()=>void}){
 const {locale}=useTranslation(),es=locale==='es';const [started,setStarted]=useState(false)
 const title=es?a.title_es:a.title,instruction=es?a.instruction_es:a.instruction
 if(!started)return <LessonStartCard inFlow title={title} label={es?'Rutina de práctica':'Practice routine'} detail={instruction} pills={[]} action={es?'Comenzar':'Start'} onStart={()=>setStarted(true)}/>
 const Renderer=a.template==='clef'?clefPractices[a.routine]:a.template==='ledger'?ledgerPractices[a.routine]:a.template==='duration'?durationPractices[a.routine]:null
 return <section className={`${spacing.practice} space-y-4`}><div className="text-center"><h2 className="text-xl font-semibold">{title}</h2><p>{instruction}</p></div>
 {a.template!=='reading-sing'&&<HumanVoicePlaceholder/>}
 {a.image_url&&<img className="mx-auto max-h-80 max-w-full object-contain" src={a.image_url} alt={title}/>}
 {a.audio_url&&<audio controls src={a.audio_url} className="mx-auto"/>}
 {a.template==='reading-sing'?<ReadingSingPractice routine={a.routine} onComplete={onComplete}/>:a.template==='dotted-workshop'?<DottedWorkshop onComplete={onComplete}/>:a.template==='compound-workshop'?<SeparateMeterPractice onComplete={onComplete} compoundOnly/>:a.template==='metric-unit-pair'?<MetricUnitPair activity={a} onComplete={onComplete}/>:a.template==='metric-units'?<MetricUnitPractice activity={a} onComplete={onComplete}/>:a.template==='meter'?<MeterWorkshop activity={a} onComplete={onComplete}/>:a.template==='note-names'?<NoteNamesPractice routine={a.routine} authoredNotes={a.notes} onComplete={onComplete}/>:a.template==='staff'?<StaffPractice onComplete={onComplete}/>:a.template==='rhythm'?<RhythmWriting routine={a.routine} onComplete={onComplete}/>:a.template==='trace'?<RhythmWriting routine={0} sequence={a.sequence??[a.routine]} restOnly={a.rest} list instruction={instruction} onComplete={onComplete}/>:Renderer?<Renderer onComplete={onComplete}/>:null}
 </section>
}
