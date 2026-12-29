'use client'
import {staffDisplayWidth,staffSize} from '@/lib/solfeo/staff-display'
import {useEffect,useRef,useState} from 'react'
import {REFERENCE_PITCH_EVENT} from '@/lib/solfeo/reference-pitch'
import {useTranslation} from '@/components/language-provider'
import {useLearningMode} from '@/components/learning-mode/store'
import {GardenFrame} from '@/components/solfeo-kids/first-garden'
import {KnowledgeChestIcon} from '@/components/solfeo-kids/knowledge-chest-icon'
import {Button} from '@/components/ui/button'
import {Volume2,Square} from 'lucide-react'
import {lessonNote} from '@/lib/solfeo/notes'
import {CLEF_NOTE_JOURNEYS} from '@/lib/solfeo/clef-note-journeys'
import {RegisterPiano} from './octave-reference'
import {RhythmHeader} from './rhythm-staff'
import {useNoteDemonstration,type DemonstrationSettings} from './use-note-demonstration'
import {useBookTranslation} from './use-book-translation'
import chest from '@/components/solfeo-kids/lesson-content-chest.module.css'
import s from './clef-note-journeys.module.css'

export function ClefNoteJourneys({settings,explanation=[]}:{settings:DemonstrationSettings&{volume?:number};explanation?:string[]}){
 const {locale}=useTranslation(),es=locale==='es',kids=useLearningMode()==='kids',{t}=useBookTranslation()
 const demo=useNoteDemonstration({...settings,metronome:false,countInBars:0})
 const [referencePitch,setReferencePitch]=useState<string|null>(null)
 useEffect(()=>{const receive=(event:Event)=>setReferencePitch((event as CustomEvent<string|null>).detail);window.addEventListener(REFERENCE_PITCH_EVENT,receive);return()=>window.removeEventListener(REFERENCE_PITCH_EVENT,receive)},[])
 const [audioError,setAudioError]=useState(false)
 const panels=useRef<(HTMLDetailsElement|null)[]>([])
 const play=(row:number,only?:number)=>{
  const panel=panels.current[row]
  if(only!==undefined&&panel)panel.open=true
  const notes=CLEF_NOTE_JOURNEYS[row].notes.flatMap(([pitch],i)=>only===undefined||i===only?[{pitch,frequency:lessonNote(pitch).frequency,beats:1.5,index:row*10+i}]:[])
  setAudioError(false);void demo.play(notes,{preview:true}).catch(()=>{demo.stop();setAudioError(true)})
 }
 const title=es?'Desde Sol encontramos las otras notas':'Find the other notes from G'
 const detail=es?'Sol4 está en la segunda línea. Desde allí, subimos o bajamos alternando línea y espacio.':'G4 is on the second line. From there, move up or down, alternating lines and spaces.'
 const content=<div className={s.journeys}>
  <p className={s.instruction}>{es?'Toca cualquier nota para escucharla o escucha cada recorrido completo. El aro luminoso señala la nota que está sonando.':'Tap any note to hear it, or listen to a complete journey. The glowing ring shows the note that is sounding.'}</p>
  {CLEF_NOTE_JOURNEYS.map((journey,row)=>{
   const playing=demo.playing&&demo.active!==null&&Math.floor(demo.active/10)===row
   const active=demo.active===null?undefined:journey.notes[demo.active-row*10]
   const pitches=journey.notes.map(([pitch])=>pitch)
   return <section key={row} className={s.card} aria-label={es?journey.es:journey.en}>
    <header><h3><span>{row+1}</span>{es?journey.es:journey.en}</h3></header>
    <div data-staff-viewport className={s.scroll} tabIndex={0} role="region" aria-label={es?'Pentagrama interactivo; desliza horizontalmente si es necesario':'Interactive staff; scroll horizontally if needed'}>
     <svg data-standard-staff style={staffSize(staffDisplayWidth(800,16))} viewBox="0 20 800 165" role="group" aria-label={es?journey.es:journey.en}>
      {[60,76,92,108,124].map(y=><line key={y} x1="20" x2="780" y1={y} y2={y} stroke="currentColor" strokeOpacity=".4" strokeWidth="1.2"/>)}
      {[774,780].map(x=><line key={x} x1={x} x2={x} y1="60" y2="124" stroke="currentColor" strokeWidth={x===780?2:1}/>)}
      <RhythmHeader left={20} top={60} space={16}/>
      {journey.notes.map(([pitch,label,step],i)=>{
       const x=150+i*580/(journey.notes.length-1),y=124-step*8,sounding=demo.active===row*10+i||referencePitch===pitch
       return <g key={pitch} role="button" tabIndex={0} aria-label={`${es?'Escuchar':'Hear'} ${es?label:pitch}`} data-sounding={sounding||undefined} data-reference={pitch==='G4'||undefined} className={s.note} onClick={()=>play(row,i)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();play(row,i)}}}>
        <rect x={x-26} y="30" width="52" height="148" rx="12" fill="transparent"/>
        {step===-2&&<line x1={x-20} x2={x+20} y1={y} y2={y} stroke="currentColor" strokeWidth="1.5"/>}
        <circle className={s.glow} cx={x} cy={y} r="20" fill="none" stroke="currentColor" strokeWidth="2"/>
        <ellipse cx={x} cy={y} rx="10" ry="6.4" fill="none" stroke="currentColor" strokeWidth="2.8"/>
        <text x={x} y="166" textAnchor="middle" fontSize="15" fontWeight={pitch==='G4'?700:500}>{es?label:pitch}</text>
       </g>
      })}
     </svg>
    </div>
    <div className={s.caption}><span>{row===0?(es?'↑ Ascendemos hacia sonidos más agudos.':'↑ Ascend toward higher sounds.'):row===1?(es?'↓ Descendemos hasta Do4, el Do central.':'↓ Descend to C4, middle C.'):(es?'Do4 → Do5: una octava completa.':'C4 → C5: one complete octave.')}</span><strong aria-live="polite">{active?(es?active[1]:active[0]):' '}</strong></div>
    <div className="mt-2 flex justify-center"><Button variant="outline" onClick={()=>playing?demo.stop():play(row)} aria-label={`${playing?(es?'Detener':'Stop'):(es?'Escuchar':'Listen to')} ${es?journey.es:journey.en}`}>{playing?<Square size={16}/>:<Volume2 size={16}/>} {playing?(es?'Detener':'Stop'):(es?'Escuchar recorrido':'Listen to journey')}</Button></div>
    <RegisterPiano es={es} panelRef={panel=>{panels.current[row]=panel}}
     journey={{title:es?journey.es:journey.en,pitches}}
     selected={active?.[0]??pitches[Math.floor(pitches.length/2)]}
     current={active?.[0]??(pitches.some(p=>p===referencePitch)?referencePitch:null)}
     onPlay={note=>{const i=pitches.findIndex(p=>p===note);if(i>=0)play(row,i)}}/>
   </section>
  })}
  <p className={s.instruction}>{es?'Sol4 aparece en naranja como referencia. Las redondas muestran posiciones de altura; aquí no representan un ritmo medido.':'G4 is orange as a reference. The whole-note heads show pitch positions; they do not represent a measured rhythm here.'}</p>
  {audioError&&<p role="alert">{es?'No se pudo iniciar el sonido. Toca la nota para intentarlo otra vez.':'Audio could not start. Tap the note to try again.'}</p>}
 </div>
 const knowledge=explanation.length>0&&<details className={chest.chest}><summary><span className={chest.icon} aria-hidden="true"><KnowledgeChestIcon/></span><span><strong>{es?'El cofre del conocimiento':'The knowledge chest'}</strong><small>{es?'Sol4, Do central y las posiciones del pentagrama.':'G4, middle C and staff positions.'}</small></span></summary><div className={`${chest.contents} ${s.explanation}`}>{explanation.map((text,i)=><p key={i} dangerouslySetInnerHTML={{__html:t(text)}}/>)}</div></details>
 return kids?<div><GardenFrame title={title} detail={detail} mascotMessage={es?'¡Sigue el camino de las notas! Cada paso cambia de línea a espacio o de espacio a línea.':'Follow the notes! Each step moves from a line to a space or from a space to a line.'}>{content}</GardenFrame>{knowledge}</div>:<section className={s.classic}><h2>{title}</h2><p className={s.detail}>{detail}</p>{content}{explanation.length>0&&<details className={s.more}><summary>{es?'Leer la explicación completa':'Read the full explanation'}</summary><div className={s.explanation}>{explanation.map((text,i)=><p key={i} dangerouslySetInnerHTML={{__html:t(text)}}/>)}</div></details>}</section>
}
