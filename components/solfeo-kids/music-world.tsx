'use client'

import { createContext, useContext, type CSSProperties, type ReactNode } from 'react'
import s from './music-world.module.css'
import { expeditionTheme } from './adventure-theme'
import m from './expedition.module.css'
import { IllustratedReader } from '@/components/course/illustrated-reader'
import './reader-console.css'
import './reader-theme.css'
import './continuous-scene.css'
import './learning-surfaces.css'
import './voyage-scene.css'
import './voyage-dictation.css'
import './world-atmosphere.css'

// The index is the module's position in the reader, independent of book imports.
const destinations = [
  ['orchard', '197854', '14493d', 'e1f6e7'],
  ['valley', '0b7871', '114959', 'e1f7e7'],
  ['reef', '007a9c', '123f78', 'dcf6ff'],
  ['depths', '3856a0', '1b245b', 'e9edff'],
  ['core', 'aa3d32', '682046', 'ffece0'],
  ['crystals', '6745b1', '392072', 'eee8fe'],
  ['grove', 'a55019', '663429', 'fff0db'],
  ['sky', '3267a2', '233e79', 'e3f5ff'],
  ['planets', '5440a7', '2d1e64', 'ece9ff'],
  ['galaxy', '723999', '371d65', 'f4e5ff'],
  ['home', '99491c', '57325e', 'fff2dc'],
] as const

export function worldStyle(scene: number) {
  const [,colour,deep,tint] = destinations[scene - 1] ?? destinations[0]
  return {
    '--vista': 'url("/solfeo-kids/worlds/' + scene + '.webp")',
    '--terrain': '#' + colour, '--depth': '#' + deep, '--mist': '#' + tint,
  } as CSSProperties
}

type World = { number: number; exam?: boolean; welcome?: boolean; finale?: boolean }
const MusicWorld = createContext<World | null>(null)
export const useMusicWorld = () => useContext(MusicWorld)

export function WorldFrame({world, children, className, kids}:{
  world: World | null; children: ReactNode; className?: string; kids:boolean
}) {
  const scene = world?.finale ? 11 : world?.number
  const readerWorld = kids ? (scene && destinations[scene - 1]?.[0]) || 'home' : undefined
  const illustrated=kids && scene && expeditionTheme(scene)
  return <MusicWorld.Provider value={world}>
    <div className={world ? className+' '+s.world+(illustrated?' '+m.expedition:world.finale && kids?' '+m.homecoming:'') : className}
      data-kids-course={kids || undefined} data-reader-world={readerWorld} data-world={scene && destinations[scene - 1]?.[0]}
      style={scene ? worldStyle(scene) : undefined}>
      <IllustratedReader.Provider value={readerWorld}>{children}</IllustratedReader.Provider>
    </div>
  </MusicWorld.Provider>
}
