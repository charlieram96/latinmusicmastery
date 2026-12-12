'use client'
import {useState,useRef,type CSSProperties} from 'react'
import {ArrowLeft,ArrowRight} from 'lucide-react'
import type {ManualPage} from '@/components/solfeo/manual-book-page'
import {useBookTranslation} from '@/components/solfeo/use-book-translation'
import {NeumesDetail} from '@/components/solfeo/neumes-detail'
import {GardenFrame} from './first-garden'
import {KidsCorcheita} from './answer-reaction'
import s from './origin-story.module.css'
import {useNoteDemonstration} from '@/components/solfeo/use-note-demonstration'
import {lessonNote} from '@/lib/solfeo/notes'

export const STORY_CHORDS = [['C4'], ['C4','E4','G4'], ['C4','Eb4','G4']]


// Keep every authored paragraph and its heading, in the classic lesson's order.
export function originStoryScenes(page:ManualPage){
 let heading=''
 return page.blocks.flatMap(block=>{
  if(block.type==='h'){heading=block.text??'';return []}
  if(!block.text)return []
  return [{text:block.text,heading,neumes:block.kind==='neumes'}]
 })
}
const titles=[['La música viaja de oído','Music travels by ear'],['Un recuerdo sobre el pergamino','A memory on parchment'],['Guido y las seis sílabas','Guido and the six syllables'],['Cada época aporta una idea','Each age adds an idea'],['Los nombres que cantamos hoy','The names we sing today'],['Una nota o un acorde','A note or a chord'],['Altura, duración y silencio','Pitch, duration and silence']]
const eras=[['Una escena imaginada de transmisión oral','An imagined scene of oral tradition'],['Europa medieval · neumas sin pentagrama','Medieval Europe · neumes without a staff'],['Italia · siglo XI · recreación de Guido','Italy · 11th century · an imagined Guido'],['Siglo XI → siglo XIII y después','11th century → 13th century and later'],['Nuestra notación actual','Our present-day notation'],['Nuestra notación actual','Our present-day notation'],['Nuestra notación actual','Our present-day notation']]
const descriptions=[['Una persona canta y otras escuchan e imitan. Ondas doradas llevan la melodía de una persona a otra.','One person sings and others listen and imitate. Golden waves carry the melody between people.'],['Un copista escribe con pluma. Pequeños trazos aparecen encima de palabras latinas, sin líneas de pentagrama.','A scribe writes with a quill. Small strokes appear above Latin words without staff lines.'],['Un maestro monástico enseña a dos alumnos. Las seis sílabas del himno se iluminan de abajo hacia arriba.','A monastic teacher teaches two pupils. The hymn’s six syllables light up from low to high.'],['Primero aparecen cuatro líneas para situar alturas. En otro panel, formas posteriores muestran la escritura del ritmo.','First, four lines locate pitches. A separate panel shows later rhythm notation.'],['Escalones de colores relacionan Do, Re, Mi, Fa, Sol, La y Si con C, D, E, F, G, A y B.','Colourful steps connect Do, Re, Mi, Fa, Sol, La and Si with C, D, E, F, G, A and B.'],['Una nota se distingue de tres notas juntas. C y Cm identifican acordes diferentes.','One note is distinguished from three notes together. C and Cm identify different chords.'],['La misma altura puede representarse con distintas figuras. Las barras muestran duraciones relativas y una pausa.','The same pitch can be represented with different note values. Bars show relative durations and a rest.']]
function Person({x,y,robe='#9c594c',monk=false,small=false}:{x:number;y:number;robe?:string;monk?:boolean;small?:boolean}){
 return <g transform={`translate(${x} ${y}) scale(${small?.78:1})`}><g className={s.person}>
  <path d="M-28 40Q0 22 28 40L42 130H-42Z" fill={robe} stroke="#604a3a" strokeWidth="2"/><path d="M-13 47 0 115 14 47M-30 95H30" fill="none" stroke="#ffffff30" strokeWidth="3"/>
  <ellipse cy="12" rx="24" ry="29" fill="#eeb785"/><path d={monk?'M-24 10Q-28-26 0-20Q29-24 24 10L16 2Q0-9-17 2Z':'M-24 14Q-33-25 0-24Q30-24 25 13L14-2Q-4 10-24 14Z'} fill="#684b38"/>{monk&&<ellipse cy="-12" rx="15" ry="7" fill="#eeb785"/>}
  <circle cx="-8" cy="12" r="2.5" fill="#443b36"/><circle cx="8" cy="12" r="2.5" fill="#443b36"/><ellipse className={s.mouth} cy="26" rx="5" ry="3" fill="#8e4140"/>
  <path d="M-25 56 -40 78 -15 89M25 56 41 75 20 85" fill="none" stroke="#eeb785" strokeWidth="11" strokeLinecap="round"/><path d="M-19 131-24 138M19 131 25 138" stroke="#604a3a" strokeWidth="10" strokeLinecap="round"/>
 </g></g>
}
function Hall(){return <g><path d="M0 0H900V310H0Z" fill="#e7cba1"/><path d="M0 260Q400 215 900 260V310H0Z" fill="#bc996b"/>{[90,350,610].map(x=><g key={x}><path d={`M${x} 250V95a75 75 0 0 1 150 0V250`} fill="#819e9a" stroke="#c5a77a" strokeWidth="18"/><path d={`M${x+75} 25V250M${x} 130H${x+150}`} stroke="#d9bd91" strokeWidth="10"/></g>)}<path d="M0 280H900M0 40H900" stroke="#f6e4be" strokeWidth="4"/></g>}
function Manuscript(){return <g transform="translate(360 88)"><path d="M-20-15Q110-35 225-12L245 180Q110 165-5 185Z" fill="#fff0c9" stroke="#ae743b" strokeWidth="3"/><text x="10" y="36" fill="#a64335" fontFamily="Georgia,serif" fontSize="28">Benedictus</text><text x="12" y="90" fill="#795333" fontFamily="Georgia,serif" fontSize="24">es Domine</text><text x="12" y="145" fill="#795333" fontFamily="Georgia,serif" fontSize="24">in saecula</text>{[0,1,2].map(j=><g key={j} transform={`translate(10 ${j*55})`} className={s.ink} style={{'--delay':`${j*.8}s`} as CSSProperties}><path d="m0 2 7-12m18 10q8-15 15-4m20 2 8-11 7 8m20-1 12-10m18 12q10-15 18-4" fill="none" stroke="#765536" strokeWidth="3" strokeLinecap="round"/></g>)}</g>}
function Art({index,es}:{index:number;es:boolean}){
 const sound=useNoteDemonstration({bpm:60,metronome:false,countInBars:0})
 const play=(i:number)=>void sound.play([{pitches:STORY_CHORDS[i],frequencies:STORY_CHORDS[i].map(n=>lessonNote(n).frequency),beats:1.5,index:i}],{preview:true})
 return <svg viewBox="0 0 900 310" role={index===5?"group":"img"} aria-label={descriptions[index]?.[es?0:1]} className={s.art}>
 <title>{titles[index]?.[es?0:1]}</title><desc>{descriptions[index]?.[es?0:1]}</desc>
 {index===0?<><path d="M0 0H900V310H0Z" fill="#b3d8cf"/><circle cx="715" cy="65" r="34" fill="#ffd17b"/><path d="M0 150Q180 40 350 160Q600 40 900 150V310H0Z" fill="#88ac85"/><path d="M0 225Q400 170 900 230V310H0Z" fill="#d7b881"/><path d="M85 215V100L150 52 215 100V215Z" fill="#d7b688"/><path d="M65 104 150 40 235 104Z" fill="#97684a"/><path d="M130 215V160a20 20 0 0 1 40 0V215" fill="#7c6547"/><Person x={310} y={115} robe="#b85e4b"/><Person x={490} y={130} small robe="#528f89"/><Person x={640} y={110} robe="#9d823f"/>{[0,1,2].map(i=><path key={i} className={s.wave} style={{'--delay':`${i*.65}s`} as CSSProperties} d={`M${345+i*75} 126q20-22 40 0q20 22 40 0`} fill="none" stroke="#ffdc85" strokeWidth="5" strokeLinecap="round"/>)}</>:index===1?<><Hall/><Person x={260} y={105} monk robe="#836e50"/><path d="m300 250 340-8 25 30H280Z" fill="#72523d"/><Manuscript/><g className={s.quill}><path d="m615 195 70-118q12 66-70 118" fill="#f8f0d5" stroke="#9e7952" strokeWidth="2"/><path d="m610 210 62-110" stroke="#70503b" strokeWidth="3"/></g><ellipse cx="690" cy="257" rx="20" ry="14" fill="#5d534c"/></>:index===2?<><Hall/><Person x={240} y={100} monk robe="#826648"/><Person x={680} y={130} monk small robe="#a15d4d"/><Person x={770} y={130} monk small robe="#528780"/>{['Ut','Re','Mi','Fa','Sol','La'].map((n,i)=><g key={n} className={s.syllable} style={{'--delay':`${i*.65}s`} as CSSProperties}><rect x={325+i*48} y={215-i*27} width="44" height="36" rx="8" fill="#fff0c9" stroke="#b98240" strokeWidth="2"/><text x={347+i*48} y={240-i*27} textAnchor="middle" fontSize="22" fontWeight="bold" fill="#86502b">{n}</text></g>)}<text x="450" y="285" textAnchor="middle" fill="#553f2f" fontFamily="Georgia,serif" fontSize="19">Ut queant laxis</text></>:index===3?<><Hall/><rect x="170" y="38" width="280" height="226" rx="16" fill="#fff0c9"/><rect x="490" y="38" width="280" height="226" rx="16" fill="#fff0c9"/><text x="310" y="72" textAnchor="middle" fill="#8d4e2e" fontSize="22">XI · {es?'Altura':'Pitch'}</text>{[0,1,2,3].map(i=><path key={i} d={`M195 ${117+i*29}H425`} stroke={i===0?'#b04d3e':'#9e7952'} strokeWidth="3"/>)}<path className={s.trace} d="M215 205 265 176 315 147 365 118" stroke="#497f7b" fill="none" strokeWidth="6" strokeDasharray="8 7"/><text x="630" y="72" textAnchor="middle" fill="#8d4e2e" fontSize="22">XIII →</text><text x="630" y="103" textAnchor="middle" fill="#71513b" fontSize="18">{es?'Escritura del ritmo':'Writing rhythm'}</text>{[0,1,2].map(i=><g key={i} className={s.syllable} style={{'--delay':`${i*.7}s`} as CSSProperties}><path d={`M${530+i*80} 150l12 12-12 12-12-12Z`} fill="#775139"/>{i<2&&<path d={`M${542+i*80} 162V${205-i*15}`} stroke="#775139" strokeWidth="3"/>}</g>)}<text x="630" y="240" textAnchor="middle" fill="#71513b" fontSize="16">{es?'Formas esquemáticas':'Schematic shapes'}</text></>:<><rect width="900" height="310" fill="#f8e6bc"/><path d="M0 270Q450 225 900 270V310H0Z" fill="#c7d9b6"/>{index===4?<>{['Do','Re','Mi','Fa','Sol','La','Si'].map((n,i)=><g key={n} className={s.syllable} style={{'--delay':`${i*.5}s`} as CSSProperties}><rect x={190+i*85} y={170-i*16} width="73" height={98+i*16} rx="12" fill={['#df8e73','#e5b862','#a5bd7b','#74aaa1','#86a9cc','#ae94ca','#d89ab0'][i]}/><text x={226+i*85} y={202-i*16} textAnchor="middle" fill="#3e382f" fontSize="23" fontWeight="bold">{n}</text><text x={226+i*85} y={232-i*16} textAnchor="middle" fill="#3e382f" fontSize="20">{['C','D','E','F','G','A','B'][i]}</text></g>)}</>:index===5?<>{[0,1,2].map(i=><g key={i} role="button" tabIndex={0} className={s.soundCard} data-playing={sound.active===i} aria-label={(es?['Escuchar Do','Escuchar Do mayor: Do, Mi y Sol','Escuchar Do menor: Do, Mi bemol y Sol']:['Play C','Play C major: C, E and G','Play C minor: C, E flat and G'])[i]} onClick={()=>play(i)} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();play(i)}}}><rect x={190+i*210} y="40" width="188" height="225" rx="20" fill="#fff8df" stroke="#c6a264" strokeWidth="2"/><text x={284+i*210} y="80" textAnchor="middle" fill="#87502f" fontSize="25" fontWeight="bold">{i===0?(es?'Nota C':'Note C'):i===1?'C':'Cm'}</text><text x={284+i*210} y="110" textAnchor="middle" fill="#76583e" fontSize="16">{i===0?(es?'Un sonido':'One pitch'):(es?'Acorde':'Chord')}</text>{(i===0?['Do']:i===1?['Do','Mi','Sol']:['Do','Mi♭','Sol']).map((n,j)=><g key={n} className={s.syllable} style={{'--delay':`${j*.4}s`} as CSSProperties}><circle cx={284+i*210} cy={143+j*42} r="18" fill={['#e8ac64','#93bb9c','#b29dce'][j]}/><text x={284+i*210} y={148+j*42} textAnchor="middle" fill="#44372e" fontSize="14">{n}</text></g>)}</g>)}</>:<>{['𝅝','𝅗𝅥','♩','𝄽'].map((n,i)=><g key={i}><text x={240+i*155} y="120" textAnchor="middle" fill="#5e467d" fontSize="65">{n}</text><text x={240+i*155} y="158" textAnchor="middle" fill="#755139" fontSize="18">{i===3?(es?'Silencio':'Rest'):(es?'Misma altura':'Same pitch')}</text><rect x={185+i*155} y="190" width="110" height="22" rx="11" fill="#dfcfb2"/><rect className={s.duration} style={{'--delay':`${i*.5}s`} as CSSProperties} x={185+i*155} y="190" width={[110,55,27.5,27.5][i]} height="22" rx="11" fill={i===3?'#ae9bc5':'#70a59c'}/><text x={240+i*155} y="244" textAnchor="middle" fill="#755139" fontSize="17">{[4,2,1,1][i]} {es?'pulsos':'beats'}</text></g>)}<text x="480" y="284" textAnchor="middle" fill="#755139" fontSize="15">{es?'Ejemplo: la negra vale un pulso':'Example: a quarter note equals one beat'}</text></>}</>}
 </svg>
}
export function OriginStory({page}:{page:ManualPage}){
 const {es,t}=useBookTranslation(),scenes=originStoryScenes(page)
 const [index,setIndex]=useState(0)
 const readingRef=useRef<HTMLDivElement>(null)
 const move=(delta:number)=>{setIndex(i=>i+delta);readingRef.current?.scrollIntoView?.({block:'center',behavior:'instant'})}
 const scene=scenes[Math.min(index,scenes.length-1)]
 if(!scene)return null
 return <GardenFrame hideMascot title={es?'La historia de las notas':'The story of notes'} detail={es?'Lee, mira y viaja con Corcheíta. Tú decides cuándo seguir.':'Read, watch and travel with Corcheita. You decide when to continue.'}>
  <div className={s.story}>
   <div className={s.reading} ref={readingRef}>
    <div className={s.chapter}><span>{es?'RELATO ILUSTRADO':'ILLUSTRATED STORY'}</span><span>{index+1} / {scenes.length}</span></div>
    <div className={s.text} tabIndex={0} role="region" aria-label={es?'Párrafo de la historia':'Story paragraph'} key={index} aria-live="polite">
     <h3>{titles[index]?.[es?0:1]??t(page.title)}</h3>
     {scene.heading&&<h4>{t(scene.heading)}</h4>}
     <p dangerouslySetInnerHTML={{__html:t(scene.text)}}/>
     {scene.neumes&&<NeumesDetail/>}
    </div>
   </div>
   <div className={s.stage}>
    <div className={s.era}>{eras[index]?.[es?0:1]}</div>
    <Art key={index} index={index} es={es}/>
    <div className={s.guide}><KidsCorcheita/><span>Corcheíta</span></div>
    <p className={s.caption}>{index===5?(es?'Toca cada cuadro para escuchar la nota o el acorde.':'Tap each card to hear the note or chord.'):(es?'Ilustración didáctica recreada':'Recreated teaching illustration')}</p>
   </div>
   <nav className={s.controls} aria-label={es?'Escenas de la historia':'Story scenes'}><button disabled={index===0} onClick={()=>move(-1)}><ArrowLeft size={18}/>{es?'Anterior':'Previous'}</button><span>{index===scenes.length-1?(es?'¡Historia completa!':'Story complete!'):(es?'Explora a tu ritmo':'Explore at your pace')}</span><button disabled={index===scenes.length-1} onClick={()=>move(1)}>{es?'Continuar':'Continue'}<ArrowRight size={18}/></button></nav>
  </div>
 </GardenFrame>
}
