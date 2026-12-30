'use client'
import {modelTypography} from './model-typography'
import {staffSize} from '@/lib/solfeo/staff-display'
import {RhythmGlyph} from './rhythm-value-symbol'
import {useBookTranslation} from './use-book-translation'
import bookStyles from './manual-book-page.module.css'
import surface from './notation-surface.module.css'

/** Each row spans one complete measure; columns align with its main beats. */
export function MetricUnitsChart({meter,collapsible=false}:{meter?:string;collapsible?:boolean}){
 const {es}=useBookTranslation()
 const meters=[{meter:'4/4',beats:4,parts:2,whole:0,dot:false},{meter:'3/4',beats:3,parts:2,whole:1,dot:true},{meter:'2/4',beats:2,parts:2,whole:1,dot:false},{meter:'6/8',beats:2,parts:3,whole:1,dot:true},{meter:'2/2',beats:2,parts:2,whole:0,dot:false}]
 const labels=es?['Unidad de compás','Unidad de tiempo','Unidad de subdivisión']:['Measure unit','Beat unit','Beat subdivision']
 const title=es?'Gráfica visual':'Visual chart'
 const figures=<>
 <p>{es?'Lee de arriba hacia abajo: una figura abarca todo el compás; debajo aparecen sus tiempos y, finalmente, sus subdivisiones. Cada fila representa la misma duración total.':'Read from top to bottom: one note fills the measure; below it are its beats, then their subdivisions. Each row represents the same total duration.'}</p>
 {meters.filter(m=>!meter||m.meter===meter).map(m=>{const start=205,end=725,span=end-start,center=(start+end)/2;return <figure key={m.meter} className={`${surface.surface} rounded-xl border border-orange-500 p-4`}>
 <figcaption className="mb-3 font-semibold text-orange-500">{m.meter} · {m.meter==='2/2'?<>{es?'Compás partido':'Cut time'} (<span className={bookStyles.cutTimeSign}>𝄵</span>)</>:es?(m.parts===3?'Dos tiempos de negra con puntillo':'Tiempos de negra'):(m.parts===3?'Two dotted-quarter beats':'Quarter-note beats')}</figcaption>
 <div data-staff-viewport tabIndex={0} role="region" aria-label={`${m.meter} · ${es?'Compás, tiempos y subdivisiones':'Measure, beats and subdivisions'}`}>
 <svg {...modelTypography} data-standard-staff viewBox="0 0 760 315" role="img" aria-label={`${m.meter}: ${labels.join(', ')}`} style={staffSize(720,'none')}>
 {labels.map((label,i)=><text key={label} x="8" y={66+i*100} fill="currentColor" data-model-text="body">{label}</text>)}
 <g stroke="var(--notation-guide)" strokeWidth="1" fill="none">
 <path d={`M${center} 78 V94 M${start+span/(2*m.beats)} 94 H${end-span/(2*m.beats)}`}/>
 {Array.from({length:m.beats},(_,i)=>{const x=start+span*(i+.5)/m.beats;return <path key={i} d={`M${x} 94 V119`}/>})}
 </g>
 <RhythmGlyph index={m.whole} x={center} y={64} size={36} centerHead/>{m.dot&&<circle cx={center+17} cy="59" r="2.5" fill="currentColor"/>}
 {Array.from({length:m.beats},(_,i)=>{const a=start+span*i/m.beats,b=start+span*(i+1)/m.beats,x=(a+b)/2;return <g key={i}>
 <RhythmGlyph index={m.meter==='2/2'?1:2} x={x} y={164} size={36} centerHead/>{m.parts===3&&<circle cx={x+17} cy="159" r="2.5" fill="currentColor"/>}
 <text x={x} y="187" textAnchor="middle" className={surface.annotation}>{es?'Tiempo':'Beat'} {i+1}</text>
 <path d={`M${x} 194 V209 M${a+(b-a)/(2*m.parts)} 209 H${b-(b-a)/(2*m.parts)}`} stroke="var(--notation-guide)" fill="none"/>
 {Array.from({length:m.parts},(_,j)=>{const nx=a+(b-a)*(j+.5)/m.parts;return <g key={j}><path d={`M${nx} 209 V227`} stroke="var(--notation-guide)" fill="none"/><RhythmGlyph index={m.meter==='2/2'?2:3} x={nx} y={269} size={32} centerHead/></g>})}
 <path d={`M${a+10} 282 v6 H${b-10} v-6`} stroke="var(--notation-accent)" fill="none"/>
 <text x={x} y="307" textAnchor="middle" data-model-text="caption" fill="currentColor">{m.parts} {m.meter==='2/2'?(es?'negras':'quarter notes'):(es?'corcheas':'eighth notes')}</text>
 </g>})}
 </svg></div></figure>})}
 {!meter&&<p>{es?'En 3/4 y 6/8 la blanca con puntillo llena el compás, pero los tiempos se organizan de forma distinta: tres negras en 3/4 y dos negras con puntillo en 6/8.':'In both 3/4 and 6/8 a dotted half fills the measure, but the beats differ: three quarters in 3/4 and two dotted quarters in 6/8.'}</p>}
 </>
 if(!collapsible)return <section className="my-8 space-y-5 border-t border-orange-500/40 pt-6" aria-label={title}>
  <h3>{title}</h3>
  {figures}
 </section>
 return <details className={bookStyles.metricChart}>
  <summary>
   {title}
   <span className="float-right text-sm font-semibold" aria-hidden="true">
    <span>{es?'Desplegar':'Expand'}</span>
    <span>{es?'Cerrar':'Close'}</span>
   </span>
  </summary>
  <div className="mt-4 min-w-0 space-y-5">{figures}</div>
 </details>
}
