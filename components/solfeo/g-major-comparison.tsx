'use client'
import {useRef,useState,type ReactNode} from 'react'
import {transpose} from '@tonaljs/note'
import {lessonNote} from '@/lib/solfeo/notes'
import {staffStep} from '@/lib/solfeo/key-signature-routines'
import {staffDisplayWidth,staffSize} from '@/lib/solfeo/staff-display'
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
const eMinorDegrees='d6267c1b4fd2d07c'
const eNaturalMinorScale='336deb049aec063e'

function degreeTitle(melodic:boolean,es:boolean){
 return es?`Grados de Mi menor ${melodic?'melódica ascendente':'armónica'} del I al VIII`
  :`Degrees I to VIII of ${melodic?'ascending E melodic minor':'E harmonic minor'}`
}

// The three forms share the same staff positions. Read altered pitches from
// the existing ascent, keeping the natural-minor degree model's 4/4 timing.
export function minorDegreeVector(id:string,vectors:Record<string,Vector>,es:boolean):Vector|undefined{
 const melodic=id===eMelodicMinorScale+'-degrees'
 if(!melodic&&id!==eHarmonicMinorScale+'-degrees')return
 const template=vectors[eMinorDegrees]
 const scale=vectors[melodic?eMelodicMinorScale:eHarmonicMinorScale]
 if(!template?.audio||!scale)return
 const notes=template.notes.map((n,i)=>({...n,pitch:scale.notes[i].pitch}))
 const events=template.audio.events.map(event=>{
  const pitch=notes[event.visualIndex].pitch
  return {...event,pitch,frequency:lessonNote(pitch).frequency}
 })
 const signs=notes.map((n,i)=>n.pitch===template.notes[i].pitch?''
  :`<text x="${n.x-16}" y="${n.y}" style="font-family:Bravura;font-size:23.8px" fill="currentColor">\uE262</text>`).join('')
 const svg=template.svg.replace('Grados de Mi menor: del I al VIII',degreeTitle(melodic,es))
  .replace(/<text x="[^"]+"([^>]+)>Subtónica</,`<text x="${notes[6].x}" text-anchor="middle"$1>Sensible<`)+signs
 return {...template,notes,svg,audio:{...template.audio,events}}
}

function melodicMinorNote(es:boolean){
 return (es?[
  'Como hemos visto, la escala menor se presenta en tres formas (natural, armónica y melódica). Las formas armónica y melódica conservan la tríada perfecta menor de la escala natural porque los grados I, III y V permanecen iguales. En Mi menor, estas tres notas son Mi–Sol–Si.',
  'El acorde de séptima de dominante (V7) se construye sobre el quinto grado de la escala con una tríada perfecta mayor y una séptima menor medida desde la fundamental del acorde. En Mi menor natural, la tríada del quinto grado es Si–Re–Fa♯. Observa que Re es el séptimo grado de la escala y, a la vez, la tercera de esta tríada. Con Re natural, la tríada es menor. Al elevar Re a Re♯, la tercera pasa de menor a mayor y la tríada se convierte en Si mayor.',
  'Para formar el acorde de séptima de dominante o quinto siete (V7), elevamos un semitono el séptimo grado de la escala menor natural y lo convertimos en sensible. En Mi menor, el Re pasa a Re♯. Así, el acorde de Si menor séptima (Si–Re–Fa♯–La) se convierte en Si7 (Si–Re♯–Fa♯–La). Este acorde reúne la tríada perfecta mayor de Si (Si–Re♯–Fa♯) y la séptima menor de Si (La).',
  'Tanto Mi menor armónica como Mi menor melódica ascendente ya incluyen el Re♯. Por eso, en ambas formas tocamos los mismos arpegios que estudiamos en la página 4, el de la tríada perfecta menor (Mi–Sol–Si) y el de quinto siete (Si–Re♯–Fa♯–La).',
 ]:[
  'We have studied three forms of the minor scale (natural, harmonic and melodic). Harmonic and melodic minor keep the same tonic triad as natural minor because degrees I, III and V stay the same. In E minor, that triad is E–G–B.',
  'The dominant seventh chord (V7) is built on the fifth degree of the scale. It combines a major triad with a minor seventh measured from the root of the chord. In E natural minor, the triad on the fifth degree is B–D–F♯. Notice that D is both the seventh degree of the scale and the third of this triad. With D natural, the triad is minor. Raising D to D♯ turns the minor third into a major third, giving us a B major triad.',
  'To form the dominant seventh chord (V7), we raise the seventh degree of the natural minor scale by a half step to make it the leading tone. In E minor, D becomes D♯. This turns B minor seventh (B–D–F♯–A) into B7 (B–D♯–F♯–A). B7 combines a B major triad with A, a minor seventh above B.',
  'Both E harmonic minor and ascending E melodic minor already include D♯. In both forms, we therefore play the same two arpeggios we learned on page 4, the E minor triad and the dominant seventh chord, B7.',
 ]).join('\n\n')
}

function minorScalePage(page:ManualPage,scale:string,es:boolean):ManualPage{
 const melodic=scale===eMelodicMinorScale
 const explanation=melodic
  ?es?'El <b>Re♯</b> conduce a Mi por semitono. Al elevar también el VI grado a <b>Do♯</b>, la segunda aumentada de Do a Re♯ se reduce a un tono. Canta <b>Si–Do♯–Re♯–Mi</b> y escucha cómo los dos tonos seguidos de un semitono facilitan el ascenso. Al descender desde Mi, la melodía se aleja de la tónica y ya no necesita la sensible para llegar a ella.'
     :'The leading tone <b>D♯</b> leads up to E by a half step. Raising degree VI to <b>C♯</b> reduces the augmented second from C to D♯ to a whole step. Sing <b>B–C♯–D♯–E</b> and listen for two whole steps followed by a half step. On the way down from E, the melody moves away from the tonic and no longer needs the leading tone to approach it.'
  :es?'Compara el VII grado con el de Mi menor natural. De Re a Mi hay un tono. Al elevar Re a <b>Re♯</b>, queda solo un semitono hasta la tónica. Escucha cómo la sensible tiende a resolver en Mi.'
     :'Compare degree VII with E natural minor. D to E is a whole step. Raising D to <b>D♯</b> leaves only a half step to the tonic. Listen for the pull of the leading tone toward E.'
 const note=melodic?melodicMinorNote(es):es
  ?'La tríada de Mi menor (Mi–Sol–Si), su arpegio y sus inversiones se conservan en las tres formas. La menor armónica y la melódica ascendente comparten la séptima de dominante (V7) y su arpegio de Si7 (Si–Re♯–Fa♯–La). Con Re natural, el acorde del quinto grado es Si menor séptima (Si–Re–Fa♯–La).'
  :'The E minor triad (E–G–B), its arpeggio and its inversions are the same in all three forms. The dominant seventh chord and its arpeggio use B–D♯–F♯–A (B7) in both harmonic minor and ascending melodic minor. Using D natural as in natural minor gives B minor seventh (B–D–F♯–A).'
 return {...page,layout:'full-width',blocks:[
  page.blocks[0],{type:'p',text:explanation},...page.blocks.slice(1,-1),
  {type:'h',text:degreeTitle(melodic,es)},{type:'diagram',kind:'score',vector:scale+'-degrees'},
  {type:'h',text:es?page.title+' ascendente y descendente':(melodic?'E melodic minor':'E harmonic minor')+' ascending and descending'},
  page.blocks.at(-1)!,{type:'p',kind:'course-note',text:note},
 ]}
}

function withScale(degrees:ManualPage,scale:ManualPage):ManualPage{
 return {...degrees,layout:'full-width',blocks:[
  ...degrees.blocks,{type:'h',text:scale.title},...scale.blocks,
 ]}
}

// Keep the scale immediately below the degree player in both editions of 4.3.
export function mergeGMajorScale(classId:string,pages:ManualPage[]):ManualPage[]{
 if(classId!=='local-solfeo-m05-c20'&&classId!=='local-solfeo-kids-m05-c20')return pages
 const [degrees,scale,...following]=pages
 if(degrees?.blocks.at(-1)?.vector!=='57dab105bd7038e7'||!scale?.blocks.some(b=>b.vector===gMajorScale))return pages
 // Keep harmonic and melodic minor on their own pages.
 const intro=following.findIndex(p=>p.blocks.at(-1)?.vector===eMinorDegrees)
 const natural=following[intro+1]
 if(intro>=0&&natural?.blocks.some(b=>b.vector===eNaturalMinorScale)){
  following.splice(intro,2,withScale(following[intro],natural))
 }
 const chords=following.findIndex(p=>p.blocks.length===1&&p.blocks[0].vector===eMinorPlate)
 if(intro>=0&&chords>intro){
  const page=following[intro]
  following[intro]={...page,layout:'full-width',blocks:[...page.blocks,...following[chords].blocks]}
  following.splice(chords,1)
 }
 return [withScale(degrees,scale),...following]
}

const chordLessons=[
 {plate:gMajorPlate,minor:false,signature:1,tonic:'G',third:'B',fifth:'D',review:gMajorScale},
 {plate:eMinorPlate,minor:true,signature:1,tonic:'E',third:'G',fifth:'B',review:eHarmonicMinorScale},
 {plate:'f766cd70721dc721',minor:true,signature:0,tonic:'A',third:'C',fifth:'E',review:undefined},
] as const

function pitchLabel(pitch:string,es:boolean){
 return (es?['Do','Re','Mi','Fa','Sol','La','Si']['CDEFGAB'.indexOf(pitch[0])]:pitch[0])+pitch.slice(1).replace('#','♯').replace('b','♭')
}
export function chordLesson(plate:string|undefined,es:boolean){
 const lesson=chordLessons.find(entry=>entry.plate===plate)
 if(!lesson)return
 const [root,third,fifth]=[lesson.tonic,lesson.third,lesson.fifth].map(note=>pitchLabel(note,es))
 const name=root+(lesson.minor?(es?' menor':' minor'):(es?' mayor':' major'))
 return {...lesson,name,root,third,fifth}
}
type ChordLesson=NonNullable<ReturnType<typeof chordLesson>>

function minorPage(page:ManualPage,{name,root,third,fifth}:ChordLesson,es:boolean):ManualPage{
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
 return {...page,title,blocks:[...paragraphs.map(text=>({type:'p',text})),...page.blocks]}
}

export function comparisonPage(page:ManualPage,es:boolean):ManualPage{
 const scale=page.blocks.at(-1)?.vector
 if(scale===eHarmonicMinorScale||scale===eMelodicMinorScale)return minorScalePage(page,scale,es)
 if(page.blocks.at(-1)?.vector===eMinorPlate&&page.blocks.some(b=>b.vector===eMinorDegrees)){
  const chords=minorPage({...page,blocks:page.blocks.slice(-1)},chordLesson(eMinorPlate,es)!,es)
  const title=es?'Mi menor · Relativa de Sol mayor':'E minor · Relative minor of G major'
  return {...page,title,blocks:[...page.blocks.slice(0,-1),{type:'h',text:chords.title},...chords.blocks]}
 }
 const lesson=chordLesson(page.blocks[0]?.vector,es)
 if(lesson?.minor&&page.blocks.length===1)return minorPage(page,lesson,es)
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
export function blockChord(arpeggio:BookAudio,dominant:boolean,plate:string=gMajorPlate):BookAudio{
 const duration=4*60/arpeggio.bpm
 const events=arpeggio.events.slice(0,dominant?4:3).map(({pitch:source,gain},visualIndex)=>{
  const pitch=dominant||plate!==gMajorPlate?source:transpose(source,'8P')
  return {pitch,frequency:lessonNote(pitch).frequency,visualIndex,start:0,duration,gain:gain/(dominant?2:Math.sqrt(3))}
 })
 return {bpm:arpeggio.bpm,duration,events,pulses:arpeggio.pulses?.slice(0,4),authoredTempo:true}
}

const qualities=[
 {name:['Sol menor','G minor'],pitches:['G4','Bb4','D5'],triad:['Tríada menor','Minor triad'],third:['Tercera menor','Minor third'],fifth:['quinta justa','perfect fifth']},
 {name:['Sol disminuido','G diminished'],pitches:['G4','Bb4','Db5'],triad:['Tríada disminuida','Diminished triad'],third:['Tercera menor','Minor third'],fifth:['quinta disminuida','diminished fifth']},
 {name:['Sol aumentado','G augmented'],pitches:['G4','B4','D#5'],triad:['Tríada aumentada','Augmented triad'],third:['Tercera mayor','Major third'],fifth:['quinta aumentada','augmented fifth']},
] as const

export function TriadGuide({es,selected}:{es:boolean;selected:number}){
 const lang=es?0:1
 return <>
  <p>{es?'Sol es la fundamental en los tres acordes. Para identificar cada tríada, mide la tercera y la quinta desde Sol.':'G is the root of all three chords. To identify each triad, measure the third and fifth from G.'}</p>
  <dl data-lesson-prose="true" className="my-3 grid gap-1">
   {qualities.map(({triad,pitches,third,fifth},i)=>{
    const [root,middle,top]=pitches.map(note=>pitchLabel(note.slice(0,-1),es))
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
 const events=major.events.map((event,i)=>{
  const pitch=qualities[index].pitches[i]
  return {...event,pitch,frequency:lessonNote(pitch).frequency}
 })
 return {...major,events}
}

const y=(pitch:string)=>92-(staffStep(pitch)-staffStep('E4'))*8
const bravura={fontFamily:'ChordBravura',fontSize:64}
function ChordStaff({comparison,title,children,signature,positions=false,low=false,headroom=0}:{signature:0|1;comparison?:boolean;positions?:boolean;low?:boolean;headroom?:number;title:string;children:ReactNode}){
 const meterX=signature?83:57
 const width=positions?1000:comparison?786:410
 return <div data-staff-viewport tabIndex={0}>
  <svg data-standard-staff viewBox={[0,-headroom,width,(low?260:positions?240:162)+headroom].join(' ')} style={staffSize(staffDisplayWidth(width,16),width)} role="group" aria-label={title+' · 4/4'}>
   <style>{"@font-face{font-family:ChordBravura;src:url('/fonts/notation/bravura.woff2')}"}</style>
   <g transform={positions?'translate(0 66)':comparison?'translate(0 18)':undefined}>
    {[28,44,60,76,92].map(line=><path key={line} d={'M6 '+line+'H'+(width-7)} stroke="currentColor" opacity=".65"/>)}
    <text fill="currentColor" style={bravura}>
     <tspan x="10" y="76">{'\uE050'}</tspan>{signature===1&&<tspan x="57" y="28">{'\uE262'}</tspan>}
     <tspan x={meterX} y="44">{'\uE084'}</tspan><tspan x={meterX} y="76">{'\uE084'}</tspan>
    </text>
    <path stroke="currentColor" d={'M'+(width-15)+' 28v64'}/><path stroke="currentColor" strokeWidth="5" d={'M'+(width-8)+' 28v64'}/>
    {children}
   </g>
  </svg>
 </div>
}

export function DominantIntro({lesson,arpeggio,es}:{lesson:ChordLesson;arpeggio:BookAudio;es:boolean}){
 const {name,root,minor}=lesson
 const notes=arpeggio.events.slice(0,4).map(event=>pitchLabel(event.pitch.replace(/-?\d+$/,''),es))
 const [dominant,leading,fifth,seventh]=notes
 const natural=leading.replace('♯','')
 const roles=es?['Fundamental','Tercera mayor','Quinta justa','Séptima menor']:['Root','Major third','Perfect fifth','Minor seventh']
 const degrees=['V',minor?(es?'VII elevado':'Raised VII'):'VII','II','IV']
 return <div className={styles.exampleHeader}>
  <h3>{es?'El acorde de séptima de dominante (V7) de '+name:'The dominant seventh chord (V7) in '+name}</h3>
  <div className={styles.bookProse}>
   {es?<div>En <b>{name}</b>, el quinto grado de la escala es <b>{dominant}</b>. Este grado se llama <b>dominante</b> y es la fundamental del acorde de séptima de dominante, también llamado «quinto siete».</div>
    :<div>In <b>{name}</b>, the fifth scale degree is <b>{dominant}</b>. This degree is called the <b>dominant</b> and is the root of the dominant seventh chord, also called “five seven”.</div>}
   {minor&&(es?<div>En la escala de {name} natural, el séptimo grado es <b>{natural}</b>. Al elevarlo un semitono obtenemos <b>{leading}</b>, la <b>sensible</b>, que queda a un semitono de la tónica, {root}. Este cambio da lugar a la <b>escala de {name} armónica</b> y convierte la tríada de {dominant} menor en {dominant} mayor.</div>
    :<div>In the natural minor scale, the seventh degree is <b>{natural}</b>. Raising it by a semitone gives us <b>{leading}</b>, the <b>leading tone</b>, one semitone below the tonic, {root}. This produces the <b>{root} harmonic minor scale</b> and changes the {dominant} minor triad into {dominant} major.</div>)}
   {es?<div>Sobre {dominant} formamos una <b>tríada perfecta mayor</b> ({dominant}–{leading}–{fifth}) y añadimos <b>{seventh}</b>, que forma una <b>séptima menor</b> con {dominant}. En el cifrado <b>V7</b>, la V indica el grado de la escala sobre el que se construye el acorde y el 7 indica la séptima que añadimos a la tríada.</div>
    :<div>On {dominant} we build a <b>major triad</b> ({dominant}–{leading}–{fifth}) and add <b>{seventh}</b>, a <b>minor seventh</b> above {dominant}. In <b>V7</b>, V indicates the scale degree on which the chord is built and 7 indicates the seventh added to the triad.</div>}
   <div><table aria-label={'V7 · '+name}>
    <thead><tr><th scope="col">{es?'Nota':'Note'}</th><th scope="col">{es?'Componente del acorde':'Chord member'}</th><th scope="col">{es?'Grado de la escala de '+name:'Scale degree in '+name}</th></tr></thead>
    <tbody>{notes.map((note,i)=><tr key={note}><th scope="row">{note}</th><td>{roles[i]}</td><td>{degrees[i]}</td></tr>)}</tbody>
   </table></div>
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
 const tones=notes.map(n=>label(n.pitch).replace(/-?\d+$/,'')).join(' · ')
 const detail=minor
  ?dominant?tones:(es?root+' es la fundamental, '+third+' la tercera menor y '+fifth+' la quinta justa.':root+' is the root, '+third+' the minor third and '+fifth+' the perfect fifth.')
  :dominant
  ?(es?'Re es la fundamental, Fa♯ la tercera mayor, La la quinta justa y Do la séptima menor. El sostenido de la armadura se aplica al Fa.':'D is the root, F♯ the major third, A the perfect fifth and C the minor seventh. The sharp in the key signature applies to F.')
  :(es?'En esta tríada perfecta mayor, Sol es la fundamental, Si la tercera mayor y Re la quinta justa.':'In this major triad, G is the root, B the major third and D the perfect fifth.')
 const heading=comparison?(es?'Demostración · Otras tríadas sobre Sol':'Demonstration · Other triads on G'):number+' · '+title
 return <section className={styles.listeningExample} aria-label={heading}
  style={comparison?{border:'1px solid var(--notation-border)',borderRadius:16,padding:'clamp(12px, 2cqi, 24px)',background:'var(--notation-paper)'}:undefined}>
  <div className={styles.exampleHeader}>
   <h3>{heading}</h3>
   {comparison?<TriadGuide es={es} selected={selected}/>:<>
    <p>{es?'Escucha cómo todas las notas empiezan juntas y se sostienen durante cuatro tiempos.':'Listen for all the notes starting together and lasting four beats.'}</p>
    <div className={styles.bookProse}>{detail}</div>
   </>}
  </div>
  <ChordStaff signature={lesson.signature} comparison={comparison} title={heading}>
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
      {pitch[1]==='#'&&!(lesson.signature&&pitch[0]==='F')&&<text style={bravura} fill="currentColor" x={210} y={y(pitch)}>{'\uE262'}</text>}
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
function Stack({score,active}:{score:BookAudio;active:number[]}){
 const steps=score.events.map(event=>y(event.pitch))
 const adjacent=steps.findIndex((step,i)=>i>0&&steps[i-1]-step===8)
 const offsets=steps.map((_,i)=>adjacent<0?0:i===adjacent?14:-14)
 return <>
  {[108,124,140,12,-4,-20].map(line=>{
   const onLine=steps.findIndex(step=>line>92?step>=line:step<=line)
   if(onLine<0)return null
   return <path key={line} stroke="currentColor" strokeWidth="1.6" d={'M'+(offsets[onLine]-22)+' '+line+'h44'}/>
  })}
  {steps.map((step,i)=><g key={i} data-sounding={active.includes(i)||undefined} style={{color:active.includes(i)?'var(--notation-accent)':undefined}}>
   {score.events[i].pitch.startsWith('D#')&&<text style={bravura} fill="currentColor" x={Math.min(...offsets)-44} y={step}>{'\uE262'}</text>}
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
 const low=y(scores[0].events[0].pitch)>132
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
    ?lesson.minor
     ?es?'Si sigue siendo la fundamental. En las tres inversiones, el bajo pasa a Re♯, Fa♯ y La. Re♯ es la tercera mayor de Si7 y la sensible de Mi menor.':'B remains the root. The three inversions put D♯, F♯ and A in the bass. D♯ is the major third of B7 and the leading tone of E minor.'
     :es?'Re sigue siendo la fundamental. Escucha cómo cambia el bajo de Re a Fa♯, La y Do. Con Do en el bajo, la séptima del acorde, se forma la tercera inversión.':'D remains the root. Listen as the bass changes from D to F♯, A and C. With C, the seventh, in the bass, the chord is in third inversion.'
    :lesson.minor
     ?es?'Mi es la fundamental. Con Sol en el bajo escuchas la primera inversión y con Si, la segunda. En cada posición se duplica el bajo a la octava. Al volver a Mi se recupera el estado fundamental.':'E is the root. G in the bass gives first inversion and B gives second inversion. Each position doubles the bass an octave higher. E in the bass restores root position.'
     :es?'La tríada tiene dos inversiones. Aquí repetimos el bajo una octava más arriba para que suenen cuatro voces. Al volver a Sol en el bajo recuperamos el estado fundamental.':'The triad has two inversions. Doubling the bass an octave higher gives us four voices. When G returns to the bass, the chord is back in root position.'}</p>
  </div>
  <ChordStaff signature={lesson.signature} title={title} positions low={low} headroom={headroom}>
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
      <Stack score={chord} active={current?active:[]}/>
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
     ?es?'Recorre Mi menor armónica al subir y al bajar. Fa♯ pertenece a la armadura. El Re♯ se escribe junto a la nota y queda un semitono por debajo de Mi.':'Follow E harmonic minor up and down. F♯ is in the key signature. D♯ is written with an accidental and lies a semitone below E.'
     :es?'Recorre la escala al subir y al bajar. Recuerda que la armadura de Sol mayor lleva Fa♯.':'Follow the scale up and down. Remember that the key signature of G major has F♯.'}</p>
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
