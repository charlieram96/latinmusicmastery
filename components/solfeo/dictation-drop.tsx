'use client'

import {useContext,useEffect,useRef,useState,type PointerEvent,type MouseEvent,type KeyboardEvent} from 'react'
import {createPortal} from 'react-dom'
import {pitchY} from '@/components/class-viewer/lesson-viewer/quiz/pitch-pair-staff'
import type {DictationPlan} from '@/lib/solfeo/dictation-course'
import {pitchLabel,valueLabel} from '@/lib/solfeo/pitch-dictation'
import {IllustratedReader} from '@/components/course/illustrated-reader'
import {RhythmGlyph} from './rhythm-value-symbol'
import catalog from '@/lib/solfeo/rhythm-symbols.json'
import s from './dictation-drop.module.css'

type Piece={value:number;rest:boolean}
export type Target={bar:number;name:string;at:number;x:number;y:number}
type Gesture={pointer:number;x:number;y:number;piece:Piece;moved:boolean}
const register=['A3','B3',...['4','5'].flatMap(o=>Array.from('CDEFGAB',l=>l+o)),'C6']

// One half-space per diatonic step. Use the same stave coordinates as the
// engraver, and the written key, never any part of the model answer.
export function staffPitch(y:number,key:DictationPlan['key']){
  const pitch=register.reduce((best,n)=>Math.abs(pitchY(n)-y)<Math.abs(pitchY(best)-y)?n:best)
  const sharp=(key!=='C'&&pitch[0]==='F')||(key==='D'&&pitch[0]==='C')
  return sharp?pitch[0]+'#'+pitch[1]:pitch
}

function pieceSymbol({rest,value}:Piece){
  const index=Math.log2(value)
  const [left,bottom,right,top]=(rest?catalog.rests:catalog.notes)[index].bounds
  return <svg viewBox="0 0 44 48" aria-hidden="true" width="40" height="44">
    {rest&&index<2&&<path d={index===0?'M10 21h24':'M10 27h24'} stroke="currentColor"/>}
    <RhythmGlyph index={index} rest={rest} size={40} x={22-(left+right)*.02} y={24+(top+bottom)*.02}/>
  </svg>
}

function targetAt(root:HTMLElement|null, clientX:number,clientY:number, piece:Piece,plan:DictationPlan):Target|undefined {
  const svg=root?.querySelector<SVGSVGElement>('svg[data-dictation-staff]')
  if(!svg||!document.elementsFromPoint(clientX,clientY).some(el=>svg.contains(el)))return
  for(const measure of svg.querySelectorAll<SVGGElement>('[data-dictation-measure]')){
    const matrix=measure.getScreenCTM()
    if(!matrix || !(matrix.a*matrix.d-matrix.b*matrix.c))continue
    const point=svg.createSVGPoint()
    point.x=clientX;point.y=clientY
    const {x,y}=point.matrixTransform(matrix.inverse())
    const width=Number(measure.dataset.width), count=Number(measure.dataset.entries)
    if(x<0||x>=width||y<5||y>145)continue
    const name=piece.rest?'R':staffPitch(y,plan.key)
    return {bar:Number(measure.dataset.dictationMeasure)-1,name,at:Math.round(x/width*count),
      x:Math.max(14,Math.min(width-14,x)),y:piece.rest?73:pitchY(name)}
  }
}

export function useDictationDrop(plan:DictationPlan,es:boolean,place:(piece:Piece,target:Target)=>boolean) {
  const enabled=!!useContext(IllustratedReader)
  const root=useRef<HTMLDivElement>(null)
  const gesture=useRef<Gesture|null>(null)
  const swallow=useRef(false)
  const [selected,setSelected]=useState<Piece>()
  const [cursor,setCursor]=useState<{piece:Piece;x:number;y:number;target?:Target}>()
  const [message,setMessage]=useState('')
  const [keyPitch,setKeyPitch]=useState('E4')
  function clear(){
    setCursor(undefined)
    gesture.current=null
    setSelected(undefined)
    setMessage('')
  }
  useEffect(()=>{if(!enabled)clear()},[enabled])
  function commit(piece:Piece,target?:Target){
    clear()
    if(!target)return
    if(!place(piece,target))setMessage(es?'No cabe en este compás. Prueba una duración más corta.':'This does not fit. Try a shorter value.')
  }
  function bind(piece:Piece,apply:()=>void,editing:boolean) {
    if(!enabled)return {onClick:apply}
    const chosen=selected?.rest===piece.rest&&selected.value===piece.value
    return {
      'aria-pressed':chosen,
      onPointerDown(e:PointerEvent<HTMLButtonElement>){
        if(!e.isPrimary||e.button!==0||gesture.current)return
        swallow.current=false
        root.current?.querySelector('[data-staff-viewport]')?.scrollIntoView?.({block:'nearest'})
        e.currentTarget.setPointerCapture(e.pointerId)
        gesture.current={pointer:e.pointerId,x:e.clientX,y:e.clientY,piece,moved:false}
      },
      onPointerMove(e:PointerEvent<HTMLButtonElement>){
        const g=gesture.current
        if(!g||g.pointer!==e.pointerId)return
        if(!g.moved&&Math.hypot(g.x-e.clientX,g.y-e.clientY)<5)return
        g.moved=true
        const x=e.clientX,y=e.clientY
        setCursor({piece,x,y,target:targetAt(root.current,x,y,piece,plan)})
      },
      onPointerUp(e:PointerEvent<HTMLButtonElement>){
        const g=gesture.current
        if(!g||g.pointer!==e.pointerId)return
        gesture.current=null
        if(!g.moved)return
        swallow.current=true
        commit(piece,targetAt(root.current,e.clientX,e.clientY,piece,plan))
      },
      onLostPointerCapture(){if(gesture.current)clear()},
      onPointerCancel:clear,
      style:{touchAction:'none',userSelect:'none'} as const,
      onClick(e:MouseEvent<HTMLButtonElement>){
        if(swallow.current&&e.detail){swallow.current=false;return}
        clear()
        if(editing)apply()
        else if(!chosen)setSelected(piece)
      },
    }
  }
  function staffClick(e:MouseEvent<HTMLDivElement>){
    if(!enabled||!selected||!e.detail)return
    const target=targetAt(root.current,e.clientX,e.clientY,selected,plan)
    if(!target)return
    e.preventDefault()
    e.stopPropagation()
    commit(selected,target)
  }
  function staffKey(e:KeyboardEvent<HTMLDivElement>){
    if(!enabled)return
    if(e.key==='Escape'){clear();return}
    const node=(e.target as Element).closest<SVGGElement>('[data-dictation-measure]')
    if(!node||!selected)return
    const bar=Number(node.dataset.dictationMeasure)-1
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      e.preventDefault()
      e.stopPropagation()
      setKeyPitch(staffPitch(pitchY(keyPitch)+(e.key==='ArrowUp'?-7:7),plan.key))
    }else if(e.key==='Enter'||e.key===' '){
      e.preventDefault()
      e.stopPropagation()
      if(!e.repeat)commit(selected,{bar,name:selected.rest?'R':keyPitch,at:Number(node.dataset.entries),x:0,y:0})
    }
  }
  const hover=cursor?.target
  const hint=message||(selected?valueLabel(selected.value,selected.rest,es)+' · '+
    (es?'Toca el compás':'Tap the measure')+(selected.rest?'':' · ↑ ↓ '+pitchLabel(keyPitch,es)+' · Enter'):
    (es?'Arrastra una figura o un silencio, o tócalo y elige su lugar.':'Drag a symbol, or tap it and then the staff.'))
  const ghost=enabled&&cursor&&createPortal(<span className={s.ghost} style={{left:cursor.x,top:cursor.y}} aria-hidden="true">
    {hover?<b>{cursor.piece.rest?valueLabel(cursor.piece.value,true,es):pitchLabel(hover.name,es)}</b>:pieceSymbol(cursor.piece)}
  </span>,document.body)
  return {enabled,root,ghost,bind,hint,clear,hover:enabled&&hover?{...hover,...cursor.piece}:undefined,
    staffClick,staffKey,message}
}
