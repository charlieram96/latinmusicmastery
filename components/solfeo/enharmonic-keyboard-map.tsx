'use client'
import {modelTypography} from './model-typography'
import {useState,type ReactNode} from 'react'
import {lessonNote} from '@/lib/solfeo/notes'
import {notationInk} from '@/lib/solfeo/notation-ink'
import {useBookTranslation} from './use-book-translation'
import {useNoteDemonstration,type DemonstrationSettings} from './use-note-demonstration'
import {Button} from '@/components/ui/button'
import s from './enharmonic-keyboard-map.module.css'
type MapNote={pitch:string;x:number;y:number;dur:number}
const whites=['C4','D4','E4','F4','G4','A4','B4','C5']
const blacks=[['C#4',0],['D#4',1],['F#4',3],['G#4',4],['A#4',5]] as const
const names:Record<string,string>={C:'Do',D:'Re',E:'Mi',F:'Fa',G:'Sol',A:'La',B:'Si'}
export function EnharmonicKeyboardMap({vector,settings,prose}:{vector:{svg:string;notes:MapNote[];descending?:boolean};settings:DemonstrationSettings&{volume?:number};prose?:ReactNode}){
 const {es,svg:translateSvg}=useBookTranslation()
 const demo=useNoteDemonstration(settings)
 const [picked,setPicked]=useState(vector.descending?'C5':'C4'),[audition,setAudition]=useState<string|null>(null),[error,setError]=useState(false)
 const current=demo.active!==null?(audition??vector.notes[demo.active]?.pitch??picked):picked
 const midi=lessonNote(current).midi,playing=demo.active!==null
 const label=(p:string)=>(es?names[p[0]]:p[0])+p.slice(1).replace('##','𝄪').replace('bb','𝄫').replace('#','♯').replace('b','♭')
 const naturalIndex=whites.findIndex(p=>lessonNote(p).midi===midi)
 const keyX=naturalIndex>=0?127+naturalIndex*58:null
 async function playNote(pitch:string,index:number){setPicked(pitch);setAudition(pitch);setError(false);try{await demo.play([{pitch,frequency:lessonNote(pitch).frequency,beats:1,index}],{preview:true})}catch{setError(true)}}
 async function playRow(row:number){setAudition(null);setError(false);try{await demo.play(vector.notes.slice(row*8,row*8+8).map((n,i)=>({pitch:n.pitch,frequency:lessonNote(n.pitch).frequency,beats:1,index:row*8+i})))}catch{setError(true)}}
 return <section className={s.root} aria-label={es?(vector.descending?'Equivalencias descendentes':'Equivalencias ascendentes'):(vector.descending?'Descending equivalents':'Ascending equivalents')}>
 {prose}
 <p className={s.hint}>{es?'Toca una nota o su nombre: se iluminan sus tres escrituras equivalentes y la tecla que comparten. Usa las teclas blancas de Do mayor.':'Tap a note or its name: its three equivalent spellings and their shared key light up. Use the white keys of C major.'}</p>
 <div className={s.controls}>{[0,1,2].map((r)=><Button key={r} variant="outline" onClick={()=>void playRow(r)}>{es?['Escuchar naturales','Escuchar sostenidos','Escuchar bemoles'][r]:['Play naturals','Play sharps','Play flats'][r]}</Button>)}{demo.playing&&<Button onClick={demo.stop}>{es?'Detener':'Stop'}</Button>}<span role="status">{demo.count?`${es?'Cuenta previa':'Count-in'}: ${demo.count}`:''}</span></div>
 <div className={s.scroll} role="region" tabIndex={0} aria-label={es?'Pentagramas y piano; desliza para ver todo':'Staves and piano; scroll to see all'}>
 <svg ref={modelTypography.ref} viewBox="0 0 595.28 510" className={[s.board,modelTypography.className].join(" ")} role="group" aria-label={es?'Tres escrituras y un teclado':'Three spellings and one keyboard'}>
 <g dangerouslySetInnerHTML={{__html:notationInk(translateSvg(vector.svg))}}/>
 {whites.map((p,i)=><g key={p} role="button" tabIndex={0} aria-label={`${es?'Tecla':'Key'} ${label(p)}`} onClick={()=>void playNote(p,0)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();void playNote(p,0)}}}><rect x={98+i*58} y="55" width="58" height="95" rx="2" fill={lessonNote(p).midi===midi?(playing?'#f6a83d':'#f6d49b'):'#fffaf1'} stroke="#555963" strokeWidth=".9"/><text x={127+i*58} y="138" textAnchor="middle" fill="#252730" fontSize="10" fontWeight="700">{label(p)}</text></g>)}
 {blacks.map(([p,i])=><g key={p} aria-hidden="true"><rect x={98+(i+1)*58-17} y="55" width="34" height="60" rx="2" fill="#191c22" stroke="#555963" strokeWidth=".9"/><rect x={98+(i+1)*58-13} y="58" width="26" height="4" rx="1.5" fill="#393e49"/></g>)}
 {vector.notes.map((n,i)=>{const selected=lessonNote(n.pitch).midi===midi,row=Math.floor(i/8),baseline=[240,350,460][row];return <g key={i} role="button" tabIndex={0} aria-label={`${es?'Escuchar':'Play'} ${label(n.pitch)}`} onClick={()=>void playNote(n.pitch,i)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();void playNote(n.pitch,i)}}} data-active={selected}><rect x={n.x-22} y={Math.min(n.y-16,baseline-25)} width="44" height={baseline+38-Math.min(n.y-16,baseline-25)} rx="4" fill={selected?'#f28c1825':'transparent'}/>{selected&&<circle cx={n.x} cy={n.y} r="11" fill="none" stroke="#f28c18" strokeWidth="1.4"/>}</g>})}
 </svg></div>
 <p className={s.equivalent} role="status">{keyX!==null?vector.notes.filter(n=>lessonNote(n.pitch).midi===midi).map(n=>label(n.pitch)).join(' = '):label(current)}{keyX!==null?(es?' · misma tecla, mismo sonido':' · same key, same pitch'):''}</p>
 {error&&<p role="alert">{es?'No se pudo iniciar el sonido. Inténtalo de nuevo.':'Could not start sound. Please try again.'}</p>}
 </section>
}
