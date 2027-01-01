'use client'

import Image from 'next/image'
import {useLayoutEffect, useRef, useState} from 'react'
import {ArrowLeft, BookOpen, ZoomIn, ZoomOut, X} from 'lucide-react'
import {useTranslation} from '@/components/language-provider'
import {useLearningMode} from '@/components/learning-mode/store'
import {NeumesLibrary} from '@/components/solfeo-kids/neumes-library'
import library from '@/components/solfeo-kids/neumes-library.module.css'
import {Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger} from '@/components/ui/dialog'
import {Button} from '@/components/ui/button'
import styles from './neumes-detail.module.css'

/** Both books share one manuscript, zoom viewer and return-to-book action. */
export function NeumesDetail() {
 const {locale}=useTranslation(), es=locale==='es'
 const kids=useLearningMode()==='kids'
 const [zoom,setZoom]=useState(0)
 const enlarged=zoom>0
 const inLibrary=kids&&!enlarged
 const enlargeButton=useRef<HTMLButtonElement>(null)
 const viewer=useRef<HTMLDivElement>(null)
 const drag=useRef<{x:number;y:number}|null>(null)
 const center=useRef<{x:number;y:number}|null>(null)
 const enlarge=<Button ref={enlargeButton} type="button" variant="outline" className={styles.zoomButton} onClick={()=>setZoom(1)}><ZoomIn size={16}/><span className="ml-2">{es?'Ampliar los signos':'Enlarge the signs'}</span></Button>
 const image=<Image unoptimized loading="eager" src="/local-course-assets/neumas-st-gallen-detail.png" width={797} height={683} draggable={false}
   style={enlarged?{width:`${zoom*100}%`}:undefined}
   alt={es?'Neumas marrones sobre las palabras latinas del manuscrito, sin líneas de pentagrama':'Brown neumes above the Latin words in the manuscript, without staff lines'}/>

 useLayoutEffect(()=>{
  const target=enlarged?viewer.current:enlargeButton.current
  target?.focus()
 },[enlarged])

 // Keep the same passage in view when changing magnification.
 function changeZoom(step:number) {
  const el=viewer.current
  if(!el)return
  center.current={x:(el.scrollLeft+el.clientWidth/2)/el.scrollWidth,y:(el.scrollTop+el.clientHeight/2)/el.scrollHeight}
  setZoom(zoom+step)
 }
 useLayoutEffect(()=>{
  const el=viewer.current
  if(el&&center.current){
   el.scrollLeft=center.current.x*el.scrollWidth-el.clientWidth/2
   el.scrollTop=center.current.y*el.scrollHeight-el.clientHeight/2
  }
  center.current=null
 },[zoom])

 return <Dialog onOpenChange={open=>{if(open)setZoom(0)}}>
  <DialogTrigger asChild><button type="button" className="mx-1 inline-flex min-h-9 max-w-full items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 py-1 align-middle text-sm font-semibold text-primary hover:bg-primary/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"><BookOpen size={17} aria-hidden="true" className="shrink-0"/>{es?'Ver los signos y símbolos':'View the signs and symbols'}</button></DialogTrigger>
  <DialogContent showCloseButton={false} className={inLibrary?library.dialog:styles.dialog} data-enlarged={enlarged}>
   <div className={inLibrary?library.toolbar:styles.toolbar}>
    {enlarged?<><button type="button" className={styles.back} onClick={()=>setZoom(0)}>
     <ArrowLeft size={17} aria-hidden="true"/>{es?'Volver al libro':'Return to the book'}
    </button>
    <div className={styles.controls}>
     <button type="button" aria-label={es?'Alejar':'Zoom out'} disabled={zoom<=1} onClick={()=>changeZoom(-.5)}><ZoomOut size={19}/></button>
     <output>{zoom*100}%</output>
     <button type="button" aria-label={es?'Acercar':'Zoom in'} disabled={zoom>=3} onClick={()=>changeZoom(.5)}><ZoomIn size={19}/></button>
    </div></>:!inLibrary&&<span>{es?'ARCHIVO MUSICAL · SIGLO X':'MUSIC ARCHIVE · 10TH CENTURY'}</span>}
    <DialogClose asChild><button className={styles.close} aria-label={es?'Cerrar el libro':'Close the book'}><X size={20}/></button></DialogClose>
   </div>
   {enlarged?<div ref={viewer} tabIndex={0} role="region" className={styles.viewer}
    aria-label={es?'Neumas ampliados. Arrastra o usa las flechas para recorrer el manuscrito.':'Enlarged neumes. Drag or use the arrow keys to explore the manuscript.'}
    onPointerDown={e=>{
     if(e.pointerType!=='mouse'||e.button!==0||e.target===e.currentTarget)return
     e.currentTarget.setPointerCapture(e.pointerId)
     drag.current={x:e.clientX+e.currentTarget.scrollLeft,y:e.clientY+e.currentTarget.scrollTop}
    }}
    onPointerMove={e=>{
     if(!drag.current||!e.currentTarget.hasPointerCapture(e.pointerId))return
     e.currentTarget.scrollLeft=drag.current.x-e.clientX
     e.currentTarget.scrollTop=drag.current.y-e.clientY
    }}
    onLostPointerCapture={()=>{drag.current=null}}
   >{image}</div>:inLibrary?<NeumesLibrary es={es} image={image} enlarge={enlarge}/>:<div className={styles.scene}>
    <div className={styles.book}>
     <div className={styles.leftPage}>
      <span className={styles.archive}>LMM · {es?'HISTORIA DE LA MÚSICA':'MUSIC HISTORY'}</span>
      <span className={styles.ornament} aria-hidden="true">❦</span>
      <p className={styles.bookTitle}>{es?'La memoria\ndel canto':'The memory\nof song'}</p>
      <div className={styles.rule}/>
      <p className={styles.context}>{es?'En el monasterio de San Galo, estos signos acompañaban los cantos de la misa. El libro conservaba un arte que también se aprendía escuchando.':'At the monastery of St. Gall, these signs accompanied the chants of the Mass. The book preserved an art also learned by listening.'}</p>
      <span className={styles.folio}>Cod. Sang. 359 · 5</span>
     </div>
     <div className={styles.rightPage}>
      <div className={styles.imageRegion}>{image}</div>
      <span className={styles.pageEdge} aria-hidden="true"/>
     </div>
     <div className={styles.frontCover} aria-hidden="true"><span>❦</span><strong>NEUMAS</strong><small>SAN GALO · X</small></div>
    </div>
   </div>}
   <div className={enlarged||inLibrary?'sr-only':styles.caption}>
    <DialogTitle className={styles.title}>{es?'Los neumas: signos sobre las palabras':'Neumes: signs above the words'}</DialogTitle>
    <DialogDescription className={styles.description}>{es?'Cantatorio de San Galo · siglo X · Cod. Sang. 359, página 5. Fotografía de un manuscrito conservado.':'St. Gall Cantatorium · 10th century · Cod. Sang. 359, page 5. Photograph of a surviving manuscript.'}</DialogDescription>
    {!enlarged&&!inLibrary&&<>
    <p>{es?'Mira los pequeños trazos que aparecen encima de las palabras. Esos son los neumas. En esta página todavía no hay líneas de pentagrama. Amplía la imagen para observarlos de cerca.':'Look at the small marks above the words. Those are the neumes. There are no staff lines on this page. Enlarge the image to look more closely.'}</p>
    {enlarge}
    <details className={styles.credits}><summary>{es?'Ficha del manuscrito y créditos':'Manuscript record and credits'}</summary><p>Stiftsbibliothek St. Gallen · CC BY-SA 4.0.<br/>{es?'Detalle recortado aportado por el usuario. Presentación del libro ilustrativa; no reconstruye la encuadernación original.':'Cropped detail supplied by the user. The book presentation is illustrative; it does not reconstruct the original binding.'}</p><p>{es?'Licencia':'License'}: creativecommons.org/licenses/by-sa/4.0<br/>{es?'Registro':'Record'}: Wikimedia Commons · St. Gallen Stiftsbibliothek, Cod. Sang. 359, S. 5.jpg</p></details>
    </>}
   </div>
  </DialogContent>
 </Dialog>
}
