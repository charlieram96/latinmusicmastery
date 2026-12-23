'use client'
import {modelTypography} from './model-typography'
import {useState} from 'react'
import {useBookTranslation} from './use-book-translation'
import {RhythmValueSymbol,RhythmGlyph} from './rhythm-value-symbol'
import {TREBLE_CLEF_PATH} from './treble-clef-path'

import {useNoteDemonstration,type DemonstrationSettings} from './use-note-demonstration'
import {ListenExampleCard} from './listen-example-card'
import styles from './time-signature-explanation.module.css'
import {lessonNote} from '@/lib/solfeo/notes'

const equivalentBars=[[4,4,4,4],[2,4,4],[1]]
const names=[['Redonda','Whole note'],['Blanca','Half note'],['Negra','Quarter note'],['Corchea','Eighth note'],['Semicorchea','Sixteenth note'],['Fusa','Thirty-second note'],['Semifusa','Sixty-fourth note'],['Garrapatea','128th note'],['Semigarrapatea','256th note']]
/** Shared annotated example for the classic/kids reader and author preview. */
export function TimeSignatureExplanation({settings}:{settings:DemonstrationSettings&{volume?:number}}){
 const {es}=useBookTranslation()
 const audio=useNoteDemonstration(settings)
 const [reference,setReference]=useState<number|null>(null)
 const playReference=(index:number)=>{if(audio.playing&&reference===index){audio.stop();setReference(null);return}setReference(index);void audio.play([{frequency:lessonNote('G4').frequency,beats:4/(2**index),index:100+index}])}
 const notes=equivalentBars.flat().map((duration,index)=>({frequency:lessonNote('G4').frequency,beats:4/duration,index}))
 return <section className="my-6 rounded-2xl border border-primary/20 bg-primary/5 p-4 sm:p-6" aria-label={es?'Cómo leer la cifra de compás':'How to read a time signature'}>
  <div className={styles.topDiagrams}><div>
  <h3 className="!mt-0 text-center">{es?'Cómo leer el 4/4':'How to read 4/4'}</h3>
  <svg viewBox="0 0 640 250" ref={modelTypography.ref} className={[styles.annotation,modelTypography.className].join(" ")} role="img" aria-label={es?'Pentagrama con 4/4: numerador 4, cuatro figuras; denominador 4, la negra.':'Staff in 4/4: top number 4, four note values; bottom number 4, quarter note.'}>
   <g stroke="currentColor" opacity=".3">{[90,110,130,150,170].map(y=><line key={y} x1="24" x2="210" y1={y} y2={y}/>)}</g>
   <g transform="translate(-95 -18) scale(.7)" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"><path d={TREBLE_CLEF_PATH}/></g>
   <g fill="currentColor" fontFamily="serif" fontWeight="bold" fontSize="53" textAnchor="middle"><text x="145" y="128">4</text><text x="145" y="168">4</text></g>
   <g fill="none" stroke="currentColor" className="text-primary" strokeWidth="2.5" strokeLinejoin="round"><path d="M 272 65 H 222 L 170 107 M 173 96 L 170 107 L 182 106"/><path d="M 272 205 H 222 L 170 153 M 182 154 L 170 153 L 172 165"/></g>
   <g fill="currentColor" fontSize="23"><text data-model-text="body" x="285" y="60" fontWeight="700">{es?'Numerador · cantidad':'Top number · quantity'}</text><text data-model-text="body" x="285" y="90">{es?'4 figuras de ese valor':'4 notes of that value'}</text><text data-model-text="body" x="285" y="195" fontWeight="700">{es?'Denominador · figura':'Bottom number · note'}</text><text data-model-text="body" x="285" y="225">{es?'4 representa la negra':'4 means a quarter note'}</text></g>
  </svg>
  <div className={styles.mobileAnnotation}>
   <svg viewBox="0 70 220 120" role="img" aria-label="4/4">
    <g stroke="currentColor" opacity=".3">{[90,110,130,150,170].map(y=><line key={y} x1="24" x2="200" y1={y} y2={y}/>)}</g>
    <path d={TREBLE_CLEF_PATH} transform="translate(-95 -18) scale(.7)" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round"/>
    <g fill="currentColor" fontFamily="serif" fontWeight="bold" fontSize="53" textAnchor="middle"><text x="145" y="128">4</text><text x="145" y="168">4</text></g>
    <g fill="none" stroke="currentColor" className="text-primary" strokeWidth="3"><path d="M218 90 L170 107 L180 96 M170 107 L184 110"/><path d="M218 176 L170 153 L184 152 M170 153 L178 165"/></g>
   </svg>
   <div><p><strong>{es?'Numerador':'Top number'}</strong><br/>{es?'Cantidad: 4 figuras':'Quantity: 4 notes'}</p><p><strong>{es?'Denominador':'Bottom number'}</strong><br/>{es?'Figura: la negra':'Value: quarter note'}</p></div>
  </div>
  <p className="text-center text-sm">{es?'En 4/4 entran cuatro negras, o su valor equivalente en notas y silencios.':'In 4/4, a measure holds four quarter notes, or their equivalent value in notes and rests.'}</p>
  </div><div>
   <h3 className="!mt-0 text-center">{es?'Líneas divisorias y compás':'Barlines and measures'}</h3>
   <svg viewBox="0 0 640 250" ref={modelTypography.ref} className={[styles.barDiagram,modelTypography.className].join(" ")} role="img" aria-label={es?'Pentagrama en 4/4 con líneas divisorias. El espacio resaltado entre dos líneas es un compás.':'Staff in 4/4 with barlines. The highlighted space between two barlines is one measure.'}>
    <rect x="270" y="84" width="160" height="92" rx="6" fill="currentColor" className="text-primary" opacity=".18"/>
    <g stroke="currentColor" opacity=".45">{[90,110,130,150,170].map(y=><line key={y} x1="24" x2="616" y1={y} y2={y}/>)}</g>
    <path d={TREBLE_CLEF_PATH} transform="translate(-95 -18) scale(.7)" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
    <g fill="currentColor" fontFamily="serif" fontWeight="bold" fontSize="53" textAnchor="middle"><text x="145" y="128">4</text><text x="145" y="168">4</text></g>
    <g stroke="currentColor" strokeWidth="2">{[270,430,600].map(x=><line key={x} x1={x} x2={x} y1="90" y2="170"/>)}</g>
    <g stroke="currentColor" className="text-primary" strokeWidth="2.5" fill="none" strokeLinejoin="round">
     <path d="M235 48 L268 81 M258 78 L268 81 L266 71"/>
     <path d="M473 48 L433 81 M435 70 L433 81 L444 78"/>
     <path d="M270 183 V194 H430 V183 M350 222 V199 M344 207 L350 199 L356 207"/>
    </g>
    <g fill="currentColor" fontSize="23" fontWeight="600" textAnchor="middle"><text data-model-text="body" x="213" y="33">{es?'Línea divisoria':'Barline'}</text><text data-model-text="body" x="501" y="33">{es?'Línea divisoria':'Barline'}</text><text data-model-text="body" x="350" y="245">{es?'Compás':'Measure'}</text></g>
   </svg>
   <p className="text-center text-sm">{es?'Cada línea divisoria separa un compás del siguiente. El espacio resaltado corresponde a un compás.':'Each barline separates one measure from the next. The highlighted space is one measure.'}</p>
  </div></div>
  <details className={styles.referencePanel+" mt-4 rounded-xl p-3"}>
   <summary className="cursor-pointer font-semibold text-primary focus-visible:outline focus-visible:outline-2">{es?'Tabla de referencia · números y figuras':'Reference table · numbers and notes'}</summary>
   <p className="my-3 text-sm">{es?'El denominador 4 del ejemplo representa la negra. Toca cualquier figura para comparar su duración con el mismo sonido y tempo. Se escuchan cuatro clics de preparación.':'The example’s bottom number 4 represents a quarter note. Tap any note value to compare durations at the same pitch and tempo. Four preparation clicks play first.'}</p>
   <table className={styles.referenceTable}><caption className="sr-only">{es?'Referencia de figuras musicales':'Note-value reference'}</caption><thead><tr className="border-b"><th className="p-2">{es?'Número':'Number'}</th><th className="p-2">{es?'Figura':'Symbol'}</th><th className="p-2">{es?'Nombre':'Name'}</th></tr></thead><tbody>{names.map((name,index)=><tr key={index} className={`border-b last:border-0 ${audio.active===100+index?'bg-primary/10 font-semibold':''}`}><td className="p-2">{2**index}</td><td className="p-2"><button type="button" className="mx-auto flex min-h-12 min-w-16 items-center justify-center rounded-lg hover:bg-primary/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary" aria-label={`${audio.playing&&reference===index?(es?'Detener':'Stop'):(es?'Escuchar':'Listen to')} ${name[es?0:1]}`} aria-pressed={audio.playing&&reference===index} onClick={()=>playReference(index)}><RhythmValueSymbol index={index} rest={false} width={64} height={48}/></button></td><td className="p-2">{name[es?0:1]}</td></tr>)}</tbody></table>
   <p role="status" className="mt-2 text-sm">{audio.playing&&reference!==null?(audio.count?(es?`Preparación: ${audio.count}`:`Count-in: ${audio.count}`):audio.active===100+reference?`${es?'Escuchando':'Playing'}: ${names[reference][es?0:1]}`:''):''}</p>
  </details>
  <div className="mt-6 border-t border-primary/20 pt-5">
   <h3 className="!mt-0 text-center">{es?'Tres compases, el mismo valor':'Three measures, the same value'}</h3>
   <p className="mb-4 text-center text-sm">{es?'Cada compás equivale a cuatro negras. Cambian las figuras, pero se conserva el valor total.':'Each measure equals four quarter notes. The note values change, but the total stays the same.'}</p>
   <div className="grid grid-cols-1 gap-4 min-[850px]:grid-cols-3">
    {equivalentBars.map((bar,barIndex)=>{
     const offset=barIndex===0?0:barIndex===1?4:7
     const label=(es?['Cuatro negras','Una blanca y dos negras','Una redonda']:['Four quarter notes','A half note and two quarter notes','One whole note'])[barIndex]
     return <figure key={barIndex} className="m-0 min-w-0 rounded-xl bg-background p-3">
      <figcaption className="text-center text-sm font-semibold">{label}</figcaption>
      <svg viewBox="0 0 260 140" className={styles.example} role="img" aria-label={`4/4: ${label}`}>
       <g stroke="currentColor" strokeWidth=".8" opacity=".5">{[50,60,70,80,90].map(y=><line key={y} x1="8" x2="248" y1={y} y2={y}/>)}</g>
       <path d={TREBLE_CLEF_PATH} transform="translate(-58 3.2) scale(.32)" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
       <g fill="currentColor" fontFamily="serif" fontSize="27" fontWeight="bold" textAnchor="middle"><text x="53" y="69">4</text><text x="53" y="89">4</text></g>
       {bar.map((duration,i)=>{
        const x=76+(bar.slice(0,i).reduce((sum,d)=>sum+4/d,0)+2/duration)*39
        return <g key={i} role="button" tabIndex={0} aria-label={`${label}: ${i+1}`} onClick={()=>{setReference(null);void audio.play([notes[offset+i]],{preview:true})}} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setReference(null);void audio.play([notes[offset+i]],{preview:true})}}} style={{cursor:'pointer',color:audio.active===offset+i?'hsl(var(--primary))':undefined}}><rect x={x-15} y="40" width="30" height="58" fill="transparent"/><RhythmGlyph index={Math.log2(duration)} x={x} y={80} size={40} centerHead/></g>
       })}
       <g stroke="currentColor"><line x1="241" x2="241" y1="50" y2="90"/><line x1="247" x2="247" y1="50" y2="90" strokeWidth="3"/></g>
       <text x="130" y="123" textAnchor="middle" fill="currentColor" fontSize="13">{es?'Valor total: 4 negras':'Total value: 4 quarter notes'}</text>
      </svg>
     </figure>
    })}
   </div>
   <div className="mt-4"><ListenExampleCard bpm={audio.tempo} playing={audio.playing} detail={audio.count?(es?`Preparación: ${audio.count}`:`Count-in: ${audio.count}`):(es?'Escucha los tres compases en orden con el clic de referencia.':'Listen to the three measures in order with the reference click.')} onClick={()=>{setReference(null);audio.playing?audio.stop():void audio.play(notes)}}/></div>
  </div>
 </section>
}
