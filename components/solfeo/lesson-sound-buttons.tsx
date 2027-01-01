'use client'

import { useReaderPanel } from '@/components/course/illustrated-reader'

import {SlidersHorizontal} from 'lucide-react'
import {useTranslation} from '@/components/language-provider'
import {Button} from '@/components/ui/button'
import {Dialog,DialogTrigger,DialogContent,DialogTitle,DialogDescription} from '@/components/ui/dialog'
import {Pendulum} from '@/components/playsense-studio/player/transport/chronometer-control'
import {ExampleMetronome} from './example-metronome'
import {useExampleClick} from '@/lib/solfeo/example-click'
import {BpmInput} from './bpm-input'

export function LessonSoundButtons({playing,toggleMetronome,bpm,changeTempo,volume,setVolume,dictation=false}:{
  playing:boolean; toggleMetronome:()=>void; bpm:number; changeTempo:(value:number)=>void
  volume:number; setVolume:(value:number)=>void; dictation?:boolean
}){
  const es=useTranslation().locale==='es'
  const panel=useReaderPanel('sound')
  const [click,setClick]=useExampleClick()
  return <>
    <Button data-console-key="metronome" size="icon" variant="outline" className={playing?'border-primary bg-primary/10':undefined} onClick={()=>void toggleMetronome()} aria-pressed={playing} aria-label={playing?(es?'Detener metrónomo':'Stop metronome'):(es?'Iniciar metrónomo':'Start metronome')}><Pendulum size="sm" swingStyle={{}} active={playing}/><span className="cf-tool-name">{es?'Metrónomo':'Metronome'}</span></Button>
    <Dialog><DialogTrigger asChild><Button data-console-key="sound" variant="outline" size="icon" aria-label={es?'Ajustes del metrónomo':'Metronome settings'}><SlidersHorizontal size={17}/><span className="cf-tool-name">{es?'Sonido':'Sound'}</span></Button></DialogTrigger>
     <DialogContent {...panel}><DialogTitle>{es?'Metrónomo':'Metronome'}</DialogTitle><DialogDescription>{!dictation?(es?'Los BPM se aplican al último ejemplo reproducido. La cuenta previa se mantiene aunque apagues el clic.':'BPM applies to the last example played. The count-in stays on even when the click is off.'):es?'Ajusta el pulso y el sonido sin cambiar de página.':'Adjust the pulse and sound without changing pages.'}</DialogDescription>
      <label className="flex items-center gap-2 text-sm">BPM <BpmInput live value={bpm} onChange={changeTempo} className="w-20 rounded-md border bg-background px-2 py-1.5"/></label>
      {dictation?<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={click} onChange={event=>setClick(event.target.checked)}/>{es?'Clic durante el dictado':'Click during dictation'}</label>:<ExampleMetronome/>}
      <label className="flex items-center gap-2 text-sm">{es?'Volumen':'Volume'}<input aria-label={dictation?(es?'Volumen del dictado y del metrónomo':'Dictation and metronome volume'):(es?'Volumen del metrónomo':'Metronome volume')} type="range" min="0" max="1" step=".05" value={volume} onChange={e=>{setVolume(Number(e.target.value))}} className="w-28 accent-primary"/></label>
     </DialogContent>
    </Dialog>
  </>
}
