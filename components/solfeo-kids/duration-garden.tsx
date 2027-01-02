'use client'
import {KidsCorcheita} from './answer-reaction'
import {useId,useState} from 'react'
import {useBookTranslation} from '@/components/solfeo/use-book-translation'
import {useNoteDemonstration,type DemonstrationSettings} from '@/components/solfeo/use-note-demonstration'
import {ListenExampleCard} from '@/components/solfeo/listen-example-card'
import {lessonNote} from '@/lib/solfeo/notes'
import styles from './duration-garden.module.css'
/** A whole fruit next to a cross-section, repeated on the invitation. */
function OrangePair(){
 return <span className={styles.fruit} aria-hidden="true"><i/><b/></span>
}
const names=['Redonda','Blanca','Negra','Corchea','Semicorchea']
import {DurationIntroduction} from '@/components/solfeo/duration-introduction'
import {RhythmGlyph} from '@/components/solfeo/rhythm-value-symbol'
export function DurationGarden({settings}:{settings:DemonstrationSettings&{volume?:number}}){
 const {es,t}=useBookTranslation(),[selected,setSelected]=useState<{level:number;piece:number}|null>(null)
 const paint=useId()
 const demo=useNoteDemonstration({...settings,bpm:60})
 function play(level:number,piece=0){setSelected({level,piece});void demo.play([{frequency:lessonNote('C4').frequency,beats:4/2**level,index:level*100+piece}],{minimumBeats:4})}
 const portion=(n:number)=>{const a=-Math.PI/2,b=a+Math.PI*2/n;return n===1?'M40 5 A35 35 0 1 1 39.99 5 Z':`M40 40 L${40+35*Math.cos(a)} ${40+35*Math.sin(a)} A35 35 0 0 1 ${40+35*Math.cos(b)} ${40+35*Math.sin(b)} Z`}
 return <section data-duration-garden className={styles.garden}><header><OrangePair/><h3>{es?'Una naranja, muchas maneras de repartir':'One orange, many ways to share'}</h3><DurationIntroduction kids/></header><details className={styles.discovery} onToggle={e=>{if(!e.currentTarget.open)demo.stop()}}><summary><span className={styles.inviter}><KidsCorcheita/></span><span className={styles.orange} aria-hidden="true"><OrangePair/></span><span><strong>{es?'¡Abre la naranja del conocimiento!':'Open the knowledge orange!'}</strong><small>{es?'Corcheita te invita: toca y descubre cómo repartimos la duración.':'Corcheita invites you: tap to discover how we divide duration.'}</small><em>{es?'Abrir / cerrar el árbol':'Open / close the tree'}</em></span></summary><div className={styles.reveal}><div className={styles.controls}><div><strong>{es?'El mismo tiempo, repartido de otra manera':'The same time, shared differently'}</strong><p>{es?'1 redonda = 2 blancas = 4 negras = 8 corcheas = 16 semicorcheas':'1 whole = 2 halves = 4 quarters = 8 eighths = 16 sixteenths'}</p><div className={styles.beats} aria-live="polite"><span>{demo.count>0?(es?'Prepárate':'Get ready'):(es?'Cuatro pulsos':'Four beats')}</span>{[1,2,3,4].map(n=><b key={n} data-on={demo.count>0?5-demo.count===n:demo.beatNumber===n}>{n}</b>)}</div></div><ListenExampleCard bpm={demo.tempo} playing={demo.playing} title={es?'Escuchar mi pedacito':'Listen to my piece'} detail={`♩ = 60 · ${selected?t(names[selected.level]):(es?'Elige un pedacito':'Choose a piece')} · ${es?'Una vez por clic':'Once per click'}`} onClick={()=>demo.playing?demo.stop():play(selected?.level??0,selected?.piece??0)}/></div><div className={styles.scroll} role="region" aria-label={es?'Repartos de la naranja musical':'Musical orange divisions'} tabIndex={0}><svg width="0" height="0" aria-hidden="true" className={styles.palette}>
   <defs>
    <radialGradient id={paint} cx=".48" cy=".42" r=".59">
     <stop stopColor="#fffaa3"/><stop offset=".18" stopColor="#ffcb39"/><stop offset=".74" stopColor="#ff7e08"/><stop offset=".8" stopColor="#ffb02e"/><stop offset=".84" stopColor="#fff6b0"/><stop offset=".9" stopColor="#ffad1d"/><stop offset="1" stopColor="#ea5b04"/>
    </radialGradient>
   </defs>
  </svg>
  <div className={styles.rows}>{names.map((name,level)=>{const n=2**level;return <div key={name} className={styles.level}><div className={styles.label}><b>{n} × {t(name)}</b><small>{es?'Cada una:':'Each:'} {['4','2','1','½','¼'][level]} {es?(level>2?'de pulso':level===2?'pulso':'pulsos'):(level>=2?'beat':'beats')}</small></div><div className={styles.pieces}>{level<4&&<svg className={styles.branches} viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true">{Array.from({length:n},(_,parent)=>[0,1].map(child=><path key={`${parent}-${child}`} d={`M${(parent+.5)*1000/n} -3 C${(parent+.5)*1000/n} 23 ${(parent*2+child+.5)*1000/(n*2)} 13 ${(parent*2+child+.5)*1000/(n*2)} 48`}/>))}</svg>}{Array.from({length:n},(_,i)=><button key={i} aria-label={`${es?'Escuchar':'Listen to'} ${t(name)}, ${i+1}/${n}`} aria-pressed={selected?.level===level&&selected.piece===i} onClick={()=>play(level,i)}><svg viewBox="0 0 80 80" aria-hidden="true"><path d={portion(n)} fill={`url(#${paint})`} stroke="#ffdc68" strokeWidth="1.25"/></svg><span className={styles.sign} aria-hidden="true"><svg viewBox="0 0 40 54"><RhythmGlyph index={level} x={16} y={44} size={40} centerHead/></svg></span></button>)}</div><div className={styles.total}><b>= <span className={styles.whole} aria-hidden="true"/></b><small>{es?'4 pulsos':'4 beats'}</small></div></div>})}</div></div><p className={styles.tip}><strong>{es?'Corcheíta te cuenta: ':'Corcheíta says: '}</strong>{es?'Hay más pedacitos, pero cada uno dura menos. La naranja completa siempre dura 4 pulsos en este ejemplo. Toca un pedacito: sonará una vez y el metrónomo terminará los cuatro tiempos.':'There are more pieces, but each one is shorter. The whole orange always lasts 4 beats in this example. Tap a piece: it plays once and the metronome finishes all four beats.'}</p></div></details></section>
}
