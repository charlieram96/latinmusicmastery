'use client'
import {useRef,type ReactNode} from 'react'
import {transpose} from '@tonaljs/note'
import {lessonNote} from '@/lib/solfeo/notes'
import {staffStep} from '@/lib/solfeo/key-signature-routines'
import {staffDisplayWidth,staffSize} from '@/lib/solfeo/staff-display'
import type {ManualPage} from './manual-book-page'
import {useBookAudio,type BookAudio} from './use-book-audio'
import {useNoteDemonstration,type DemonstrationSettings} from './use-note-demonstration'
import {useBookTranslation} from './use-book-translation'
import {ListenExampleCard} from './listen-example-card'
import {RhythmGlyph} from './rhythm-value-symbol'
import {ScalePianoReference} from './scale-piano-reference'
import styles from './manual-book-page.module.css'

// The G major arpeggio plate on 4.3, page 3, shared by the two editions.
export const gMajorPlate='ad0387780e02c39b'
// Keep the scale immediately below the degree player in both editions of 4.3.
export function mergeGMajorScale(classId:string,pages:ManualPage[]):ManualPage[]{
 if(classId!=='local-solfeo-m05-c20'&&classId!=='local-solfeo-kids-m05-c20')return pages
 const [degrees,scale,...following]=pages
 if(degrees?.blocks.at(-1)?.vector!=='57dab105bd7038e7'||!scale?.blocks.some(b=>b.vector==='b59b3ad62a5b1a5c'))return pages
 return [{...degrees,layout:'full-width',blocks:[
  ...degrees.blocks,{type:'h',text:scale.title},...scale.blocks,
 ]},...following]
}

export function comparisonPage(page:ManualPage,es:boolean){
 if(page.blocks[1]?.vector!==gMajorPlate||page.blocks[0].type!=='p')return page
 const title=es?'Sol mayor · Acordes y arpegios de la tríada y de la dominante V7':'G major · Tonic triad and dominant seventh as chords and arpeggios'
 const text=es
  ?'El <b>acorde</b> y el <b>arpegio</b> contienen las mismas notas. En el acorde las escuchamos <b>al mismo tiempo</b> y las vemos una encima de otra. En el arpegio las escuchamos <b>una después de otra</b> y las leemos de izquierda a derecha. Compara primero la tríada de Sol mayor y después el acorde de séptima de dominante (V7). En los arpegios, los números romanos identifican los componentes del acorde y los corchetes indican su distancia desde la fundamental.'
  :'A <b>chord</b> and its <b>arpeggio</b> contain the same notes. In a chord we hear them <b>together</b> and see them stacked vertically. In an arpeggio we hear them <b>one at a time</b> and read them from left to right. Compare the G major triad first, then the dominant seventh chord (V7). In the arpeggios, Roman numerals identify the chord members and brackets show their distance from the root.'
 return {...page,title,blocks:[{...page.blocks[0],text},...page.blocks.slice(1)]}
}

// Use the ascending notes already in the lesson, omitting the doubled tonic.
export function blockChord(arpeggio:BookAudio,dominant:boolean):BookAudio{
 const duration=4*60/arpeggio.bpm
 const events=arpeggio.events.slice(0,dominant?4:3).map(({pitch:source,gain},visualIndex)=>{
  const pitch=dominant?source:transpose(source,'8P')
  return {pitch,frequency:lessonNote(pitch).frequency,visualIndex,start:0,duration,gain:gain/(dominant?2:Math.sqrt(3))}
 })
 return {bpm:arpeggio.bpm,duration,events,pulses:arpeggio.pulses?.slice(0,4),authoredTempo:true}
}

export function GMajorChord({arpeggio,dominant,settings,showNames,children}:{
 arpeggio:BookAudio;dominant:boolean;settings:DemonstrationSettings&{volume?:number};showNames:boolean;children?:ReactNode
}){
 const {es}=useBookTranslation()
 const score=blockChord(arpeggio,dominant),notes=score.events
 const key=dominant?gMajorPlate+':V7':gMajorPlate
 const demo=useNoteDemonstration(settings)
 const player=useBookAudio(settings.volume,()=>{demo.stop();settings.onDemoStart?.()},settings.bpm)
 const active=demo.active===null?player.active:[demo.active]
 const piano=useRef<HTMLDivElement>(null)
 const stop=()=>{demo.stop();player.stop()}
 const play=(index:number)=>{
  const {pitch,frequency}=notes[index]
  player.stop()
  const keys=piano.current?.querySelector('details')
  if(keys)keys.open=true
  void demo.play([{pitch,frequency,beats:4,index}],{preview:true})
 }
 const label=(pitch:string)=>(es?['Do','Re','Mi','Fa','Sol','La','Si']['CDEFGAB'.indexOf(pitch[0])]:pitch[0])+pitch.slice(1).replace('#','♯')
 const number=(es?'Ejemplo ':'Example ')+(dominant?3:1)
 const title=dominant?(es?'Acorde de séptima de dominante (V7)':'Dominant seventh chord (V7)'):(es?'Acorde de Sol mayor':'G major chord')
 const detail=dominant
  ?(es?'Re es la fundamental, Fa♯ la tercera mayor, La la quinta justa y Do la séptima menor. El sostenido de la armadura se aplica al Fa.':'D is the root, F♯ the major third, A the perfect fifth and C the minor seventh. The sharp in the key signature applies to F.')
  :(es?'En esta tríada perfecta mayor, Sol es la fundamental, Si la tercera mayor y Re la quinta justa.':'In this major triad, G is the root, B the major third and D the perfect fifth.')
 const y=(pitch:string)=>92-(staffStep(pitch)-staffStep('E4'))*8
 return <section className={styles.listeningExample} aria-label={number+' · '+title}>
  <div className={styles.exampleHeader}>
   <h3>{number} · {title}</h3>
   <p>{es?'Escucha cómo todas las notas empiezan juntas y se sostienen durante cuatro tiempos.':'Listen for all the notes starting together and lasting four beats.'}</p>
   <div className={styles.bookProse}>{detail}</div>
  </div>
  <div data-staff-viewport tabIndex={0}>
   <svg data-standard-staff viewBox="0 0 410 162" style={staffSize(staffDisplayWidth(410,16),410)} role="group" aria-label={title+' · 4/4'}>
    <style>{"@font-face{font-family:ChordBravura;src:url('/fonts/notation/bravura.woff2')}"}</style>
    {[28,44,60,76,92].map(line=><path key={line} d={`M6 ${line}H403`} stroke="currentColor" opacity=".65"/>)}
    <text fill="currentColor" style={{fontFamily:'ChordBravura',fontSize:64}}>
     <tspan x="10" y="76">{'\uE050'}</tspan><tspan x="57" y="28">{'\uE262'}</tspan>
     <tspan x="83" y="44">{'\uE084'}</tspan><tspan x="83" y="76">{'\uE084'}</tspan>
    </text>
    <path stroke="currentColor" d="M395 28v64"/><path stroke="currentColor" strokeWidth="5" d="M402 28v64"/>
    {[108,124].filter(line=>line<=y(notes[0].pitch)).map(line=><path key={line} stroke="currentColor" strokeWidth="1.6" d={`M229 ${line}h46`}/>)}
    {notes.map(({pitch},i)=><g key={pitch} tabIndex={0} role="button" aria-label={(es?'Escuchar ':'Play ')+label(pitch)}
     data-sounding={active.includes(i)||undefined} style={{cursor:'pointer',color:active.includes(i)?'var(--notation-accent)':undefined}}
     onClick={()=>play(i)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();play(i)}}}>
      <RhythmGlyph index={0} centerHead x={252} y={y(pitch)} size={60}/>
      <rect x="230" width="44" y={y(pitch)-8} height="16" fill="transparent"/>
    </g>)}
    {showNames&&active.length>0&&<text x="252" y="157" textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--manual-green)">{notes.filter(n=>active.includes(n.visualIndex)).map(n=>label(n.pitch)).join(' · ')}</text>}
   </svg>
  </div>
  <div className={styles.examplePlayback} ref={piano}>
   <ScalePianoReference kind="chord" notes={notes} active={active} onNote={play} onStop={stop}/>
   <ListenExampleCard bpm={player.tempoFor(score.bpm,key)} playing={player.playing} title={es?'Reproducir':'Play'}
    detail={player.count?(es?'Cuenta previa · ':'Count-in · ')+player.count:number}
    onClick={()=>player.playing?stop():void player.play(score,key,undefined,{key,bpm:score.bpm})}>{children}</ListenExampleCard>
   {player.error&&<p role="alert">{es?'No se pudo iniciar el sonido. Inténtalo de nuevo.':'Audio could not start. Try again.'}</p>}
  </div>
 </section>
}
