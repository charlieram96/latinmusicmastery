"use client"
import {INTERVAL_FAMILIES} from '@/lib/solfeo/interval-examples'
import {FirstIntervalDiagram} from './first-interval-diagram'
import {IntervalSummary} from './interval-summary'
import {IntervalExampleView} from './interval-example'
import type {DemonstrationSettings} from './use-note-demonstration'
import s from './interval-family.module.css'
import {useBookTranslation} from './use-book-translation'
export function IntervalFamily({family,settings,showSummary=true}:{family:string;showSummary?:boolean;settings:DemonstrationSettings&{volume?:number}}){
 const {es}=useBookTranslation()
 const firstOnly=family==='first-only'
 // The shared reference table keeps both entries. The inline examples are split across lessons 3.3 and 3.4.
 const examples=firstOnly||family==='firsts'
  ? INTERVAL_FAMILIES.firsts.filter(item=>item.id===(firstOnly?'A1':'P1'))
  : INTERVAL_FAMILIES[family]??[]
 return <div className={s.family}>
 {(family==='firsts'||firstOnly)&&<FirstIntervalDiagram item={examples[0]} settings={settings}/>}
 {(family==='firsts'||firstOnly)&&<aside className={s.summaryNote}>
 <h3>{es?'Enfoque pedagógico y metodológico de Latin Music Mastery':'Latin Music Mastery teaching approach'}</h3>
 <p>{es?'Latin Music Mastery adopta en este curso la denominación «primera aumentada» para enseñar el semitono cromático entre dos notas del mismo nombre básico, como Do–Do♯. Esta organización y presentación didáctica es una decisión autónoma de LMM; no pretende establecer una norma universal ni atribuirse la invención del intervalo o del término, que ya existen en la teoría musical. Este intervalo también se conoce como «unísono aumentado»; nuestra diferencia es terminológica y pedagógica: en este curso preferimos llamarlo «primera aumentada».':'Latin Music Mastery uses “augmented prime” to teach the chromatic half step between notes with the same letter name, such as C–C♯. This teaching organization is an independent LMM choice; it does not establish a universal standard or claim invention of the existing interval or term. This interval is also known as “augmented unison”; our distinction is terminological and pedagogical: in this course we prefer “augmented prime”.'}</p>
 <p>{firstOnly?(es?'Conservamos «unísono» para dos sonidos a la misma altura. Do4 y Do♯4 tienen distinta altura; por eso empleamos aquí la denominación «primera aumentada». Escucha el intervalo melódico ascendente, descendente y armónico.':'We reserve “unison” for two sounds at the same pitch. C4 and C♯4 have different pitches; here we use “augmented prime”. Listen to its ascending, descending and harmonic forms.'):es?'Conservamos «unísono» para dos sonidos a la misma altura, como Do4 y Do4. Como Do4 y Do♯4 no comparten la misma altura, adaptamos nuestra enseñanza utilizando la denominación «primera aumentada» en lugar de «unísono aumentado». Al ejecutarlos juntos forman un intervalo armónico. A continuación presentamos el unísono. Los intervalos de segunda se estudian en la lección 3.5.':'We reserve “unison” for two sounds at the same pitch, such as C4 and C4. Because C4 and C♯4 do not share the same pitch, we adapt our teaching by using “augmented prime” rather than “augmented unison”. Playing them together produces a harmonic interval. Below we present the unison. Seconds are studied in lesson 3.5.'}</p>
 </aside>}
 {showSummary&&!firstOnly&&<IntervalSummary family={family} settings={settings}/>}
 {examples.map(item=><IntervalExampleView key={item.id} standaloneFirst={firstOnly} showSemitonePath={firstOnly} item={item} settings={settings}/>)}
 </div>
}
