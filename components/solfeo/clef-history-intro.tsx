'use client'
import {TREBLE_CLEF_PATH} from './treble-clef-path'
import { useState } from 'react'
import { BookOpen, Search } from 'lucide-react'
import { useTranslation } from '@/components/language-provider'
import { GardenFrame } from '@/components/solfeo-kids/first-garden'
import { KnowledgeChestIcon } from '@/components/solfeo-kids/knowledge-chest-icon'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import s from './clef-history-intro.module.css'
import {LessonDialogDecoration,lessonDialogStyles} from './lesson-dialog-decoration'

export function ClefHistoryIntro({kids=false}:{kids?:boolean}) {
 const {locale}=useTranslation(),es=locale==='es'
 const [showClef,setShowClef]=useState(false),[zoom,setZoom]=useState(false)
 const title=es?'De la letra G a la clave de Sol':'From the letter G to the treble clef'
 const history=es?'En la Edad Media, los músicos utilizaban letras para identificar las alturas de los sonidos. Al colocar una de esas letras sobre una línea, establecían una referencia para reconocer las demás notas. De esta práctica surgieron las claves. Primero fueron habituales las de Do y Fa; la de Sol se incorporó después.':'In the Middle Ages, musicians used letters to identify pitches. A letter placed on a line provided a reference for finding the other notes. Clefs developed from this practice. C and F clefs were common first; the G clef came later.'
 const evolution=es?'La clave de Sol procede de la letra G, que corresponde a la nota que hoy llamamos Sol. Con el tiempo, sus trazos se transformaron hasta adquirir la forma del símbolo actual. Fue una evolución gradual, sin un único inventor conocido.':'The treble clef comes from the letter G, which names the note called Sol in Spanish. Over time, its strokes evolved into the modern symbol. This was a gradual development, without a single known inventor.'
 const documentary=<Dialog onOpenChange={()=>setZoom(false)}><DialogTrigger asChild><button className={s.book}><BookOpen aria-hidden="true"/><strong>{es?'Las claves de antes':'Clefs from the past'}</strong><span>{es?'Haz clic para ver la lámina histórica':'Click to view the historical chart'} →</span></button></DialogTrigger>
  <DialogContent className={`${lessonDialogStyles.history} max-h-[90dvh] overflow-y-auto sm:max-w-4xl`} style={zoom?{maxWidth:'min(96vw,1200px)'}:undefined}>
   <LessonDialogDecoration kind="history"/>
   <DialogTitle>{es?'Formas históricas de las claves':'Historical clef forms'}</DialogTitle>
   <DialogDescription>{es?'Lámina comparativa publicada en 1925. No es una fotografía de un manuscrito medieval.':'Comparative chart published in 1925. This is not a photograph of a medieval manuscript.'}</DialogDescription>
   <div className={s.imageScroll} tabIndex={zoom?0:undefined}><img src="/local-course-assets/clef-evolution-how-music-grew.jpg" alt={es?'Tabla con las claves de Do, Fa y Sol en distintas formas históricas; la clave de Sol está en la fila inferior.':'Table of historical C, F and G clef forms; G clefs are in the bottom row.'} style={zoom?{minWidth:930,width:'100%',maxWidth:'none'}:{width:'100%'}}/></div>
   <Button variant="outline" onClick={()=>setZoom(v=>!v)}><Search size={16}/>{es?(zoom?'Reducir imagen':'Ampliar imagen'):(zoom?'Reduce image':'Enlarge image')}</Button>
   <p>{es?'Observa la fila inferior, marcada G CLEF: reúne distintas formas de la clave de Sol. Las columnas muestran los siglos XIII, XV, XVII y XIX según la lámina; no indican una fecha exacta de invención.':'Look at the bottom row, marked G CLEF: it compares different G clef forms. The columns show the thirteenth, fifteenth, seventeenth and nineteenth centuries according to the chart, not exact invention dates.'}</p>
   <details><summary>{es?'Procedencia y licencia':'Source and license'}</summary><p>Marion Bauer &amp; Ethel R. Peyser, <i>How Music Grew</i> (1925), p. 80. {es?'Lámina atribuida en el libro al':'Chart credited in the book to'} <i>Cours de composition musicale</i>, Vincent d’Indy. Project Gutenberg, eBook 72171. {es?'Imagen sin modificar; obra de dominio público en Estados Unidos.':'Unmodified image; work in the public domain in the United States.'}</p></details>
  </DialogContent>
 </Dialog>
 const body=<div className={s.body} data-kids={kids}>
  <p>{kids?(es?'Hace muchos siglos, las letras ayudaban a los músicos a encontrar los sonidos. ¡La letra G tiene una historia musical que contarnos!':'Long ago, letters helped musicians find sounds. The letter G has a musical story to tell!'):history}</p>
  {!kids&&<p>{evolution}</p>}
  <div className={s.cards}><section className={s.document}>{documentary}<p>{es?'Una mirada a cómo cambiaron las formas de las claves.':'See how the shapes of clefs changed.'}</p><small>{es?'Comparación histórica dibujada · 1925':'Drawn historical comparison · 1925'}</small></section>
   <section className={s.demo}><h3>{es?'Una referencia para encontrar Sol':'A reference for finding G'}</h3>
    <svg viewBox="0 0 420 180" role="img" aria-label={es?(showClef?'Clave de Sol y nota Sol en la segunda línea':'Letra G como referencia sobre la segunda línea'):(showClef?'Treble clef and G on the second line':'Letter G as a reference on the second line')}>
     {[40,65,90,115,140].map(y=><line key={y} x1="45" x2="365" y1={y} y2={y} stroke={y===115?'#ef7d12':'currentColor'} strokeWidth={y===115?3:1.4} opacity={y===115?1:.45}/>)}
     <>{showClef?<g transform="translate(-133.33 -85) scale(.833333)"><path d={TREBLE_CLEF_PATH} fill="none" stroke="currentColor" strokeWidth="5.8" strokeLinecap="round" strokeLinejoin="round"/><circle cx="255" cy="294" r="5.5" fill="currentColor"/></g>:<text x="65" y="126" className={s.letter}>G</text>}</>
     {showClef&&<><ellipse cx="220" cy="115" rx="12" ry="8" transform="rotate(-20 220 115)" fill="currentColor"/><text x="220" y="170" textAnchor="middle" className={s.label}>{es?'Sol':'G'}</text></>}
    </svg>
    <Button variant="outline" onClick={()=>setShowClef(v=>!v)}>{es?(showClef?'Volver a la letra G':'Descubrir la clave de Sol'):(showClef?'Back to the letter G':'Discover the treble clef')}</Button>
    <small>{es?'Ilustración didáctica actual; no es una copia de un manuscrito.':'Modern teaching illustration, not a manuscript reproduction.'}</small>
   </section></div>
  {kids&&<details className={s.chest}><summary><KnowledgeChestIcon/>{es?'El cofre del conocimiento':'The knowledge chest'}</summary><p>{history}</p><p>{evolution}</p><p>{es?'Las letras identificaban alturas; las sílabas medievales no tenían siempre la equivalencia fija que usamos hoy.':'Letters identified pitches; medieval syllables did not always have today’s fixed correspondence.'}</p></details>}
  <p className={s.bridge}>{es?'La clave nos da un punto de partida. Ahora veremos cómo se coloca la clave de Sol en el pentagrama y cómo nos ayuda a encontrar las notas.':'The clef gives us a starting point. Next, we will see how the treble clef sits on the staff and helps us find the notes.'}</p>
  <details className={s.sources}><summary>{es?'Fuentes de esta explicación':'Sources for this explanation'}</summary><p>Larousse, <i>Dictionnaire de la musique</i>: « G », « Clef », « Lettres ». {es?'Las letras identificaban alturas; su equivalencia fija con las sílabas del solfeo actual se consolidó posteriormente.':'Letters identified pitches; their fixed correspondence with modern solfège syllables developed later.'}</p><p>RAE–ASALE, <i>Diccionario de la lengua española</i>: « clave », {es?'del latín clavis, «llave».':'from Latin clavis, “key”.'}</p></details>
 </div>
 return kids?<GardenFrame title={title} detail={es?'¡Una letra se convirtió en nuestra guía musical!':'A letter became our musical guide!'} mascotMessage={es?'Toca el libro para mirar las claves antiguas. Después, descubre qué nos cuenta la letra G.':'Tap the book to explore old clefs. Then discover what the letter G tells us.'}>{body}</GardenFrame>:<section className={s.classic}><small>{es?'CLAVE DE SOL · UN VISTAZO AL PASADO':'TREBLE CLEF · A GLIMPSE INTO THE PAST'}</small><h2>{title}</h2>{body}</section>
}
