'use client'
import {useRef,useState,type ReactNode} from 'react'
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
 const paragraphs=es?[
  'Cada <b>escala mayor o menor</b> posee una estructura melódica y armónica determinada por la disposición de sus sonidos y la relación entre sus intervalos. Sobre cada uno de sus grados podemos construir diferentes acordes, cuyas notas también pueden interpretarse en forma de arpegio.',
  'Un <b>acorde</b> es la combinación de tres o más notas diferentes que suenan simultáneamente y forman una unidad armónica. En el pentagrama, sus notas se representan verticalmente, unas encima de otras.',
  'Una de las estructuras fundamentales de la armonía es la <b>tríada</b>, un acorde formado por tres notas que pueden ordenarse por intervalos de tercera. En la tríada construida sobre la tónica de la escala, sus componentes son la <b>fundamental (primer grado), la tercera (tercer grado) y la quinta (quinto grado)</b>. Según los intervalos que se forman entre la fundamental y las otras dos notas, las tríadas se clasifican en <b>mayores, menores, aumentadas y disminuidas</b>.',
  'El <b>arpegio</b> consiste en interpretar sucesivamente las notas que componen un acorde, una después de otra, en sentido ascendente, descendente o combinado. De esta manera, podemos escuchar melódicamente los componentes de una estructura armónica.',
  'En la escala de <b>Sol mayor</b>, los grados primero, tercero y quinto (I, III y V) corresponden a las notas <b>Sol, Si y Re</b>, que constituyen el acorde perfecto mayor de Sol.',
  '<b>Solo a modo de demostración.</b> A continuación verás un ejemplo de cada una de las cuatro clases de tríadas. En este curso estudiaremos únicamente las tríadas perfectas mayores y menores, sus arpegios y los acordes de séptima de dominante (V7) de las respectivas tonalidades, también en forma de arpegio.',
 ]:[
  'Each <b>major or minor scale</b> has a melodic and harmonic structure determined by the order of its notes and the relationships between their intervals. We can build different chords on each scale degree and play their notes as an arpeggio.',
  'A <b>chord</b> combines three or more different notes that sound together as a harmonic unit. On the staff, the notes are stacked vertically.',
  'One of the basic structures of harmony is the <b>triad</b>, a three-note chord that can be arranged in thirds. In a triad built on the tonic of the scale, the notes are the <b>root (first degree), third (third degree) and fifth (fifth degree)</b>. The intervals from the root to the other two notes determine whether the triad is <b>major, minor, augmented or diminished</b>.',
  'An <b>arpeggio</b> sounds the notes of a chord one at a time, ascending, descending or combining both directions. This lets us hear the components of a harmonic structure as a melody.',
  'In <b>G major</b>, the first, third and fifth scale degrees (I, III and V) are <b>G, B and D</b>. Together they form the G major triad.',
  '<b>For demonstration only.</b> Below you will see one example of each of the four types of triads. In this course we will study only major and minor triads and the dominant seventh chords (V7) of their respective keys, both as chords and as arpeggios.',
 ]
 return {...page,title,blocks:[...paragraphs.map(text=>({...page.blocks[0],text})),...page.blocks.slice(1)]}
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

const qualities=[
 {name:['Sol menor','G minor'],pitches:['G4','Bb4','D5']},
 {name:['Sol disminuido','G diminished'],pitches:['G4','Bb4','Db5']},
 {name:['Sol aumentado','G augmented'],pitches:['G4','B4','D#5']},
] as const

export function demonstrationChord(major:BookAudio,index:number):BookAudio{
 const events=major.events.map((event,i)=>{
  const pitch=qualities[index].pitches[i]
  return {...event,pitch,frequency:lessonNote(pitch).frequency}
 })
 return {...major,events}
}

const y=(pitch:string)=>92-(staffStep(pitch)-staffStep('E4'))*8
const bravura={fontFamily:'ChordBravura',fontSize:64}
function ChordStaff({comparison,title,children}:{comparison:boolean;title:string;children:ReactNode}){
 const width=comparison?786:410
 return <div data-staff-viewport tabIndex={0}>
  <svg data-standard-staff viewBox={'0 0 '+width+' 162'} style={staffSize(staffDisplayWidth(width,16),width)} role="group" aria-label={title+' · 4/4'}>
   <style>{"@font-face{font-family:ChordBravura;src:url('/fonts/notation/bravura.woff2')}"}</style>
   <g transform={comparison?'translate(0 18)':undefined}>
    {[28,44,60,76,92].map(line=><path key={line} d={'M6 '+line+'H'+(width-7)} stroke="currentColor" opacity=".65"/>)}
    <text fill="currentColor" style={bravura}>
     <tspan x="10" y="76">{'\uE050'}</tspan><tspan x="57" y="28">{'\uE262'}</tspan>
     <tspan x="83" y="44">{'\uE084'}</tspan><tspan x="83" y="76">{'\uE084'}</tspan>
    </text>
    <path stroke="currentColor" d={'M'+(width-15)+' 28v64'}/><path stroke="currentColor" strokeWidth="5" d={'M'+(width-8)+' 28v64'}/>
    {children}
   </g>
  </svg>
 </div>
}

type ChordProps={
 arpeggio:BookAudio;dominant:boolean;settings:DemonstrationSettings&{volume?:number};showNames:boolean;children?:ReactNode
}

export function GMajorChord(props:ChordProps){
 return <>
  <ChordPanel {...props} comparison={false}/>
  {!props.dominant&&<ChordPanel arpeggio={props.arpeggio} dominant={false} settings={props.settings} showNames={props.showNames} comparison/>}
 </>
}

function ChordPanel({arpeggio,dominant,settings,showNames,children,comparison}:ChordProps&{comparison:boolean}){
 const {es}=useBookTranslation()
 const [selected,setSelected]=useState(0)
 const base=blockChord(arpeggio,dominant)
 const score=comparison?demonstrationChord(base,selected):base,notes=score.events
 const key=comparison?gMajorPlate+':qualities':dominant?gMajorPlate+':V7':gMajorPlate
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
 const label=(pitch:string)=>(es?['Do','Re','Mi','Fa','Sol','La','Si']['CDEFGAB'.indexOf(pitch[0])]:pitch[0])+pitch.slice(1).replace('#','♯').replace('b','♭')
 const number=(es?'Ejemplo ':'Example ')+(dominant?3:1)
 const title=dominant?(es?'Acorde de séptima de dominante (V7)':'Dominant seventh chord (V7)'):(es?'Acorde de Sol mayor':'G major chord')
 const detail=dominant
  ?(es?'Re es la fundamental, Fa♯ la tercera mayor, La la quinta justa y Do la séptima menor. El sostenido de la armadura se aplica al Fa.':'D is the root, F♯ the major third, A the perfect fifth and C the minor seventh. The sharp in the key signature applies to F.')
  :(es?'En esta tríada perfecta mayor, Sol es la fundamental, Si la tercera mayor y Re la quinta justa.':'In this major triad, G is the root, B the major third and D the perfect fifth.')
 const heading=comparison?(es?'Demostración · Otras tríadas sobre Sol':'Demonstration · Other triads on G'):number+' · '+title
 const instruction=es?'Toca cada acorde para escucharlo por separado. Sol permanece fijo. Observa qué cambia en la tercera y en la quinta.':'Select each chord to hear it separately. G stays the same. Notice what changes in the third and fifth.'
 return <section className={styles.listeningExample} aria-label={heading}>
  <div className={styles.exampleHeader}>
   <h3>{heading}</h3>
   <p>{comparison?instruction:es?'Escucha cómo todas las notas empiezan juntas y se sostienen durante cuatro tiempos.':'Listen for all the notes starting together and lasting four beats.'}</p>
   {!comparison&&<div className={styles.bookProse}>{detail}</div>}
  </div>
  <ChordStaff comparison={comparison} title={heading}>
   {comparison?qualities.map(({name,pitches},index)=>{
    const current=selected===index
    const chordName=name[es?0:1]
    const choose=()=>{
     if(current&&player.playing){stop();return}
     setSelected(index)
     void player.play(demonstrationChord(base,index),key,undefined,{key,bpm:base.bpm})
    }
    return <g key={chordName} transform={'translate('+(221+index*220)+' 0)'}>
     {index>0&&<path d="M-110 28v64" stroke="currentColor"/>}
     <g role="button" tabIndex={0} aria-label={(es?'Escuchar ':'Play ')+chordName+' · '+pitches.map(label).join(' ')}
      aria-pressed={current} style={{cursor:'pointer'}} onClick={choose}
      onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose()}}}>
      <rect x="-104" y="-14" width="208" height="148" rx="10" fill="transparent"/>
      <text textAnchor="middle" y="5" fill={current?'var(--notation-accent)':'var(--manual-green)'} fontSize="17" fontWeight="700">{chordName}</text>
      {pitches.map((pitch,i)=>{
       const sounding=current&&active.includes(i)
       return <g key={pitch} data-sounding={sounding||undefined} style={{color:sounding?'var(--notation-accent)':undefined}}>
        {pitch.length>2&&<text style={bravura} fill="currentColor" x={index===1&&i===2?-55:-35} y={y(pitch)}>{pitch[1]==='b'?'\uE260':'\uE262'}</text>}
        <RhythmGlyph index={0} centerHead x={0} y={y(pitch)} size={60}/>
       </g>
      })}
      {showNames&&<text textAnchor="middle" y="124" fontSize="16" fill="currentColor">{pitches.map(label).join(' · ')}</text>}
     </g>
    </g>
   }):<>
    {[108,124].filter(line=>line<=y(notes[0].pitch)).map(line=><path key={line} stroke="currentColor" strokeWidth="1.6" d={`M229 ${line}h46`}/>)}
    {notes.map(({pitch},i)=><g key={pitch} tabIndex={0} role="button" aria-label={(es?'Escuchar ':'Play ')+label(pitch)}
     data-sounding={active.includes(i)||undefined} style={{cursor:'pointer',color:active.includes(i)?'var(--notation-accent)':undefined}}
     onClick={()=>play(i)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();play(i)}}}>
      <RhythmGlyph index={0} centerHead x={252} y={y(pitch)} size={60}/>
      <rect x="230" width="44" y={y(pitch)-8} height="16" fill="transparent"/>
    </g>)}
    {showNames&&active.length>0&&<text x="252" y="157" textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--manual-green)">{notes.filter(n=>active.includes(n.visualIndex)).map(n=>label(n.pitch)).join(' · ')}</text>}
   </>}
  </ChordStaff>
  <div className={styles.examplePlayback} ref={piano}>
   <ScalePianoReference kind="chord" notes={notes} active={active} onNote={play} onStop={stop}/>
   <ListenExampleCard bpm={player.tempoFor(score.bpm,key)} playing={player.playing} title={es?'Reproducir':'Play'}
    detail={player.count?(es?'Cuenta previa · ':'Count-in · ')+player.count:comparison?qualities[selected].name[es?0:1]:number}
    onClick={()=>player.playing?stop():void player.play(score,key,undefined,{key,bpm:score.bpm})}>{children}</ListenExampleCard>
   {player.error&&<p role="alert">{es?'No se pudo iniciar el sonido. Inténtalo de nuevo.':'Audio could not start. Try again.'}</p>}
  </div>
 </section>
}
