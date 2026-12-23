'use client'

import {useEffect, useId, useRef, useState} from 'react'
import {Ear, Maximize, Minimize, Pause, Play, RotateCcw, ZoomIn} from 'lucide-react'
import {useReducedMotion} from 'framer-motion'
import {Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger} from '@/components/ui/dialog'
import course from './ear-training.module.css'
import s from './hearing-journey.module.css'

const folder = '/ear-training/hearing/'
const duration = 16
const stages = [
  {
    name: ['Oído externo', 'Outer ear'],
    detail: ['El pabellón recoge las ondas sonoras del piano. Las ondas avanzan por el conducto auditivo hasta el tímpano.',
      'The outer ear collects sound waves from the piano. The waves travel through the ear canal to the eardrum.'],
    alt: ['Pabellón auricular y conducto auditivo en un corte del oído.', 'Cross section showing the pinna and ear canal.'],
    start: 0, focus: 760,
    signal: ['Las ondas viajan por el aire hasta el tímpano.', 'Sound waves travel through air to the eardrum.'],
  },
  {
    name: ['Oído medio', 'Middle ear'],
    detail: ['El tímpano vibra y mueve tres huesecillos. El martillo, el yunque y el estribo transmiten la vibración al oído interno.',
      'The eardrum vibrates, moving three tiny bones. The malleus, incus and stapes transmit the vibration to the inner ear.'],
    alt: ['Microtomografía del martillo, el yunque y el estribo.', 'Micro-CT of the malleus, incus and stapes.'],
    start: 4, focus: 1190,
    signal: ['Los huesecillos transmiten la vibración.', 'The three tiny bones transmit vibrations.'],
  },
  {
    name: ['Cóclea', 'Cochlea'],
    detail: ['La vibración mueve el líquido de la cóclea, la estructura en espiral. Sus células ciliadas transforman el movimiento en señales eléctricas.',
      'Vibrations move the fluid in the spiral-shaped cochlea. Its hair cells turn movement into electrical signals.'],
    alt: ['Tomografía 3D del oído interno con la cóclea ósea en amarillo.', '3D scan of the inner ear with the bony cochlea in yellow.'],
    start: 8, focus: 1570,
    signal: ['Las células ciliadas convierten el movimiento en señales eléctricas.', 'Hair cells turn movement into electrical signals.'],
  },
  {
    name: ['Cerebro', 'Brain'],
    detail: ['Las señales pasan por el nervio auditivo y otras vías hasta el cerebro. La corteza auditiva, situada en el lóbulo temporal, participa en la percepción del sonido. En rojo se ve el lóbulo completo.',
      'Signals travel along the auditory nerve and other pathways to the brain. The auditory cortex in the temporal lobe helps us perceive sound. Red marks the whole temporal lobe.'],
    alt: ['Vista lateral del cerebro con el lóbulo temporal en rojo.', 'Side view of the brain with the temporal lobe in red.'],
    start: 12, focus: 2360,
    signal: ['El cerebro interpreta las señales nerviosas.', 'The brain interprets the nerve signals.'],
  },
]

function earFile(es:boolean) {
  return folder + (es ? 'ear-es.jpg' : 'ear-en.jpg')
}

// Viewports in original pixels. The two NIH plates have different label positions.
// The cochlea detail isolates the spiral from the adjacent semicircular canals.
function StudyImage({index, es}:{index:number; es:boolean}) {
  const clip = useId()
  const images = [
    [earFile(es),2000,1479,es?'0 254 963 1140':'0 254 925 1140'],
    [folder+'ossicles.jpg',807,746,'0 0 807 746'],
    [folder+'cochlea.png',2224,1576,'146 458 850 955'],
    [folder+'temporal.png',900,900,'0 0 900 900'],
  ] as const
  const [src,w,h,box] = images[index]
  const [x,y,width,height] = box.split(' ').map(Number)
  return <svg role="img" aria-label={stages[index].alt[es?0:1]} viewBox={box}>
    <defs><clipPath id={clip}><rect x={x} y={y} width={width} height={height}/></clipPath></defs>
    <image href={src} width={w} height={h} clipPath={`url(#${clip})`}/>
  </svg>
}

function Piano({pressed}:{pressed:boolean}) {
  const id = useId()
  return <g transform="translate(-482 742)">
    <defs>
      <linearGradient id={id} x2="0" y2="1">
        <stop stopColor="#877764"/><stop offset=".16" stopColor="#fff7ec"/><stop offset="1" stopColor="#f1e6d7"/>
      </linearGradient>
    </defs>
    <rect width="362" height="300" rx="24" fill="#2b2521"/>
    <rect x="12" y="38" width="338" height="14" rx="4" fill="#e87310"/>
    {Array.from({length:7},(_,i)=><g key={i} transform={`translate(${14+i*48} 52)`}>
      <rect width="46" height="228" rx="6" fill="#b9a998"/>
      <rect width="46" height={i===3&&pressed?226:212} rx="6" fill={i===3&&pressed?'#ff9427':`url(#${id})`}/>
    </g>)}
    {[1,2,4,5,6].map(i=><g key={i} transform={`translate(${48*i} 52)`}>
      <rect width="29" height="141" rx="5" fill="#171310"/><rect x="3" width="23" height="130" rx="4" fill="#393432"/>
    </g>)}
  </g>
}

const clamp = (n:number)=>Math.min(1, Math.max(0,n))
const middle = [
  {x:1139,y:830,name:['Tímpano','Eardrum']},
  {x:1134,y:665,name:['Martillo','Malleus']},
  {x:1181,y:691,name:['Yunque','Incus']},
  {x:1278,y:761,name:['Estribo','Stapes']},
]

// The overlays are sequential visual cues, not a trace of the anatomical nerve.
function SoundPath({time,es,reduced}:{time:number;es:boolean;reduced:boolean}) {
  const beat = reduced ? 0 : Math.sin(time * 8)
  const wave = reduced ? .69 : clamp(time/4)
  const shift = es?0:-40
  const nerve = reduced ? .55 : clamp((time-12)/2.5)
  return <svg viewBox="-520 0 3430 1479" aria-hidden="true">
    <image href={earFile(es)} width="2000" height="1479"/>
    <image href={folder+'temporal.png'} x="2070" y="348" width="830" height="830"/>
    <Piano pressed={time<4}/>
    <g fontSize="51" fontWeight="650" textAnchor="middle" fill="#773704">
      <text x="-300" y="1140">Piano</text>
      <text x="2470" y="1250">{es?'Lóbulo temporal':'Temporal lobe'}</text>
    </g>
    <g transform={`translate(${shift} 0)`} fill="none" strokeLinecap="round">
      {time<4 && [0,1,2,3,4].map(i=>{
        const x = -43 + wave*1118 - i*71
        const y = 905 - 83*clamp((x-535)/500)
        const h = x<450 ? 104-i*6 : 46
        const d = `M${x} ${y-h} q${h*.68} ${h} 0 ${h*2}`
        return x+shift < -103 ? null : <g key={i} opacity={1-i*.13}>
          <path d={d} stroke="white" strokeWidth="29"/>
          <path d={d} stroke="#ed7300" strokeWidth="16"/>
        </g>
      })}
      {time>=4 && time<8 && <g stroke="#ff9e18" strokeWidth="15">
        {reduced ? <ellipse cx="1185" cy="760" rx="163" ry="186"/> :
          middle.map(({x,y},i)=>Math.floor(time)===4+i && <g key={i}>
            <circle cx={x} cy={y} r={54+beat*7} stroke="white" strokeWidth="24"/>
            <circle cx={x} cy={y} r={54+beat*7} stroke="#ef7100" fill="#ffb02b" fillOpacity=".23"/>
            <circle cx={x} cy={y} r="10" fill="#ef7100" stroke="none"/>
          </g>)}
      </g>}
      {time>=8 && time<12 && <g>
        <ellipse cx="1580" cy="817" rx={147+beat*9} ry={131+beat*9} stroke="#6435aa" strokeWidth="14" fill="#c2a7ff" fillOpacity=".18"/>
        <path d="M1458 912 C1740 1015 1770 680 1570 716 C1420 741 1480 935 1593 848 C1640 799 1541 760 1550 819"
          pathLength="1" stroke="#fff3bb" strokeWidth="21" strokeDasharray="1" strokeDashoffset={reduced?0:1-clamp((time-8)/3)}/>
      </g>}
      {time>=12 && <g>
        {Array.from({length:8},(_,i)=>{
          const x=1704+nerve*530-i*45
          return x<1690 || x>2110 ? null : <circle key={i} cx={x} cy={729-16*clamp((x-1700)/70)} r="15" fill="#007664" stroke="white" strokeWidth="6"/>
        })}
        <ellipse cx={2424-shift} cy="714" rx={222+beat*8} ry={126+beat*8} opacity={reduced?1:clamp((time-13.5)/.9)}
          stroke="#b74318" strokeWidth="13" fill="#ff8732" fillOpacity=".22"/>
      </g>}
    </g>
  </svg>
}

function Credits({es}:{es:boolean}) {
  const creative = 'https://creativecommons.org/licenses/by-sa/3.0/'
  return <details className={s.sources}>
    <summary>{es?'Fuentes y créditos de las imágenes':'Sources and image credits'}</summary>
    <ul>
      <li><a href={es?'https://www.nidcd.nih.gov/es/espanol/como-oimos':'https://www.nidcd.nih.gov/health/how-do-we-hear'}>NIH/NIDCD · {es?'¿Cómo oímos?':'How Do We Hear?'}</a> · <a href="https://www.nidcd.nih.gov/news/multimedia/medical-illustration-parts-ear">{es?'Lámina del oído · Dominio público':'Ear illustration · Public domain'}</a></li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Middle_Ear_Ossicles.jpg">Middle Ear Ossicles</a> · Mattia Ferrazzini, ETH Zürich · <a href={creative}>CC BY-SA 3.0</a></li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Cochl%C3%A9e.png">Cochlée</a> · José Braga · <a href={creative}>CC BY-SA 3.0</a></li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Temporal_lobe_-_lateral_view.png">Temporal lobe – lateral view</a> · BodyParts3D/Anatomography, © The Database Center for Life Science · <a href="https://creativecommons.org/licenses/by-sa/2.1/jp/">CC BY-SA 2.1 JP</a></li>
      <li><a href="https://www.ncbi.nlm.nih.gov/books/NBK10900/">{es?'Corteza auditiva':'Auditory cortex'} · Neuroscience, NCBI Bookshelf</a></li>
    </ul>
    <small>{es?'LMM muestra detalles ampliados del oído externo y la cóclea. La animación añade guías visuales a las imágenes originales. Cada vista conserva la licencia de su fuente.':'LMM shows enlarged details of the outer ear and cochlea. The animation adds visual guides to the original images. Each view retains its source license.'}</small>
  </details>
}

export function Hearing({es}:{es:boolean}) {
  const [time, setTime] = useState(0)
  const [running,setPlaying] = useState(false)
  const reduced = !!useReducedMotion()
  const track = useRef<HTMLDivElement>(null)
  const journey = useRef<HTMLElement>(null)
  const [expanded,setExpanded] = useState(false)
  const [fullscreenAvailable,setFullscreenAvailable] = useState(false)
  const lang = es?0:1
  const index = Math.min(3,Math.floor(time/4))
  const stage = stages[index]
  const inCanal = time>=2 && index===0
  const ended = time>=duration
  const playing = running && !ended
  function seek(value:number) {
    setPlaying(false)
    setTime(value)
  }
  useEffect(()=>{
    const sync = ()=>setExpanded(document.fullscreenElement===journey.current)
    const frame=requestAnimationFrame(()=>setFullscreenAvailable(!!document.fullscreenEnabled))
    document.addEventListener('fullscreenchange',sync)
    return ()=>{
      cancelAnimationFrame(frame)
      document.removeEventListener('fullscreenchange',sync)
    }
  },[])
  useEffect(()=>{
    if(!playing) return
    let frame = 0
    let previous = performance.now()
    const tick = (now:number)=>{
      const elapsed = now-previous
      if(elapsed>=1000/30) {
        previous=now
        setTime(t=>Math.min(duration,t+elapsed/1000))
      }
      frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
    const pause = ()=>{if(document.hidden)setPlaying(false)}
    document.addEventListener('visibilitychange',pause)
    return ()=>{
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange',pause)
    }
  },[playing])
  useEffect(()=>{
    const el = track.current
    if(!el || !el.scrollTo) return
    const position = index===0 && !inCanal ? 0 : (stage.focus+520)/3430
    el.scrollTo({left:position*el.scrollWidth-el.clientWidth/2,behavior:reduced?'instant':'smooth'})
  },[index,inCanal,stage,reduced,expanded])
  return <details className={course.fold} onToggle={event=>{if(!event.currentTarget.open)setPlaying(false)}}>
    <summary><Ear size={18}/>{es?'¿Cómo viaja el sonido hasta el cerebro?':'How does sound reach the brain?'}</summary>
    <div className={s.content}>
      <div className={s.cards}>
        {stages.map((item,i)=><button type="button" key={item.start} aria-pressed={index===i}
          onClick={()=>seek(item.start+2)}>
          <span aria-hidden="true"><StudyImage index={i} es={es}/></span>
          {i+1} · {item.name[lang]}
        </button>)}
      </div>
      <div className={s.info}>
        <div className={s.explanation} aria-live="polite" aria-atomic="true">
          {stages.map((item,i)=><p key={item.start} aria-hidden={i!==index}>
            <strong>{item.name[lang]}. </strong>{item.detail[lang]}
          </p>)}
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <button type="button" onClick={()=>setPlaying(false)}><ZoomIn size={17}/>{es?'Ampliar imagen':'Enlarge image'}</button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-3xl max-h-[92dvh] overflow-auto">
            <DialogTitle>{stage.name[lang]}</DialogTitle>
            <div className={s.zoom}><StudyImage index={index} es={es}/></div>
            <DialogDescription>{stage.alt[lang]} {stage.detail[lang]}</DialogDescription>
          </DialogContent>
        </Dialog>
      </div>
      <section ref={journey} className={s.journey} aria-label={es?'Animación del recorrido':'Animated journey'}>
        <div className={s.bar}>
          <div><strong>{es?'Del piano al cerebro':'From piano to brain'}</strong>
            <span>{index===1 && !reduced && <b>{middle[Math.floor(time)-4].name[lang]} · </b>}{stage.signal[lang]}</span>
          </div>
          <button type="button" onClick={()=>{
            if(ended)setTime(0)
            if(!playing && !expanded)journey.current?.scrollIntoView?.({block:'center',behavior:reduced?'instant':'smooth'})
            setPlaying(!playing)
          }}>
            {playing?<Pause size={16}/>:ended?<RotateCcw size={16}/>:<Play size={16}/>}
            {playing?(es?'Pausar':'Pause'):ended?(es?'Repetir':'Replay'):time?(es?'Continuar':'Resume'):(es?'Ver animación':'Play animation')}
          </button>
        </div>
        <div className={s.scene} ref={track} tabIndex={0} role="img"
          aria-label={es?'Del piano al oído y al cerebro. Recorrido esquemático a cámara lenta.':'From piano to ear to brain. Slow-motion schematic.'}>
          <SoundPath time={reduced?stage.start+2:time} reduced={reduced} es={es}/>
        </div>
        <div className={s.controls}>
          <button type="button" aria-label={es?'Volver al inicio':'Back to start'} onClick={()=>seek(0)}><RotateCcw size={17}/></button>
          <input type="range" min="0" max={duration} step=".05" value={time}
            aria-label={es?'Recorrido del sonido':'Sound journey'} aria-valuetext={stage.name[lang]}
            onChange={event=>seek(event.currentTarget.valueAsNumber)}/>
          <strong>{index+1} / 4 · {stage.name[lang]}</strong>
          {fullscreenAvailable && <button type="button"
            aria-label={expanded?(es?'Salir de pantalla completa':'Exit fullscreen'):(es?'Pantalla completa':'Fullscreen')}
            onClick={()=>{if(expanded)void document.exitFullscreen()
              else void journey.current?.requestFullscreen().catch(()=>setFullscreenAvailable(false))}}>
            {expanded?<Minimize size={18}/>:<Maximize size={18}/>}
          </button>}
        </div>
      </section>
      <div className={s.foot}>
        {es?'Recorrido simplificado a cámara lenta. Las luces indican la etapa activa.':'Simplified slow-motion journey. Light signals show the current stage.'}
        <a href={earFile(es)} target="_blank" rel="noreferrer">{es?'Ver lámina del NIH en alta resolución':'View high-resolution NIH diagram'}</a>
      </div>
      <Credits es={es}/>
    </div>
  </details>
}
