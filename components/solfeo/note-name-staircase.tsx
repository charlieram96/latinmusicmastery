'use client'
import {MeadowScale} from '../solfeo-kids/meadow-play'
import {NoteStar} from '../solfeo-kids/note-star'
import {useMusicWorld} from '../solfeo-kids/music-world'
import {NoteFace} from '@/components/course/illustrations/garden'
import {IllustratedReader} from '@/components/course/illustrated-reader'
import {useContext,useState, type ReactNode, type CSSProperties} from 'react'
import {Volume2} from 'lucide-react'
import {useTranslation} from '@/components/language-provider'
import {C_MAJOR_OCTAVE} from '@/lib/solfeo/notes'
import {useNoteDemonstration,type DemonstrationSettings} from './use-note-demonstration'
import {Button} from '@/components/ui/button'
import {StaircaseVoice} from './staircase-voice'
import s from './note-name-staircase.module.css'
const names=['Do','Re','Mi','Fa','Sol','La','Si','Do']
const colors=['#ffa3b0','#ffcf8f','#ffe887','#bce79c','#8cddd5','#a9cdf8','#c8b2ec','#ffa3b0']
export function NoteNameStaircase({kids=false,meadow=false,settings,chest}:{chest?:ReactNode;kids?:boolean;meadow?:boolean;settings?:DemonstrationSettings&{volume?:number}}){
 const world=useMusicWorld()
 const reader=useContext(IllustratedReader)
 const {locale}=useTranslation(),es=locale==='es'
 // All audition keys use written pitches. The male recording already sounds one octave lower.
 const steps=C_MAJOR_OCTAVE
 const demo=useNoteDemonstration({...settings,metronome:false,countInBars:0})
 const [sung,setSung]=useState<number|null>(null)
 const sequence=[...C_MAJOR_OCTAVE,...C_MAJOR_OCTAVE.slice(0,-1).reverse()].map((note,index)=>({frequency:note.frequency,beats:1,index:index<8?index:14-index}))
 const playStep=(i:number)=>void demo.play([{pitch:steps[i].name,frequency:steps[i].frequency,beats:1,index:i}],{preview:true})
 const controls=<StaircaseVoice settings={settings} onNote={setSung}>
    <Button type="button" className="min-h-11" onClick={()=>demo.playing?demo.stop():void demo.play(sequence,{preview:true})}>{demo.playing?(es?'Detener':'Stop'):(es?'▶ Escuchar Do–Do y regreso':'▶ Play Do–Do and back')}</Button>
   </StaircaseVoice>
 if((kids&&meadow)||reader)return <MeadowScale active={sung??demo.active} onPlay={playStep} controls={controls} chest={chest}/>
 return <div className={s.root} data-kids={kids}>
  <p>{es?'Elige el piano o la voz. Toca cada nota o escucha la escala de Do a Do y de regreso. El Do más agudo conserva el mismo nombre.':'Choose piano or voice. Tap a note or hear the scale from Do to Do and back. The higher Do keeps the same name.'}</p>
  {chest}
  <div className={s.scroll} tabIndex={0} role="region" aria-label={es?'Escalera de nombres de notas':'Note-name staircase'}>
   <div className={s.steps}>{names.map((name,i)=><button key={i} className={s.step} style={{'--rise':`${i*21}px`,'--color':colors[i]} as CSSProperties} aria-label={es?`Escuchar ${name}${i===7?', más agudo':''}`:`Play ${name}${i===7?', higher':''}`} aria-pressed={(sung??demo.active)===i} onClick={()=>playStep(i)}>
    {kids&&(world?<NoteStar className={s.face} index={i}/>:<NoteFace width={32} className={s.face}/>)}<strong>{name}{kids&&i===7?' ↑':''}</strong><Volume2 size={17} aria-hidden="true"/>
   </button>)}</div>
  </div>
  <div className="flex flex-wrap items-center gap-3" role="group" aria-label={es?'Escuchar la escala':'Listen to the scale'} data-narration-ignore>
   {controls}
  </div>
 </div>
}
