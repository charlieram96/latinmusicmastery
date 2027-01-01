'use client'
import Image from 'next/image'
import {useEffect,useEffectEvent,useRef,useState,type CSSProperties,type PointerEvent} from 'react'
import {ArrowLeft,ArrowRight,RotateCcw,Volume2,VolumeX,Star} from 'lucide-react'
import {useTranslation} from '@/components/language-provider'
import {VideoWatermark} from '@/components/playsense-studio/shared/video-watermark'
import {GardenFrame} from './first-garden'
import {useMusicWorld} from './music-world'
import {TravelVehicle,TravelCall} from './travel-sign'
import {storyScenes,welcomeChapters,welcomeConversation} from './welcome-conversation'
import s from './mascot-entrance.module.css'

type EntranceProps={onEnter:()=>void;onMusic:()=>void}
type Point={x:number;y:number}
type OwlDrag=Point & {overDoor:boolean}

// The actors and the door share the stage as their offset parent. Use layout
// coordinates so the pointer translation and the idle sway don't move the goal.
function flightPath(actor:HTMLElement|null,door:HTMLElement,from?:Point){
 if(!actor)return
 const portrait=actor.firstElementChild as HTMLElement|null
 const pivot=portrait?portrait.offsetTop+portrait.offsetHeight/2:actor.offsetHeight/2
 return {
  '--from-x':(from?.x??0)+'px','--from-y':(from?.y??0)+'px',
  '--to-x':door.offsetLeft+door.offsetWidth/2-actor.offsetLeft-actor.offsetWidth/2+'px',
  '--to-y':door.offsetTop+door.offsetWidth*.56-actor.offsetTop-pivot+'px',
  transformOrigin:'50% '+pivot+'px',
 } as CSSProperties
}

export function MascotEntrance(props:EntranceProps){
 const {locale}=useTranslation()
 return <Conversation key={locale} {...props} es={locale==='es'}/>
}
function Conversation({onEnter,onMusic,es}:EntranceProps&{es:boolean}){
 const world=useMusicWorld()
 const stage=useRef<HTMLDivElement>(null)
 const [index,setIndex]=useState(0),[voices,setVoices]=useState(false)
 const [replay,setReplay]=useState(0)
 const [finished,setFinished]=useState(false),[speechError,setSpeechError]=useState(false)
 const [flight,setFlight]=useState<{owl?:CSSProperties;mascot?:CSSProperties}|null>(null)
 const walking=flight!==null
 const [drag,setDrag]=useState<OwlDrag|null>(null)
 const origin=useRef<(Point & {id:number;center:Point})|null>(null)
 const door=useRef<HTMLButtonElement>(null),owl=useRef<HTMLButtonElement>(null),mascot=useRef<HTMLDivElement>(null)
 const speaking=useRef(false),ownedSpeech=useRef(false),entered=useRef(false),suppressClick=useRef(false)
 const line=welcomeConversation[index],text=es?line.es:line.en
 const scene=line.scene
 const portrait=scene==='star'?'esperanza':scene==='tangle'?'tintero':
  scene==='ink'||scene==='paper'?'compositora':null
 const cue=storyScenes[scene]
 const illustrated=scene!=='welcome'&&scene!=='door'
 const dialogue=illustrated&&index>=welcomeConversation.findIndex(turn=>turn.speaker==='owl')
 const previous=()=>{if(walking||index===0)return;setIndex(i=>i-1);setFinished(false);origin.current=null;setDrag(null)}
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
 },[index,voices,finished,walking,text,es,line.speaker,replay])
 // The music updates the parent on every note. It must not restart the flight.
 const arrive=useEffectEvent(()=>{if(!entered.current){entered.current=true;onEnter()}})
 useEffect(()=>{
  if(!walking)return
  const immediate=stage.current?.closest('[data-paused=true]')||window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const timer=setTimeout(()=>arrive(),immediate?50:1800)
  return()=>clearTimeout(timer)
 },[walking])
 const reset=()=>{if(ownedSpeech.current)window.speechSynthesis.cancel();speaking.current=false;setIndex(0);setReplay(r=>r+1);setFinished(false);setFlight(null);setSpeechError(false);origin.current=null;setDrag(null);entered.current=false}
 const enterThroughDoor=(from?:Point)=>{
  const target=door.current
  if(walking||!target)return
  origin.current=null
  setFlight({owl:flightPath(owl.current,target,from),mascot:flightPath(mascot.current,target)})
  setDrag(null)
  onMusic()
 }
 const begin=()=>{if(finished)enterThroughDoor()}
 const pointerDown=(e:PointerEvent<HTMLButtonElement>)=>{
  if(!finished||walking||origin.current||e.button!==0)return
  const r=e.currentTarget.firstElementChild!.getBoundingClientRect()
  origin.current={x:e.clientX,y:e.clientY,id:e.pointerId,center:{x:r.left+r.width/2,y:r.top+r.height/2}}
  suppressClick.current=false
  e.currentTarget.setPointerCapture(e.pointerId)
 }
 const dragPosition=(e:PointerEvent<HTMLButtonElement>)=>{
  const start=origin.current,r=door.current?.getBoundingClientRect()
  if(!start||start.id!==e.pointerId||!r)return null
  const x=e.clientX-start.x,y=e.clientY-start.y
  if(!suppressClick.current&&Math.hypot(x,y)<=6)return null
  suppressClick.current=true
  const inside=(px:number,py:number)=>px>=r.left&&px<=r.right&&py>=r.top&&py<=r.bottom
  return {x,y,overDoor:inside(e.clientX,e.clientY)||inside(start.center.x+x,start.center.y+y)}
 }
 const pointerMove=(e:PointerEvent<HTMLButtonElement>)=>{
  const position=dragPosition(e)
  if(position)setDrag(position)
 }
 const pointerUp=(e:PointerEvent<HTMLButtonElement>)=>{
  if(origin.current?.id!==e.pointerId)return
  const position=dragPosition(e)
  origin.current=null
  if(position?.overDoor)enterThroughDoor(position)
  else setDrag(null)
 }
 const cancelDrag=(e:PointerEvent<HTMLButtonElement>)=>{
  if(origin.current?.id!==e.pointerId)return
  origin.current=null
  setDrag(null)
 }
 return <div className={s.intro}>
 <div className="relative"><GardenFrame presentation="conversation" hideMascot title={welcomeChapters[line.chapter][es?0:1]}
   label={<><Star size={16} fill="currentColor"/>{es?'Tu aventura musical':'Your musical adventure'} · {index+1} / {welcomeConversation.length}</>}>
  <div ref={stage} className={s.stage} data-walking={walking} data-speaker={line.speaker}>
   <div className={s.speech} data-duet={dialogue||undefined} data-illustrated={illustrated||undefined} data-scene={scene} data-speaker={line.speaker} aria-live="polite" aria-atomic="true">
    {scene==='tangle'&&<><InkDrop corner="top"/><InkDrop corner="side"/></>}
    <div className={s.flightRig} aria-hidden="true">
      <svg viewBox="0 0 400 60" className={s.ties} preserveAspectRatio="none">
       <path d="M26 60 200 6 374 60" fill="none" stroke="#53285a" strokeWidth="6"/>
       <path d="M26 60 200 6 374 60" fill="none" stroke="#ffd253" strokeWidth="3"/>
       {[26,374].map(x=><circle key={x} cx={x} cy="60" r="6" fill="#ffb12e" stroke="#392453" strokeWidth="3"/>)}
      </svg>
      <TravelVehicle moduleNumber={world?.number}/>
    </div>
    <div key={`${replay}-${index}`} className={s.bubbleText}>
     {illustrated&&<span className={s.art} aria-hidden="true">
      {portrait?<Image className={s.composer} width={1536} height={1024} sizes="(max-width: 760px) 180px, 270px"
       src={'/solfeo-kids/worlds/corcheita-'+portrait+'.png'}
       alt=""/>:line.speaker==='owl'?<span className={s.listener}/>:<span className={s.sprite}/>}
      {line.speaker==='corcheita'&&<span className={s.shine}/>}
     </span>}
     <div className={s.words}>{line.speaker==='owl'&&<h3>{es?'La lechuza':'Owl'}</h3>}<p>{text}</p></div>
     {dialogue&&<div className={s.partner} data-story-owl="" aria-hidden="true">
      {line.speaker==='owl'?<span className={s.sprite}/>:<span className={s.owlPortrait}/>}
      {scene==='beats'&&<span className={s.pulses}><i/><i/><i/><i/></span>}
     </div>}
    </div>
    <div className={s.dialogueNavigation}>
     {scene==='tangle'?<InkTangle/>:cue&&<TravelCall cue={cue}/>}
     <div className={s.buttons}>
     <button onClick={previous} disabled={index===0||walking}><ArrowLeft size={17} aria-hidden="true"/>{es?'Anterior':'Previous'}</button>
     <button onClick={next} disabled={finished||walking} hidden={finished}>{es?'Continuar':'Continue'}<ArrowRight size={17} aria-hidden="true"/></button>
     {finished&&<button onClick={begin} disabled={walking}>{es?'Entrar al curso →':'Enter the course →'}</button>}
     </div>
    </div>
   </div>
   <div className={s.trail} aria-hidden="true">{['✦','✧','✦','✧','✦'].map((symbol,i)=><i key={i}>{symbol}</i>)}</div>
   {!illustrated&&<div ref={mascot} className={s.mascot} aria-hidden="true" style={{...flight?.mascot,backgroundImage:'url(/solfeo-kids/worlds/'+(finished?21:23)+'.webp)'}}/>}
   {finished&&<button ref={owl} className={s.owl} disabled={walking} data-dragging={!!drag}
     aria-label={es?'Aprendamos juntos: entrar al curso o arrastrar la lechuza hasta la puerta':'Learn together: enter the course or drag Owl to the door'}
     style={drag?{transform:'translate('+drag.x+'px,'+drag.y+'px)'}:flight?.owl}
     onKeyDown={()=>{suppressClick.current=false}} onPointerDown={pointerDown} onPointerMove={pointerMove}
     onPointerUp={pointerUp} onPointerCancel={cancelDrag} onLostPointerCapture={cancelDrag}
     onClick={()=>{if(!suppressClick.current)begin();suppressClick.current=false}}>
     <span className={s.owlPortrait} aria-hidden="true"/>
     <strong>{es?'¡Aprendamos juntos! →':'Let’s learn together! →'}</strong>
   </button>}
   <button ref={door} className={s.door} aria-label={es?'Abrir la puerta del curso':'Open the course door'}
     disabled={walking} data-open={walking||!!drag?.overDoor} onClick={()=>enterThroughDoor()}>
     <span className={s.doorLeaf} aria-hidden="true">
      <span className={s.doorway}><span className={s.light}/></span>
      <span className={s.panel}/>
      <span className={s.trim}/>
     </span>
     <strong>{walking?(es?'¡Vamos!':'Let’s go!'):(es?'Entrar':'Enter')} <ArrowRight size={16}/></strong>
   </button>
  </div>
  <div className={s.storyControls} role="group" aria-label={es?'Controles de la historia':'Story controls'}>
   <button onClick={reset} disabled={walking} title={es?'Reiniciar bienvenida':'Restart welcome'} aria-label={es?'↺ Reiniciar bienvenida':'↺ Restart welcome'}><RotateCcw size={18}/></button>

   <button aria-pressed={voices} disabled={walking} title={voices?(es?'Silenciar voces':'Mute voices'):(es?'Activar voces (opcional)':'Enable voices (optional)')} aria-label={voices?(es?'Silenciar voces':'Mute voices'):(es?'Activar voces':'Enable voices')} onClick={()=>{setSpeechError(false);setVoices(v=>!v)}}>{voices?<Volume2 size={18}/>:<VolumeX size={18}/>}</button>
  </div>
  {speechError&&<p className={s.error} role="status">{es?'La voz no está disponible. Puedes seguir la conversación escrita.':'Voice is unavailable. You can follow the written conversation.'}</p>}
 </GardenFrame><VideoWatermark staticStage/></div>
 <details className={s.sources}><summary>{es?'Para el profe':'For teachers'}</summary><p>{es?'La música organiza los sonidos y los silencios en el tiempo. Escuchen las pausas del ejemplo y observen cómo contribuyen al ritmo de la frase. La notación representa la música por escrito y el solfeo desarrolla la lectura rítmica y la entonación.':'Music organizes sounds and silences in time. Listen to the pauses in the example and notice how they shape the rhythm of the phrase. Notation represents music in writing, and solfege develops rhythmic reading and singing.'}</p></details>
 </div>
}

function InkDrop({corner}:{corner:'top'|'side'}){
 return <svg className={s.drop} data-corner={corner} viewBox="0 0 80 56" aria-hidden="true">
  <path fill="currentColor" d="M36 14Q41 25 55 14Q48 26 63 28Q43 29 49 43Q37 31 27 48Q31 32 12 36Q29 29 16 16Q31 25 30 7Z"/>
  <ellipse cx="37" cy="27" rx="15" ry="11" fill="currentColor"/>
  <path d="M27 26q4-7 10-5" stroke="#9495ff" strokeWidth="2" strokeLinecap="round" fill="none"/>
  {[[9,18,3],[15,10,1.6],[58,8,3],[68,31,2],[56,42,1.6],[23,42,2],[42,49,1]].map(([x,y,r])=><circle key={x} cx={x} cy={y} r={r} fill="currentColor"/>)}
 </svg>
}
function InkTangle(){
 return <div aria-hidden="true" data-ink-tangle="" className={s.tangle}>
  <InkDrop corner="side"/>
  <svg viewBox="0 0 450 92" className={s.inkMusic} fill="currentColor">
   {/* Hand-drawn scraps of a first composition. No score or answer data. */}
   <g fill="none" stroke="currentColor" strokeLinecap="round">
    <path strokeWidth="2.2" d="M9 11 Q12 42 8 83 M439 6 Q436 39 443 80"/>
    {[0,1,2,3,4].map(i=><path key={i} strokeWidth="1.15"
      d={`M10 ${17+i*10} Q65 ${25+i*9} 120 ${40+i*7} M324 ${44+i*7} Q374 ${38+i*9} 439 ${9+i*10}`}/>)}
    <path strokeWidth="1.7" d="M88 20q39-5 41 17t19-3q10-15 6 8t13 2q7-5 3 5t12 7l7-4 2 4 8-2M275 49l6-5 5 7 6-7 5 2q25 24 18-12t35-17"/>
   </g>
   <g data-ink-symbol="" transform="rotate(-25 58 40)">
    <path d="M34 54L33 9Q56 2 82 7L81 48L78 49L79 18Q57 14 36 20L37 54Z"/>
    <ellipse cx="27" cy="55" rx="11" ry="7" transform="rotate(-14 27 55)"/>
    <ellipse cx="72" cy="49" rx="11" ry="7" transform="rotate(-19 72 49)"/>
   </g>
   <g data-ink-symbol="" transform="rotate(20 107 67)">
    <ellipse cx="102" cy="70" rx="10" ry="7" transform="rotate(-27 102 70)"/>
    <path d="M108 68V24Q124 39 137 30Q133 44 111 41V68Z"/>
   </g>
   <g fontFamily="StoryBravura">
    <text data-ink-symbol="" transform="translate(157 61) rotate(-15)" fontSize="37">{'\uE050'}</text>
    <text data-ink-symbol="" transform="translate(217 32) rotate(22)" fontSize="52">{'\uE4E5'}</text>
    <text data-ink-symbol="" transform="translate(252 43) rotate(-21)" fontSize="54">{'\uE062'}</text>
    <text data-ink-symbol="" transform="translate(308 60) rotate(27)" fontSize="44">{'\uE4E6'}</text>
   </g>
   <g data-ink-symbol="" transform="rotate(24 370 42)">
    <path d="M352 16L354 55Q371 57 394 49L392 8H395L398 59Q380 67 352 66L349 16Z"/>
    <ellipse cx="357" cy="16" rx="10" ry="7" transform="rotate(-20 357 16)"/>
    <ellipse cx="401" cy="8" rx="10" ry="7" transform="rotate(-25 401 8)"/>
   </g>
   <g data-ink-symbol="" transform="rotate(-18 417 57)">
    <ellipse cx="415" cy="53" rx="10" ry="6"/><path d="M405 53l3 28h2l-3-28Z"/>
   </g>
  </svg>
 </div>
}
