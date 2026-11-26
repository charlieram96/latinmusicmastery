'use client'

import {useState} from 'react'
import {BookOpen, ZoomIn, ZoomOut, X} from 'lucide-react'
import {useTranslation} from '@/components/language-provider'
import {Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger} from '@/components/ui/dialog'
import {Button} from '@/components/ui/button'
import styles from './neumes-detail.module.css'

/** Both learning worlds use the same locally served documentary image and book. */
export function NeumesDetail() {
 const {locale}=useTranslation(), es=locale==='es'
 const [zoom,setZoom]=useState(false)
 return <Dialog onOpenChange={open=>{if(open)setZoom(false)}}>
  <DialogTrigger asChild><button type="button" className="mx-1 inline-flex min-h-9 max-w-full items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 py-1 align-middle text-sm font-semibold text-primary hover:bg-primary/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"><BookOpen size={17} aria-hidden="true" className="shrink-0"/>{es?'Ver los signos y símbolos':'View the signs and symbols'}</button></DialogTrigger>
  <DialogContent showCloseButton={false} className={styles.dialog}>
   <div className={styles.toolbar}>
    <span>{es?'ARCHIVO MUSICAL · SIGLO X':'MUSIC ARCHIVE · 10TH CENTURY'}</span>
    <DialogClose asChild><button className={styles.close} aria-label={es?'Cerrar el libro':'Close the book'}><X size={20}/></button></DialogClose>
   </div>
   <div className={styles.scene}>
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
      <div tabIndex={0} role="region" aria-label={es?'Manuscrito; desplázate para explorar la ampliación':'Manuscript; scroll to explore the enlarged image'} className={`${styles.imageRegion} ${zoom?styles.zoom:''}`}>
       <img src="/local-course-assets/neumas-st-gallen-detail.png" width={800} height={683} alt={es?'Detalle del manuscrito: neumas marrones sobre las palabras latinas, sin líneas de pentagrama':'Manuscript detail: brown neumes above the Latin words, without staff lines'}/>
      </div>
      <span className={styles.pageEdge} aria-hidden="true"/>
     </div>
     <div className={styles.frontCover} aria-hidden="true"><span>❦</span><strong>NEUMAS</strong><small>SAN GALO · X</small></div>
    </div>
   </div>
   <div className={styles.caption}>
    <DialogTitle className={styles.title}>{es?'Los neumas: signos sobre las palabras':'Neumes: signs above the words'}</DialogTitle>
    <DialogDescription className={styles.description}>{es?'Cantatorio de San Galo · siglo X · Cod. Sang. 359, página 5. Fotografía de un manuscrito conservado.':'St. Gall Cantatorium · 10th century · Cod. Sang. 359, page 5. Photograph of a surviving manuscript.'}</DialogDescription>
    <p>{es?'Mira los pequeños trazos que aparecen encima de las palabras. Esos son los neumas. En esta página todavía no hay líneas de pentagrama. Amplía la imagen para observarlos de cerca.':'Look at the small marks above the words. Those are the neumes. There are no staff lines on this page. Enlarge the image to look more closely.'}</p>
    <Button variant="outline" className={styles.zoomButton} onClick={()=>setZoom(v=>!v)} aria-pressed={zoom}>{zoom?<ZoomOut size={16}/>:<ZoomIn size={16}/>}<span className="ml-2">{zoom?(es?'Volver al libro':'Return to the book'):(es?'Ampliar los signos':'Enlarge the signs')}</span></Button>
    <details className={styles.credits}><summary>{es?'Ficha del manuscrito y créditos':'Manuscript record and credits'}</summary><p>Stiftsbibliothek St. Gallen · CC BY-SA 4.0.<br/>{es?'Detalle recortado aportado por el usuario. Presentación del libro ilustrativa; no reconstruye la encuadernación original.':'Cropped detail supplied by the user. The book presentation is illustrative; it does not reconstruct the original binding.'}</p><p>{es?'Licencia':'License'}: creativecommons.org/licenses/by-sa/4.0<br/>{es?'Registro':'Record'}: Wikimedia Commons · St. Gallen Stiftsbibliothek, Cod. Sang. 359, S. 5.jpg</p></details>
   </div>
  </DialogContent>
 </Dialog>
}
