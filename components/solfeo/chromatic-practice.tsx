'use client'

import {useContext,useEffect,useMemo,useRef,useState} from 'react'
import {chromaticFragment,chromaticRounds} from '@/lib/solfeo/chromatic-practice'
import {practiceNoteName} from '@/lib/solfeo/key-signature-routines'
import {staffDisplayWidth,staffSize} from '@/lib/solfeo/staff-display'
import {ListenExampleCard} from './listen-example-card'
import {PlaybackNamesContext} from './manual-book-page'
import {MeterTraceBoard} from './meter-trace-board'
import {PracticeCompletionButton,usePracticeRounds} from './practice-completion-button'
import {useBookTranslation} from './use-book-translation'
import {useNoteDemonstration} from './use-note-demonstration'
import surface from './notation-surface.module.css'

const titles=[
  ['Traza los sostenidos al subir','Trace the sharps going up'],
  ['Traza los bemoles al bajar','Trace the flats going down'],
  ['Canta al subir con blancas','Sing up in half notes'],
  ['Canta al bajar con negras','Sing down in quarter notes'],
]

function Fragment({index,advance,skip}:{index:number;advance:()=>void;skip?:()=>void}){
  const {es}=useBookTranslation()
  const round=chromaticRounds[index]
  const {notes,strokes,bars,width}=useMemo(()=>chromaticFragment(round),[round])
  const demo=useNoteDemonstration({bpm:75,beatsPerBar:4,volume:.5})
  const [complete,setComplete]=useState(false)
  const [error,setError]=useState(false)
  const showNames=useContext(PlaybackNamesContext)?.showNames??true
  const start=useRef<HTMLParagraphElement>(null)
  const viewport=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    if(index>0)start.current?.scrollIntoView({block:'nearest'})
  },[index])
  useEffect(()=>{
    const frame=viewport.current
    if(!frame||demo.active===null||frame.scrollWidth<=frame.clientWidth)return
    const x=notes[demo.active].x*frame.scrollWidth/width
    if(x-36<frame.scrollLeft||x+24>frame.scrollLeft+frame.clientWidth)frame.scrollLeft=x-frame.clientWidth/2
  },[demo.active,notes,width])
  const title=titles[index][es?0:1]
  const last=index===chromaticRounds.length-1
  const play=async(one?:number)=>{
    setError(false)
    try{
      if(one!==undefined)await demo.play([notes[one]],{preview:true})
      else await demo.play(notes,{onComplete:()=>{if(!round.trace)setComplete(true)}})
    }catch{demo.stop();setError(true)}
  }
  const staff=<>
    {[56,68,80,92,104].map(y=><path key={y} d={`M12 ${y}H${width-13}`} stroke="currentColor" opacity=".7"/>)}
    <g fill="currentColor" fontFamily="Bravura" fontSize="48">
      <text x="17" y="92">{'\uE050'}</text>
      {[68,92].map(y=><text key={y} x="54" y={y}>{'\uE084'}</text>)}
    </g>
    {bars.map(x=><path key={x} d={`M${x} 56v48`} stroke="currentColor"/>)}
    <path d={`M${width-13} 56v48`} stroke="currentColor" strokeWidth="4"/>
    {notes.map(({pitch,x,y,index:i,sign,beats})=>{
      const name=practiceNoteName(pitch,es)
      const active=demo.active===i
      const down=y<=80
      const ink=active?'var(--notation-accent)':'currentColor'
      const hear=()=>void play(i)
      return <g key={pitch} role="button" tabIndex={0} aria-label={(es?'Escuchar ':'Listen to ')+name}
        onClick={hear} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();hear()}}} style={{cursor:'pointer'}}>
        <rect x={x-14} y={y-16} width="28" height="32" fill="transparent"/>
        {y===116&&<path d={`M${x-11} 116h22`} stroke="currentColor"/>}
        {!round.trace&&sign&&<text x={x-23} y={y} fontFamily="Bravura" fontSize="48" fill={ink}>{sign==='sharp'?'\uE262':'\uE260'}</text>}
        <text x={x-6} y={y} fontFamily="Bravura" fontSize="48" fill={ink}>{beats===2?(down?'\uE1D4':'\uE1D3'):(down?'\uE1D6':'\uE1D5')}</text>
        {showNames&&<text x={x} y="147" textAnchor="middle" fill={ink} fontWeight={active?700:500} fontSize="13">{name}</text>}
      </g>
    })}
  </>
  return <section className="space-y-4 text-center">
    <style>{`@font-face{font-family:Bravura;src:url('/fonts/notation/bravura.woff2') format('woff2');font-display:swap}`}</style>
    <p ref={start} className="scroll-mt-20 text-sm font-semibold" role="status">{es?'Rutina':'Round'} {index+1} / {chromaticRounds.length} · 4/4</p>
    <h2 className="text-xl font-semibold">{title}</h2>
    <p className="mx-auto max-w-2xl">{round.trace
      ?(es?'Traza cada signo antes de la nota, a la altura de su cabeza. Escucha el fragmento y cántalo. Cada blanca dura dos tiempos.':'Trace each sign before the note, level with its notehead. Listen and sing the phrase. Hold each half note for two beats.')
      :round.beats===2?(es?'Escucha el modelo y canta con él. Sube un semitono en cada paso y sostén cada nota dos tiempos.':'Listen and sing along. Go up a half step each time and hold each note for two beats.')
      :(es?'Escucha el modelo y canta con él. Baja un semitono en cada paso y canta una nota por tiempo.':'Listen and sing along. Go down a half step each time and sing one note per beat.')}</p>
    <div ref={viewport} className={surface.surface} data-staff-viewport role="region" tabIndex={0} aria-label={es?'Pentagrama de práctica':'Practice staff'}>
      {round.trace?<div style={{minWidth:width}}>
        <MeterTraceBoard label={title} strokes={strokes} height={166} width={width} autoFinish completedColor="var(--notation-accent)" onFinish={()=>setComplete(true)} onReset={()=>setComplete(false)}>{staff}</MeterTraceBoard>
      </div>:<svg data-standard-staff viewBox={`0 0 ${width} 166`} style={staffSize(staffDisplayWidth(width,12))}>{staff}</svg>}
    </div>
    <ListenExampleCard playing={demo.playing} bpm={demo.tempo} title={es?'Escuchar ejemplo':'Listen to example'} detail={demo.count?(es?'Cuenta previa ':'Count-in ')+demo.count:'4/4'} onClick={()=>demo.playing?demo.stop():void play()}/>
    {error&&<p role="alert">{es?'No se pudo iniciar el audio. Inténtalo de nuevo.':'Audio could not start. Please try again.'}</p>}
    <PracticeCompletionButton disabled={!complete} onClick={advance} onSkip={skip}
      reminder={round.trace?(es?'Completa los trazos de los dos signos.':'Finish tracing both signs.'):(es?'Escucha el fragmento completo y cántalo a tu ritmo.':'Listen to the full phrase and sing it at your own pace.')}>
      {last?(es?'Terminar ejercicio':'Finish exercise'):(es?'Siguiente rutina':'Next round')}
    </PracticeCompletionButton>
  </section>
}

export function ChromaticPractice({onComplete}:{onComplete:()=>void}){
  const [index,setIndex]=useState(0)
  const {advance,skip}=usePracticeRounds(index+1<chromaticRounds.length?()=>setIndex(index+1):undefined,onComplete)
  return <Fragment key={index} index={index} advance={advance} skip={skip}/>
}
