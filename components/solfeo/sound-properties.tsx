'use client'
import {useState,type CSSProperties} from 'react'
import {Volume2, VolumeX, Clock3, ArrowUpDown, Play, Square} from 'lucide-react'
import {useTranslation} from '@/components/language-provider'
import {useLearningMode} from '@/components/learning-mode/store'
import {C_MAJOR_OCTAVE} from '@/lib/solfeo/notes'
import {useNoteDemonstration,type DemonstrationSettings} from './use-note-demonstration'
import s from './sound-properties.module.css'

export function SoundProperties({settings}:{settings?:DemonstrationSettings&{volume?:number}}){
 const {locale}=useTranslation(),es=locale==='es',kids=useLearningMode()==='kids'
 const demo=useNoteDemonstration({...settings,bpm:60,metronome:false,countInBars:0})
 const [run,setRun]=useState(0),[error,setError]=useState(false)
 const t=(a:string,b:string)=>es?a:b
 async function play(index:number){
  setRun(v=>v+1);setError(false)
  // Preview playback has no clicks. The path ends with the audible tone's envelope.
  const seconds=index===2?1.2:2.4
  try{await demo.play([{frequency:index===4?undefined:C_MAJOR_OCTAVE[index===1?7:0].frequency,beats:index===4?seconds:seconds/.92,index}],{preview:true})}catch{setError(true)}
 }
 return <div className={s.root} data-kids={kids} data-sound-properties>
  <section className={s.panel}>
   <h4>{kids&&<ArrowUpDown aria-hidden/>}{t('Altura: grave y agudo','Pitch: low and high')}</h4>
   <p>{t('La altura nos dice si un sonido es grave o agudo. Toca los círculos y escucha.','Pitch tells us whether a sound is low or high. Tap the circles and listen.')}</p>
   <div className={s.pitch}>
    {kids&&<span className={s.stairs} aria-hidden>{[0,1,2,3,4].map(n=><i key={n}/>)}</span>}
    {[0,1].map(i=><button key={i} className={s.pitchButton} data-high={i===1} aria-pressed={demo.active===i} onClick={()=>void play(i)}><span className={s.circle} aria-hidden="true">{kids&&<Volume2/>}</span><strong>{i===0?t('Grave','Low'):t('Agudo','High')}</strong></button>)}</div>
  </section>
  <section className={s.panel}>
   <h4>{kids&&<Clock3 aria-hidden/>}{t('Duración: corto y largo','Duration: short and long')}</h4>
   <p>{t('Escucha el mismo Do en un sonido corto y otro largo. El círculo avanza mientras suena y llega al final cuando el sonido termina.','Listen to the same Do as a short sound and a long sound. The circle moves while it sounds and reaches the end when the sound stops.')}</p>
   {[2,3].map(i=><button key={i} data-length={i===2?"short":"long"} className={s.pathButton} aria-pressed={demo.active===i} onClick={()=>void play(i)}><strong>{kids&&<Play aria-hidden/>}{i===2?t('Do corto','Short Do'):t('Do largo','Long Do')}</strong><span className={s.track} style={{width:i===2?'calc(50% - 10px)':'calc(100% - 20px)','--seconds':i===2?'1.2s':'2.4s'} as CSSProperties}><span key={run} className={s.light} data-running={demo.active===i}/></span></button>)}
   <p className={s.hint}>{t('Suena el mismo Do: cambia cuánto dura.','It is the same Do: only its duration changes.')}</p>
  </section>
  <section className={s.panel}>
   <h4>{kids&&<VolumeX aria-hidden/>}{t('Silencio: el tiempo continúa','Silence: time continues')}</h4>
   <p>{t('El círculo sigue avanzando, aunque no escuches ningún sonido. El tiempo continúa.','The circle keeps moving, even though you hear no sound. Time continues.')}</p>
   <button className={s.pathButton} aria-pressed={demo.active===4} onClick={()=>void play(4)}><strong>{kids&&<VolumeX aria-hidden/>}{t('Un momento sin sonido','A moment without sound')}</strong><span className={`${s.track} ${s.silent}`} style={{'--seconds':'2.4s'} as CSSProperties}><span key={run} className={s.light} data-running={demo.active===4}/></span></button>
  </section>
  <div className={s.controls}><button onClick={demo.stop} disabled={!demo.playing}>{kids&&<Square aria-hidden/>}{t('Detener','Stop')}</button><span role="status">{error?t('No se pudo iniciar el audio. Vuelve a tocar.','Audio could not start. Try tapping again.'):demo.active===4?t('El tiempo pasa… sin sonido.','Time passes… without sound.'):demo.active!==null?t('Escucha y observa.','Listen and watch.'):'\u00a0'}</span></div>
  <p className={s.future}>{t('Grave y agudo: cambia la altura. Corto y largo: cambia la duración. El silencio es tiempo sin sonido.','Low and high: pitch changes. Short and long: duration changes. Silence is time without sound.')}</p>
  <p className={s.hint}>{t('Más adelante aprenderemos a escribir qué sonido queremos y cuánto debe durar.','Later we will learn to write which sound we want and how long it should last.')}</p>
 </div>
}
