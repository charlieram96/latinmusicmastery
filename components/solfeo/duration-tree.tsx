'use client'
import {figureTempo} from '@/lib/solfeo/course-tempo'
import {Button} from '@/components/ui/button'
import {Dialog,DialogContent,DialogTitle,DialogDescription,DialogTrigger,DialogClose} from '@/components/ui/dialog'
import {useTranslation} from '@/components/language-provider'
import {useNoteDemonstration,type DemonstrationSettings} from './use-note-demonstration'
import {lessonNote} from '@/lib/solfeo/notes'
import s from './duration-tree.module.css'

import {RhythmGlyph} from './rhythm-value-symbol'
import {DurationIntroduction} from './duration-introduction'
const noteSize=52
const levels=[0,1,2,3,4,5]
const ys=[34,124,214,304,394,484]
const names=['Redonda','Blancas','Negras','Corcheas','Semicorcheas','Fusas']
const english=['Whole note','Half notes','Quarter notes','Eighth notes','Sixteenth notes','Thirty-second notes']
const xAt=(level:number,i:number)=>620+((i+.5)/2**level-.5)*1100
export function DurationTree({settings}:{settings:DemonstrationSettings&{volume?:number}}){
 const {locale}=useTranslation(),es=locale==='es'
 const demo=useNoteDemonstration(settings)
 const play=(level:number)=>void demo.play(Array.from({length:2**level},()=>({frequency:lessonNote('C4').frequency,beats:4/2**level,index:level})),{preview:true,figureBpm:figureTempo([2**level]),exampleKey:'tree-'+level})
 return <div className={s.layout}>
  <div className={s.prose}><DurationIntroduction/></div>
  <Dialog onOpenChange={open=>{if(!open)demo.stop()}}>
   <DialogTrigger asChild><button type="button" className={s.open}><svg viewBox="0 0 100 64" aria-hidden="true"><path d="M50 18V28M50 28 23 43M50 28 77 43" fill="none" stroke="currentColor" strokeWidth="2"/><ellipse cx="50" cy="12" rx="9" ry="5" fill="none" stroke="currentColor" strokeWidth="2"/><ellipse cx="23" cy="49" rx="8" ry="5" fill="none" stroke="currentColor" strokeWidth="2"/><ellipse cx="77" cy="49" rx="8" ry="5" fill="none" stroke="currentColor" strokeWidth="2"/></svg><span><strong>{es?'Explorar el árbol de duraciones':'Explore the duration tree'}</strong><small>{es?'Abre, observa y toca las figuras musicales':'Open, explore and play the musical figures'}</small></span></button></DialogTrigger>
   <DialogContent className={s.dialog}>
    <DialogTitle className="text-center">{es?'Relaciones de duración':'Duration relationships'}</DialogTitle>
    <DialogDescription className="sr-only">{es?'Cada fila equivale a una redonda. Toca una figura para escuchar su fila completa.':'Every row equals one whole note. Tap a note to hear its entire row.'}</DialogDescription>
  <div className={s.tree} role="region" aria-label={es?'Árbol de duraciones hasta 32 fusas':'Duration tree through 32 thirty-second notes'} tabIndex={0}>
   <svg viewBox="0 0 1200 530" role="group" aria-label={es?'Una redonda se divide hasta llegar a 32 fusas':'One whole note divides into 32 thirty-second notes'}>
    {levels.map((_,level)=><g key={level}>
     {level>0&&Array.from({length:2**level},(_,i)=><path key={i} d={`M${xAt(level-1,Math.floor(i/2))} ${ys[level-1]+29} L${xAt(level,i)} ${ys[level]-50}`} fill="none" stroke="var(--manual-green, #477568)" strokeWidth="1" opacity=".65"/>)}
     <text x={24} y={ys[level]+10} fill="#e66c00" fontSize="18" fontWeight="700">{2**level}</text>
     {Array.from({length:2**level},(_,i)=><g key={i} role="button" tabIndex={0} aria-label={`${2**level} ${(es?names:english)[level]}`} onClick={()=>play(level)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();play(level)}}} className={s.note} data-active={demo.active===level||undefined}>
      <rect x={xAt(level,i)-17} y={ys[level]-49} width="34" height="72" rx="7"/>
      <RhythmGlyph index={level} x={xAt(level,i)} y={ys[level]+8} size={noteSize} centerHead/>
     </g>)}
    </g>)}

   </svg>
  </div>
  <DialogClose asChild><Button variant="outline">{es?'Cerrar':'Close'}</Button></DialogClose>
  </DialogContent></Dialog>
 </div>
}
