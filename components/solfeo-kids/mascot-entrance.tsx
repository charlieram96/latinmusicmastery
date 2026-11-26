'use client'
import {useEffect,useRef,useState,type PointerEvent} from 'react'
import {ArrowLeft,ArrowRight,RotateCcw,Volume2,VolumeX} from 'lucide-react'
import {useTranslation} from '@/components/language-provider'
import {VideoWatermark} from '@/components/playsense-studio/shared/video-watermark'
import {GardenFrame} from './first-garden'
import {KidsCorcheita} from './answer-reaction'
import {welcomeChapters,welcomeConversation} from './welcome-conversation'
import s from './mascot-entrance.module.css'

export function MascotEntrance({onEnter,onMusic}:{onEnter:()=>void;onMusic:()=>void}){
 const {locale}=useTranslation(),es=locale==='es'
 const [index,setIndex]=useState(0),[voices,setVoices]=useState(false)
 const [replay,setReplay]=useState(0)
 const [finished,setFinished]=useState(false),[walking,setWalking]=useState(false),[speechError,setSpeechError]=useState(false)
 const [drag,setDrag]=useState<{x:number;y:number}|null>(null)
 const origin=useRef<{x:number;y:number}|null>(null),door=useRef<HTMLButtonElement>(null)
 const speaking=useRef(false),ownedSpeech=useRef(false),entered=useRef(false),suppressClick=useRef(false)
 const line=welcomeConversation[index],text=es?line.es:line.en
 useEffect(()=>{setIndex(0);setFinished(false)},[locale])
 const previous=()=>{if(walking||index===0)return;setIndex(i=>i-1);setFinished(false);setDrag(null)}
 const next=()=>{if(walking||finished)return;const nextIndex=Math.min(index+1,welcomeConversation.length-1);setIndex(nextIndex);setFinished(nextIndex===welcomeConversation.length-1)}
 useEffect(()=>{
  if(!voices||finished||walking||!('speechSynthesis' in window))return
  const synth=window.speechSynthesis,utterance=new SpeechSynthesisUtterance(text)
  const available=synth.getVoices().filter(v=>v.lang.toLowerCase().startsWith(es?'es':'en'))
  utterance.voice=available[line.speaker==='owl'?1:0]??available[0]??null
  utterance.lang=es?'es-ES':'en-US';utterance.rate=.9;utterance.pitch=line.speaker==='owl'?.95:1.15
  let active=true;speaking.current=true;ownedSpeech.current=true
  utterance.onend=()=>{if(active)speaking.current=false}
  utterance.onerror=()=>{if(active){speaking.current=false;setSpeechError(true)}}
  synth.speak(utterance)
  return()=>{active=false;speaking.current=false;if(ownedSpeech.current)synth.cancel();ownedSpeech.current=false}
 },[index,voices,locale,finished,walking,text,es,line.speaker,replay])
 useEffect(()=>{
  if(!walking)return
  const timer=setTimeout(()=>{if(!entered.current){entered.current=true;onEnter()}},window.matchMedia('(prefers-reduced-motion: reduce)').matches?50:1800)
  return()=>clearTimeout(timer)
 },[walking,onEnter])
 const reset=()=>{if(ownedSpeech.current)window.speechSynthesis.cancel();speaking.current=false;setIndex(0);setReplay(r=>r+1);setFinished(false);setWalking(false);setSpeechError(false);setDrag(null);entered.current=false}
 const enterThroughDoor=()=>{if(walking)return;setDrag(null);setWalking(true);onMusic()}
 const begin=()=>{if(finished)enterThroughDoor()}
 const pointerDown=(e:PointerEvent<HTMLButtonElement>)=>{if(!finished||walking)return;origin.current={x:e.clientX,y:e.clientY};suppressClick.current=false;e.currentTarget.setPointerCapture(e.pointerId)}
 const pointerMove=(e:PointerEvent<HTMLButtonElement>)=>{if(!origin.current)return;const offset={x:e.clientX-origin.current.x,y:e.clientY-origin.current.y};if(Math.hypot(offset.x,offset.y)>6)suppressClick.current=true;setDrag(offset)}
 const pointerUp=(e:PointerEvent<HTMLButtonElement>)=>{if(!origin.current)return;origin.current=null;setDrag(null);const r=door.current?.getBoundingClientRect();if(r&&suppressClick.current&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)begin()}
 return <div className={s.intro}>
 <div className="relative"><GardenFrame hideMascot title={welcomeChapters[line.chapter][es?0:1]} label={es?'TU AVENTURA MUSICAL EMPIEZA AQUÍ':'YOUR MUSICAL ADVENTURE STARTS HERE'} detail={es?'¡Bienvenido a tu curso de Solfeo Aplicado!':'Welcome to your Applied Solfege course!'}>
  <div className={`${s.stage} ${s.movieStage}`} data-walking={walking} data-speaker={line.speaker} data-movie={index===1?'1':index===2?'2':'3'}>
   <div className={s.speech} data-speaker={line.speaker} aria-live="polite" aria-atomic="true"><div key={`${replay}-${index}`} className={s.bubbleText}><h3>{line.speaker==='owl'?(es?'La lechuza':'Owl'):'Corcheíta'}</h3><p>{text}</p></div><div className={s.dialogueNavigation}><button className={s.nextLine} onClick={previous} disabled={index===0||walking}><ArrowLeft size={17} aria-hidden="true"/>{es?'Anterior':'Previous'}</button><button className={s.nextLine} onClick={next} disabled={finished||walking}>{es?'Continuar':'Continue'}<ArrowRight size={17} aria-hidden="true"/></button></div></div>
   <div className={s.decor} aria-hidden="true">♪<span>✦</span>♫<span>✧</span></div>
   <div className={s.tangled} aria-hidden="true">{[0,1,2,3,4].map(i=><i key={i}/>)}{['♪','𝄽','♫','𝄾','♪'].map((note,i)=><b key={i} style={{'--piece':i} as import('react').CSSProperties}>{note}</b>)}</div>
   <div className={s.trail} aria-hidden="true"/>
   <div className={s.mascot}><KidsCorcheita sad={index===2} lookingUp={line.speaker==='owl'}/></div>
   {index>=3&&<button className={`${s.owl} ${s.owlActor}`} disabled={!finished||walking} aria-label={es?'Aprendamos juntos: entrar al curso o arrastrar la lechuza hasta la puerta':'Learn together: enter the course or drag Owl to the door'} style={drag?{transform:`translate(${drag.x}px,${drag.y}px)`,animation:'none'}:undefined} onKeyDown={()=>{suppressClick.current=false}} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={()=>{origin.current=null;setDrag(null)}} onClick={()=>{if(!suppressClick.current)begin();suppressClick.current=false}}><span className={s.owlPortrait} aria-hidden="true"><span className={s.owlFacing}>🦉</span><span>🎓</span></span><strong>{finished?(es?'¡Aprendamos juntos! →':'Let’s learn together! →'):(es?'La lechuza':'Owl')}</strong></button>}
   <button ref={door} className={s.door} aria-label={es?'Abrir la puerta del curso':'Open the course door'} disabled={walking} onClick={enterThroughDoor}><span className={s.doorLeaf}><b aria-hidden="true">♪</b><i/></span><strong><span className={s.doorRest}>{walking?(es?'¡Vamos!':'Let’s go!'):finished?(es?'Entrar':'Enter'):(es?'La puerta':'The door')}</span>{!walking&&!finished&&<span className={s.doorHover}>{es?'Entrar':'Enter'}</span>}</strong></button>
  </div>
  <div className={s.entryActions}>{finished&&<><button onClick={begin} disabled={walking}>{es?'Entrar al curso →':'Enter the course →'}</button><p>{es?'Toca la puerta o lleva a la lechuza hasta ella.':'Tap the door or bring Owl to it.'}</p></>}</div>
  <div className={s.storyControls} role="group" aria-label={es?'Controles de la historia':'Story controls'}>
   <button onClick={reset} disabled={walking} title={es?'Reiniciar bienvenida':'Restart welcome'} aria-label={es?'↺ Reiniciar bienvenida':'↺ Restart welcome'}><RotateCcw size={18}/></button>

   <button aria-pressed={voices} disabled={walking} title={voices?(es?'Silenciar voces':'Mute voices'):(es?'Activar voces (opcional)':'Enable voices (optional)')} aria-label={voices?(es?'Silenciar voces':'Mute voices'):(es?'Activar voces':'Enable voices')} onClick={()=>{setSpeechError(false);setVoices(v=>!v)}}>{voices?<Volume2 size={18}/>:<VolumeX size={18}/>}</button>
  </div>
  {speechError&&<p role="status">{es?'La voz no está disponible. Puedes seguir la conversación escrita.':'Voice is unavailable. You can follow the written conversation.'}</p>}
 </GardenFrame><VideoWatermark staticStage/></div>
 <details className={s.sources}><summary>{es?'Para el profe: concepto y fuentes':'For teachers: concept and sources'}</summary><p>{es?'Definición adaptada para esta introducción, no cita literal ni definición universal única. Larousse describe la producción y combinación de sonidos y su organización temporal; la RAE destaca su dimensión expresiva. Las pausas del ejemplo muestran cómo el silencio participa en esa organización. La notación representa la música por escrito; el solfeo trabaja su lectura rítmica y entonada.':'This introduction uses an adapted definition, not a direct quotation or a single universal definition. Larousse describes producing, combining and organising sounds in time; the RAE highlights expression. Our example demonstrates how rests participate in that organisation. Notation represents music in writing; solfege develops rhythmic reading and singing.'}</p><ul><li><a href="https://www.larousse.fr/encyclopedie/divers/musique/187823" target="_blank" rel="noreferrer">Larousse — Musique</a></li><li><a href="https://www.larousse.fr/encyclopedie/musdico/son/170154" target="_blank" rel="noreferrer">Dictionnaire de la musique — Son</a></li><li><a href="https://dle.rae.es/música" target="_blank" rel="noreferrer">RAE — Música</a></li><li><a href="https://dle.rae.es/solfear" target="_blank" rel="noreferrer">RAE — Solfear</a></li></ul></details>
 </div>
}
