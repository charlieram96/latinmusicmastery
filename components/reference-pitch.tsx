'use client'
import {preparePiano,pianoKey} from '@/lib/solfeo/acoustic-piano'

import {Star} from 'lucide-react'
import {Suspense,useCallback,useEffect,useRef,useState,type PointerEvent} from 'react'
import {createPortal} from 'react-dom'
import {usePathname,useSearchParams} from 'next/navigation'
import {useTranslation} from '@/components/language-provider'
import {lessonNote} from '@/lib/solfeo/notes'
import styles from './reference-pitch.module.css'

/** Solfeo uses the same pathname for its overview and its interactive reader. */
function SolfeoReference({pathname}:{pathname:string}){
 const query=useSearchParams()
 return query.get('class')?.trim() && !query.get('module') ? <CourseReferencePitch pathname={pathname}/> : null
}

export function ReferencePitch(){
 const pathname=usePathname()
 if(!pathname)return null
 if(/^\/dashboard\/course\/solfeo-(?:infantil-)?aplicado\/?$/.test(pathname)){
  return <Suspense fallback={null}><SolfeoReference pathname={pathname}/></Suspense>
 }
 const lesson=/^\/dashboard\/course\/[^/]+\/class\/[^/]+(?:\/|$)/.test(pathname)
 const editor=/^\/admin\/courses\/[^/]+(?:\/|$)/.test(pathname)
 if(!lesson&&!editor&&pathname!=='/solfeo-preview'&&!/^\/(dashboard|admin)\/playsense(\/|$)/.test(pathname))return null
 return <CourseReferencePitch pathname={pathname}/>
}

function CourseReferencePitch({pathname}:{pathname:string}){
 const {locale}=useTranslation(),es=locale==='es'
 const [position,setPosition]=useState({x:16,y:200}),[paused,setPaused]=useState(false),[dragging,setDragging]=useState(false)
 const button=useRef<HTMLButtonElement|null>(null),placement=useRef<{x:number;y:number;scroll:number}|null>(null)
 const scrollOffset=useRef(0)
 const bounds=useRef({left:8,top:8,right:800,bottom:600})
 const gesture=useRef<{id:number;x:number;y:number;left:number;top:number;moved:boolean}|null>(null),suppressClick=useRef(false)
 const place=useCallback((x:number,y:number)=>{
  const b=bounds.current,point={x:Math.max(b.left,Math.min(b.right,x)),y:Math.max(b.top,Math.min(b.bottom,y))}
  placement.current={scroll:scrollOffset.current,x:(point.x-b.left)/Math.max(1,b.right-b.left),y:(point.y-b.top)/Math.max(1,b.bottom-b.top)}
  setPosition(point)
 },[])
 function pointerDown(e:PointerEvent<HTMLButtonElement>){
  if(e.button!==0)return
  const r=e.currentTarget.getBoundingClientRect();suppressClick.current=false
  gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top,moved:false}
  e.currentTarget.setPointerCapture(e.pointerId)
 }
 function pointerMove(e:PointerEvent<HTMLButtonElement>){
  const g=gesture.current;if(!g||g.id!==e.pointerId)return
  const dx=e.clientX-g.x,dy=e.clientY-g.y
  if(!g.moved&&Math.hypot(dx,dy)<6)return
  g.moved=true;suppressClick.current=true;setDragging(true);place(g.left+dx,g.top+dy)
 }
 function pointerEnd(e:PointerEvent<HTMLButtonElement>){
  if(gesture.current?.id!==e.pointerId)return
  suppressClick.current=gesture.current.moved||e.type==='pointercancel';gesture.current=null;setDragging(false)
  if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)
 }
 const [slot,setSlot]=useState<Element|null>(null)
 const [target,setTarget]=useState<Element|null>(null),[playing,setPlaying]=useState(false),[error,setError]=useState(false)
 const context=useRef<AudioContext|null>(null),voice=useRef<AudioScheduledSourceNode|null>(null),version=useRef(0)
 const stop=useCallback(()=>{version.current++;const old=voice.current;voice.current=null;if(old){try{old.stop()}catch{}old.disconnect()}setPlaying(false)},[])
 useEffect(()=>{const sync=()=>setTarget(document.fullscreenElement??document.body);sync();document.addEventListener('fullscreenchange',sync);return()=>document.removeEventListener('fullscreenchange',sync)},[])
 useEffect(()=>{
  let frame=0
  const measure=()=>{
   cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{
    const scope=document.fullscreenElement??document
    const dock=scope.querySelector('[data-pitch-slot]')
    const visibleSlot=dock&&dock.getBoundingClientRect().height>0?dock:null
    setSlot(visibleSlot)
    if(visibleSlot)return
    const header=scope.querySelector('[data-course-lesson-header]')??scope.querySelector('[data-lesson-stage]')??scope.querySelector('main')
    const r=header?.getBoundingClientRect(),size=button.current?.getBoundingClientRect()
    const edge=r?.width?r.left:0,right=r?.width?r.right:window.innerWidth
    const footer=scope.querySelector('nav[aria-label="Secuencia del curso"],nav[aria-label="Course sequence"],.lx-bottom')?.getBoundingClientRect()
    const top=header?.hasAttribute('data-course-lesson-header')&&r?.height?Math.max(8,r.bottom+8):8
    const bottom=footer?.height&&footer.top>top?Math.min(window.innerHeight,footer.top):window.innerHeight
    const b={left:Math.max(8,edge+8),top,right:Math.max(edge+8,Math.min(window.innerWidth,right)-8-(size?.width||44)),bottom:Math.max(top,bottom-8-(size?.height||60))}
    bounds.current=b
    const saved=placement.current
    const classic=document.documentElement.dataset.learningMode!=='kids'
    const defaultX=edge+(right-edge)*.932-(size?.width||56)/2
    const defaultY=window.innerHeight*.327-(size?.height||48)/2
    // The lesson may scroll inside the course frame as well as in the window.
    let content=scope.querySelector('[data-flow-page] [role="region"],article [aria-label="Contenido de la página"],article [aria-label="Page content"]')??scope.querySelector('[data-course-scroll]')??header
    let offset=classic&&!document.fullscreenElement?window.scrollY:0
    while(classic&&content&&content!==document.scrollingElement){
     offset+=content.scrollTop
     if(content===document.fullscreenElement)break
     content=content.parentElement
    }
    scrollOffset.current=offset
    const x=saved?b.left+saved.x*(b.right-b.left):defaultX
    const anchorY=saved?b.top+saved.y*(b.bottom-b.top):Math.max(b.top,Math.min(b.bottom,defaultY))
    const y=anchorY+(classic?(saved?.scroll??0)-offset:0)
    setPosition({x:Math.max(b.left,Math.min(b.right,x)),y:Math.max(b.top,Math.min(b.bottom,y))})
    setPaused(Array.from(scope.querySelectorAll('[data-first-garden][data-paused="true"]')).some(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.top<window.innerHeight&&r.bottom>0}))
   })
  }
  measure();window.addEventListener('resize',measure);window.addEventListener('scroll',measure,true)
  const observer=new MutationObserver(measure);observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['data-paused','data-navigation-collapsed','data-learning-mode','data-student-fullscreen']})
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',measure);window.removeEventListener('scroll',measure,true);observer.disconnect()}
 },[pathname,target])
 useEffect(()=>()=>{stop();setError(false)},[pathname,stop])
 useEffect(()=>()=>{void context.current?.close();context.current=null},[])
 async function play(){
  stop();setError(false);const request=version.current
  try{
   const ctx=context.current??new AudioContext();context.current=ctx;await ctx.resume();if(request!==version.current)return
   const frequency=lessonNote('C4').frequency
   const bank=pathname?.includes('solfeo')?await preparePiano(ctx,[frequency]):undefined
   if(request!==version.current)return
   const gain=ctx.createGain(),start=ctx.currentTime+.02,end=start+1.6
   const key=pianoKey(ctx,bank,frequency,start,end-start)
   const oscillator=key?.node??ctx.createOscillator()
   if('frequency' in oscillator){oscillator.type='triangle';oscillator.frequency.setValueAtTime(frequency,start)}
   const level=.12*(key?.level??1)
   gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(level,start+(key ? .005 : .025));gain.gain.setValueAtTime(level,end-.25);gain.gain.linearRampToValueAtTime(0,end)
   oscillator.connect(gain);gain.connect(ctx.destination);voice.current=oscillator;setPlaying(true)
   oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();if(voice.current===oscillator){voice.current=null;setPlaying(false)}}
   oscillator.start(start);oscillator.stop(end)
  }catch{if(request===version.current){setError(true);setPlaying(false)}}
 }
 if(!target)return null
 if(slot)return createPortal(<div data-reference-pitch className="cf-pitch">
  <button type="button" onClick={()=>void play()} aria-label={es?'Escuchar referencia de Do4, do central':'Hear reference pitch C4, middle C'} data-playing={playing}>
   <Star size={15} fill="currentColor" aria-hidden/>{es?'Do4':'C4'}
  </button>
  <span role="status" className={error?styles.error:'sr-only'}>{error?(es?'No se pudo reproducir.':'Unable to play.'):playing?(es?'Sonando Do4':'Playing C4'):''}</span>
 </div>,slot)
 return createPortal(<div className={styles.reference} style={{left:position.x,top:position.y}} data-dragging={dragging} data-paused={paused} data-reference-pitch>
  <button ref={button} type="button" className={styles.button} data-playing={playing} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerEnd} onLostPointerCapture={pointerEnd} onDragStart={e=>e.preventDefault()} onClick={e=>{if(suppressClick.current&&e.detail!==0){suppressClick.current=false;return}void play()}} onKeyDown={e=>{const delta:Record<string,[number,number]>={ArrowLeft:[-16,0],ArrowRight:[16,0],ArrowUp:[0,-16],ArrowDown:[0,16]};if(delta[e.key]){e.preventDefault();place(position.x+delta[e.key][0],position.y+delta[e.key][1])}}} title={es?'Do4 · Clic para escuchar. Arrastra para mover; también puedes usar las flechas del teclado.':'C4 · Click to hear. Drag to move; arrow keys also move the control.'} aria-label={es?'Escuchar referencia de Do4, do central':'Hear reference pitch C4, middle C'}>
   <svg viewBox="0 0 60 42" aria-hidden="true" className={styles.keyboard}>
    <rect x="1" y="1" width="58" height="40" rx="3" fill="#fff" stroke="#34302c" strokeWidth="1.5"/>
    <path d="M2 2h18v38H4q-2 0-2-2Z" fill="#ffe2bf" className={styles.middleC}/>
    <path d="M20 2v38m20-38v38" stroke="#34302c"/>
    <path d="M15 1h10v23H15zm20 0h10v23H35z" fill="#242220"/>
    <text x="10.5" y="36" textAnchor="middle" fill="#a24200" fontSize="9" fontWeight="700">{es?'Do4':'C4'}</text>
   </svg>
   <svg viewBox="0 0 80 80" aria-hidden="true" className={styles.star}>
    <defs><linearGradient id="reference-star-gold" x1="0" y1="0" x2=".7" y2="1"><stop stopColor="#fff9c5"/><stop offset=".3" stopColor="#ffe88a"/><stop offset=".58" stopColor="#f5b72b"/><stop offset="1" stopColor="#b96a0b"/></linearGradient></defs>
    <path d="M40 5 50 27 75 30 57 48 62 73 40 61 18 73 23 48 5 30 30 27Z" fill="#99520b" transform="translate(0 3)"/>
    <path d="M40 5 50 27 75 30 57 48 62 73 40 61 18 73 23 48 5 30 30 27Z" fill="url(#reference-star-gold)" stroke="#ffed9f" strokeWidth="1.5" strokeLinejoin="round"/>
    <path d="M40 5 40 40 5 30 30 27Z" fill="#fffbd6" opacity=".5"/><path d="M40 40 62 73 40 61 18 73Z" fill="#b66a06" opacity=".2"/>
    <path d="M34 45v-13l13-3v13m-13-4 13-3" fill="none" stroke="#75410a" strokeWidth="2.5" strokeLinecap="round"/><ellipse cx="30.5" cy="45" rx="4.5" ry="3" fill="#75410a"/><ellipse cx="43.5" cy="42" rx="4.5" ry="3" fill="#75410a"/>
   </svg>
   <span className={styles.label}>{es?'Do4':'C4'}</span>
  </button>
  <span role="status" className={error?styles.error:'sr-only'}>{error?(es?'No se pudo reproducir. Vuelve a pulsar Do4.':'Unable to play. Tap C4 again.'):playing?(es?'Sonando Do4':'Playing C4'):''}</span>
 </div>,target)
}
