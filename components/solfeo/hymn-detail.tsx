'use client'
import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import styles from './hymn-detail.module.css'
import { BookOpen, Volume2, VolumeX, X } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useTranslation } from '@/components/language-provider'
import { useLearningMode } from '@/components/learning-mode/store'

export const hymnVerses = [['Ut', ' queant laxis'], ['Re', 'sonare fibris'], ['Mi', 'ra gestorum'], ['Fa', 'muli tuorum'], ['Sol', 've polluti'], ['La', 'bii reatum']] as const

export function HymnScore({es, className}: {es: boolean; className?: string}) {
  return <Image unoptimized src="/local-course-assets/hymnus-ut-queant-laxis-tetragram.png"
    width={1225} height={684} className={className}
    alt={es?'Ut queant laxis: notación cuadrada sobre tetragramas de cuatro líneas y texto latino':'Ut queant laxis: square notation on four-line staves with Latin text'}/>
}

export function HymnDetail() {
  const { locale } = useTranslation()
  const kids = useLearningMode() === 'kids'
  const es = locale === 'es'
  const audio = useRef<HTMLAudioElement>(null)
  const dialog = useRef<HTMLDivElement>(null)
  const [open,setOpen] = useState(false)
  const [muted,setMuted] = useState(false)
  const [blocked,setBlocked] = useState(false)
  useEffect(()=>{const player=audio.current;return ()=>{player?.pause()}},[])
  function changeOpen(next:boolean){
    setOpen(next)
    const player=audio.current
    if(!player)return
    player.pause()
    player.currentTime=0
    setBlocked(false)
    if(next)void player.play().catch(()=>setBlocked(true))
  }
  return <><audio ref={audio} src="/local-course-assets/hymnus-ut-queant-laxis.mp3" preload="metadata" muted={muted} aria-label={es?'Grabación del himno Ut queant laxis':'Recording of the hymn Ut queant laxis'} style={{display:'none'}}/>
  <Dialog open={open} onOpenChange={changeOpen}>
    <DialogTrigger asChild><button className="inline-flex items-center gap-1.5 rounded-lg border border-primary/30 px-3 py-2 text-primary hover:bg-primary/10"><BookOpen size={16}/>{es ? 'Referencia del himno' : 'Hymn reference'}</button></DialogTrigger>
    <DialogContent showCloseButton={false} ref={dialog} data-parchment={kids || undefined} onOpenAutoFocus={event=>{event.preventDefault();dialog.current?.focus({preventScroll:true})}} className={`${styles.dialog} max-h-[90dvh] overflow-y-auto border-[#b78a49] bg-[#fff3d9] text-[#513b28]`}>
      <div className={styles.transport}>
        <button className={styles.close} aria-label={es?'Cerrar himno':'Close hymn'} onClick={()=>changeOpen(false)}><X size={19}/></button>
        <HymnAudioControls player={audio.current} muted={muted} onMute={()=>setMuted(v=>!v)} es={es}/>
      </div>
      <div className={styles.columns}>
      <div className="rounded-xl border border-[#b78a49]/60 bg-[radial-gradient(ellipse_at_top,#fff9e9,#efdbb4)] px-5 py-7 shadow-inner sm:px-9">
        <div aria-hidden="true" className="text-center text-3xl text-[#a45c2c]">❦</div>
        <DialogTitle className="mt-2 text-center font-serif text-3xl italic text-[#794620]">Ut queant laxis</DialogTitle>
        <DialogDescription className="mt-3 text-center text-[#75563c]">{es ? 'Himno a San Juan Bautista · primera estrofa en latín' : 'Hymn to John the Baptist · first stanza in Latin'}</DialogDescription>
        <div lang="la" className="my-6 border-y border-[#b78a49]/50 py-5 text-center font-serif text-2xl leading-relaxed sm:text-3xl">
          {hymnVerses.map(([syllable,rest])=><p key={syllable}><strong className="text-[#ab4e24]">{syllable}</strong>{rest},</p>)}
          <p className="mt-2 italic">Sancte Iohannes.</p>
        </div>
        <p className="text-sm leading-relaxed">{es ? 'Lee los comienzos destacados: Ut, Re, Mi, Fa, Sol y La. Guido de Arezzo utilizó estas sílabas para ayudar a recordar y entonar los sonidos. Más tarde se añadió Si a partir de las iniciales de Sancte Iohannes, y Do sustituyó a Ut en muchos usos.' : 'Read the highlighted beginnings: Ut, Re, Mi, Fa, Sol and La. Guido of Arezzo used these syllables to help singers remember and sing pitches. Si was added later from the initials of Sancte Iohannes, and Do replaced Ut in many uses.'}</p>
        <p className="mt-4 text-xs text-[#75563c]">{es ? 'Texto latino tradicional de dominio público. Presentación didáctica inspirada en un manuscrito; no es un facsímil histórico.' : 'Traditional public-domain Latin text. Teaching presentation inspired by a manuscript; not a historical facsimile.'}</p>
      </div>
      <section className="flex flex-col justify-center gap-5 rounded-xl border border-[#b78a49]/60 bg-[#f8ebce] p-4 sm:p-6" aria-label={es?'Partitura y grabación del himno':'Hymn score and recording'}>
        <h3 className="text-center font-serif text-2xl text-[#794620]">{es?'El himno sobre cuatro líneas':'The hymn on four lines'}</h3>
        <HymnScore es={es} className="h-auto w-full rounded-lg border border-[#b78a49]/40"/>
        <p className="text-center text-xs text-[#75563c]">{es?'Imagen y grabación aportadas para esta lección.':'Image and recording supplied for this lesson.'}</p>

        {blocked&&<p role="status" className="text-sm">{es?'Pulsa Reproducir para escuchar el himno.':'Press Play to listen to the hymn.'}</p>}
      </section>
      </div>
    </DialogContent>
  </Dialog></>
}

function HymnAudioControls({player,muted,onMute,es}:{player:HTMLAudioElement|null;muted:boolean;onMute:()=>void;es:boolean}){
 const [playing,setPlaying]=useState(false)
 useEffect(()=>{
  if(!player)return
  const update=()=>setPlaying(!player.paused&&!player.ended)
  update()
  player.addEventListener('play',update);player.addEventListener('pause',update);player.addEventListener('ended',update)
  return ()=>{player.removeEventListener('play',update);player.removeEventListener('pause',update);player.removeEventListener('ended',update)}
 },[player])
 return <div className="flex flex-wrap justify-center gap-3">
  <button className={styles.control} onClick={()=>{if(playing)player?.pause();else void player?.play().catch(()=>{})}}>{playing?(es?'Pausar':'Pause'):(es?'Reproducir':'Play')}</button>
  <button className={styles.control} onClick={()=>{if(player){player.currentTime=0;void player.play().catch(()=>{})}}}>{es?'Volver a escuchar':'Replay'}</button>
  <button className={styles.control} onClick={onMute} aria-pressed={muted}>{muted?<VolumeX size={19}/>:<Volume2 size={19}/>} {muted?(es?'Activar sonido':'Unmute'):(es?'Silenciar':'Mute')}</button>
 </div>
}
