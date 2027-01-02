'use client'

import {useState} from 'react'
import {ImageIcon} from 'lucide-react'
import {useTranslation} from '@/components/language-provider'
import {Dialog,DialogContent,DialogDescription,DialogTitle,DialogTrigger} from '@/components/ui/dialog'
import {Button} from '@/components/ui/button'
import {GardenFrame} from '@/components/solfeo-kids/first-garden'
import {KnowledgeChestIcon} from '@/components/solfeo-kids/knowledge-chest-icon'
import {HistoryDetail} from './history-detail'
import {LessonDialogDecoration,lessonDialogStyles} from './lesson-dialog-decoration'
import {RhythmValueSymbol} from './rhythm-value-symbol'
import glyphs from '@/lib/solfeo/rhythm-glyphs.json'
import s from './rhythm-history.module.css'

const documents=[
 {image:'/local-course-assets/rhythm-history/elson-1915-figures.png',title:['Máxima, longa y breve','Maxima, longa and breve'],caption:['Lámina histórica · Arthur Elson · 1915','Historical chart · Arthur Elson · 1915'],description:['Reproducción de la tabla de The Book of Musical Knowledge, página 29. Incluye figuras negras y blancas, desde la máxima hasta valores más pequeños. Debajo aparecen formas históricas de las claves de Fa y Sol y un ejemplo de escritura musical. La música de la parte inferior está impresa: esta imagen no reproduce audio. Es una lámina explicativa de 1915, no un manuscrito medieval. Los nombres latinos de las figuras pequeñas no equivalen siempre a sus nombres actuales en español.','Reproduction of the chart in The Book of Musical Knowledge, page 29. It includes black and white forms, from maxima to smaller values. Below are historical F and G clefs and an example of musical notation. The music at the bottom is printed notation; this image does not play audio. This is an explanatory chart from 1915, not a medieval manuscript. Historical names do not always match modern names.'],credit:'Arthur Elson · Houghton Mifflin · Internet Archive / Wikimedia Commons · Public domain',source:'https://commons.wikimedia.org/wiki/File:The_book_of_musical_knowledge;_(IA_bookofmusicalkno00elsoiala).pdf'},
 {image:'/local-course-assets/neumas-st-gallen-359-p5.jpg',title:['Antes de las figuras: neumas','Before note values: neumes'],caption:['San Galo · Códice 359, p. 5 · siglo X','St. Gallen · Codex 359, p. 5 · 10th century'],description:['Los pequeños signos sobre las palabras ayudaban a recordar la melodía. Este documento es anterior a la familia de figuras que utilizamos hoy.','The small signs above the words helped singers remember the melody. This document predates the note-value family we use today.'],credit:'Stiftsbibliothek St. Gallen · CC BY-SA 4.0',source:'https://www.e-codices.unifr.ch/en/list/one/csg/0359'},
 {image:'/local-course-assets/rhythm-history/obrecht-petrucci-1501.png',title:['Las figuras sobre el pentagrama','Note values on the staff'],caption:['Jacob Obrecht · Tandernaken · edición de Petrucci, 1501','Jacob Obrecht · Tandernaken · Petrucci edition, 1501'],description:['Observa las cabezas vacías y rellenas sobre cinco líneas. Facsímil de Odhecaton A, folio 74v. Jacob Obrecht es el compositor; Ottaviano Petrucci, el impresor. La etiqueta rectangular del facsímil es una identificación moderna.','Notice the hollow and filled heads on five lines. Facsimile of Odhecaton A, folio 74v. Jacob Obrecht is the composer; Ottaviano Petrucci is the printer. The rectangular identification label is modern.'],credit:'1501 · Facsimile: Amherst Early Music · Historical print in the public domain',source:'https://www.amherstearlymusic.org/sites/default/files/documents/obrecht_tandernaken_a_3_odhecaton_a_1501_petrucci_ff.74v-76.pdf'},
] as const

function DocumentLink({index}:{index:number}){
 const {locale}=useTranslation(),l=locale==='es'?0:1,es=l===0,item=documents[index]
 const [zoom,setZoom]=useState(false)
 return <Dialog onOpenChange={()=>setZoom(false)}><DialogTrigger asChild><button type="button" className={s.documentLink}>
 <ImageIcon size={19} aria-hidden="true"/><span>{(es?['Ver figuras musicales antiguas','Ver los neumas: antes de las figuras musicales','Ver las figuras sobre el pentagrama']:['View historical note values','View neumes: before note values','View note values on the staff'])[index]}</span>
 </button></DialogTrigger><DialogContent className={`${lessonDialogStyles.history} max-h-[90dvh] overflow-y-auto sm:max-w-4xl`}>
 <LessonDialogDecoration kind="history"/><DialogTitle>{item.title[l]}</DialogTitle><DialogDescription>{item.caption[l]}</DialogDescription>
 <div className={s.zoom} tabIndex={zoom?0:undefined}><img src={item.image} alt={item.title[l]} style={zoom?{minWidth:1200,maxWidth:'none'}:undefined}/></div>
 <Button variant="outline" aria-pressed={zoom} onClick={()=>setZoom(v=>!v)}>{es?(zoom?'Reducir imagen':'Ampliar imagen'):(zoom?'Reduce image':'Enlarge image')}</Button><p>{item.description[l]}</p>
 <details><summary>{es?'Ver imagen original':'View original image'}</summary>{index===1&&<p className="my-2 text-sm">{item.credit}</p>}<a className="text-primary underline" href={item.image} target="_blank" rel="noreferrer">{es?'Abrir imagen en nuestro servidor':'Open image on our server'} ↗</a>{index===1&&<a className="ml-4 text-primary underline" href="/local-course-assets/licenses/cc-by-sa-4.0.txt" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>}</details>
 </DialogContent></Dialog>
}

const names=[['Máxima','Maxima'],['Longa','Longa'],['Breve · cuadrada','Breve'],['Semibreve','Semibreve'],['Mínima','Minim'],['Semimínima','Semiminim']]
const meanings=[['Una figura antigua de gran duración.','An ancient note of long duration.'],['Su nombre latino significa «larga».','Its Latin name means “long”.'],['La breve se conserva como cuadrada. No debe confundirse con toda la notación cuadrada del canto.','The breve survives as the double whole note. It is not the same as square chant notation.'],['Antecesora de la redonda.','Ancestor of the whole note.'],['Antecesora de la blanca. Su nombre significa «mínima».','Ancestor of the half note. Its name means “smallest”.'],['Antecesora de la negra.','Ancestor of the quarter note.']]
function OldFigure({index}:{index:number}){return <svg viewBox="0 0 100 70" aria-hidden="true"><g stroke="currentColor" strokeWidth="3" fill={index===5?'currentColor':'none'}>{index<3?<><rect x={index===0?24:35} y="18" width={index===0?49:27} height="23"/>{index<2&&<path d={`M${index===0?73:62} 18V59`}/>}</>:<><path d="M50 26 65 39 50 52 35 39Z"/>{index>3&&<path d="M50 26V4"/>}</>}</g></svg>}

export function RhythmHistory({kids=false,part=0}:{kids?:boolean;part?:number}){
 const {locale}=useTranslation(),es=locale==='es',l=es?0:1
 const [selected,setSelected]=useState(0)
 const title=part===0?(es?(kids?'Un viaje al pasado de las notas':'Antes de la redonda: historia de las figuras musicales'):'Before the whole note: the history of note values'):(es?(kids?'Las notas también cambiaron de traje':'Las figuras cambiaron de forma'):'Notes changed their shapes')
 const history=<div className={s.prose}>
 <p>{es?'Las figuras musicales fueron cambiando durante siglos. No aparecieron todas juntas ni fueron inventadas por una sola persona.':'Note values changed over centuries. They did not all appear together and were not invented by one person.'}</p>
 <p><strong>{es?'Siglos IX–XI · Recordar la melodía. ':'9th–11th centuries · Remembering melody. '}</strong>{es?'Los neumas eran signos escritos sobre las palabras. Con el desarrollo de la escritura sobre líneas, se pudo señalar con mayor precisión la altura de los sonidos.':'Neumes were signs written above words. The development of staff notation made it possible to show pitch more precisely.'}</p>
 <DocumentLink index={1}/>
 <p><strong>{es?'Siglo XIII · Escribir la duración. ':'13th century · Writing duration. '}</strong>{es?'La notación mensural permitió representar la duración mediante la forma de las notas. Franco de Colonia explicó y organizó este sistema en Ars cantus mensurabilis, durante la segunda mitad del siglo XIII.':'Mensural notation represented duration through note shapes. Franco of Cologne explained and organized this system in Ars cantus mensurabilis in the second half of the 13th century.'}</p>
 <DocumentLink index={0}/>
 <p><strong>{es?'Siglos XV–XVI · Cabezas vacías y rellenas. ':'15th–16th centuries · Hollow and filled heads. '}</strong>{es?'Se extendió la notación mensural blanca: muchas figuras de mayor duración se escribían con la cabeza vacía. Las reglas podían dividir los valores en dos o en tres. Con los siglos, la escritura evolucionó hacia nuestro sistema actual.':'White mensural notation spread: many longer notes had hollow heads. The rules could divide values into two or three. Over centuries, notation evolved into our current system.'}</p>
 <DocumentLink index={2}/>
 <div className={s.person}><HistoryDetail/><p><strong>Guido de Arezzo · {es?'siglo XI':'11th century'}</strong><br/>{es?'Contribuyó al desarrollo y enseñanza de la escritura sobre líneas; no inventó todas las figuras de duración. La imagen es una miniatura posterior a su vida.':'He contributed to the development and teaching of staff notation, not the invention of all note values. The image is an illumination made after his lifetime.'}</p></div>
 </div>
 const body=<div className={s.body}>
 {part===0?<>
 <div data-time-trail="" className={s.timeline}>{[['IX–XI',es?'Neumas':'Neumes'],['XIII',es?'Notación mensural':'Mensural notation'],['XV–XVI',es?'Notación blanca':'White notation']].map(([date,label])=><div key={date}><span>{date}</span><strong>{label}</strong></div>)}</div>
 {kids?<details className={s.chest}><summary><KnowledgeChestIcon/>{es?'El cofre del conocimiento · Viaje en el tiempo':'The knowledge chest · A journey through time'}</summary>{history}</details>:history}
 </>:<>
 <p className={s.lead}>{es?'Toca una figura antigua y descubre su historia.':'Tap an old note to discover its story.'}</p>
 <div data-time-figures="" className={s.figures}>{names.map((name,i)=><button key={name[0]} aria-pressed={selected===i} onClick={()=>setSelected(i)}><OldFigure index={i}/><strong>{name[l]}</strong></button>)}</div>
 <div className={s.discovery} aria-live="polite"><div><strong>{names[selected][l]}</strong><p>{meanings[selected][l]}</p></div>{selected>=3&&<div className={s.modern}><span aria-hidden="true">→</span><RhythmValueSymbol row={glyphs[selected-3].row} index={selected-3} rest={false}/><strong>{(es?['Redonda','Blanca','Negra']:['Whole note','Half note','Quarter note'])[selected-3]}</strong></div>}{selected===2&&<svg viewBox="0 0 150 70" role="img" aria-label={es?'Dos formas actuales de la cuadrada':'Two modern breve shapes'}><g fill="none" stroke="currentColor" strokeWidth="3"><path d="M15 20h30v25H15zM11 15v35M49 15v35M90 15v35M130 15v35"/><ellipse cx="110" cy="33" rx="15" ry="10"/></g></svg>}</div>
 <small className={s.note}>{es?'Ilustraciones didácticas actuales. Las flechas muestran parentesco histórico, no una equivalencia fija de duración.':'Modern teaching illustrations. Arrows show historical ancestry, not fixed duration equivalence.'}</small>
 {kids?<details className={s.chest}><summary><KnowledgeChestIcon/>{es?'El cofre del conocimiento · Los nombres de antes':'The knowledge chest · Old names'}</summary><p>{es?'Los nombres históricos proceden del latín: longa significa larga; brevis, breve; y minima, mínima. La máxima y la longa son figuras antiguas de gran duración. La breve también se llama cuadrada.':'Historical names come from Latin: longa means long, brevis means short, and minima means smallest. Maxima and longa are old, long note values. The breve also survives today.'}</p><DocumentLink index={0}/></details>:<><p>{es?'Los nombres históricos proceden del latín: longa significa «larga»; brevis, «breve»; y minima, «mínima». Las formas y los nombres evolucionaron con la práctica musical.':'Historical names come from Latin: longa means “long”, brevis “short”, and minima “smallest”. Shapes and names evolved with musical practice.'}</p><DocumentLink index={0}/></>}
 <p className={s.bridge}>{es?'Ahora conoceremos las figuras y sus silencios. En la próxima lección estudiaremos sus relaciones de duración.':'Next, we will identify notes and their rests. In the following lesson, we will study their duration relationships.'}</p>
 </>}
 </div>
 return kids?<GardenFrame title={title} detail={es?'¡Abre el álbum y explora los tesoros de la música!':'Open the album and explore musical treasures!'} mascotMessage={es?'Las figuras tienen una historia. Toca los iconos de imagen para mirar de cerca y abre el cofre para saber más.':'Notes have a history. Tap the picture icons to look closely and open the chest to learn more.'}>{body}</GardenFrame>:<section className={s.classic}><small>{es?'FIGURAS MUSICALES · UN VIAJE EN EL TIEMPO':'NOTE VALUES · A JOURNEY THROUGH TIME'}</small><h2>{title}</h2>{body}</section>
}
