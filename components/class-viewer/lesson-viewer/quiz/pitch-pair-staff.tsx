'use client'

import {useTranslation} from '@/components/language-provider'
import {dictationPitches, pitchLabel} from '@/lib/solfeo/pitch-dictation'
import {scales,type DictationPlan} from '@/lib/solfeo/dictation-course'
import styles from './pitch-pair-staff.module.css'

export function availablePitches(plan:DictationPlan) {
  return plan.rhythm && !plan.introductory ? scales[plan.key] : dictationPitches
}

// E4 is the bottom line. Accidentals change the sound, not the staff position.
export function pitchY(pitch:string) {
  return 115-7*('CDEFGAB'.indexOf(pitch[0])+7*(Number(pitch.slice(-1))-4))
}

// Draw the same range in every open measure. Only the student's own choice
// can be highlighted here, never the pitch currently playing in the prompt.
export function PitchGuides({plan,start,width,selected,onPick}:{
  plan:DictationPlan; start:number; width:number; selected?:string; onPick:(pitch:string)=>void
}) {
  const es=useTranslation().locale==='es'
  const pitches=availablePitches(plan)
  const step=width/pitches.length
  return <g role="group" aria-label={es?'Notas disponibles':'Available pitches'}>
    {pitches.map((pitch,i)=>{
      const x=start+step*(i+.5), y=pitchY(pitch)
      const place=()=>onPick(pitch)
      return <g key={pitch} role="button" tabIndex={0} aria-label={pitchLabel(pitch,es)}
        className={styles.choice} aria-pressed={!!selected && y===pitchY(selected)} onClick={e=>{e.currentTarget.focus?.({preventScroll:true});place()}}
        onKeyDown={event=>{
          if(event.key==='Enter'||event.key===' '){
            event.preventDefault()
            if(!event.repeat)place()
          }
        }}>
        <rect x={x-step/2} y={y-22} width={step} height="44" rx="4" fill="transparent"/>
        {pitch==='C4' && <path d={`M${x-13} 115h26`} stroke="currentColor" strokeWidth="1.2" pointerEvents="none"/>}
        <ellipse cx={x} cy={y} rx={Math.min(8.5,step*.47)} ry="6" transform={`rotate(-18 ${x} ${y})`}
          fill="currentColor" pointerEvents="none"/>
      </g>
    })}
  </g>
}
