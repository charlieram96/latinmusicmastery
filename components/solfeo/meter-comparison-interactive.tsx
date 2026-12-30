'use client'
import {useSubdivision} from '@/components/solfeo/subdivision-control'
import graphics from '@/lib/solfeo/meter-comparison-graphics.json'
import {lessonNote} from '@/lib/solfeo/notes'
import {useBookTranslation} from './use-book-translation'
import {useNoteDemonstration,type DemonstrationSettings} from './use-note-demonstration'
import {ListeningScore} from './listening-score'
import {ListenExampleCard} from './listen-example-card'
import surface from './notation-surface.module.css'

export function MeterComparisonInteractive({settings}:{settings:DemonstrationSettings}){
 const {es}=useBookTranslation()
 return <div className="my-6 overflow-x-auto" role="region" tabIndex={0} aria-label={es?'Comparación musical de compases':'Musical meter comparison'}>
  <div className="grid min-w-[660px] grid-cols-2 gap-5">{[false,true].map(compound=><div key={String(compound)}>
   <h3 className="text-orange-500">{es?(compound?'COMPUESTOS':'SIMPLES'):(compound?'COMPOUND':'SIMPLE')}</h3>
   <p>{es?`Cada tiempo se divide en ${compound?'tres':'dos'}`:`Each beat divides into ${compound?'three':'two'}`}</p>
   {graphics.filter(g=>g.compound===compound).map(g=><MeterCard key={g.beats} graphic={g} settings={settings}/>)}
  </div>)}</div>
 </div>
}
function MeterCard({graphic:g,settings}:{graphic:typeof graphics[number];settings:DemonstrationSettings}){
 const {es}=useBookTranslation()
 const subdivision=useSubdivision(es,g.compound)
 const demo=useNoteDemonstration({...settings,bpm:80,beatsPerBar:g.beats,metronome:true,subdivide:subdivision.subdivide})
 const parts=g.compound?3:2,active=demo.count?null:demo.active
 const beat=active===null?null:Math.floor(active/parts)
 const name=es?['binario','ternario','cuaternario'][g.beats-2]:['duple','triple','quadruple'][g.beats-2]
 const title=`${g.compound?g.beats*3:g.beats}/${g.compound?8:4} · ${es?(g.compound?'Compuesto':'Simple'):(g.compound?'Compound':'Simple')} ${name}`
 const directions=g.beats===2?['↓','↑']:g.beats===3?['↓','→','↑']:['↓','←','→','↑']
 const left=beat===null?0:15+beat*440/g.beats,right=left+440/g.beats,mid=(left+right)/2
 const x=active===null?0:left+14+(active%parts)*(right-left-28)/(parts-1)+4
 const play=()=>void demo.play(Array.from({length:g.beats*parts},(_,i)=>({frequency:lessonNote('G4').frequency,beats:1/parts,index:i,gain:i===0?.23:i%parts===0?.19:.12})))
 return <section className={`${surface.surface} mt-3 rounded-xl border p-3`}>
  <h4 className="mb-2 text-orange-500">{title}</h4>
  {subdivision.control(demo.playing)}
  <ListeningScore reserveBottom={206} viewBox="0 0 470 230" role="img" aria-label={title} style={{width:'100%',height:'auto',maxHeight:'none',maxWidth:'none'}}>
   <g dangerouslySetInnerHTML={{__html:(es?g.svg:g.svgEn).replaceAll('fill="#e77b13"','fill="#e77b13" style="color:#e77b13"')}}/>
   {active!==null&&<g fill="#ff8200" stroke="#ff8200" style={{color:'#ff8200'}} pointerEvents="none">
    <circle cx={x} cy={126} r={10} fill="none" strokeWidth={2}/>
    <text x={x} y={147} textAnchor="middle" stroke="none" fontFamily="Arial" fontSize={11} fontWeight={700}>{active%parts===0?'TA':'ta'}</text>
    <circle cx={mid-1} cy={45} r={9} fill="none" strokeWidth={1.5}/>
    <text x={mid} y={197} textAnchor="middle" stroke="none" fontFamily="Arial" fontSize={26} fontWeight={700}>{directions[beat!]}</text>
   </g>}
  </ListeningScore>
  <div className="flex flex-col items-center gap-3 border-t border-orange-500/25 pt-1">
   <ListenExampleCard bpm={demo.tempo} playing={demo.playing} onClick={()=>demo.playing?demo.stop():play()} detail={demo.count?(es?`Preparación: ${demo.count}`:`Count-in: ${demo.count}`):(es?`Escucha ${g.compound?'TA-ta-ta':'TA-ta'} y sigue la marcación`:'Listen and follow the beat')}/>
   <span className="min-h-5 text-sm" role="status">{demo.playing?(demo.count?(es?`Cuenta previa: ${demo.count}`:`Count-in: ${demo.count}`):(es?`Tiempo ${beat===null?'':beat+1} de ${g.beats}`:`Beat ${beat===null?'':beat+1} of ${g.beats}`)):es?`${g.beats} tiempos de preparación · Pulso = 80`:`${g.beats}-beat count-in · Pulse = 80`}</span>
  </div>
 </section>
}
