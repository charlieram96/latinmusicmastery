'use client'

import {ArrowDown,ArrowUp} from 'lucide-react'
import {Button} from '@/components/ui/button'
import {useTranslation} from '@/components/language-provider'
import type {DictationPlan} from '@/lib/solfeo/dictation-course'
import {semitone} from '@/lib/solfeo/dictation-pitch'
import styles from './pitch-dictation.module.css'

type Tune=(pitch?:string)=>void
type Key=DictationPlan['key']

export function pitchKeys(pitch:string|undefined,tune:Tune,keyName:Key){
  return (event:React.KeyboardEvent<HTMLDivElement>)=>{
    if(!pitch || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)return
    if(event.key!=='ArrowUp' && event.key!=='ArrowDown')return
    event.preventDefault()
    event.stopPropagation()
    tune(semitone(pitch,event.key==='ArrowUp'?1:-1,keyName))
  }
}

export function PitchControls({pitch,tune,keyName}:{pitch?:string;tune:Tune;keyName:Key}){
  const es=useTranslation().locale==='es'
  const up=pitch && semitone(pitch,1,keyName)
  const down=pitch && semitone(pitch,-1,keyName)
  return <div className={styles.values} role="group" aria-label={es?'Altura y alteraciones':'Pitch and accidentals'}>
    <strong>{es?'Altura':'Pitch'}</strong>
    {([['#','♯','Sostenido','Sharp'],['b','♭','Bemol','Flat'],['n','♮','Becuadro','Natural']] as const).map(([mark,symbol,spanish,english])=>{
      const label=es?spanish:english
      return <Button key={mark} type="button" variant="outline" aria-label={label} title={label}
        disabled={!pitch} aria-pressed={pitch?.[1]===mark}
        onClick={()=>pitch && tune(pitch[0]+mark+pitch.slice(-1))}>
        <span aria-hidden="true" className="text-2xl">{symbol}</span>
      </Button>
    })}
    {([[up,ArrowUp,es?'Subir un semitono':'Raise one semitone'],[down,ArrowDown,es?'Bajar un semitono':'Lower one semitone']] as const).map(([next,Icon,label])=>
      <Button key={label} type="button" variant="outline" disabled={!next} aria-label={label} title={label} onClick={()=>tune(next)}>
        <Icon aria-hidden="true" className="size-5"/>
      </Button>)}
  </div>
}
