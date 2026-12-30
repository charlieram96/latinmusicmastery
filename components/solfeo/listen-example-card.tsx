'use client'
import type {ReactNode} from 'react'
import {markedTempo,tempoTitle} from '@/lib/solfeo/reading-tempo'
import {ExampleMetronome} from './example-metronome'
import {useBookTranslation} from './use-book-translation'
import {Crosshair,Square} from 'lucide-react'
import styles from './listen-example-card.module.css'
export function ListenExampleCard({playing,onClick,title='Escuchar ejemplo',detail,bpm,children}:{playing:boolean;onClick:()=>void;title?:string;detail:string;bpm?:number;children?:ReactNode}){
 const {t,es}=useBookTranslation()
 const info=bpm
  ?markedTempo(detail)?tempoTitle(detail,bpm):detail+' · '+bpm+' BPM'
  :detail
 const card=<div className={styles.card}><button type="button" data-listen-example className={styles.play} aria-pressed={playing} onClick={onClick}>
  <span className={styles.icon} aria-hidden="true">{playing?<Square size={20}/>:<Crosshair size={24}/>}</span>
  <span className={styles.copy}><span className={styles.eyebrow}>{es?'ESCUCHA · COMPRENDE':'LISTEN · UNDERSTAND'}</span><strong>{playing?(es?'Detener':'Stop'):t(title)}</strong>
   <span className={styles.detail}>{info.split(/([♩♪♫♬]\.?)/u).map((part,i)=>
    i%2?<span className={styles.figure} key={i}>{part}</span>:part)}</span>
  </span>
 </button></div>
 return <div className={styles.group}>{card}{children}<ExampleMetronome/></div>
}
