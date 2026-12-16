import { memo, type CSSProperties } from 'react'
import type { StageLane } from './model'

// Short names for individual surfaces in small panes. The full localized name
// remains available to assistive technology and in the instrument list.
const compact: Record<string, [string, string]> = {
  'paila-low': ['Low', 'Grave'], 'paila-high': ['High', 'Aguda'],
  'bongo-bell': ['Bongo', 'Bongó'], 'chacha-bell': ['Cha', 'Cha'],
  'contracampana': ['Bell', 'Contra'], jamblock: ['Jam', 'Jam'],
  cymbal: ['Cym', 'Plat.'], 'reserved-kick': ['Kick', 'Bombo'],
}

export const LaneLabels = memo(function LaneLabels({ lanes, colors, locale }: {
  lanes: StageLane[]
  colors: Map<string, number>
  locale: 'en' | 'es'
}) {
  return <div className="ps-lane-labels">
    {lanes.map(lane => {
      const color = colors.get(lane.id)!
      const short = compact[lane.id]?.[locale === 'es' ? 1 : 0] ?? lane.label
      return <div key={lane.id} style={{ '--lane': '#' + color.toString(16).padStart(6, '0') } as CSSProperties}>
        <span title={lane.label}><span>{lane.label}</span><b aria-hidden="true">{short}</b></span>
      </div>
    })}
  </div>
})
