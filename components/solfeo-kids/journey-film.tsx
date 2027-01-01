'use client'

import dynamic from 'next/dynamic'
import {useState} from 'react'
import {ChevronRight, Flag, Play} from 'lucide-react'
import {Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger} from '@/components/ui/dialog'
import {useTranslation} from '@/components/language-provider'
import s from './journey-film.module.css'

const Player = dynamic(
  () => import('@/components/class-viewer/lesson-viewer/lesson-video-player').then(m => m.LessonVideoPlayer),
  {ssr:false}
)

export function JourneyButton() {
  const es = useTranslation().locale === 'es'
  const [open, setOpen] = useState(false)
  const [failed, setFailed] = useState(false)
  return <Dialog open={open} onOpenChange={next => {
    if (next) setFailed(false)
    setOpen(next)
  }}>
    <DialogTrigger asChild>
      <button type="button" data-watch-journey="">
        <Play size={16} fill="currentColor" aria-hidden/>
        {es ? 'Ver el viaje de Corcheíta' : 'Watch Corcheíta’s journey'}
      </button>
    </DialogTrigger>
    <DialogContent showCloseButton={false} aria-describedby={undefined}
      className={s.cinema+' sm:max-w-none'} onInteractOutside={event => event.preventDefault()}>
      <div className={s.head}>
        <div>
          <small><Flag size={14} aria-hidden/>{es ? 'Tu camino' : 'Your path'}</small>
          <DialogTitle className={s.title}>{es ? 'El viaje de Corcheíta' : 'Corcheíta’s journey'}</DialogTitle>
        </div>
        <DialogClose type="button">{es ? 'Volver al inicio' : 'Back to the start'}<ChevronRight size={16} aria-hidden/></DialogClose>
      </div>
      <div className={s.picture} onErrorCapture={event => {
        if (event.target instanceof HTMLVideoElement) setFailed(true)
      }}>
        {failed ? <p role="alert">{es
          ? 'No se pudo cargar el viaje. Vuelve al inicio para intentarlo de nuevo o comenzar el curso.'
          : 'The journey could not load. Go back to try again or begin the course.'}</p>
          : open && <Player src="/solfeo-kids/corcheita-vuelo-2.mp4" autoPlay onEnded={() => setOpen(false)}/>}
      </div>
    </DialogContent>
  </Dialog>
}
