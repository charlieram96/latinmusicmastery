import { Cloud, Flower, Moon, Sun } from '@/components/course/illustrations/garden'
import { Pause, Play } from 'lucide-react'
import { createContext } from 'react'
import { useTranslation } from '@/components/language-provider'
import { useMusicWorld } from './music-world'
import { HabitatScenery } from './habitat-scenery'
import s from './garden-backdrop.module.css'

export const SetReaderMotion = createContext<((paused:boolean)=>void) | null>(null)
export const ReaderMotion = createContext<boolean | null>(null)

export function MotionToggle({paused, toggle, compact}: {paused:boolean; toggle:()=>void; compact?:boolean}) {
  const es = useTranslation().locale === 'es'
  const label = paused ? es ? 'Activar animaciones' : 'Play animations' : es ? 'Pausar animaciones' : 'Pause animations'
  const Icon = paused ? Play : Pause
  return <button type="button" className={s.toggle} aria-label={label} aria-pressed={paused} onClick={toggle}>
    <Icon size={17} aria-hidden/>
    <span className={compact ? 'cf-tool-name' : undefined}>{compact ? paused ? es ? 'Activar' : 'Play' : es ? 'Pausar' : 'Pause' : label}</span>
  </button>
}

export function GardenBackdrop({right, flowers, complete}: {right?:boolean; flowers?:boolean; complete?:boolean}) {
  if(useMusicWorld())return <HabitatScenery/>
  return <div className={s.sky} aria-hidden="true" data-right={right} data-grown={complete}>
    <div className={s.stars}>{Array.from({length:38}, (_,i)=>
      <i key={i} style={{left:(i*47+3)%100+'%',top:(i*29+4)%94+'%',opacity:.4+(i%4)*.18}}/>
    )}</div>
    <div className={s.light}><Sun className={s.sun}/><Moon className={s.moon}/></div>
    <Cloud className={s.small}/><Cloud className={s.big}/>
    <svg className={s.hills} viewBox="0 0 1000 210" preserveAspectRatio="none">
      <path d="M0 88C230 -28 302 147 550 68S867 15 1000 70V210H0Z" fill="var(--course-hill0)"/>
      <g stroke="var(--course-hill-line)" strokeWidth="2">
        <path d="M-2 111Q180 36 465 105T1002 62V213H-2Z" fill="var(--course-hill1)"/>
        <path d="M-2 161Q270 95 555 151T1002 130V213H-2Z" fill="var(--course-hill2)"/>
      </g>
    </svg>
    {flowers && <div className={s.flowers}><Flower tone={3}/><Flower/><Flower tone={4}/></div>}
  </div>
}
