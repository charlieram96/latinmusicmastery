'use client'
import { useState, type ReactNode } from 'react'
import { ImageIcon } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useTranslation } from '@/components/language-provider'

export function HistoryDetail({person='guido',showLabel=false,trigger,children}:{person?:'guido'|'john';showLabel?:boolean;trigger?:ReactNode;children?:ReactNode}={}) {
  const { locale } = useTranslation(); const es = locale === 'es'
  const [zoom,setZoom] = useState(false)
  const zoomControl = <button type="button" className="rounded-lg border border-primary/30 px-3 py-2 text-sm text-primary hover:bg-primary/10" aria-pressed={zoom} onClick={()=>setZoom(v=>!v)}>{zoom?(es?'Reducir imagen':'Reduce image'):(es?'Ampliar imagen':'Enlarge image')}</button>
  if(person==='john')return <Dialog><DialogTrigger asChild>{trigger??<button className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-primary/30 text-primary hover:bg-primary/10" aria-label={es?'Ver pintura histórica de San Juan Bautista':'View historical painting of John the Baptist'}><ImageIcon size={18}/></button>}</DialogTrigger><DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl"><DialogTitle>{es?'San Juan Bautista':'John the Baptist'}</DialogTitle><DialogDescription>{es?'Representación artística posterior; no es un retrato del natural.':'A later artistic depiction, not a portrait made from life.'}</DialogDescription>{children}<img src="/local-course-assets/john-baptist-carracci-met.jpg" alt={es?'San Juan Bautista señala a Cristo en un paisaje, pintura de Annibale Carracci':'John the Baptist pointing to Christ in a landscape, painted by Annibale Carracci'} className={zoom?"mx-auto h-auto w-full rounded-lg":"mx-auto max-h-[48dvh] w-auto rounded-lg"}/><p className="text-sm"><em>Saint John the Baptist Bearing Witness</em> · Annibale Carracci · {es?'hacia 1600 · Óleo sobre cobre.':'ca. 1600 · Oil on copper.'}</p><p className="text-xs text-muted-foreground">The Metropolitan Museum of Art, New York · 2009.252 · {es?'Dominio público. Donación de Fabrizio Moretti y Adam Williams, en honor de Everett Fahy, 2009.':'Public domain. Gift of Fabrizio Moretti and Adam Williams, in honor of Everett Fahy, 2009.'}</p>{zoomControl}</DialogContent></Dialog>
  return <Dialog><DialogTrigger asChild>{trigger??<button className={showLabel?"inline-flex items-center gap-1":"inline-flex h-9 w-9 items-center justify-center rounded-full border border-primary/30 text-primary hover:bg-primary/10"} aria-label={showLabel?undefined:es ? 'Ver imagen histórica de Guido de Arezzo' : 'View historical image of Guido of Arezzo'}><ImageIcon size={18} />{showLabel&&(es?'Ver original':'View original')}</button>}</DialogTrigger><DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg"><DialogTitle>Guido de Arezzo</DialogTitle><DialogDescription>{es ? 'Una imagen histórica, no una fotografía del personaje.' : 'A historical depiction, not a photograph of the person.'}</DialogDescription>{children}<img src="/local-course-assets/guido-e-teodaldo.jpg" alt={es ? 'Miniatura en color de Guido con un monocordio y el obispo Teodaldo' : 'Color illumination of Guido with a monochord and Bishop Tedald'} className={zoom?"mx-auto h-auto w-full rounded-lg":"mx-auto max-h-[50dvh] w-auto rounded-lg"} /><p className="text-sm">{es ? 'Guido aparece con un monocordio: un instrumento utilizado para estudiar las relaciones entre los sonidos. Esta miniatura fue realizada entre 1180 y 1199, después de su vida.' : 'Guido is depicted with a monochord, an instrument used to study relationships between pitches. This illumination dates from 1180–1199, after his lifetime.'}</p><p className="text-xs text-muted-foreground">{es ? 'Autor desconocido · Biblioteca Nacional de Austria, Ms. 51, f.35v · Dominio público.' : 'Unknown artist · Austrian National Library, Ms. 51, f.35v · Public domain.'}</p>{zoomControl}<a className="text-sm text-primary underline" href="/local-course-assets/guido-e-teodaldo.jpg" target="_blank" rel="noreferrer">{es?'Abrir imagen en nuestro servidor':'Open image on our server'}</a></DialogContent></Dialog>
}

// Documentary reproductions, not reconstructions or claims to be the first surviving examples.
// Original files are preserved locally without cropping or alteration.
const manuscripts = {
  tetragram: {
    title: ['Tetragrama', 'Four-line staff'],
    image: '/local-course-assets/tetragrama-antifonario.jpg',
    description: ['Antifonario de Beaupré · 1290', 'Beaupré Antiphonary · 1290'],
    alt: ['Libro medieval abierto con tetragramas rojos y notas cuadradas en la página derecha', 'Open medieval book with red four-line staves and square notes on the right-hand page'],
    text: ['Observa los grupos de cuatro líneas rojas en la página derecha: sobre ellas se escribieron notas cuadradas para el canto. Este manuscrito de 1290 muestra cómo se utilizaba el tetragrama en la Edad Media; es un ejemplo conservado, no el primer tetragrama creado.', 'Look at the groups of four red lines on the right-hand page: square chant notes were written on them. This manuscript from 1290 shows how the four-line staff was used in the Middle Ages; it is a surviving example, not the first four-line staff ever made.'],
    credit: 'Walters Art Museum · W.759.1V · CC BY-SA 3.0',
    source: 'https://commons.wikimedia.org/wiki/File:Flemish_-_Leaf_from_the_Beaupr%C3%A9_Antiphonary_(Volume_I)_-_Walters_W7591V_-_Open_Group.jpg',
    license: 'https://creativecommons.org/licenses/by-sa/3.0/',
  },
  pentagram: {
    title: ['Pentagrama', 'Five-line staff'],
    image: '/local-course-assets/pentagrama-chansonnier-cordiforme.jpg',
    description: ['Chansonnier cordiforme · hacia 1475', 'Chansonnier cordiforme · around 1475'],
    alt: ['Página en forma de corazón del Chansonnier cordiforme con pentagramas de cinco líneas y notas antiguas', 'Heart-shaped Chansonnier cordiforme page with five-line staves and historical notation'],
    text: ['Cada pentagrama tiene cinco líneas finas: puedes contarlas especialmente bien en el pentagrama vacío del centro. Esta página de «O rosa bella», del Chansonnier cordiforme, muestra cómo se escribía música sobre cinco líneas en el siglo XV. Es un ejemplo histórico conservado, no el primer pentagrama de la historia.', 'Each staff has five fine lines: they are particularly easy to count in the empty staff in the center. This page of “O rosa bella” from the Chansonnier cordiforme shows music written on five lines in the fifteenth century. It is a surviving historical example, not the first five-line staff in history.'],
    credit: 'Bibliothèque nationale de France / Gallica · Rothschild 2973, f.8v · Wikimedia Commons: Patachonf · CC BY-SA 4.0',
    source: 'https://commons.wikimedia.org/wiki/File:O_rosa_bella_(John_Bedyngham)_Chansonnier_cordiforme,_Paris,_BnF,_Ms._Rothschild_2973_f%C2%B08v).jpg',
    license: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
} as const

export function ManuscriptDetail({kind, trigger}: {kind: keyof typeof manuscripts; trigger?: ReactNode}) {
  const {locale} = useTranslation()
  const [zoom,setZoom]=useState(false)
  const es = locale === 'es', language = es ? 0 : 1, item = manuscripts[kind]
  return <div className="flex items-center gap-3">
    {!trigger&&<strong>{item.title[language]}</strong>}
    <Dialog>
      <DialogTrigger asChild>{trigger??<button className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-primary/30 text-primary hover:bg-primary/10" aria-label={`${es ? 'Ver imagen histórica de' : 'View historical image of'} ${item.title[language]}`}><ImageIcon size={18}/></button>}</DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-3xl" style={zoom&&kind==='tetragram'?{maxWidth:'min(96vw, 1200px)'}:undefined}>
        <DialogTitle>{item.title[language]}</DialogTitle>
        <DialogDescription>{item.description[language]}</DialogDescription>
        <div className="min-w-0 overflow-auto" tabIndex={zoom?0:undefined} aria-label={zoom?(es?'Imagen ampliada; desplázate para explorar':'Enlarged image; scroll to explore'):undefined}>
        <img src={item.image} alt={item.alt[language]} style={zoom&&kind==='tetragram'?{minWidth:900,maxWidth:'none'}:undefined} className={zoom?"mx-auto h-auto w-full rounded-lg":"mx-auto max-h-[58dvh] max-w-full rounded-lg object-contain"}/>
        </div>
        <p className="text-sm">{item.text[language]}</p>
        <p className="text-xs text-muted-foreground">{item.credit} · {es ? 'Imagen sin modificar.' : 'Unmodified image.'}</p>
        <div className="flex flex-wrap gap-4 text-sm text-primary underline">
          <button type="button" aria-pressed={zoom} onClick={()=>setZoom(v=>!v)}>{es?(zoom?'Reducir imagen':'Ampliar imagen local'):(zoom?'Reduce image':'Enlarge local image')}</button>
          <details className="w-full text-xs text-muted-foreground no-underline"><summary>{es ? 'Procedencia y licencia' : 'Source and license'}</summary><p className="mt-2 break-words">{item.credit}<br/>{es ? 'Registro documental' : 'Documentary record'}: {decodeURIComponent(item.source.split('/wiki/File:')[1])}<br/>{es ? 'Licencia' : 'License'}: {item.license.replace('https://','')}</p></details>
        </div>
      </DialogContent>
    </Dialog>
  </div>
}

/** Local documentary image shared by the lesson and its detail dialog. */
export function ManuscriptPreview({kind}: {kind: keyof typeof manuscripts}) {
  const {locale}=useTranslation(), language=locale==='es'?0:1, item=manuscripts[kind]
  return <figure className="m-0 min-w-0">
    <img src={item.image} alt={item.alt[language]} className="mx-auto max-h-[320px] w-full rounded-lg object-contain"/>
    <figcaption className="mt-3 text-center text-sm">
      <p>{item.description[language]}</p>
      <p className="mt-1 text-xs text-muted-foreground">{item.credit}</p>
      <div className="mt-3 flex justify-center"><ManuscriptDetail kind={kind}/></div>
    </figcaption>
  </figure>
}
