'use client'

import {useContext,useEffect,useRef,useState} from 'react'
import {Bird,CloudRain,Feather,Hand,Headphones,RotateCcw} from 'lucide-react'
import {BOOK_SOUND_STOP} from '@/lib/solfeo/book-playback'
import {earName,earSteps,shuffled} from '@/lib/solfeo/ear-training'
import {useNoteDemonstration} from './use-note-demonstration'
import {LessonSoundSettings} from './use-live-sound'
import {Button} from '@/components/ui/button'
import {ListenExampleCard} from './listen-example-card'
import {PracticeCompletionButton} from './practice-completion-button'
import {useRoutinePlayback} from './use-routine-playback'
import {EarStaff,noteY} from './ear-model'
import {useTranslation} from '@/components/language-provider'
import s from './ear-studio.module.css'

// Public-domain field recordings, unchanged. Source and time windows in field/README.md.
export const field=[
  {file:'SpottedOwlYOSE',page:'spotted-owl',icon:Feather,title:['Búho moteado','Spotted owl'],key:'D5',
   text:['Hacia el segundo 2, el canto se acerca a Re5 (587 Hz). La altura fluctúa. Compara solo ese instante.','Around second 2, the call approaches D5 (587 Hz). Its pitch fluctuates. Compare just that moment.']},
  {file:'RainDEPO',page:'rain',icon:CloudRain,title:['Lluvia','Rain'],key:'',
   text:['Las gotas se superponen. En esta toma no se distingue una sola altura estable. Escucha cómo contrasta con una tecla sostenida.','Raindrops overlap. This clip has no single steady pitch. Contrast it with a sustained piano key.']},
  {file:'HermitThrushYOSE',page:'hermit-thrush',icon:Bird,title:['Zorzal ermitaño','Hermit thrush'],key:'E7',
   text:['El silbido cambia muy rápido. Hacia 5,2 s destaca una frecuencia cercana a 2640 Hz. Compárala con Mi7 (2637 Hz).','The whistle shifts rapidly. Around 5.2 s a frequency near 2640 Hz stands out. Compare it with E7 (2637 Hz).']},
]
export function FieldGame({done,blind=false}:{done:()=>void;blind?:boolean}){
  const es=useTranslation().locale==='es',lang=es?0:1
  const [index,setIndex]=useState(0)
  const [listened,setListened]=useState(false),[open,setOpen]=useState(false)
  const [error,setError]=useState(false)
  const audio=useRef<HTMLAudioElement>(null)
  const {volume=.6,bpm=100}=useContext(LessonSoundSettings)
  const sound=useNoteDemonstration({bpm,volume,beatsPerBar:2})
  const [sequence]=useState(()=>blind?shuffled(field):field)
  const clip=sequence[index],masked=blind&&!open,Icon=masked?Headphones:clip.icon
  useEffect(()=>{if(audio.current)audio.current.volume=volume},[volume,index])
  useEffect(()=>{
    const element=audio.current
    const pause=()=>element?.pause()
    window.addEventListener(BOOK_SOUND_STOP,pause)
    return()=>{pause();window.removeEventListener(BOOK_SOUND_STOP,pause)}
  },[index])
  return <div className={s.play}>
    <div className={s.scape}><Icon size={62}/><strong>{masked?(es?'Sonido oculto':'Mystery sound'):clip.title[lang]}</strong><small>{index+1} / {field.length}</small></div>
    <p>{masked?(es?'Identifica la fuente y canta una altura si la reconoces.':'Identify the source and sing a pitch if you hear one.'):es?'Escucha la grabación. ¿Puedes sostener una altura con la voz?':'Listen to the recording. Can you sustain a pitch with your voice?'}</p>
    <audio key={index} ref={audio} src={'/ear-training/field/lmm-'+clip.file+'.mp3'} controls preload="metadata"
      onPlay={()=>sound.stop()} onPlaying={()=>setListened(true)} onError={()=>setError(true)}/>
    {error&&<span role="alert">{es?'No se pudo cargar la grabación.':'The recording could not load.'}</span>}
    {!masked&&<a href={'https://www.nps.gov/subjects/sound/sounds-'+clip.page+'.htm'} target="_blank" rel="noreferrer">National Park Service · {clip.page==='rain'?'Devils Postpile':'Yosemite'} ↗</a>}
    {!open?<Button variant="outline" disabled={!listened} onClick={()=>setOpen(true)}>{es?'Descubrir la pista':'Reveal the clue'}</Button>:<>
      <p>{clip.text[lang]}</p>
      <ListenExampleCard playing={sound.playing} title={(es?'Comparar con ':'Compare with ')+earName(clip.key||'D5',es)} detail={'Piano · 2/4 · '+sound.tempo+' BPM'}
        onClick={()=>{if(sound.playing)sound.stop();else{audio.current?.pause();void sound.play(earSteps([clip.key||'D5']),{timbre:'grand'}).catch(()=>setError(true))}}}/>
      <small>{es?'Dos pulsos de preparación':'Two count-in beats'}{sound.count?' · '+(3-sound.count)+' / 2':''}</small>
      <Button onClick={()=>{sound.stop();if(index===field.length-1)done();else{setIndex(i=>i+1);setListened(false);setOpen(false);setError(false)}}}>{index===field.length-1?(es?'Terminar':'Finish'):(es?'Otro sonido':'Next sound')} →</Button>
    </>}
  </div>
}

export function BeatGame({echo,done}:{echo:boolean;done:()=>void}){
  const es=useTranslation().locale==='es'
  const a=useRoutinePlayback(echo?1:0)
  const [taps,record]=useState<number[]>([])
  const target=a.timeline.stages[a.stage]
  const total=a.timeline.duration
  const end=a.position>=total
  const reference=a.timeline.stages[Math.max(0,a.stage)]
  const beat=Math.max(0,Math.floor((a.position-reference.time)*4/reference.duration))
  const marks=a.timeline.events.filter(e=>e.kind==='rhythm').map(e=>e.time+reference.duration)
  const expected=echo?marks:a.timeline.stages.slice(1).flatMap(stage=>[0,1,2,3].map(j=>stage.time+j*stage.duration/4))
  const ready=a.playing&&target&&(echo?(a.stage%5===2||a.stage%5===4):a.stage>0)
  const tap=()=>{if(ready)record(xs=>[...xs,a.position])}
  const summary=end||!a.playing&&a.position>0
  return <div className={s.play}>
    <div className={s.beats} aria-hidden>{[1,2,3,4].map(i=><span key={i} data-lit={a.playing&&beat+1===i&&!target?.silent}>{i}</span>)}</div>
    <strong role="status">{end?(es?'Vuelta completa':'Round complete'):target?.label[es?0:1].replace(/= \d+/,'= '+Math.round(reference.bpm*a.rate))}</strong>
    <button type="button" className={s.pad} data-active={!!ready} onPointerDown={tap} onClick={e=>{if(!e.detail)tap()}}><Hand/>{es?'Toca aquí':'Tap here'} · {taps.length}</button>
    <ListenExampleCard title={es?'Escuchar y marcar':'Listen and tap'} playing={a.playing} onClick={()=>{if(end)record([]);a.toggle()}} detail={'4/4 · '+Math.round(reference.bpm*a.rate)+' BPM'}/>
    <small>{es?'Pulsa el círculo o usa la barra espaciadora con el botón seleccionado.':'Tap the circle or press Space while the button is focused.'}</small>
    {a.error&&<p role="alert">{es?'No se pudo iniciar el audio.':'Could not start audio.'}</p>}
    {summary&&<div className={s.timeline}>
      <small>{es?'Modelo arriba · tus pulsaciones abajo':'Model above · your taps below'}</small>
      {a.timeline.stages.map((stage,i)=>{
        if(!i||stage.time>=a.position||(echo&&i%5!==2&&i%5!==4))return null
        return <div key={i}>{[expected,taps].map((row,j)=><div key={j}>{row.map((v,k)=>v>=stage.time&&v<stage.time+stage.duration?<i key={k} style={{left:100*(v-stage.time)/stage.duration+'%'}}/>:null)}</div>)}</div>
      })}
    </div>}
    <div className={s.actions}><Button variant="outline" onClick={()=>{a.pause();a.seek(0);record([])}}><RotateCcw/>{es?'Reiniciar':'Restart'}</Button>
      <PracticeCompletionButton disabled={!end} onClick={done} reminder={es?'Termina la escucha y marca el pulso.':'Finish listening and keep the pulse.'}>{es?'Terminar':'Finish'}</PracticeCompletionButton>
    </div>
  </div>
}

export function KeyCard({signature}:{signature:number}){
  const es=useTranslation().locale==='es'
  const count=Math.abs(signature)
  const symbol=signature>0?(es?'sostenido':'sharp'):(es?'bemol':'flat')
  const label=count===0?(es?'Sin alteraciones':'No accidentals'):count+' '+symbol+(count===1?'':es&&signature<0?'es':'s')
  const notes=signature>0?['F5','C5','G5','D5','A4','E5','B4']:['B4','E5','A4','D5','G4','C5','F4']
  return <svg className={s.key} viewBox="0 0 260 150" role="img" aria-label={(es?'Armadura · ':'Key signature · ')+label}>
    {[40,56,72,88,104].map(y=><path key={y} d={'M4 '+y+'H256'} stroke="currentColor"/>)}
    <text x="12" y="88">&#xe050;</text>
    {notes.slice(0,Math.abs(signature)).map((p,i)=><text key={p} x={64+i*24} y={noteY(p)}>{signature>0?'\uE262':'\uE260'}</text>)}
  </svg>
}

// Move the staff under a fixed reading line, following the player's audio clock.
export function MovingStaff({pitches,sound}:{pitches:string[];sound:ReturnType<typeof useNoteDemonstration>}){
  const box=useRef<HTMLDivElement>(null)
  const active=sound.active
  const {playing,getElapsed,tempo}=sound
  useEffect(()=>{
    const root=box.current
    if(!root||!playing||matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const svg=root.querySelector('svg')
    if(!svg)return
    let frame=0
    const update=()=>{
      const t=getElapsed()
      if(t!==null){
        const unit=svg.getBoundingClientRect().width/svg.viewBox.baseVal.width
        const step=(svg.viewBox.baseVal.width-126)/pitches.length
        const x=(110+step*(.5+t*tempo/120))*unit
        svg.style.transform='translateX('+(root.clientWidth*.36-x)+'px)'
      }
      frame=requestAnimationFrame(update)
    }
    root.dataset.moving='true'
    if(svg.parentElement)svg.parentElement.scrollLeft=0
    frame=requestAnimationFrame(update)
    return()=>{cancelAnimationFrame(frame);svg.style.transform='';delete root.dataset.moving}
  },[playing,getElapsed,pitches.length,tempo])
  return <div className={s.moving} ref={box}><EarStaff pitches={pitches} active={active===null?[]:[active]} reading/></div>
}
