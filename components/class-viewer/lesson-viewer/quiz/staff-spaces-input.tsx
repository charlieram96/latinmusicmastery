'use client'

import {useState} from 'react'
import {useTranslation} from '@/components/language-provider'
import {useLearningMode} from '@/components/learning-mode/store'
import type {OrderItem} from '@/lib/quiz/grading'
import type {QuestionInputProps} from './input-props'
import {TREBLE_CLEF_PATH} from '@/components/solfeo/treble-clef-path'
import s from './staff-spaces-input.module.css'

/** Answer index 0 is the lowest space, independently of screen reading order. */
export function StaffSpacesInput({question,answer,isGraded,onChange}:QuestionInputProps){
 const {locale}=useTranslation(),es=locale==='es',kids=useLearningMode()==='kids'
 const items=(question.options as {items:OrderItem[]}).items
 const current=Array.isArray(answer)?answer as string[]:Array(4).fill('')
 const [selected,setSelected]=useState<string|null>(null)
 const place=(index:number,id=selected)=>{
  if(isGraded||!id||!items.some(item=>item.id===id))return
  const next=Array.from({length:4},(_,i)=>current[i]??'')
  const previous=next.indexOf(id)
  if(previous>=0)next[previous]=next[index]
  next[index]=id;onChange(next);setSelected(null)
 }
 return <div className={s.frame} data-kids={kids||undefined}>
  <p>{es?'Elige una nota y toca el espacio donde va. También puedes arrastrarla. Empieza por el espacio inferior.':'Choose a note and tap its space. You can also drag it. Start with the lowest space.'}</p>
  <div className={s.bank} aria-label={es?'Notas para colocar':'Notes to place'}>
   {[...items].sort((a,b)=>a.text.localeCompare(b.text)).map(item=><button key={item.id} type="button" disabled={isGraded} aria-pressed={selected===item.id} draggable={!isGraded} onDragStart={e=>{setSelected(item.id);e.dataTransfer.setData('text/plain',item.id)}} onClick={()=>setSelected(item.id)}>{item.text}<span aria-hidden="true">{current.includes(item.id)?' ✓':''}</span></button>)}
  </div>
  <div className={s.diagram}>
   <div className={s.direction} aria-hidden="true">↑<span>{es?'Más agudo':'Higher'}</span></div>
   <div className={s.staff} role="group" aria-label={es?'Pentagrama en clave de Sol: espacios de abajo hacia arriba':'Treble staff: spaces from bottom to top'}>
    {[0,1,2,3,4].map(i=><i key={i} className={s.line} style={{top:`${i*25}%`}} aria-hidden="true"/>)}
    <svg className={s.clef} viewBox="0 0 80 248" preserveAspectRatio="none" aria-hidden="true"><path d={TREBLE_CLEF_PATH} transform="translate(-180 -132.857) scale(.75 1.32857)" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/></svg>
    {[3,2,1,0].map(index=>{
     const item=items.find(it=>it.id===current[index]),correct=item?.correctPosition===index
     return <button type="button" key={index} className={s.space} style={{top:`${(3-index)*25}%`}} disabled={isGraded} data-result={isGraded?(correct?'correct':'wrong'):undefined} aria-label={`${es?'Espacio':'Space'} ${index+1}${index===0?(es?' · inferior':' · lowest'):''}: ${item?.text??(es?'vacío':'empty')}`} onClick={()=>place(index)} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();place(index,e.dataTransfer.getData('text/plain'))}}>
      <span className={s.number}>{index+1}</span><span className={s.note}>{item?.text??(es?'Coloca aquí':'Place here')}</span>
      {isGraded&&<span className={s.feedback}>{correct?'✓':`${es?'Aquí va':'Place'} ${items.find(it=>it.correctPosition===index)?.text}`}</span>}
     </button>
    })}
   </div>
  </div>
  <p role="status" className={s.status}>{isGraded?(es?'Se lee desde el espacio 1 (abajo) hasta el 4 (arriba).':'Read from space 1 at the bottom to space 4 at the top.'):(selected?(es?`Ahora coloca ${items.find(i=>i.id===selected)?.text} en un espacio.`:`Now place ${items.find(i=>i.id===selected)?.text} in a space.`):(es?'Los espacios se cuentan desde abajo.':'Count spaces from the bottom.'))}</p>
 </div>
}
