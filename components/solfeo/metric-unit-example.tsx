'use client'
import {modelTypography} from './model-typography'
import {staffDisplayWidth,staffSize} from '@/lib/solfeo/staff-display'
import {useId} from 'react'
import surface from './notation-surface.module.css'
import {RhythmGlyph} from './rhythm-value-symbol'
import {TREBLE_CLEF_PATH} from './treble-clef-path'
import {useBookTranslation} from './use-book-translation'
import {useNoteDemonstration,type DemonstrationSettings} from './use-note-demonstration'
import {ListenExampleCard} from './listen-example-card'
import {lessonNote} from '@/lib/solfeo/notes'
type Note={x:number;index:number;beats:number;dot?:boolean}
export function MetricUnitExample({kind,settings}:{kind:string;settings:DemonstrationSettings}){
 const dotted=kind==='dots',unit=kind==='measure'?0:kind==='beat'?1:2
 const examples:Note[][]=dotted?[[{x:190,index:1,beats:3,dot:true},{x:390,index:2,beats:1}],[{x:150,index:1,beats:2},{x:310,index:2,beats:1.5,dot:true},{x:440,index:3,beats:.5}]]:[Array.from({length:[1,4,8][unit]},(_,i)=>({x:unit===0?290:120+i*(350/([1,4,8][unit]-1)),index:[0,2,3][unit],beats:[4,1,.5][unit]}))]
 return <div className="my-5 space-y-5" data-metric-unit={kind}>{examples.map((notes,row)=><MetricUnitFigure key={row} kind={kind} settings={settings} notes={notes} row={row}/>)}</div>
}
function MetricUnitFigure({kind,settings,notes,row}:{kind:string;settings:DemonstrationSettings;notes:Note[];row:number}){
 const {es}=useBookTranslation(),demo=useNoteDemonstration({...settings,bpm:60,metronome:true,countInBars:1,beatsPerBar:4}),id=useId().replaceAll(':','')
 const dotted=kind==='dots',unit=kind==='measure'?0:kind==='beat'?1:2
 const caption=dotted?'':es?['Unidad de compás','Unidad de tiempo','Unidad de subdivisión'][unit]:['Measure unit','Beat unit','Beat-division unit'][unit]
 return <figure className="mx-auto w-full max-w-3xl rounded-xl border bg-background/50 p-3">
 <div data-staff-viewport tabIndex={0}><svg {...modelTypography} data-standard-staff viewBox={`0 0 540 ${dotted?181:140}`} style={staffSize(staffDisplayWidth(540,10),'none')} role="group" aria-label={dotted?(es?`Puntillo: ejemplo ${row+1}`:`Dot: example ${row+1}`):caption}>
 <defs><marker id={`${id}-${row}`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L8 4 L0 8" fill="var(--notation-accent)"/></marker></defs>
 <g stroke="currentColor" opacity=".45">{[55,65,75,85,95].map(y=><line key={y} x1="10" x2="515" y1={y} y2={y}/>)}</g>
 <path d={TREBLE_CLEF_PATH} transform="translate(-61 8.2) scale(.32)" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round"/>
 <g fill="currentColor" fontFamily="serif" fontSize="26" fontWeight="bold" textAnchor="middle"><text x="58" y="75">4</text><text x="58" y="95">4</text></g>
 {notes.map((n,i)=><g key={i} role="button" tabIndex={0} aria-label={`${es?'Escuchar':'Listen'} ${n.beats} ${es?'tiempos':'beats'}`} style={{cursor:'pointer',color:demo.active===row*10+i?'#f58215':undefined}} onClick={()=>void demo.play([{frequency:lessonNote('G4').frequency,beats:n.beats,index:row*10+i}],{preview:true})} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();void demo.play([{frequency:lessonNote('G4').frequency,beats:n.beats,index:row*10+i}],{preview:true})}}}>
 <rect x={n.x-16} y="38" width="42" height="62" fill="transparent"/><RhythmGlyph index={n.index} x={n.x} y={85} size={32} centerHead/>{n.dot&&<circle cx={n.x+16} cy="80" r="2.4" fill="currentColor"/>}
 </g>)}
 <g stroke="currentColor"><line x1="510" x2="510" y1="55" y2="95"/><line x1="516" x2="516" y1="55" y2="95" strokeWidth="3"/></g>
 {!dotted&&<text x="270" y="125" textAnchor="middle" fill="currentColor" data-model-text="title">{caption}</text>}
 {dotted&&<g className={surface.annotation} textAnchor="middle">
  {notes.map((n,i)=>{
   // Give the dot its own column. All leaders end above the line of text.
   const x=(row===0?[128,412]:[78,217,467])[i]
   const dotX=row===0?270:342
   const label=es
    ? n.index===1?'Blanca: 2 tiempos':n.index===2?'Negra: 1 tiempo':'Corchea: ½ tiempo'
    : n.index===1?'Half: 2 beats':n.index===2?'Quarter: 1 beat':'Eighth: ½ beat'
   return <g key={i}>
    <path d={`M${x} 119 L${n.x-4} 91`} stroke="currentColor" fill="none" markerEnd={`url(#${id}-${row})`}/>
    <text x={x} y="135">{label}</text>
    {n.dot&&<>
     <path d={`M${dotX} 119 L${n.x+18} 85`} stroke="currentColor" fill="none" markerEnd={`url(#${id}-${row})`}/>
     <text x={dotX} y="135">{es?'Puntillo: ':'Dot: '}{n.index===1?'1':'½'} {es?'tiempo':'beat'}</text>
    </>}
   </g>
  })}
  <text x="270" y="168" data-model-text="summary">{row===0?(es?'Blanca con puntillo: 3 tiempos + negra: 1 = 4 tiempos':'Dotted half: 3 beats + quarter: 1 = 4 beats'):(es?'2 + 1 + ½ + ½ = 4 tiempos':'2 + 1 + ½ + ½ = 4 beats')}</text>
 </g>}
 </svg></div>
 <figcaption className="mt-3 flex flex-col items-center gap-2">
 <ListenExampleCard bpm={demo.tempo} playing={demo.playing} onClick={()=>demo.playing?demo.stop():void demo.play(notes.map((n,i)=>({frequency:lessonNote('G4').frequency,beats:n.beats,index:row*10+i})),{minimumBeats:4})} detail={es?'Negra = 60 · Metrónomo durante todo el ejemplo · 4 tiempos de preparación':'Quarter = 60 · Metronome throughout · 4-beat count-in'}/>
 <span className="min-h-5 text-sm text-muted-foreground" aria-live="polite">{demo.playing?(demo.count?(es?`Preparación: ${demo.count}`:`Count-in: ${demo.count}`):(es?`Tiempo ${demo.beatNumber} de 4`:`Beat ${demo.beatNumber} of 4`)):''}</span>
 </figcaption></figure>
}
