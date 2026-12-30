'use client'
import {TimeSignature} from './rhythm-staff'
import {ReferencePanel} from './reference-panel'
import {useRef,useState,type ReactNode} from 'react'
import {transpose} from '@tonaljs/note'
import {lessonNote} from '@/lib/solfeo/notes'
import {staffStep,practiceNoteName} from '@/lib/solfeo/key-signature-routines'
import {staffDisplayWidth,staffSize} from '@/lib/solfeo/staff-display'
import {minorText} from './e-minor-text'
import {scaleFor,signatureLabel,noteLabel,pitchClass,localSign,type ScaleLesson} from '@/lib/solfeo/scale-lessons'
import type {ManualPage,Vector} from './manual-book-page'
import {useBookAudio,type BookAudio} from './use-book-audio'
import {useNoteDemonstration,type DemonstrationSettings} from './use-note-demonstration'
import {useBookTranslation} from './use-book-translation'
import {ListenExampleCard} from './listen-example-card'
import {RhythmGlyph} from './rhythm-value-symbol'
import {ScalePianoReference} from './scale-piano-reference'
import styles from './manual-book-page.module.css'

// The G major arpeggio plate on 4.3, page 3, shared by the two editions.
export const gMajorPlate='ad0387780e02c39b'
export const gMajorScale='b59b3ad62a5b1a5c'
export const eMinorPlate='99fe64c378b92ee0'
export const eHarmonicMinorScale='f0570cf173e1b659'
export const eMelodicMinorScale='8f73a1d5384f43db'
function degreeTitle(k:ScaleLesson,melodic:boolean,es:boolean){
 const root=noteLabel(k.minorNotes[0],es)
 return es?'Grados de '+root+' menor '+(melodic?'melódica ascendente':'armónica')+' del I al VIII'
  :'Degrees I to VIII of '+(melodic?'ascending ':'')+root+(melodic?' melodic minor':' harmonic minor')
}

// The three forms share the same staff positions. Read altered pitches from
// the existing ascent, keeping the natural-minor degree model's 4/4 timing.
export function minorDegreeVector(id:string,vectors:Record<string,Vector>,es:boolean):Vector|undefined{
 const k=scaleFor(id)
 if(!k||!id.endsWith('-degrees'))return
 const melodic=id===k.melodic+'-degrees'
 const template=vectors[k.minorDegrees]
 const scale=vectors[melodic?k.melodic:k.harmonic]
 if(!template?.audio||!scale)return
 const notes=template.notes.map((n,i)=>({...n,pitch:lessonNote(scale.notes[i].pitch).name}))
 const events=template.audio.events.map(event=>{
  const pitch=notes[event.visualIndex].pitch
  return {...event,pitch,frequency:lessonNote(pitch).frequency}
 })
 const signs=notes.map((n,i)=>n.pitch===template.notes[i].pitch?''
  :`<text data-local-sign="${i}" x="${n.x-18}" y="${n.y}" style="font-family:Bravura;font-size:23.8px" fill="var(--local-${i},currentColor)">${localSign(n.pitch,k)}</text>`).join('')
 const svg=template.svg.replace(/Grados de [^<]+: del I al VIII/,degreeTitle(k,melodic,es))
  .replace(/<text x="[^"]+"([^>]+)>Subtónica</,`<text x="${notes[6].x}" text-anchor="middle"$1>Sensible<`)+signs
 return {...template,notes,svg,audio:{...template.audio,events}}
}

function proseBlocks(texts:string[]){
 return texts.map(text=>({type:'p',text}))
}

function minorScalePage(page:ManualPage,scale:string,es:boolean):ManualPage{
 const k=scaleFor(scale)!
 const melodic=scale===k.melodic
 const root=noteLabel(k.minorNotes[0],es)
 const copy=minorText(k,es)
 return {...page,layout:'full-width',blocks:[
  ...proseBlocks(melodic?copy.melodic:copy.harmonic),
  {type:'h',text:degreeTitle(k,melodic,es)},{type:'diagram',kind:'score',vector:scale+'-degrees'},
  {type:'h',text:es?page.title+' ascendente y descendente':root+(melodic?' melodic minor':' harmonic minor')+' ascending and descending'},
  page.blocks.at(-1)!,{type:'p',kind:'course-note',text:copy.note.join('\n\n')},
 ]}
}

function withScale(degrees:ManualPage,scale:ManualPage):ManualPage{
 return {...degrees,layout:'full-width',blocks:[
  ...degrees.blocks,{type:'h',text:scale.title},...scale.blocks,
 ]}
}

// Merge only a complete, matching set. Other lessons and already merged
// pages must pass through unchanged, including the signature introduction.
export function mergeGMajorScale(classId:string,pages:ManualPage[]):ManualPage[]{
 const [degrees,scale,chords,relative,natural,harmonic,melodic,minorChords]=pages
 const k=scaleFor(degrees?.blocks.at(-1)?.vector)
 if(!k||pages.length!==8||!/^local-solfeo-(kids-)?m05-c\d+$/.test(classId)||Number(classId.split('-c').at(-1))!==k.number)return pages
 const ids=[k.majorDegrees,k.major,k.majorChords,k.minorDegrees,k.natural,k.harmonic,k.melodic,k.minorChords]
 if(pages.some((page,i)=>page.blocks.at(-1)?.vector!==ids[i]))return pages
 const minor=withScale(relative,natural)
 return [withScale(degrees,scale),chords,{...minor,blocks:[...minor.blocks,...minorChords.blocks]},harmonic,melodic]
}

export function chordLesson(plate:string|undefined,es:boolean){
 const k=scaleFor(plate)
 if(!plate||!k||(plate!==k.majorChords&&plate!==k.minorChords))return
 const minor=plate===k.minorChords
 const notes=minor?k.minorNotes:k.majorNotes
 const [root,,third,,fifth]=notes.map(p=>noteLabel(p,es))
 const name=root+(minor?(es?' menor':' minor'):(es?' mayor':' major'))
 return {plate,minor,key:k,signature:k.signature,tonic:notes[0],review:minor?k.harmonic:k.major,name,root,third,fifth}
}
const pitchLabel=practiceNoteName
type ChordLesson=NonNullable<ReturnType<typeof chordLesson>>

function minorPage(page:ManualPage,{name,root,third,fifth,tonic}:ChordLesson,es:boolean):ManualPage{
 const title=name+(es?' · Acordes y arpegios de la tríada y de la dominante V7':' · Tonic triad and dominant seventh as chords and arpeggios')
 const paragraphs=es?[
  'En la escala de <b>'+name+'</b>, los grados primero, tercero y quinto corresponden a las notas <b>'+root+', '+third+' y '+fifth+'</b>. Juntas forman la <b>tríada perfecta menor</b> sobre la tónica.',
  'Desde la fundamental, <b>'+root+'</b>, hasta <b>'+third+'</b> hay una tercera menor (tres semitonos). De <b>'+root+'</b> a <b>'+fifth+'</b> hay una quinta justa (siete semitonos).',
  'Escucha primero las tres notas a la vez en el <b>acorde</b>. Después, reconoce esas mismas notas una a una en el <b>arpegio</b> ascendente y descendente.',
 ]:[
  'In <b>'+name+'</b>, the first, third and fifth scale degrees are <b>'+root+', '+third+' and '+fifth+'</b>. Together they form the <b>minor triad</b> on the tonic.',
  'From the root, <b>'+root+'</b>, to <b>'+third+'</b> is a minor third (three semitones). From <b>'+root+'</b> to <b>'+fifth+'</b> is a perfect fifth (seven semitones).',
  'First listen to all three notes together as a <b>chord</b>. Then listen for those same notes one at a time in the ascending and descending <b>arpeggio</b>.',
 ]
 return {...page,title,blocks:[...paragraphs.map((text,i)=>({type:'p',text,triadRoot:i===1?tonic:undefined})),...page.blocks]}
}

export function comparisonPage(page:ManualPage,es:boolean):ManualPage{
 const scale=page.blocks.at(-1)?.vector
 const k=scaleFor(scale)
 if(!k||!scale)return page
 if(scale===k.harmonic||scale===k.melodic)return minorScalePage(page,scale,es)
 const lesson=chordLesson(scale,es)
 if(!lesson)return page
 const {root,third,fifth,name}=lesson
 if(lesson.minor&&page.blocks.some(b=>b.vector===k.minorDegrees)){
  const chords=minorPage({...page,blocks:page.blocks.slice(-1)},lesson,es)
  const major=noteLabel(k.majorNotes[0],es)
  const title=es?name+' · Relativa de '+major+' mayor':name+' · Relative minor of '+major+' major'
  const degrees=page.blocks.find(b=>b.vector===k.minorDegrees)!
  const natural=page.blocks.find(b=>b.vector===k.natural)
  const copy=minorText(k,es)
  return {...page,title,blocks:[
   ...proseBlocks(copy.relative),
   {type:'h',text:es?'Escala de '+name+' natural':root+' natural minor scale'},
   ...proseBlocks(copy.natural),
   {type:'h',text:es?'Grados de '+name+' del I al VIII':'Degrees I to VIII of '+name},degrees,
   ...(natural?[{type:'h',text:es?name+' natural ascendente y descendente':root+' natural minor ascending and descending'},natural]:[]),
   {type:'h',text:chords.title},...chords.blocks,
  ]}
 }
 if(lesson.minor)return minorPage(page,lesson,es)
 const title=name+(es?' · Acordes y arpegios de la tríada y de la dominante V7':' · Tonic triad and dominant seventh as chords and arpeggios')
 const paragraphs=es?[
  'Cada <b>escala mayor o menor</b> presenta una estructura interválica determinada por la disposición de sus sonidos y las distancias que existen entre ellos. Esta estructura constituye la base para el desarrollo melódico y armónico de la música tonal. Sobre cada uno de sus grados podemos construir diferentes acordes, cuyas notas también pueden interpretarse en forma de arpegio.',
  'Un <b>acorde</b> es la combinación de tres o más notas diferentes que suenan simultáneamente y forman una unidad armónica. En el pentagrama, sus notas se representan verticalmente, unas encima de otras.',
  'Una de las estructuras fundamentales de la armonía es la <b>tríada</b>, un acorde formado por tres notas que pueden ordenarse por intervalos de tercera. En la tríada construida sobre la tónica de la escala, sus componentes son la <b>fundamental (primer grado), la tercera (tercer grado) y la quinta (quinto grado)</b>. Según los intervalos que se forman entre la fundamental y las otras dos notas, las tríadas se clasifican en <b>mayores, menores, aumentadas y disminuidas</b>.',
  'El <b>arpegio</b> consiste en interpretar sucesivamente las notas que componen un acorde, una después de otra, en sentido ascendente, descendente o combinado. De esta manera, podemos escuchar melódicamente los componentes de una estructura armónica.',
  'En la escala de <b>'+name+'</b>, los grados primero, tercero y quinto (I, III y V) corresponden a las notas <b>'+root+', '+third+' y '+fifth+'</b>, que constituyen el acorde perfecto mayor de '+root+'.',
  '<b>Solo a modo de demostración.</b> A continuación verás un ejemplo de cada una de las cuatro clases de tríadas. En este curso estudiaremos únicamente las tríadas perfectas mayores y menores, sus arpegios y los acordes de séptima de dominante (V7) de las respectivas tonalidades, también en forma de arpegio.',
 ]:[
  'Each <b>major or minor scale</b> has a pattern of intervals determined by the order of its notes and the distances between them. This pattern provides the foundation for melody and harmony in tonal music. We can build different chords on each scale degree and play their notes as an arpeggio.',
  'A <b>chord</b> combines three or more different notes that sound together as a harmonic unit. On the staff, the notes are stacked vertically.',
  'One of the basic structures of harmony is the <b>triad</b>, a three-note chord that can be arranged in thirds. In a triad built on the tonic of the scale, the notes are the <b>root (first degree), third (third degree) and fifth (fifth degree)</b>. The intervals from the root to the other two notes determine whether the triad is <b>major, minor, augmented or diminished</b>.',
  'An <b>arpeggio</b> sounds the notes of a chord one at a time, ascending, descending or combining both directions. This lets us hear the components of a harmonic structure as a melody.',
  'In <b>'+name+'</b>, the first, third and fifth scale degrees (I, III and V) are <b>'+root+', '+third+' and '+fifth+'</b>. Together they form the '+name+' triad.',
  '<b>For demonstration only.</b> Below you will see one example of each of the four types of triads. In this course we will study only major and minor triads and the dominant seventh chords (V7) of their respective keys, both as chords and as arpeggios.',
 ]
 const headings=es
  ?['Escala','Acorde','Tríada','Arpegio','Tríada perfecta mayor de '+root]
  :['Scale','Chord','Triad','Arpeggio','The '+root+' major triad']
 return {...page,title,blocks:[...paragraphs.map((text,i)=>({...page.blocks[0],text,conceptHeading:headings[i],triadRoot:i===2?lesson.tonic:undefined})),...page.blocks.slice(1)]}
}

// Use the ascending notes already in the lesson, omitting the doubled tonic.
export function blockChord(arpeggio:BookAudio,dominant:boolean,plate:string=gMajorPlate):BookAudio{
 const duration=4*60/arpeggio.bpm
 const events=arpeggio.events.slice(0,dominant?4:3).map(({pitch:source,gain},visualIndex)=>{
  const pitch=!dominant&&staffStep(arpeggio.events[0].pitch)<staffStep('A3')?transpose(source,'8P'):source
  return {pitch,frequency:lessonNote(pitch).frequency,visualIndex,start:0,duration,gain:gain/(dominant?2:Math.sqrt(3))}
 })
 return {bpm:arpeggio.bpm,duration,events,pulses:arpeggio.pulses?.slice(0,4),authoredTempo:true}
}

const types=[
 {name:['menor','minor'],intervals:['3m','5P'],triad:['Tríada menor','Minor triad'],third:['Tercera menor','Minor third'],fifth:['quinta justa','perfect fifth']},
 {name:['disminuido','diminished'],intervals:['3m','5d'],triad:['Tríada disminuida','Diminished triad'],third:['Tercera menor','Minor third'],fifth:['quinta disminuida','diminished fifth']},
 {name:['aumentado','augmented'],intervals:['3M','5A'],triad:['Tríada aumentada','Augmented triad'],third:['Tercera mayor','Major third'],fifth:['quinta aumentada','augmented fifth']},
] as const
function variants(tonic:string){
 return types.map(type=>({...type,pitches:[tonic,...type.intervals.map(interval=>transpose(tonic,interval))]}))
}

const triadIntervals=[['3M','5P'],...types.map(type=>type.intervals)] as const
export function TriadTypes({tonic,es}:{tonic:string;es:boolean}){
 const root=noteLabel(tonic,es)
 const title=es?'Tipos de tríada sobre '+root:'Types of triads on '+root
 const headers=es?['Tríada','Tercera','Quinta','Notas']:['Triad','Third','Fifth','Notes']
 const qualities=es?['Perfecta mayor','Perfecta menor','Disminuida','Aumentada']:['Major','Minor','Diminished','Augmented']
 const thirds=es?{'3M':'Mayor','3m':'Menor'}:{'3M':'Major','3m':'Minor'}
 const fifths=es?{'5P':'Justa','5d':'Disminuida','5A':'Aumentada'}:{'5P':'Perfect','5d':'Diminished','5A':'Augmented'}
 return <details className={styles.triadTypes}>
  <summary>{title}</summary>
  <div>
   <table aria-label={title}>
    <thead><tr>{headers.map(header=><th key={header} scope="col">{header}</th>)}</tr></thead>
    <tbody>{triadIntervals.map(([third,fifth],i)=>{
     const notes=[tonic,transpose(tonic,third),transpose(tonic,fifth)].map(pitch=>noteLabel(pitch,es))
     return <tr key={qualities[i]}>
      <th scope="row">{qualities[i]}</th><td>{thirds[third]}</td><td>{fifths[fifth]}</td><td>{notes.join('–')}</td>
     </tr>
    })}</tbody>
   </table>
  </div>
 </details>
}

export function TriadGuide({es,selected,tonic='G4'}:{es:boolean;selected:number;tonic?:string}){
 const qualities=variants(tonic)
 const root=noteLabel(tonic,es)
 const lang=es?0:1
 return <>
  <p>{es?root+' es la fundamental en los tres acordes. Para identificar cada tríada, mide la tercera y la quinta desde '+root+'.':root+' is the root of all three chords. To identify each triad, measure the third and fifth from '+root+'.'}</p>
  <dl data-lesson-prose="true" className="my-3 grid gap-1">
   {qualities.map(({triad,pitches,third,fifth},i)=>{
    const [root,middle,top]=pitches.map(note=>noteLabel(note,es))
    return <div key={triad[lang]} className="flex flex-wrap gap-x-3" aria-current={i===selected?true:undefined}>
     <dt className="w-44 font-bold" style={{color:i===selected?'var(--notation-accent)':'var(--manual-green)'}}>{triad[lang]}</dt>
     <dd>{third[lang]} ({root}–{middle}) {es?'y':'and'} {fifth[lang]} ({root}–{top}).</dd>
    </div>
   })}
  </dl>
  <p>{es?'Toca cada acorde del pentagrama y escucha cómo cambia su sonido.':'Select each chord on the staff and listen to how its sound changes.'}</p>
 </>
}

export function demonstrationChord(major:BookAudio,index:number):BookAudio{
 const qualities=variants(major.events[0].pitch)
 const events=major.events.map((event,i)=>{
  const pitch=qualities[index].pitches[i]
  return {...event,pitch,frequency:lessonNote(pitch).frequency}
 })
 return {...major,events}
}

const y=(pitch:string)=>92-(staffStep(pitch)-staffStep('E4'))*8
const bravura={fontFamily:'ChordBravura',fontSize:64}
const extraWidth=(signature:number)=>Math.max(0,Math.abs(signature)-1)*20
const ledgerLevels=[108,124,140,156,12,-4,-20,-36,-52]
function LedgerLines({pitches}:{pitches:string[]}){
 const steps=pitches.map(y)
 return <>{ledgerLevels.filter(line=>line>92?line<=Math.max(...steps):line>=Math.min(...steps)).map(line=>
  <path key={line} stroke="currentColor" strokeWidth="1.6" d={'M-22 '+line+'h44'}/>)}</>
}
function ChordStaff({extraBottom=0,comparison,title,children,lesson,sounding,positions=false,low=false,headroom=0}:{extraBottom?:number;lesson:ChordLesson;sounding:string[];comparison?:boolean;positions?:boolean;low?:boolean;headroom?:number;title:string;children:ReactNode}){
 const {signature,key}=lesson
 const offset=extraWidth(signature)
 const meterX=signature?83+offset:57
 const width=(positions?1000:comparison?786:410)+offset
 const signPositions=signature>0?['F5','C5','G5','D5','A4','E5','B4']:['B4','E5','A4','D5','G4','C5','F4']
 return <div data-staff-viewport tabIndex={0}>
  <svg data-standard-staff viewBox={[0,-headroom,width,(low?260:positions?240:162)+headroom+extraBottom].join(' ')} style={staffSize(staffDisplayWidth(width,16))} role="group" aria-label={title+' · 4/4'}>
   <style>{"@font-face{font-family:ChordBravura;src:url('/fonts/notation/bravura.woff2')}"}</style>
   <g transform={positions?'translate(0 66)':comparison?'translate(0 18)':undefined}>
    {[28,44,60,76,92].map(line=><path key={line} d={'M6 '+line+'H'+(width-7)} stroke="currentColor" opacity=".65"/>)}
    <text fill="currentColor" style={bravura}>
     <tspan x="10" y="76">{'\uE050'}</tspan>
     {key.signs.map((sign,i)=><tspan key={sign} data-key-sign={sign} x={57+i*20} y={y(signPositions[i])}
      fill={sounding.includes(sign)?'var(--notation-accent)':'currentColor'}>{signature>0?'\uE262':'\uE260'}</tspan>)}
    </text>
    <TimeSignature top={28} space={16} x={meterX+12} meter="4/4"/>
    <path stroke="currentColor" d={'M'+(width-15)+' 28v64'}/><path stroke="currentColor" strokeWidth="5" d={'M'+(width-8)+' 28v64'}/>
    <g transform={'translate('+offset+' 0)'}>{children}</g>
   </g>
  </svg>
 </div>
}

export function DominantIntro({lesson,arpeggio,es}:{lesson:ChordLesson;arpeggio:BookAudio;es:boolean}){
 const {name,root,minor}=lesson
 const notes=arpeggio.events.slice(0,4).map(event=>noteLabel(event.pitch,es))
 const [dominant,leading,fifth,seventh]=notes
 const natural=noteLabel(lesson.key.minorNotes[6],es)
 const roles=es?['Fundamental','Tercera mayor','Quinta justa','Séptima menor']:['Root','Major third','Perfect fifth','Minor seventh']
 const degrees=['V',minor?(es?'VII elevado':'Raised VII'):'VII','II','IV']
 return <div className={styles.exampleHeader}>
  <h3 className={styles.conceptHeading}>{es?'El acorde de séptima de dominante (V7) de '+name:'The dominant seventh chord (V7) in '+name}</h3>
  <div className={styles.bookProse}>
   {es?<div>En <b>{name}</b>, el quinto grado de la escala es <b>{dominant}</b>. Este grado se llama <b>dominante</b> y es la fundamental del acorde de séptima de dominante, también llamado «quinto siete».</div>
    :<div>In <b>{name}</b>, the fifth scale degree is <b>{dominant}</b>. This degree is called the <b>dominant</b> and is the root of the dominant seventh chord, also called “five seven”.</div>}
   {minor&&(es?<div>En la escala de {name} natural, el séptimo grado es <b>{natural}</b>. Al elevarlo un semitono obtenemos <b>{leading}</b>, la <b>sensible</b>, que queda a un semitono de la tónica, {root}. Este cambio da lugar a la <b>escala de {name} armónica</b> y convierte la tríada de {dominant} menor en {dominant} mayor.</div>
    :<div>In the natural minor scale, the seventh degree is <b>{natural}</b>. Raising it by a semitone gives us <b>{leading}</b>, the <b>leading tone</b>, one semitone below the tonic, {root}. This produces the <b>{root} harmonic minor scale</b> and changes the {dominant} minor triad into {dominant} major.</div>)}
   {es?<div>Sobre {dominant} formamos una <b>tríada perfecta mayor</b> ({dominant}–{leading}–{fifth}) y añadimos <b>{seventh}</b>, que forma una <b>séptima menor</b> con {dominant}. En el cifrado <b>V7</b>, la V indica el grado de la escala sobre el que se construye el acorde y el 7 indica la séptima que añadimos a la tríada.</div>
    :<div>On {dominant} we build a <b>major triad</b> ({dominant}–{leading}–{fifth}) and add <b>{seventh}</b>, a <b>minor seventh</b> above {dominant}. In <b>V7</b>, V indicates the scale degree on which the chord is built and 7 indicates the seventh added to the triad.</div>}
   <ReferencePanel title={(es?'Notas y grados del V7 de ':'Notes and degrees of V7 in ')+name} band="var(--table-header,#245b52)">
   <div className="mt-2 overflow-x-auto"><table aria-label={'V7 · '+name}>
    <thead><tr><th scope="col">{es?'Nota':'Note'}</th><th scope="col">{es?'Componente del acorde':'Chord member'}</th><th scope="col">{es?'Grado de la escala de '+name:'Scale degree in '+name}</th></tr></thead>
    <tbody>{notes.map((note,i)=><tr key={note}><th scope="row">{note}</th><td>{roles[i]}</td><td>{degrees[i]}</td></tr>)}</tbody>
   </table></div>
   </ReferencePanel>
   {es?<div>El acorde de <b>{dominant}7</b> crea una tensión que tiende a resolverse en el acorde de tónica, <b>{name}</b>. Escucha cómo la sensible, {leading}, parece pedir que la melodía continúe hacia {root}.</div>
    :<div>The <b>{dominant}7</b> chord creates tension that tends to resolve to the tonic chord, <b>{name}</b>. Listen for the pull of the leading tone, {leading}, toward {root}.</div>}
  </div>
 </div>
}

type ChordProps={
 lesson:ChordLesson;
 arpeggio:BookAudio;dominant:boolean;settings:DemonstrationSettings&{volume?:number};showNames:boolean;children?:ReactNode
}

export function LessonChord(props:ChordProps){
 const {es}=useBookTranslation()
 return <>
  {props.dominant&&<DominantIntro lesson={props.lesson} arpeggio={props.arpeggio} es={es}/>}
  <ChordPanel {...props} comparison={false}/>
  {!props.dominant&&!props.lesson.minor&&<ChordPanel lesson={props.lesson} arpeggio={props.arpeggio} dominant={false} settings={props.settings} showNames={props.showNames} comparison/>}
 </>
}

function ChordPanel({lesson,arpeggio,dominant,settings,showNames,children,comparison}:ChordProps&{comparison:boolean}){
 const {es}=useBookTranslation()
 const [selected,setSelected]=useState(0)
 const {plate,name,root,third,fifth,minor}=lesson
 const base=blockChord(arpeggio,dominant,plate)
 const qualities=variants(base.events[0].pitch)
 const score=comparison?demonstrationChord(base,selected):base,notes=score.events
 const key=comparison?plate+':qualities':dominant?plate+':V7':plate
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
 const label=(pitch:string)=>pitchLabel(pitch,es)
 const number=(es?'Ejemplo ':'Example ')+(dominant?3:1)
 const title=dominant?(es?'Acorde de séptima de dominante (V7)':'Dominant seventh chord (V7)'):(es?'Acorde de '+name:name+' chord')
 const [a,b,c,d]=notes.map(n=>noteLabel(n.pitch,es))
 const detail=dominant
  ?es?a+' es la fundamental, '+b+' la tercera mayor, '+c+' la quinta justa y '+d+' la séptima menor.':a+' is the root, '+b+' the major third, '+c+' the perfect fifth and '+d+' the minor seventh.'
  :es?root+' es la fundamental, '+third+' la tercera '+(minor?'menor':'mayor')+' y '+fifth+' la quinta justa.'
   :root+' is the root, '+third+' the '+(minor?'minor':'major')+' third and '+fifth+' the perfect fifth.'
 const heading=comparison?(es?'Demostración · Otras tríadas sobre ':'Demonstration · Other triads on ')+root:number+' · '+title
 const lowest=y(notes[0].pitch)
 const top=y(notes.at(-1)!.pitch)
 const above=Math.max(0,40-top)
 const below=Math.max(0,lowest-96)
 return <section className={styles.listeningExample} aria-label={heading}
  style={comparison?{border:'1px solid var(--notation-border)',borderRadius:16,padding:'clamp(12px, 2cqi, 24px)',background:'var(--notation-paper)'}:undefined}>
  <div className={styles.exampleHeader}>
   <h3>{heading}</h3>
   {comparison?<TriadGuide es={es} selected={selected} tonic={base.events[0].pitch}/>:<>
    <p>{es?'Escucha cómo todas las notas empiezan juntas y se sostienen durante cuatro tiempos.':'Listen for all the notes starting together and lasting four beats.'}</p>
    <div className={styles.bookProse}>{detail}</div>
   </>}
  </div>
  <ChordStaff lesson={lesson} sounding={active.map(i=>pitchClass(notes[i].pitch))} comparison={comparison} title={heading} headroom={comparison?above:0} extraBottom={below}>
   {comparison?qualities.map(({name,pitches},index)=>{
    const current=selected===index
    const chordName=root+' '+name[es?0:1]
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
      <rect x="-104" y="-14" width="208" height={148+below} rx="10" fill="transparent"/>
      <text textAnchor="middle" y={5-above} fill={current?'var(--notation-accent)':'var(--manual-green)'} fontSize="17" fontWeight="700">{chordName}</text>
      <LedgerLines pitches={pitches}/>
      {pitches.map((pitch,i)=>{
       const sounding=current&&active.includes(i)
       return <g key={pitch} data-sounding={sounding||undefined} style={{color:sounding?'var(--notation-accent)':undefined}}>
        {localSign(pitch,lesson.key)&&<text style={bravura} fill="currentColor" x={-36-(i===2&&localSign(pitches[1],lesson.key)?24:0)} y={y(pitch)}>{localSign(pitch,lesson.key)}</text>}
        <RhythmGlyph index={0} centerHead x={0} y={y(pitch)} size={60}/>
       </g>
      })}
      {showNames&&<text textAnchor="middle" y={124+below} fontSize="16" fill="currentColor">{pitches.map(label).join(' · ')}</text>}
     </g>
    </g>
   }):<>
    <g transform="translate(252 0)"><LedgerLines pitches={notes.map(n=>n.pitch)}/></g>
    {notes.map(({pitch},i)=><g key={pitch} tabIndex={0} role="button" aria-label={(es?'Escuchar ':'Play ')+label(pitch)}
     data-sounding={active.includes(i)||undefined} style={{cursor:'pointer',color:active.includes(i)?'var(--notation-accent)':undefined}}
     onClick={()=>play(i)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();play(i)}}}>
      {localSign(pitch,lesson.key)&&<text style={bravura} fill="currentColor" x={210} y={y(pitch)}>{localSign(pitch,lesson.key)}</text>}
      <RhythmGlyph index={0} centerHead x={252} y={y(pitch)} size={60}/>
      <rect x="230" width="44" y={y(pitch)-8} height="16" fill="transparent"/>
    </g>)}
    {showNames&&active.length>0&&<text x="252" y={145+below} textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--manual-green)">{notes.filter(n=>active.includes(n.visualIndex)).map(n=>label(n.pitch)).join(' · ')}</text>}
   </>}
  </ChordStaff>
  <div className={styles.examplePlayback} ref={piano}>
   <ScalePianoReference kind="chord" notes={notes} active={active} onNote={play} onStop={stop}/>
   <ListenExampleCard bpm={player.tempoFor(score.bpm,key)} playing={player.playing} title={es?'Reproducir':'Play'}
    detail={player.count?(es?'Cuenta previa · ':'Count-in · ')+player.count:comparison?root+' '+qualities[selected].name[es?0:1]:number}
    onClick={()=>player.playing?stop():void player.play(score,key,undefined,{key,bpm:score.bpm})}>{children}</ListenExampleCard>
   {player.error&&<p role="alert">{es?'No se pudo iniciar el sonido. Inténtalo de nuevo.':'Audio could not start. Try again.'}</p>}
  </div>
 </section>
}

// Revoice the existing four-note examples. Each position is an isolated chord.
export function chordPositions(arpeggio:BookAudio,dominant:boolean,plate:string){
 const base=blockChord(arpeggio,dominant,plate)
 const size=dominant?4:3
 // Keep the complete four-voice drill in one register, including the final octave.
 const tones=arpeggio.events.slice(0,size)
 const highest=tones[dominant?3:0].pitch
 // 4.3 uses E4–E6 for the tonic inversions to keep the bass on the staff.
 const keepTonicRegister=plate===eMinorPlate&&!dominant
 const lower=!keepTonicRegister&&lessonNote(highest).midi+(dominant?12:24)>lessonNote('C6').midi
 return Array.from({length:size+1},(_,position)=>{
  const events=arpeggio.events.slice(0,4).map((_,visualIndex)=>{
   const offset=position+visualIndex
   const tone=tones[offset%size]
   const octaves=Math.floor(offset/size)-(lower?1:0)
   const pitch=octaves===0?tone.pitch:transpose(tone.pitch,octaves<0?'-8P':octaves===2?'15P':'8P')
   return {pitch,frequency:lessonNote(pitch).frequency,start:0,duration:base.duration,visualIndex,gain:tone.gain/2}
  })
  return {...base,events}
 })
}

function positionName(index:number,last:number,es:boolean){
 if(index===last)return es?'Fundamental (8ª)':'Root (octave)'
 return (es?['Fundamental','1ª inversión','2ª inversión','3ª inversión']:['Root position','1st inversion','2nd inversion','3rd inversion'])[index]
}

// Offset adjacent noteheads in the inverted seventh so both stay visible.
function Stack({score,active,k}:{score:BookAudio;active:number[];k:ScaleLesson}){
 const steps=score.events.map(event=>y(event.pitch))
 const adjacent=steps.findIndex((step,i)=>i>0&&steps[i-1]-step===8)
 const offsets=steps.map((_,i)=>adjacent<0?0:i===adjacent?14:-14)
 return <>
  {ledgerLevels.map(line=>{
   const onLine=steps.findIndex(step=>line>92?step>=line:step<=line)
   if(onLine<0)return null
   return <path key={line} stroke="currentColor" strokeWidth="1.6" d={'M'+(offsets[onLine]-22)+' '+line+'h44'}/>
  })}
  {steps.map((step,i)=><g key={i} data-sounding={active.includes(i)||undefined} style={{color:active.includes(i)?'var(--notation-accent)':undefined}}>
   {localSign(score.events[i].pitch,k)&&<text style={bravura} fill="currentColor" x={Math.min(...offsets)-44} y={step}>{localSign(score.events[i].pitch,k)}</text>}
   <RhythmGlyph index={0} centerHead x={offsets[i]} y={step} size={60}/>
  </g>)}
 </>
}

type PositionsProps=Pick<ChordProps,'lesson'|'arpeggio'|'dominant'|'settings'|'showNames'>
function Positions({lesson,arpeggio,dominant,settings,showNames}:PositionsProps){
 const {es}=useBookTranslation()
 const [selected,setSelected]=useState(0)
 const scores=chordPositions(arpeggio,dominant,lesson.plate)
 const score=scores[selected]
 const low=y(scores[0].events[0].pitch)>124
 const [a,b,c,d]=scores[0].events.map(e=>noteLabel(e.pitch,es))
 const headroom=Math.max(0,y('C6')-y(scores.at(-1)!.events.at(-1)!.pitch))
 const title=dominant
  ?lesson.fifth+(es?'7 · Séptima de dominante (V7)':'7 · Dominant seventh (V7)')
  :lesson.name+(lesson.minor?(es?' · Tríada perfecta menor (i)':' · Minor triad (i)'):(es?' · Tríada perfecta mayor (I)':' · Major triad (I)'))
 const key=lesson.plate+(dominant?':positions-V7':':positions-I')
 const demo=useNoteDemonstration(settings)
 const player=useBookAudio(settings.volume,()=>{demo.stop();settings.onDemoStart?.()},settings.bpm)
 const active=demo.active===null?player.active:[demo.active]
 const stop=()=>{demo.stop();player.stop()}
 const choose=(i:number)=>{
  if(i===selected&&player.playing){stop();return}
  setSelected(i)
  void player.play(scores[i],key,undefined,{key,bpm:scores[i].bpm})
 }
 const span=(985-110)/scores.length
 const label=(i:number)=>positionName(i,scores.length-1,es)
 return <section className={styles.listeningExample} aria-label={title}>
  <div className={styles.exampleHeader}>
   <h3>{title}</h3>
   <p>{dominant
    ?es?a+' sigue siendo la fundamental. En las tres inversiones, el bajo pasa a '+b+', '+c+' y '+d+'. '+b+' es la tercera mayor de '+a+'7 y la sensible de '+lesson.name+'.'
     :a+' remains the root. The three inversions put '+b+', '+c+' and '+d+' in the bass. '+b+' is the major third of '+a+'7 and the leading tone of '+lesson.name+'.'
    :es?a+' es la fundamental. Con '+b+' en el bajo escuchas la primera inversión y con '+c+', la segunda. En cada posición se duplica el bajo a la octava. Al volver a '+a+' se recupera el estado fundamental.'
     :a+' is the root. '+b+' in the bass gives first inversion and '+c+' gives second inversion. Each position doubles the bass an octave higher. '+a+' in the bass restores root position.'}</p>
  </div>
  <ChordStaff lesson={lesson} sounding={active.map(i=>pitchClass(score.events[i].pitch))} title={title} positions low={low} headroom={headroom}>
   {scores.map((chord,i)=>{
    const current=i===selected
    const pitches=chord.events.map(e=>pitchLabel(e.pitch,es))
    const ink=current?'var(--notation-accent)':'var(--manual-green)'
    return <g key={i} transform={'translate('+(110+span*(i+.5))+' 0)'}>
     {i>0&&<path stroke="currentColor" d={'M'+(-span/2)+' 28v64'}/>}
     <g tabIndex={0} role="button" aria-pressed={current} style={{cursor:'pointer'}}
      aria-label={(es?'Escuchar ':'Play ')+label(i)+' · '+pitches.join(' ')}
      onClick={()=>choose(i)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(i)}}}>
      <rect x={1-span/2} y={-62-headroom} width={span-2} height={(low?252:232)+headroom} rx="10" fill="transparent"/>
      <text textAnchor="middle" fontWeight="700" fontSize="17" y={-40-headroom} fill={ink}>{label(i)}</text>
      <Stack k={lesson.key} score={chord} active={current?active:[]}/>
      {showNames&&<text textAnchor="middle" y={low?181:161} fontSize="16" fill="currentColor">
       {pitches.map((pitch,n)=><tspan key={pitch} fontWeight={n?400:700} fill={n?'currentColor':ink}>{(n?' · ':'')+pitch.replace(/\d+$/,'')}</tspan>)}
      </text>}
     </g>
    </g>
   })}
  </ChordStaff>
  <div className={styles.examplePlayback}>
   <ScalePianoReference kind="chord" notes={score.events} active={active} onStop={stop} onNote={index=>{
    const {pitch,frequency}=score.events[index]
    player.stop()
    void demo.play([{pitch,frequency,beats:4,index}],{preview:true})
   }}/>
   <ListenExampleCard bpm={player.tempoFor(score.bpm,key)} playing={player.playing} title={es?'Reproducir':'Play'}
    detail={player.count?(es?'Cuenta previa · ':'Count-in · ')+player.count:label(selected)} onClick={()=>choose(selected)}/>
   {player.error&&<p role="alert">{es?'No se pudo iniciar el sonido. Inténtalo de nuevo.':'Audio could not start. Try again.'}</p>}
  </div>
 </section>
}

export function ChordRecap({lesson,tonic,dominant,settings,showNames,children}:Pick<ChordProps,'lesson'|'settings'|'showNames'|'children'>&{tonic:BookAudio;dominant:BookAudio}){
 const {es}=useBookTranslation()
 const title=es?'Ejemplo 5 · Resumen de la escala de '+lesson.name:'Example 5 · '+lesson.name+' scale review'
 return <section className={styles.listeningExamples} aria-label={title}>
  <div className={styles.listeningExample}>
   <div className={styles.exampleHeader}>
    <h3>{title}</h3>
    <p>{lesson.minor
     ?es?'Recorre '+lesson.name+' armónica al subir y al bajar. La sensible, '+noteLabel(lesson.key.leading,es)+', se indica junto a la nota y queda un semitono por debajo de '+lesson.root+'.'
      :'Follow '+lesson.root+' harmonic minor up and down. The leading tone, '+noteLabel(lesson.key.leading,es)+', is marked beside the note and lies a half step below '+lesson.root+'.'
     :es?'Recorre la escala al subir y al bajar. Observa la armadura de '+lesson.name+' ('+signatureLabel(lesson.key,es)+').'
      :'Follow the scale up and down. Notice the key signature of '+lesson.name+' ('+signatureLabel(lesson.key,es)+').'}</p>
   </div>
   {children}
  </div>
  <div className={styles.exampleHeader}>
   <h3>{es?'¿Qué es una inversión?':'What is an inversion?'}</h3>
   <div className={styles.bookProse}>
    {es?<div>El <b>bajo</b> es la nota más grave del acorde. Cuando la fundamental está en el bajo, el acorde está en <b>estado fundamental</b>. Si la nota más grave es otra nota del acorde, tenemos una <b>inversión</b>. La fundamental sigue siendo la misma.</div>
     :<div>The <b>bass</b> is the lowest note of a chord. When the root is in the bass, the chord is in <b>root position</b>. When another chord tone is in the bass, we have an <b>inversion</b>. The root stays the same.</div>}
    {es?<div>En las tríadas mayores y menores, la <b>primera inversión</b> lleva la tercera en el bajo y la <b>segunda inversión</b> lleva la quinta. El acorde de séptima de dominante admite además una <b>tercera inversión</b>, con la séptima en el bajo.</div>
     :<div>In major and minor triads, <b>first inversion</b> puts the third in the bass and <b>second inversion</b> puts the fifth there. A dominant seventh chord also has a <b>third inversion</b>, with the seventh in the bass.</div>}
   </div>
   <p className="pt-3">{es?'Toca cada posición y escucha la nota más grave. Lee las notas de abajo hacia arriba.':'Select each position and listen for the lowest note. Read the notes from bottom to top.'}</p>
  </div>
  <Positions lesson={lesson} arpeggio={tonic} dominant={false} settings={settings} showNames={showNames}/>
  <Positions lesson={lesson} arpeggio={dominant} dominant settings={settings} showNames={showNames}/>
 </section>
}
