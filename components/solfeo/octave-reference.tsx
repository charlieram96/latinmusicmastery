'use client'
import {useEffect,useState} from 'react'
import {Volume2} from 'lucide-react'
import {useTranslation} from '@/components/language-provider'
import {Button} from '@/components/ui/button'
import {Dialog,DialogContent,DialogTitle,DialogDescription} from '@/components/ui/dialog'
import {GardenFrame} from '@/components/solfeo-kids/first-garden'
import {KnowledgeChestIcon} from '@/components/solfeo-kids/knowledge-chest-icon'
import {REFERENCE_PITCH_EVENT} from '@/lib/solfeo/reference-pitch'
import {lessonNote} from '@/lib/solfeo/notes'
import {useNoteDemonstration} from './use-note-demonstration'
import s from './octave-reference.module.css'
import {useLearningMode} from '@/components/learning-mode/store'
import {LessonDialogDecoration,lessonDialogStyles} from './lesson-dialog-decoration'

const registers=['G3','G4','G5'].map(lessonNote)
const letters=['C','D','E','F','G','A','B']
const names=['Do','Re','Mi','Fa','Sol','La','Si']
function label(note:string,es:boolean){return es?names[letters.indexOf(note[0])]+note.slice(1):note}
// Standard piano: 52 natural keys and 36 black keys, A0 through C8.
const pianoWhite=Array.from({length:57},(_,i)=>letters[i%7]+Math.floor(i/7))
 .filter(n=>lessonNote(n).midi>=21&&lessonNote(n).midi<=108)
function FullPianoKeyboard({selected,es,enlarged=false,onPlay,sounding=false}:{selected:string|null;es:boolean;enlarged?:boolean;onPlay:(note:string)=>void;sounding?:boolean}){
 const index=selected?pianoWhite.indexOf(selected):-1
 const position=(index+.5)/pianoWhite.length*100
 return <div className={`${s.fullPiano} ${enlarged?s.enlarged:''}`}>
 <div className={s.keyPointer}>{index>=0&&<span style={{left:`${position}%`,transform:index===0?'none':index===51?'translateX(-100%)':'translateX(-50%)'}}>{label(selected!,es)} ↓</span>}</div>
 <svg viewBox="0 0 1560 160" preserveAspectRatio="none" role="group" aria-label={es?`Piano completo de 88 teclas, de La0 a Do8${index>=0?'; '+label(selected!,es)+' resaltado':''}`:`Complete 88-key piano, A0 to C8${index>=0?'; '+selected+' highlighted':''}`}>
 {pianoWhite.map((n,i)=><rect key={n} data-piano-white={n} role={n===selected?'button':undefined} tabIndex={n===selected?0:undefined} aria-label={n===selected?`${es?'Escuchar':'Play'} ${label(n,es)} en el piano`:undefined} data-sounding={n===selected&&sounding||undefined} style={{cursor:n===selected?'pointer':undefined}} onClick={()=>{if(n===selected)onPlay(n)}} onKeyDown={e=>{if(n===selected&&(e.key==='Enter'||e.key===' ')){e.preventDefault();onPlay(n)}}} x={i*30+1} y="1" width="28" height="158" rx="2" fill={n===selected?(sounding?'#ffbb55':'#ff921c'):'#fffdf8'} stroke="#555"/>)}
 {pianoWhite.slice(0,-1).map((n,i)=>'CDFGA'.includes(n[0])?<rect key={n} data-piano-black={n[0]+'#'+n.slice(1)} x={i*30+20} y="1" width="18" height="98" rx="2" fill="#292632"/>:null)}
 </svg>
 <div className={s.octaveLabels}>{pianoWhite.map((n,i)=>n[0]==='C'?<span key={n} style={{left:`${(i+.5)/52*100}%`,transform:i===51?'translateX(-100%)':'translateX(-50%)'}}>{label(n,es)}</span>:null)}</div>
 </div>
}
/** Local vector keyboard: no remote media or embedded external page. */
export function PianoReferences({compact=false}:{compact?:boolean}){
 const {locale}=useTranslation(),es=locale==='es'
 const kids=useLearningMode()==='kids'
 const [selected,setSelected]=useState<string|null>(null)
 const [enlarged,setEnlarged]=useState(false)
 const audio=useNoteDemonstration({metronome:false,countInBars:0})
 useEffect(()=>{window.dispatchEvent(new CustomEvent(REFERENCE_PITCH_EVENT,{detail:audio.active===0?selected:null}));return()=>{window.dispatchEvent(new CustomEvent(REFERENCE_PITCH_EVENT,{detail:null}))}},[audio.active,selected])
 const referenceNotes=['C3','C4','C5','G4','G5','D4','A4','B4']
 const play=(note:string)=>{setSelected(note);void audio.play([{pitch:note,frequency:lessonNote(note).frequency,beats:1.5,index:0}],{preview:true})}
 return <div className={s.references}>
 <p>{es?'Ver en el piano · toca una referencia':'View on the piano · select a reference'}</p>
 <div className={s.buttons}>{(compact?referenceNotes:[...referenceNotes,'C0','A0','C8']).map(n=><Button key={n} variant="outline" onClick={()=>{setSelected(n);setEnlarged(false)}}>{label(n,es)} <span aria-hidden="true">⌨</span></Button>)}</div>
 <Dialog open={selected!==null} onOpenChange={open=>{if(!open){setSelected(null);audio.stop()}}}>
 <DialogContent className={`${kids?lessonDialogStyles.piano:''} max-h-[90dvh] overflow-y-auto sm:max-w-6xl`}>
 {kids&&<LessonDialogDecoration kind="piano"/>}
 <DialogTitle>{es?'Encuentra ':'Find '}{selected&&label(selected,es)}{selected==='C4'?(es?' · Do central':' · Middle C'):''}</DialogTitle>
 <DialogDescription>{selected==='C0'?(es?'Do0 está por debajo del rango del piano estándar. Aquí puedes ver dónde comienza y termina su teclado completo.':'C0 is below the standard piano range. Here you can see where its complete keyboard begins and ends.'):(es?'La tecla naranja señala la referencia dentro del piano completo. Los sonidos suben de grave a agudo, de izquierda a derecha.':'The orange key marks the reference within the complete piano. Pitch rises from left to right.')}</DialogDescription>
 <div className={s.pianoHeading}>{es?'Piano completo · 88 teclas':'Complete piano · 88 keys'}</div>
 <FullPianoKeyboard selected={selected} es={es} onPlay={play} sounding={audio.active===0}/>
 <div className={s.pianoEndpoints}><span>{es?'La0 · extremo grave':'A0 · lowest key'}</span><span>{es?'Do8 · extremo agudo':'C8 · highest key'}</span></div>
 {selected==='C0'&&<p className={s.outsidePiano}>{es?'← Do0: referencia acústica fuera del teclado, más grave que La0. No es una de las 88 teclas.':'← C0: an acoustic reference outside the keyboard, below A0. It is not one of the 88 keys.'}</p>}
 <div className={s.pianoActions}><Button variant="outline" aria-expanded={enlarged} onClick={()=>setEnlarged(v=>!v)}>{es?(enlarged?'Cerrar ampliación':'Ampliar teclado'):(enlarged?'Close enlargement':'Enlarge keyboard')}</Button>{selected!=='C0'&&<Button data-sounding={audio.active===0||undefined} style={audio.active===0?{boxShadow:"0 0 14px #ff921c88",outline:"2px solid #ffbb55"}:undefined} onClick={()=>selected&&play(selected)}>{es?'Escuchar ':'Listen to '}{selected&&label(selected,es)}</Button>}</div>
 {enlarged&&<><p className={s.small}>{es?'Vista ampliada: desliza para recorrer las 88 teclas. El piano completo permanece visible arriba.':'Enlarged view: scroll through all 88 keys. The full piano remains visible above.'}</p><div ref={el=>{if(el&&selected){const index=pianoWhite.indexOf(selected);el.scrollLeft=Math.max(0,(index+.5)*el.scrollWidth/52-el.clientWidth/2)}}} className={s.keyboardScroll} tabIndex={0} role="region" aria-label={es?'Teclado ampliado con desplazamiento horizontal':'Enlarged keyboard with horizontal scrolling'}><FullPianoKeyboard selected={selected} es={es} enlarged onPlay={play} sounding={audio.active===0}/></div></>}
 <p className={s.small}>{es?'Ilustración didáctica local · numeración científica de alturas.':'Local teaching illustration · scientific pitch notation.'}</p>
 </DialogContent></Dialog></div>
}
export function OctaveReferencePage({kids=false}:{kids?:boolean}){
 const {locale}=useTranslation(),es=locale==='es'
 const audio=useNoteDemonstration({metronome:false,countInBars:0})
 const title=es?'El nombre y la altura de las notas musicales':'Note names and pitch'
 const explanation=<><p>{es?'La música recorre una gran extensión de sonidos, desde los más graves hasta los más agudos. Los nombres Do, Re, Mi, Fa, Sol, La y Si se repiten en diferentes registros. Por eso, el nombre de una nota por sí solo no siempre nos dice qué altura queremos.':'Music spans a wide range of pitches, from low to high. Note names repeat in different registers, so a name alone does not always identify the pitch we mean.'}</p>
 <h3>{es?'¿Qué es una octava?':'What is an octave?'}</h3><p>{es?'La distancia musical entre dos notas se llama intervalo. Una octava justa separa una nota de la siguiente aparición del mismo nombre y alteración, hacia el agudo o hacia el grave. De un Do al siguiente Do contamos ocho nombres, incluyendo ambos extremos.':'The musical distance between two notes is an interval. A perfect octave separates a note from the next occurrence of the same name and accidental, higher or lower. From one C to the next C, we count eight note names, including both ends.'}</p></>
 const more=<><p>{es?'Al subir una octava, la frecuencia se duplica; al bajar, se reduce a la mitad. La frecuencia es el número de vibraciones por segundo.':'Going up an octave doubles the frequency; going down halves it. Frequency is the number of vibrations per second.'}</p><p>{es?'La notación científica añade un número para identificar cada octava. En este curso, Do4 es el Do central. El número cambia al llegar al siguiente Do: después de Si4 viene Do5. El número no indica una línea ni una duración.':'Scientific pitch notation adds a number to identify each octave. In this course, C4 is middle C. The number changes at the next C: B4 is followed by C5. It does not indicate a staff line or a duration.'}</p><p>{es?'Como referencia acústica, Do0 corresponde aproximadamente a 16,35 Hz, usando La4 = 440 Hz. Está cerca del extremo inferior de la audición humana, sin ser un límite exacto para todas las personas. El piano estándar de 88 teclas abarca desde La0 hasta Do8.':'As an acoustic reference, C0 is approximately 16.35 Hz with A4 = 440 Hz. It is near the lower end of human hearing, not an exact limit for everyone. A standard 88-key piano spans A0 to C8.'}</p></>
 const descriptions=es?['Más grave','Nuestra referencia','Más agudo']:['Lower','Our reference','Higher']
 const body=<div className={s.body}>
 <p>{es?'Ya conocemos los siete nombres de las notas musicales y sabemos que la clave de Sol nos permite identificar la nota Sol en la segunda línea del pentagrama.':'We already know the seven note names and how the treble clef identifies G on the second line of the staff.'}</p>
 <p>{es?'Sin embargo, la música comprende una gran extensión de sonidos, desde los más graves hasta los más agudos. A lo largo de esta extensión, los nombres de las notas musicales se repiten en diferentes registros.':'Music spans a wide range of sounds, from the lowest to the highest. Across this range, the same note names appear in different registers.'}</p>
 <p>{es?'Por ejemplo, podemos escuchar varios sonidos que reciben el nombre de Sol y que, sin embargo, poseen diferentes alturas.':'For example, we can hear several notes called G, each with a different pitch.'}</p>
 <h3>{es?'Un mismo nombre, diferentes alturas':'One name, different pitches'}</h3>
 <div className={s.sequence} role="group" aria-label={es?'Sol en tres registros':'G in three registers'}>
  {registers.map(({name:pitch,frequency},index)=>{
   const note=label(pitch,es)
   return <button key={pitch} type="button" data-pitch={pitch} data-sounding={audio.active===index||undefined}
     aria-label={`${es?'Escuchar':'Play'} ${note} · ${descriptions[index]}`}
     onClick={()=>void audio.play([{pitch,frequency,beats:1.5,index}],{preview:true})}>
    <strong>{note}</strong><Volume2 size={18} aria-hidden="true"/><small>{descriptions[index]}</small>
   </button>
  })}
 </div>
 <p><em>{es?'Escucha los tres sonidos y observa cómo cambia su altura, aunque conservan el mismo nombre.':'Listen to the three notes and notice how their pitch changes even though their name stays the same.'}</em></p>
 <h3>{es?'¿Por qué utilizamos números?':'Why do we use numbers?'}</h3>
 <p>{es?'Para distinguir los sonidos que tienen el mismo nombre, utilizamos un sistema de identificación que consiste en añadir un número al nombre de cada nota musical. Este número indica el registro al que pertenece.':'To distinguish pitches that share a name, we add a number to each note name. This number identifies its register.'}</p>
 <p><strong>{es?'Cuanto mayor sea el número que acompaña a una misma nota, más agudo será su sonido. Cuanto menor sea, más grave será.':'For notes with the same name, the higher the number, the higher the pitch. The lower the number, the lower the pitch.'}</strong></p>
 <p>{es?'En este curso utilizaremos el sistema de notación científica, en el que el Do central del piano se identifica como Do4. La numeración cambia cada vez que llegamos a un nuevo Do en sentido ascendente.':'In this course we use scientific pitch notation, which identifies middle C on the piano as C4. The number changes each time we reach a new C as we move upward.'}</p>
 <h3>{es?'Nuestro punto de referencia':'Our reference point'}</h3>
 <p>{es?'La nota Sol que identifica la clave de Sol en la segunda línea del pentagrama corresponde al ':'The G identified by the treble clef on the second line of the staff is '}<strong>{es?'Sol4':'G4'}</strong>.</p>
 <p>{es?'A partir de esta nota podemos localizar las demás, siguiendo el orden de sus nombres tanto en sentido ascendente como descendente.':'Starting from this note, we can find the others by following the order of their names, both upward and downward.'}</p>
 <p className="text-center"><strong>{es?'← Más grave — Fa4 · SOL4 · La4 — Más agudo →':'← Lower — F4 · G4 · A4 — Higher →'}</strong></p>
 <PianoReferences/>
 <p>{es?'Do3 → Do4 → Do5: cada salto es una octava hacia el agudo. Do4 es nuestro Do central.':'C3 → C4 → C5: each step is one octave higher. C4 is our middle C.'}</p>
 {kids?<details className={s.chest}><summary><KnowledgeChestIcon/>{es?'El cofre del conocimiento':'The knowledge chest'}</summary>{explanation}{more}</details>:null}
 <div className={s.bridge}><h3>{es?'Sol4: nuestro punto de partida':'G4: our starting point'}</h3><p>{es?'En su posición habitual, la clave de Sol señala Sol4 en la segunda línea del pentagrama. Desde allí encontramos las otras notas, subiendo o bajando por líneas y espacios. La clave y la posición indican la altura; el número nos ayuda a nombrar su octava.':'In its usual position, the treble clef marks G4 on the second staff line. From there, we find the other notes by moving up or down through lines and spaces. The clef and position identify the pitch; the number helps us name its octave.'}</p></div>
 <details className={s.small}><summary>{es?'Referencias del contenido':'Content references'}</summary><p>University of Queensland · School of Music, Academic Writing Guide, §3.8.3. UNSW · Joe Wolfe, Note names, MIDI numbers and frequencies. OnMusic Dictionary · G clef. Journal of the Acoustical Society of America (1939) · Terminology for Logarithmic Frequency Units.</p></details>
 </div>
 return kids?<GardenFrame title={title} detail={es?'¡Explora los sonidos graves y agudos!':'Explore low and high sounds!'} mascotMessage={es?'Busca Do3, Do4 y Do5 en el teclado. ¡El nombre se repite y la altura cambia!':'Find C3, C4 and C5 on the keyboard. The name repeats and the pitch changes!'}>{body}</GardenFrame>:<section className={s.page}><h2>{title}</h2>{body}</section>
}
