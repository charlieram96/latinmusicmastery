'use client'

import {useEffect,useRef,useState} from 'react'
import {intervalLabel,intervalStaffY,type IntervalExample} from '@/lib/solfeo/interval-examples'
import {lessonNote} from '@/lib/solfeo/notes'
import {staffDisplayWidth,staffSize} from '@/lib/solfeo/staff-display'
import {RhythmGlyph} from './rhythm-value-symbol'
import {ListenExampleCard} from './listen-example-card'
import {useNoteDemonstration,type DemonstrationSettings} from './use-note-demonstration'
import {useBookTranslation} from './use-book-translation'
import surface from './notation-surface.module.css'

/** The distance is in pitch, not in staff positions. Both endpoints share the Do4 ledger line. */
export function FirstIntervalDiagram({item,settings}:{item:IntervalExample;settings:DemonstrationSettings&{volume?:number}}){
 const {es}=useBookTranslation()
 const player=useNoteDemonstration(settings)
 const frame=useRef<HTMLDivElement>(null)
 const [width,setWidth]=useState(1030)
 useEffect(()=>{
  if(!frame.current||typeof ResizeObserver==='undefined')return
  const observer=new ResizeObserver(([entry])=>setWidth(Math.max(260,Math.floor(entry.contentRect.width))))
  observer.observe(frame.current)
  return ()=>observer.disconnect()
 },[])
 const prime=item.id==='A1'
 const lower=item.lower??'C4'
 const rows=prime?[[lower,item.upper],[item.upper,lower]]:[[lower,item.upper]]
 const steps=rows.flat().map((pitch,index)=>({pitch,frequency:lessonNote(pitch).frequency,beats:4,index}))
 const [error,setError]=useState(false)
 async function listen(index?:number){
  setError(false)
  try{await player.play(index===undefined?steps:[steps[index]],{preview:index!==undefined})}
  catch{setError(true)}
 }
 const left=Math.max(86,Math.round(width*.105)),right=width-Math.max(37,Math.round(width*.05))
 const guide='var(--notation-guide)'
 return <div ref={frame} data-first-interval={item.id} className="mx-auto grid w-full min-w-0 max-w-[1060px] gap-5">
  {rows.map((pitches,row)=>{
   const title=!prime?(es?'Unísono · 0 semitonos':'Unison · 0 semitones'):row===0
    ?(es?'Primera aumentada ascendente · 1 semitono cromático':'Ascending augmented prime · 1 chromatic semitone')
    :(es?'Primera aumentada descendente · 1 semitono cromático':'Descending augmented prime · 1 chromatic semitone')
   const names=pitches.map((p,i)=>row===1&&i===1?(es?'Do♮4':'C♮4'):intervalLabel(p,es))
   return <figure key={row} className="min-w-0">
    <figcaption className="text-[17px] font-bold" style={{color:guide}}>{title}</figcaption>
    <div data-staff-viewport>
     <svg className={surface.surface} data-standard-staff viewBox={'0 0 '+width+' 139'} style={staffSize(staffDisplayWidth(width,12))}
      role="group" aria-label={title+' · '+names.join(' → ')}>
      <style>{"@font-face{font-family:IntervalBravura;src:url('/fonts/notation/bravura.woff2') format('woff2')}"}</style>
      {[32,44,56,68,80].map(y=><line key={y} x1="1" x2={width-3} y1={y} y2={y} stroke="currentColor" opacity=".55"/>)}
      <text x="2" y="68" fontFamily="IntervalBravura" fontSize="48" fill="currentColor" aria-hidden="true">{'\uE050'}</text>
      <g data-final-bar stroke="currentColor">
       <line x1={width-11} x2={width-11} y1="32" y2="80"/>
       <line x1={width-3} x2={width-3} y1="32" y2="80" strokeWidth="4"/>
      </g>
      {pitches.map((pitch,i)=>{
       const x=i===0?left:right,y=80+(intervalStaffY(pitch)-140)*.6
       const index=row*2+i
       const accidental=pitch.includes('#')?'\uE262':row===1&&i===1?'\uE261':''
       return <g key={i} transform={'translate('+x+' '+y+')'} data-pitch={pitch} tabIndex={0} role="button"
        aria-label={(es?'Escuchar ':'Play ')+names[i]+' · '+(i+1)} className="cursor-pointer"
        onClick={()=>void listen(index)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();void listen(index)}}}>
        <rect x="-38" y="-23" width="62" height="46" fill="transparent"/>
        <path d="M-18 0H18" stroke="currentColor" strokeWidth="1.3"/>
        {accidental&&<text x="-28" y="0" textAnchor="middle" fill="currentColor" fontFamily="IntervalBravura" fontSize="48" aria-hidden="true">{accidental}</text>}
        <g style={{color:player.active===index?'var(--notation-accent)':undefined}}>
         <RhythmGlyph index={0} size={48} centerHead/>
        </g>
       </g>
      })}
      <path d={'M'+left+' 106V112H'+right+'V106'} fill="none" stroke={guide} pointerEvents="none"/>
      <text x={(left+right)/2} y="132" fill={guide} fontSize="15" fontWeight="700" textAnchor="middle">{item.semitones} ST</text>
     </svg>
    </div>
   </figure>
  })}
  <p>{prime
   ?(es?'Ambas notas conservan su nombre básico y su posición en el pentagrama, pero su altura cambia un semitono. El sostenido eleva el Do y el becuadro lo devuelve a su altura natural.':'Both notes keep the same letter name and staff position, but their pitch changes by one semitone. The sharp raises C and the natural sign returns it to C natural.')
   :(es?'Ambas notas tienen el mismo nombre y la misma altura. La distancia entre ellas es cero.':'Both notes have the same name and pitch. The distance between them is zero.')}</p>
  <ListenExampleCard playing={player.playing} bpm={player.tempo} onClick={()=>player.playing?player.stop():void listen()}
   detail={player.count?(es?'Cuenta previa ':'Count-in ')+player.count:prime?(es?'Ascendente y descendente':'Ascending and descending'):(es?'Unísono':'Unison')}/>
  {error&&<p role="alert">{es?'No se pudo reproducir el ejemplo. Vuelve a intentarlo.':'Could not play the example. Try again.'}</p>}
 </div>
}
