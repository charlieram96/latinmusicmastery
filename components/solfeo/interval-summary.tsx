'use client'
import {useState} from 'react'
import {Dialog,DialogTrigger,DialogContent,DialogTitle,DialogDescription,DialogClose} from '@/components/ui/dialog'
import {IntervalExampleView} from './interval-example'
import type {DemonstrationSettings} from './use-note-demonstration'
import {INTERVAL_FAMILIES,intervalLabel,intervalDistance,intervalChromaticPath,intervalSemitoneSteps} from '@/lib/solfeo/interval-examples'
import {useBookTranslation} from './use-book-translation'
import s from './interval-family.module.css'
import v from './interval-summary.module.css'
import {TREBLE_CLEF_PATH} from './treble-clef-path'
import {intervalStaffY,type IntervalExample} from '@/lib/solfeo/interval-examples'

function IntervalVisual({item,es}:{item:IntervalExample;es:boolean}){
 const pitches=[item.lower??'C4',item.upper]
 return <svg className={v.staff} viewBox="0 0 320 190" role="img" aria-label={`${es?item.es:item.en}: ${pitches.map(p=>intervalLabel(p,es)).join(' – ')}, ${intervalDistance(item.semitones,es)}`}>
 {[52,64,76,88,100].map(y=><line key={y} x1="12" x2="306" y1={y} y2={y} stroke="currentColor" opacity=".5"/>)}
 <path d={TREBLE_CLEF_PATH} transform="translate(-82 -8) scale(.4)" fill="none" stroke="currentColor" strokeWidth="3.5"/>
 <g fill="currentColor" fontFamily="serif" fontWeight="bold" fontSize="26" textAnchor="middle"><text x="62" y="73">4</text><text x="62" y="97">4</text></g>
 <line x1="190" x2="190" y1="52" y2="100" stroke="currentColor"/>
 <path d="M302 52V100 M306 52V100" stroke="currentColor" fill="none"/>
 {pitches.map((p,i)=>{const x=130+i*120,y=intervalStaffY(p)*.6+16;return <g key={i}>
 {y>=112&&<line x1={x-13} x2={x+13} y1="112" y2="112" stroke="currentColor"/>}
 {/[#b]/.test(p)&&<text x={x-24} y={y+7} fontSize="25" textAnchor="middle" fill="currentColor">{p.includes('#')?'♯':'♭'}</text>}
 <ellipse cx={x} cy={y} rx="8" ry="5" fill="none" stroke="currentColor" strokeWidth="2"/>
 <text x={x} y="139" textAnchor="middle" fill="currentColor" fontSize="13">{intervalLabel(p,es)}</text>
 </g>})}
 <path d="M130 148 Q190 172 250 148" fill="none" stroke="var(--notation-accent)" strokeWidth="2"/>
 <text x="190" y="182" textAnchor="middle" fill="var(--notation-accent)" fontSize="13">{intervalDistance(item.semitones,es)}</text>
 </svg>
}

export function IntervalSummary({family,settings}:{family:string;settings:DemonstrationSettings&{volume?:number}}){
 const {es}=useBookTranslation()
 const [selected,setSelected]=useState<string|null>(null)
 return <details data-table-family="intervals" className={s.summary}>
  <summary>{es?'Tabla de intervalos y su descripción':'Interval table and descriptions'}<span>{es?'Todos los ejemplos · tonos y semitonos':'All examples · whole and half steps'}</span></summary>
  <div className={`${s.summaryBody} ${v.body}`}><header className={v.heading}><strong>{es?'Intervalos · guía visual':'Intervals · visual guide'}</strong><span>{es?'ALTURAS, DISTANCIAS Y SEMITONOS':'PITCHES, DISTANCES AND HALF STEPS'}</span></header>
   <p>{es?'Compara la distancia total de cada intervalo. Las filas resaltadas corresponden a esta página.':'Compare the total distance of each interval. Highlighted rows belong to this page.'}</p>
   <p className={s.summaryNote}>{es?'Los recuentos de semitonos cromáticos y diatónicos describen el recorrido escrito debajo de cada ejemplo, dividido en pasos de un semitono. No son una propiedad fija del intervalo: pueden cambiar si usamos otras escrituras enarmónicas. Al recorrer estas mismas notas en sentido descendente, los recuentos se conservan.':'Chromatic and diatonic half-step counts describe the written path below each example, divided into half steps. They are not a fixed property of the interval: other enharmonic spellings can change them. Reversing the same written path preserves these counts.'}</p>
   <div className={s.tableScroll} role="region" tabIndex={0} aria-label={es?'Tabla comparativa de intervalos':'Interval comparison table'}>
    <table className={v.table}>
     <caption>{es?'T = tono · ST = semitono · 1 T = 2 ST':'T = whole step · ST = half step · 1 T = 2 ST'}</caption>
     <thead><tr>{(es?['Intervalo','Ejemplo visual','Distancia total','Desglose del recorrido']:['Interval','Visual example','Total distance','Path breakdown']).map(h=><th key={h} scope="col">{h}</th>)}</tr></thead>
     <tbody>{Object.entries(INTERVAL_FAMILIES).flatMap(([group,items])=>items.map(item=>{
      const steps=intervalSemitoneSteps(item),chromatic=steps.filter(step=>step.chromatic).length
      return <tr key={item.id} data-current-family={group===family||undefined}>
       <th scope="row">{es?item.es:item.en}</th>
       <td><Dialog open={selected===item.id} onOpenChange={open=>setSelected(open?item.id:null)}><DialogTrigger asChild><button type="button" id={`interval-trigger-${family}-${item.id}`} className={v.visualTrigger} aria-label={`${es?'Abrir ejemplo':'Open example'}: ${es?item.es:item.en}`}>
<IntervalVisual item={item} es={es}/><span className={v.openHint}>{es?'Explorar y escuchar ↗':'Explore and listen ↗'}</span></button></DialogTrigger>
        {selected===item.id&&<DialogContent showCloseButton={false} className="w-[calc(100%-1rem)] max-w-[960px] sm:max-w-[960px] max-h-[90dvh] overflow-y-auto p-3 sm:p-5" onCloseAutoFocus={event=>{event.preventDefault();document.getElementById(`interval-trigger-${family}-${item.id}`)?.focus()}}>
         <div className={s.popupHeading}><DialogTitle>{es?item.es:item.en}</DialogTitle><DialogClose className={s.popupClose}>{es?'Cerrar':'Close'} ×</DialogClose></div>
         <DialogDescription>{es?'Toca las teclas o pulsa Escuchar. Al cerrar esta ventana se detiene el audio.':'Tap the keys or press Listen. Closing this window stops playback.'}</DialogDescription>
         <IntervalExampleView showSemitonePath={false} item={item} settings={settings}/>
        </DialogContent>}
        </Dialog>
        <small>{item.id==='P1'?(es?'Dos voces simultáneas, misma altura.':'Two simultaneous voices, same pitch.'):intervalChromaticPath(item).map(p=>intervalLabel(p,es)).join(' → ')}</small>
       </td>
       <td><strong className={v.distance}>{intervalDistance(item.semitones,es)}</strong><span className={v.total}>{item.semitones} {es?'ST en total':'ST total'}</span></td><td><div className={v.breakdown}><span><b>{chromatic}</b> {es?'ST cromáticos':'Chromatic ST'}</span><span><b>{steps.length-chromatic}</b> {es?'ST diatónicos':'Diatonic ST'}</span></div></td>
      </tr>
     }))}</tbody>
    </table>
   </div>
  </div>
 </details>
}
