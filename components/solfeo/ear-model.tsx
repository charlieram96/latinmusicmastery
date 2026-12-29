'use client'
import {useEffect,useRef,useState} from 'react'
import {Piano} from 'lucide-react'
import {useTranslation} from '@/components/language-provider'
import {earSteps,earName,pitchAt,type EarCue} from '@/lib/solfeo/ear-training'
import {lessonNote} from '@/lib/solfeo/notes'
import {TimeSignature} from './rhythm-staff'
import {useReadingWidth} from './use-reading-width'
import {STAFF_LINE_GAP_PX,staffDisplayWidth,staffSize} from '@/lib/solfeo/staff-display'
import {useNoteDemonstration} from './use-note-demonstration'
import {EarListen,chooseInstrument,useEarInstrument} from './ear-prompt'
import notation from './notation-surface.module.css'
import s from './ear-training.module.css'

export function noteY(pitch:string){
  return 120-8*(('CDEFGAB'.indexOf(pitch[0]))+7*(Number(pitch.slice(-1))-4))
}
export function EarStaff({pitches,active=[],chord=false,onHit,slots,reading=false}:{reading?:boolean;pitches:string[];active?:number[];chord?:boolean;onHit?:(i:number)=>void;slots?:number}){
  const es=useTranslation().locale==='es'
  const count=chord?1:(slots??pitches.length)
  const container=useRef<HTMLDivElement>(null)
  const width=Math.max(useReadingWidth(container)*16/STAFF_LINE_GAP_PX,124+count*84)
  const span=(width-126)/count
  const top=Math.min(0,...pitches.map(p=>noteY(p)-35))
  const bottom=Math.max(151,...pitches.map(p=>noteY(p)+32))
  useEffect(()=>{
    const scroller=container.current
    const current=scroller?.querySelector('[data-sounding]')
    if(!scroller||!current||scroller.parentElement?.hasAttribute("data-moving"))return
    const box=current.getBoundingClientRect(),frame=scroller.getBoundingClientRect()
    if(box.right>frame.right||box.left<frame.left)scroller.scrollLeft+=box.left-frame.left-frame.width/2
  },[active])
  const downChord=pitches.reduce((a,p)=>a+noteY(p),0)/pitches.length<=72
  return <div className={s.scroll} data-staff-viewport tabIndex={0} ref={container}>
    <svg viewBox={'0 '+top+' '+width+' '+(bottom-top+14)} role="group" aria-label={es?'Notas en clave de Sol':'Treble clef notes'}
      className={notation.surface} fill="currentColor" style={staffSize(staffDisplayWidth(width,16))}>
      {[40,56,72,88,104].map(y=><path key={y} stroke="var(--notation-staff)" d={'M8 '+y+'H'+(width-9)}/>)}
      <g className={s.music} fill="currentColor" aria-hidden="true">
        <text x="17" y="88">&#xe050;</text>
      </g>
      <TimeSignature top={40} space={16} x={81} meter="2/4"/>
      {Array.from({length:count},(_,i)=><path key={i} d={'M'+(110+(i+1)*span)+' 40v64'} stroke="currentColor" strokeWidth="1.4"/>)}
      {pitches.map((pitch,i)=>{
        const y=noteY(pitch),accidental=pitch.includes('#')?'\uE262':pitch.includes('b')?'\uE260':pitch.includes('n')?'\uE261':''
        const second=chord&&i>0&&noteY(pitches[i-1])-y===8
        const x=110+((chord?0:i)+.5)*span+(accidental&&!chord?6:0)+(second?(downChord?-17:17):0)
        const down=chord?downChord:y<=72
        const ledgers=[]
        for(let l=120;l<=y;l+=16)ledgers.push(l)
        for(let l=24;l>=y;l-=16)ledgers.push(l)
        return <g key={i} role={onHit?'button':undefined} tabIndex={onHit?0:undefined}
          aria-label={reading&&!active.includes(i)?String(i+1):(onHit?slots?(es?'Editar ':'Edit '):(es?'Escuchar ':'Play '):'')+earName(pitch,es)}
          aria-pressed={slots&&onHit?active.includes(i):undefined}
          className={onHit?s.note:undefined} data-sounding={active.includes(i)||undefined} transform={'translate('+x+' '+y+')'}
          onClick={e=>{if(slots)e.currentTarget.focus?.({preventScroll:true});onHit?.(i)}} onKeyDown={e=>{if(onHit&&(e.key==='Enter'||e.key===' ')){e.preventDefault();onHit(i)}}}>
          <rect x="-34" y={chord?-8:top+8-y} width="64" height={chord?16:bottom-top} rx="8" fill="transparent"/>
          {ledgers.map(l=><path key={l} stroke="var(--notation-ink)" d={'M-17 '+(l-y)+'h34'} strokeWidth="1.5"/>)}
          {accidental&&<text className={s.music} x={chord?-38-i*17:-35} y="0">{accidental}</text>}
          <text className={s.music} fill="currentColor" x="-9.4" y="0">{chord?'\uE0A3':down?'\uE1D4':'\uE1D3'}</text>
          {!chord&&(!reading||active.includes(i))&&<text y={bottom-y} textAnchor="middle" fontSize="15" fontWeight="700">{earName(pitch,es)}</text>}
        </g>
      })}
      {chord&&!!pitches.length&&<line x1={110+span/2+(downChord?-8.5:8)} x2={110+span/2+(downChord?-8.5:8)}
        y1={Math.min(...pitches.map(noteY))-(downChord?0:52)} y2={Math.max(...pitches.map(noteY))+(downChord?52:0)}
        stroke={active.length?'var(--course-primary)':'currentColor'} strokeWidth={1.8} pointerEvents="none"/>}
      <path stroke="currentColor" strokeWidth="5" d={'M'+(width-9)+' 40v64'}/>
    </svg>
    {chord&&<div className={s.tags}>{pitches.map((p,i)=><button key={i} type="button" onClick={()=>onHit?.(i)}>{earName(p,es)}</button>)}</div>}
  </div>
}

export function EarKeyboard({pitches,onKey,active=[],compact=false,flats=false,startOctave}:{startOctave?:number;pitches:string[];onKey:(pitch:string)=>void;active?:string[];compact?:boolean;flats?:boolean}){
  const es=useTranslation().locale==='es'
  const midis=pitches.map(p=>lessonNote(p).midi)
  const start=startOctave!==undefined?(startOctave+1)*12:Math.min(...midis)<60?48:60
  const end=compact?start+12:Math.max(start+24,Math.ceil(Math.max(...midis)/12)*12)
  const whites=Array.from({length:end-start+1},(_,i)=>start+i).filter(m=>!pitchAt(m).includes('#'))
  const highlighted=active.map(p=>lessonNote(p).midi)
  const keyboard=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const k=keyboard.current
    const hit=k?.querySelector('[data-sounding]')
    if(!k||!hit)return
    const box=hit.getBoundingClientRect(),frame=k.getBoundingClientRect()
    if(box.right>frame.right||box.left<frame.left)k.scrollLeft+=box.left-frame.left-frame.width/2
  },[active])
  function key(m:number,black:boolean){
    const index=midis.indexOf(m)
    const pitch=index<0?pitchAt(m,flats):pitches[index]
    return <button type="button" onClick={()=>onKey(pitch)} data-black={black||undefined}
      data-example={index>=0||undefined} data-sounding={highlighted.includes(m)||undefined}
      aria-label={earName(pitch,es)}>{earName(pitch,es)}</button>
  }
  return <div ref={keyboard} className={s.scroll}>
    <div className={s.keyboard} style={{minWidth:whites.length*52}}>
      {whites.map((m,i)=><div key={m}>{key(m,false)}{whites[i+1]===m+2&&key(m+1,true)}</div>)}
    </div>
  </div>
}

export function EarModel({pitches,bpm=75,volume=.55,chord=false,cue,reference=false}:{pitches:string[];bpm?:number;volume?:number;chord?:boolean;cue?:EarCue;reference?:boolean}){
  const es=useTranslation().locale==='es'
  const instrument=useEarInstrument()
  const selected=instrument==='piano'&&cue?.timbre?cue.timbre:instrument
  const [error,setError]=useState(false)
  const [extra,setExtra]=useState('')
  const tempo=cue?.bpm??bpm
  const sound=useNoteDemonstration({bpm:tempo,volume,beatsPerBar:2,countInBars:1})
  const piano=useRef<HTMLDetailsElement>(null)
  const active=sound.active
  const indices=active===null||active<0?[]:active===0&&chord?pitches.map((_,i)=>i):[active]
  function hit(pitch:string,i:number){
    setError(false);setExtra(pitch)
    if(piano.current)piano.current.open=true
    void sound.play([{...earSteps([pitch])[0],index:i<0?-2:chord?i+1:i}],{preview:true,timbre:chooseInstrument(selected,[pitch])}).catch(()=>{sound.stop();setError(true)})
  }
  const lit=chord&&active!==null&&active>0?[active-1]:indices
  return <div className={s.model}>
    <EarStaff pitches={pitches} chord={chord} active={lit} onHit={i=>hit(pitches[i],i)}/>
    <EarListen sound={sound} reference={reference} pitches={pitches} bpm={tempo} cue={cue??{pitches,chord}}/>
    {error&&<p role="alert">{es?'Vuelve a tocar la nota.':'Try playing the note again.'}</p>}
    <details ref={piano} className={s.fold}>
      <summary><Piano size={18}/>{es?'Ver las notas en el piano':'Show notes on the piano'}</summary>
      <EarKeyboard pitches={pitches} onKey={p=>hit(p,pitches.indexOf(p))} active={active===-2?[extra]:lit.map(i=>pitches[i]).filter(Boolean)}/>
    </details>
    {(cue?.timbre??selected)==='liam'&&<small>{es?'La voz masculina canta una octava por debajo de la nota escrita.':'The male voice sings one octave below the written pitch.'}</small>}
  </div>
}
