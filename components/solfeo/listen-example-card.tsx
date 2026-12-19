'use client'
import {useContext} from 'react'
import {LessonSoundSettings} from './use-live-sound'
import {markedTempo,tempoTitle} from '@/lib/solfeo/reading-tempo'
import {useExampleClick} from '@/lib/solfeo/example-click'
import {useBookTranslation} from './use-book-translation'
import {Crosshair,Square} from 'lucide-react'
import styles from './listen-example-card.module.css'
export function ListenExampleCard({playing,onClick,title='Escuchar ejemplo',detail,bpm,showClick=true}:{playing:boolean;onClick:()=>void;title?:string;detail:string;bpm?:number;showClick?:boolean}){
 const {t,es}=useBookTranslation()
 const {lesson}=useContext(LessonSoundSettings)
 const [click,setClick]=useExampleClick()
 const info=lesson&&bpm
  ?markedTempo(detail)?tempoTitle(detail,bpm):detail+' · '+bpm+' BPM'
  :detail
 return <div className={styles.card}><button type="button" data-listen-example className={styles.play} aria-pressed={playing} onClick={onClick}>
  <span className={styles.icon} aria-hidden="true">{playing?<Square size={20}/>:<Crosshair size={24}/>}</span>
  <span className={styles.copy}><span className={styles.eyebrow}>{es?'ESCUCHA · COMPRENDE':'LISTEN · UNDERSTAND'}</span><strong>{playing?(es?'Detener':'Stop'):t(title)}</strong><span className={styles.detail}>{info}</span></span>
 </button>{showClick&&!lesson&&<label className={styles.click} data-enabled={click}><input type="checkbox" checked={click} onChange={e=>setClick(e.target.checked)}/>{es?`Clic: ${click?"activado":"desactivado"}`:`Click: ${click?"on":"off"}`}</label>}</div>
}
