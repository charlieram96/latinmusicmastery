'use client'
import {useSubdivision,SubdivisionStaff} from '@/components/solfeo/subdivision-control'
import {staffDisplayWidth,staffSize} from '@/lib/solfeo/staff-display'
import {useState} from 'react'
import {useLearningMode} from '@/components/learning-mode/store'
import {ConductingHand} from './conducting-hand'
import {MeterClarifyingNote} from './meter-clarifying-note'
import {useBookTranslation} from './use-book-translation'
import {useNoteDemonstration,type DemonstrationSettings} from './use-note-demonstration'
import {ListenExampleCard} from './listen-example-card'
import {MeterStaff,type MeterNote} from './meter-score'
import {StrokeArrow,ConductingLabels} from './conducting-arrows'
import {conductingStrokes} from '@/lib/solfeo/meter-workshop'
import {lessonNote} from '@/lib/solfeo/notes'
import {RhythmHeader} from './rhythm-staff'
export function ConductingModel({meter}:{meter:number[]}){
 const {es}=useBookTranslation(),beats=meter[0]===6?2:meter[0],paths=conductingStrokes(beats)
 const subdivision=useSubdivision(es,meter[0]===6)
 const audio=useNoteDemonstration({bpm:80,beatsPerBar:beats,subdivide:subdivision.subdivide})
 const kids=useLearningMode()==='kids'
 const [showHand,setShowHand]=useState(true)
 const compound=meter[0]===6
 const directions=beats===2?(es?['Abajo','Arriba']:['Down','Up']):beats===3?(es?['Abajo','Derecha','Arriba']:['Down','Right','Up']):(es?['Abajo','Izquierda','Derecha','Arriba']:['Down','Left','Right','Up'])
 return <section className="space-y-3 rounded-xl border bg-background/70 p-4"><h3>{meter.join('/')} · {es?(meter[0]===6?'Binario compuesto · subdivisión ternaria':beats===2?'Binario':beats===3?'Ternario':'Cuaternario'):(meter[0]===6?'Compound duple · triple subdivision':beats===2?'Duple':beats===3?'Triple':'Quadruple')}</h3>
 <p>{directions.map((d,i)=>`${i+1}: ${d}`).join(' · ')}</p><p className="text-sm">{es?'Perspectiva de tu propia mano derecha. Cada llegada numerada marca un tiempo.':'From your own right-hand perspective. Each numbered arrival marks a beat.'}</p>
 <svg viewBox="30 -15 390 250" className="meter-conduct mx-auto w-full max-w-sm" role="img" aria-label={`${meter.join('/')}: ${directions.join(', ')}`}>
 {paths.map((path,i)=><g key={i} className={audio.active!==null&&Math.floor(audio.active/(meter[0]===6?3:1))%beats===i?'text-primary':''}><polyline points={path.points.map(p=>`${p.x},${p.y}`).join(' ')} fill="none" stroke="currentColor" strokeWidth="3"/><StrokeArrow stroke={path}/></g>)}<ConductingLabels beats={beats} compound={meter[0]===6}/>
 {showHand&&<ConductingHand paths={paths.map(path=>path.points)} seconds={60/audio.tempo} getElapsed={audio.getElapsed} running={audio.playing} subdivide={compound}/>}
 </svg>
 <label className="flex justify-center items-center gap-2 text-sm"><input type="checkbox" checked={showHand} onChange={e=>setShowHand(e.target.checked)}/>{kids?(es?'Mostrar arañita directora':'Show spider conductor'):(es?'Mostrar mano del director':'Show conducting hand')}</label>
 {meter[0]===6&&<p>{es?'6/8: dos movimientos principales, abajo y arriba. Cuenta 1–2–3 al bajar y 1–2–3 al subir: tres corcheas en cada tiempo. Es binario por sus dos tiempos y de subdivisión ternaria por los tres valores dentro de cada uno.':'6/8 is normally compound duple: two beats, each containing three eighth notes. Six eighth notes do not make it triple meter. Here we conduct in two; subdivision is studied later.'}</p>}
 <SubdivisionStaff control={subdivision.control(audio.playing)}><MeterStaff conducting activeBeat={audio.playing&&audio.count===0&&audio.beatNumber>0?audio.beatNumber-1:undefined} meter={meter} bars={[Array.from({length:meter[0]},()=>({denominator:meter[1]}))]} activeNote={audio.active===null?undefined:audio.active%meter[0]}/></SubdivisionStaff>
 <ListenExampleCard bpm={audio.tempo} playing={audio.playing} detail={audio.count?`${es?'Preparación':'Count-in'}: ${audio.count}`:(es?'Sigue el gesto durante cuatro compases.':'Follow the gesture for four measures.')} onClick={()=>audio.playing?audio.stop():void audio.play(Array.from({length:beats*4*(meter[0]===6?3:1)},(_,index)=>({beats:meter[0]===6?1/3:1,index,...(meter[0]===6?{frequency:lessonNote('G4').frequency}:{})})))}/>
 <style>{'.meter-conduct{display:block;width:100%!important;max-width:340px!important;height:auto!important;max-height:none!important;margin:0 auto}'}</style></section>
}
function MeterExample({meter,patterns,settings}:{meter:number[];patterns:number[][];settings:DemonstrationSettings}){
 const {es}=useBookTranslation(),audio=useNoteDemonstration({...settings,beatsPerBar:meter[0]})
 const notes=patterns.flat().map((d,index)=>({frequency:lessonNote('G4').frequency,beats:meter[1]/d,index}))
 const names:Record<number,string>=es?{1:'redondas',2:'blancas',4:'negras',8:'corcheas'}:{1:'whole notes',2:'half notes',4:'quarter notes',8:'eighth notes'}
 return <section className="space-y-3 rounded-xl border p-4"><h3>{meter.join('/')} · {meter[0]} {names[meter[1]]}</h3><p>{es?`Arriba: ${meter[0]}, la cantidad. Abajo: ${meter[1]}, la figura de referencia. Cada compás tiene ese mismo valor total.`:`Top: ${meter[0]}, the quantity. Bottom: ${meter[1]}, the reference note value. Each measure has the same total value.`}</p><MeterStaff activeNote={audio.active??undefined} onNote={i=>void audio.play([notes[i]],{preview:true})} meter={meter} bars={patterns.map(bar=>bar.map(denominator=>({denominator})))}/><ListenExampleCard bpm={audio.tempo} playing={audio.playing} detail={es?'Escucha las combinaciones en orden; todas equivalen al valor indicado.':'Hear the combinations in order; each equals the indicated value.'} onClick={()=>audio.playing?audio.stop():void audio.play(notes)}/></section>
}
export function MeterLesson({kind,settings}:{kind:string;settings:DemonstrationSettings}){
 const {es}=useBookTranslation()
 if(kind==='meter-clarifying-note')return <MeterClarifyingNote/>
 if(kind==='meter-examples')return <div className="space-y-5"><p>{es?'Cambia la cifra, conserva la regla: número superior = cantidad; número inferior = figura. Las siguientes muestras no utilizan puntillos.':'Change the signature, keep the rule: top number = quantity; bottom number = note value. These examples use no dots.'}</p><MeterExample meter={[2,4]} patterns={[[4,4],[2],[4,8,8]]} settings={settings}/><MeterExample meter={[3,4]} patterns={[[4,4,4],[2,4],[4,4,8,8]]} settings={settings}/><MeterExample meter={[4,8]} patterns={[[8,8,8,8],[4,4],[4,8,8]]} settings={settings}/><MeterExample meter={[4,1]} patterns={[[1,1,1,1],[1,1,1,2,2]]} settings={settings}/><p>{es?'4/1 es una comparación de lectura de cifras: cuatro redondas o su equivalente. 4/8 utiliza cuatro corcheas. No confundas el número inferior con una cantidad de tiempos.':'4/1 is a time-signature reading comparison: four whole notes or equivalent. 4/8 uses four eighth notes. Do not confuse the bottom number with a beat count.'}</p></div>
 if(/^meter-conducting-[2346]$/.test(kind)){const n=Number(kind.slice(-1));return <ConductingModel meter={[n,n===6?8:4]}/>}
 if(kind==='meter-conducting')return <div className="space-y-5"><p>{es?'Un compás binario agrupa dos tiempos; uno ternario, tres; y uno cuaternario, cuatro. En 2/4, 3/4 y 4/4 se reconocen respectivamente esas agrupaciones. Marcar el compás es representar esa sucesión con gestos regulares de la mano.':'Duple meter groups two beats; triple meter, three; quadruple meter, four. These groupings occur in 2/4, 3/4 and 4/4 respectively. Conducting represents this succession with regular hand gestures.'}</p><div className="grid gap-4 lg:grid-cols-2">{[[2,4],[3,4],[4,4],[6,8]].map(m=><ConductingModel key={m.join('/')} meter={m}/>)}</div></div>
 return <div className="space-y-5"><p>{es?'La línea divisoria separa un compás del siguiente; no añade tiempo ni silencio. La doble barra fina separa secciones. La doble barra final (fina y gruesa) señala el final de la pieza o de un movimiento: no se inserta arbitrariamente en medio de un compás. No es la misma señal que la doble barra de dos líneas finas.':'A barline separates one measure from the next; it adds no time or rest. A double thin barline separates sections. A final barline (thin and thick) marks the end of a piece or movement: it is not arbitrarily inserted inside a measure. It is different from two thin lines.'}</p>
 <div data-staff-viewport tabIndex={0}><svg data-standard-staff style={staffSize(staffDisplayWidth(800,15))} viewBox="0 0 800 210" className="meter-barline w-full" role="img" aria-label={es?'Cuatro compases con líneas divisorias y doble barra final':'Four measures with barlines and a final barline'}>
 <g stroke="currentColor" opacity=".4">{[75,90,105,120,135].map(y=><line key={y} x1="10" x2="755" y1={y} y2={y}/>)}</g><RhythmHeader left={10} top={75} space={15} meterX={82} meter="4/4"/>
 {[260,420,580,740].map((x,i)=><g key={x}><line x1={x} x2={x} y1="75" y2="135" stroke="currentColor" strokeWidth="2"/><text x={x-75} y="173" textAnchor="middle" fill="currentColor" fontSize="18">{es?'Compás':'Measure'} {i+1}</text></g>)}<line x1="748" x2="748" y1="75" y2="135" stroke="currentColor" strokeWidth="7"/>
 <g fill="none" stroke="currentColor" className="text-primary" strokeWidth="2"><path d="M315 40 L265 69 M266 59 L265 69 L275 67"/><path d="M681 40 L740 69 M730 68 L740 69 L735 59"/></g><g fill="currentColor" fontSize="20" textAnchor="middle"><text x="315" y="28">{es?'Línea divisoria':'Barline'}</text><text x="675" y="28">{es?'Doble barra final':'Final barline'}</text></g></svg></div>
 <div className="grid gap-4 sm:grid-cols-2">{[false,true].map(final=><figure key={String(final)} className="rounded-xl border p-4"><svg viewBox="0 0 180 90" className="meter-barline mx-auto w-full max-w-[180px]" aria-label={final?(es?'Doble barra final':'Final barline'):(es?'Doble barra fina':'Double thin barline')} role="img"><g stroke="currentColor" opacity=".3">{[20,32,44,56,68].map(y=><line key={y} x1="10" x2="170" y1={y} y2={y}/>)}</g><line x1="85" x2="85" y1="20" y2="68" stroke="currentColor" strokeWidth="2"/><line x1="95" x2="95" y1="20" y2="68" stroke="currentColor" strokeWidth={final?6:2}/></svg><figcaption>{final?(es?'Doble barra final: fina y gruesa. Cierra la pieza o movimiento.':'Final barline: thin and thick. Ends the piece or movement.'):(es?'Doble barra: dos líneas finas. Separa secciones; puede aparecer antes del final.':'Double barline: two thin lines. Separates sections; may appear before the ending.')}</figcaption></figure>)}</div><p>{es?'Las barras de repetición se estudiarán en la lección de repeticiones.':'Repeat barlines will be studied in the lesson on repeats.'}</p><style>{`.meter-barline{height:auto!important;max-height:none!important}.meter-barline[viewBox="0 0 180 90"]{width:200px!important;max-width:100%!important}`}</style></div>
}
