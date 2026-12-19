'use client'
import {useExampleClick} from '@/lib/solfeo/example-click'
import {useBookTranslation} from './use-book-translation'
import {Crosshair,Square} from 'lucide-react'
import styles from './listen-example-card.module.css'
export function ListenExampleCard({playing,onClick,title='Escuchar ejemplo',detail,showClick=true}:{playing:boolean;onClick:()=>void;title?:string;detail:string;showClick?:boolean}){
 const {t,es}=useBookTranslation()
 const [click,setClick]=useExampleClick()
 return <div className={styles.card}><button type="button" data-listen-example className={styles.play} aria-pressed={playing} onClick={onClick}>
  <span className={styles.icon} aria-hidden="true">{playing?<Square size={20}/>:<Crosshair size={24}/>}</span>
  <span className={styles.copy}><span className={styles.eyebrow}>{es?'ESCUCHA · COMPRENDE':'LISTEN · UNDERSTAND'}</span><strong>{playing?(es?'Detener':'Stop'):t(title)}</strong><span className={styles.detail}>{detail}</span></span>
 </button>{showClick&&<label className={styles.click} data-enabled={click}><input type="checkbox" checked={click} onChange={e=>setClick(e.target.checked)}/>{es?`Clic: ${click?"activado":"desactivado"}`:`Click: ${click?"on":"off"}`}</label>}</div>
}
