'use client'
import {useState} from 'react'
import {Dialog,DialogTrigger,DialogContent,DialogTitle,DialogDescription,DialogClose} from '@/components/ui/dialog'
import {IntervalExampleView} from './interval-example'
import type {DemonstrationSettings} from './use-note-demonstration'
import {INTERVAL_FAMILIES,intervalLabel,intervalDistance,intervalChromaticPath,intervalSemitoneSteps} from '@/lib/solfeo/interval-examples'
import {useBookTranslation} from './use-book-translation'
import s from './interval-family.module.css'

export function IntervalSummary({family,settings}:{family:string;settings:DemonstrationSettings&{volume?:number}}){
 const {es}=useBookTranslation()
 const [selected,setSelected]=useState<string|null>(null)
 return <details className={s.summary}>
  <summary>{es?'Tabla de intervalos y su descripción':'Interval table and descriptions'}<span>{es?'Todos los ejemplos · tonos y semitonos':'All examples · whole and half steps'}</span></summary>
  <div className={s.summaryBody}>
   <p>{es?'Compara la distancia total de cada intervalo. Las filas resaltadas corresponden a esta página.':'Compare the total distance of each interval. Highlighted rows belong to this page.'}</p>
   <p className={s.summaryNote}>{es?'Los recuentos de semitonos cromáticos y diatónicos describen el recorrido escrito debajo de cada ejemplo, dividido en pasos de un semitono. No son una propiedad fija del intervalo: pueden cambiar si usamos otras escrituras enarmónicas. Al recorrer estas mismas notas en sentido descendente, los recuentos se conservan.':'Chromatic and diatonic half-step counts describe the written path below each example, divided into half steps. They are not a fixed property of the interval: other enharmonic spellings can change them. Reversing the same written path preserves these counts.'}</p>
   <div className={s.tableScroll} role="region" tabIndex={0} aria-label={es?'Tabla comparativa de intervalos':'Interval comparison table'}>
    <table className={s.intervalTable}>
     <caption>{es?'T = tono · ST = semitono · 1 T = 2 ST':'T = whole step · ST = half step · 1 T = 2 ST'}</caption>
     <thead><tr>{(es?['Intervalo','Ejemplo y recorrido escrito','Distancia total','Total de ST','ST cromáticos','ST diatónicos']:['Interval','Example and written path','Total distance','Total ST','Chromatic ST','Diatonic ST']).map(h=><th key={h} scope="col">{h}</th>)}</tr></thead>
     <tbody>{Object.entries(INTERVAL_FAMILIES).flatMap(([group,items])=>items.map(item=>{
      const steps=intervalSemitoneSteps(item),chromatic=steps.filter(step=>step.chromatic).length
      return <tr key={item.id} data-current-family={group===family||undefined}>
       <th scope="row">{es?item.es:item.en}</th>
       <td><Dialog open={selected===item.id} onOpenChange={open=>setSelected(open?item.id:null)}><DialogTrigger asChild><button type="button" id={`interval-trigger-${family}-${item.id}`} className={`${s.exampleNotes} ${s.exampleTrigger}`} aria-label={`${es?'Abrir ejemplo':'Open example'}: ${es?item.es:item.en}`}>
{intervalLabel(item.lower??'C4',es)}{item.id==='P1'?' + ':'–'}{intervalLabel(item.upper,es)}</button></DialogTrigger>
        {selected===item.id&&<DialogContent showCloseButton={false} className="w-[calc(100%-1rem)] max-w-[960px] sm:max-w-[960px] max-h-[90dvh] overflow-y-auto p-3 sm:p-5" onCloseAutoFocus={event=>{event.preventDefault();document.getElementById(`interval-trigger-${family}-${item.id}`)?.focus()}}>
         <div className={s.popupHeading}><DialogTitle>{es?item.es:item.en}</DialogTitle><DialogClose className={s.popupClose}>{es?'Cerrar':'Close'} ×</DialogClose></div>
         <DialogDescription>{es?'Toca las teclas o pulsa Escuchar. Al cerrar esta ventana se detiene el audio.':'Tap the keys or press Listen. Closing this window stops playback.'}</DialogDescription>
         <IntervalExampleView item={item} settings={settings}/>
        </DialogContent>}
        </Dialog>
        <small>{item.id==='P1'?(es?'Dos voces simultáneas, misma altura.':'Two simultaneous voices, same pitch.'):intervalChromaticPath(item).map(p=>intervalLabel(p,es)).join(' → ')}</small>
       </td>
       <td>{intervalDistance(item.semitones,es)}</td><td>{item.semitones}</td><td>{chromatic}</td><td>{steps.length-chromatic}</td>
      </tr>
     }))}</tbody>
    </table>
   </div>
  </div>
 </details>
}
