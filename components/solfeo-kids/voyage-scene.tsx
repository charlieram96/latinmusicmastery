'use client'

import {useContext, useId, type ReactNode} from 'react'
import {IllustratedReader} from '@/components/course/illustrated-reader'
import {useTranslation} from '@/components/language-provider'

export type Stop = 'lesson' | 'exercise' | 'dictation' | 'quiz' | 'exam'
type Realm = 'land' | 'ocean' | 'volcano' | 'sky' | 'space'

export function realmFor(reader: string): Realm {
  if (reader==='reef' || reader==='depths') return 'ocean'
  if (reader==='core' || reader==='crystals') return 'volcano'
  if (reader==='sky') return 'sky'
  if (reader==='planets' || reader==='galaxy') return 'space'
  return 'land'
}

const labels = {
  land: {
    lesson:['La cerca musical','The musical fence'], exercise:['La casa del árbol','The treehouse'],
    dictation:['El piano de Corcheíta','Corcheíta’s piano'], quiz:['La guitarra del río','The river guitar'],
    exam:['El gran concierto','The grand concert'],
  },
  ocean: {
    lesson:['El arrecife de las conchas','Seashell reef'], exercise:['La ruta de las tortugas','The turtle trail'],
    dictation:['El pulpo pianista','The piano octopus'], quiz:['Las medusas cantoras','The singing jellyfish'],
    exam:['La orquesta del océano','The ocean orchestra'],
  },
  volcano: {
    lesson:['El pulso del cráter','The crater pulse'], exercise:['Los tambores de basalto','The basalt drums'],
    dictation:['El eco de la lava','The lava echo'], quiz:['El reto del volcán','Volcano challenge'],
    exam:['El concierto del volcán','Volcano concert'],
  },
  sky: {
    lesson:['El vuelo de las golondrinas','Flight of the swallows'], exercise:['La orquesta de la lluvia','The rain orchestra'],
    dictation:['El eco de la Luna','Echo of the Moon'], quiz:['La ruta de los cometas','The comet trail'],
    exam:['El concierto del cielo','Sky concert'],
  },
  space: {
    lesson:['El eco de la Luna','Echo of the Moon'], exercise:['La ruta de los cometas','The comet trail'],
    dictation:['El eco de la Luna','Echo of the Moon'], quiz:['La ruta de los cometas','The comet trail'],
    exam:['La orquesta de las estrellas','The orchestra of stars'],
  },
} as const

// The same source paintings supply the carved signs and foreground details.
const artwork = {
  land:    {lesson:'cerca', exercise:'arbol', dictation:'piano', quiz:'guitarra', exam:'guitarra'},
  ocean:   {lesson:'conchas', exercise:'tortugas', dictation:'pulpo', quiz:'medusas', exam:'pulpo'},
  volcano: {lesson:'crater', exercise:'basalto', dictation:'lava', quiz:'volcan', exam:'volcan'},
  sky:     {lesson:'golondrinas', exercise:'lluvia', dictation:'luna', quiz:'cometas', exam:'lluvia'},
  space:   {lesson:'luna', exercise:'cometas', dictation:'luna', quiz:'cometas', exam:'cometas'}
} as const

// Bounds on a 500 × 281 artboard exclude the sample staff, navigation and
// demonstration copy. Keep activity/count as live text, including on a new round.
const signs = {
  cerca:[151,1,198,48], arbol:[148,1,204,48], guitarra:[150,1,200,48],
  piano:[144,6,218,71], conchas:[148,0,226,73], tortugas:[160,0,180,67],
  pulpo:[156,3,189,71], medusas:[153,1,213,66],
  crater:[142,0,217,49], basalto:[137,0,226,47], lava:[144,0,213,47], volcan:[142,0,216,48],
  golondrinas:[96,0,308,59], lluvia:[129,0,244,58], luna:[133,0,233,48], cometas:[118,0,264,57]
} as const
function PaintedSign({painting,caption}:{painting:keyof typeof signs;caption:ReactNode}){
  const [x,y,width,height]=signs[painting]
  return <span data-title-art="" aria-hidden="true">
    <svg viewBox={[x,y,width,height].join(' ')} preserveAspectRatio="xMidYMid meet">
      <image href={'/solfeo-kids/escenas/'+painting+'.webp'} width="500" height="281" preserveAspectRatio="none"/>
    </svg>
    <b>{caption}</b>
  </span>
}

// The painted layers are decorative. All labels, staff symbols and controls remain live.
export function VoyageScene({stop, badge, children}: {stop:Stop; badge?:ReactNode; children?:ReactNode}) {
  const reader=useContext(IllustratedReader)
  const es=useTranslation().locale==='es'
  const curve='crest-'+useId().replaceAll(':','')
  if (!reader) return null
  const realm=realmFor(reader)
  const title=labels[realm][stop][es?0:1]
  return <div data-voyage={stop} data-zone={realm} data-painting={artwork[realm][stop]} data-carved-title={es && stop!=="exam" || undefined} data-narration-ignore="">
    {realm==='ocean'&&stop==='dictation'&&<div data-lanterns="" aria-hidden="true"/>}
    <div data-pilot="" aria-hidden="true"/>
    <div data-companion="" aria-hidden="true"/>
    {stop==='exam'&&<div data-ensemble="" aria-hidden="true"><i/><i/></div>}
    <div data-crest="">
      {es && stop!=="exam" && <PaintedSign painting={artwork[realm][stop]} caption={badge??({lesson:"Lección",exercise:"Ejercicio",dictation:"Dictado",quiz:"Quiz"}[stop])}/> }
      <svg data-live-title="" viewBox="0 0 610 157" role="img" aria-label={title}>
        <defs>
          <path id={curve} d="M 22 115 Q 305 44 588 115"/>
          <linearGradient id={curve+'-face'} x2="0" y2="1">
            <stop stopColor="var(--crest-light)"/><stop offset=".55" stopColor="var(--crest)"/>
            <stop offset="1" stopColor="var(--case-shadow)"/>
          </linearGradient>
          <linearGradient id={curve+'-gold'} x2="0" y2="1">
            <stop stopColor="#fff9a3"/><stop offset=".4" stopColor="#ffb73a"/><stop offset=".72" stopColor="#fff698"/><stop offset="1" stopColor="#ea8006"/>
          </linearGradient>
          <path id={curve+'-shape'} d="M7 149 Q16 57 101 50 L210 34 C253 28 263 6 305 6 S357 28 400 34 L509 50 Q594 57 603 149 Q305 159 7 149Z"/>
        </defs>
        <use href={'#'+curve+'-shape'} stroke="var(--case-shadow)" strokeWidth="12"/>
        <use href={'#'+curve+'-shape'} fill={'url(#'+curve+'-face)'} stroke={'url(#'+curve+'-gold)'} strokeWidth="5"/>
        <text x="305" y="45" textAnchor="middle" fill="#ffe68a" fontFamily="Bravura" fontSize="44">{'\uE050'}</text>
        <text fill={'url(#'+curve+'-gold)'} stroke="var(--case-shadow)" strokeWidth="5" paintOrder="stroke" textAnchor="middle"
          fontSize={Math.min(54,Math.floor(1040/title.length))} fontWeight="700">
          <textPath href={'#'+curve} startOffset="50%">{title}</textPath>
        </text>
      </svg>
      {badge&&<strong>{badge}</strong>}
    </div>
    {children}
  </div>
}
