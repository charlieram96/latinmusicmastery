'use client'

import {useState, type ReactNode} from 'react'
import {useTranslation} from '@/components/language-provider'

const syllables = ['Do','Re','Mi','Fa','Sol','La','Si','Do']
const letters = ['C','D','E','F','G','A','B','C']

// The centers of the original six flowers are part of the artwork. The two
// taller flowers continue the same ascent. The entire plant is a hit target.
export function MeadowFlowers({active, onPlay, alphabet=false}:{
  active:number | null | undefined
  onPlay:(index:number)=>void
  alphabet?:boolean
}) {
  const es = useTranslation().locale==='es'
  return <div data-bloom-row={alphabet?'letters':'octave'} role="group"
    aria-label={es?'Escalera de nombres de notas':'Note-name staircase'}>
    {syllables.slice(0,alphabet?7:8).map((name,i)=>{
      const high=i===7
      const selected=active===i
      const label=alphabet?name+': '+letters[i]:es?'Escuchar '+name+(high?', más agudo':''):'Play '+name+(high?', higher':'')
      return <button key={i} type="button" aria-label={label} aria-pressed={selected} onClick={()=>onPlay(i)}>
        {i>=6&&<i data-petal-ring="" aria-hidden="true"/>}
        <strong>{alphabet&&selected?letters[i]:name}</strong>
      </button>
    })}
  </div>
}

export function MeadowScale({active,onPlay,controls,chest}:{
  active:number | null | undefined
  onPlay:(index:number)=>void
  controls:ReactNode
  chest?:ReactNode
}) {
  const es=useTranslation().locale==='es'
  const [tip,setTip]=useState(0)
  const tips=es?['¿Qué nota viene después de Re?', '¡Mi viene después de Re!', 'Los dos Do se llaman igual. ¿Cuál suena más agudo?']:
    ['Which note comes after Re?', 'Mi comes after Re!', 'Both are called Do. Which one sounds higher?']
  return <div data-meadow-scale="">
    <div data-meadow-heading="">
      <h2>{es?'¡Conoce a las notas!':'Meet the notes!'}</h2>
      <p>{es?'Elige el piano o la voz. Toca cada flor o escucha la escala de ida y vuelta.':'Choose piano or voice. Tap each flower or listen to the scale up and down.'}</p>
    </div>
    <button type="button" data-meadow-guide="" onClick={()=>setTip((tip+1)%tips.length)}
      aria-label={es?'Corcheíta · Otra pista':'Corcheita · Another hint'}>
      <span aria-live="polite">{tips[tip]}</span>
    </button>
    <MeadowFlowers active={active} onPlay={onPlay}/>
    <div data-meadow-listen="" role="group" data-narration-ignore="" aria-label={es?'Escuchar la escala':'Listen to the scale'}>
      {controls}
    </div>
    <p data-meadow-tip="">{es?'Después de Si llega otro Do. Tiene el mismo nombre y suena más agudo.':'After Si comes another Do. It has the same name and sounds higher.'}</p>
    {chest}
  </div>
}
