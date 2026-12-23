'use client'
import {modelTypography} from './model-typography'
import {staffSize} from '@/lib/solfeo/staff-display'
import {lessonNote} from '@/lib/solfeo/notes'
import {ListenExampleCard} from './listen-example-card'
import {RhythmGlyph} from './rhythm-value-symbol'
import {TREBLE_CLEF_PATH} from './treble-clef-path'
import {useBookTranslation} from './use-book-translation'
import {useNoteDemonstration,type DemonstrationSettings} from './use-note-demonstration'
import surface from './notation-surface.module.css'

// Each measure spans four quarter notes; the final whole note resolves to C.
const melody=[
 ['C4','D4','E4','D4'], ['E4','F4','G4','E4'],
 ['F4','E4','D4','G4'], ['C4']
].flat()
const heights:Record<string,number>={C4:100,D4:94,E4:88,F4:82,G4:76}
export function MeterEquivalent({cut,settings}:{cut:boolean;settings:DemonstrationSettings}){
 const {es}=useBookTranslation()
 const bpm=cut?60:120
 const player=useNoteDemonstration({...settings,bpm,beatsPerBar:cut?2:4})
 const meter=cut?'2/2':'4/4'
 const play=()=>void player.play(melody.map((pitch,index)=>({
  frequency:lessonNote(pitch).frequency,index,beats:(index===melody.length-1?4:1)/(cut?2:1)
 })))
 return <section className={`${surface.surface} space-y-3 rounded-xl border p-4`} aria-label={meter}>
  {[true,false].map(symbolic=><figure key={String(symbolic)}>
   <div data-staff-viewport tabIndex={0}><svg {...modelTypography} data-standard-staff viewBox="0 -18 842 154" style={staffSize(842,1100)} role="img" aria-label={symbolic?(cut?'𝄵':'C'):meter}>
    <g className={surface.annotation}>
     <text x="91" y="9">{symbolic?(es?(cut?'Compás partido':'Compasillo'):(cut?'Cut time':'Common time')):(es?'Cifra equivalente':'Equivalent signature')+' · '+meter}</text>
     <path d="M88 13 L70 32 M71 24 L70 32 L78 29" fill="none" stroke="currentColor" style={{color:'var(--notation-annotation)'}} strokeWidth="1.5"/>
    </g>
    <g stroke="currentColor" opacity=".65">{[40,52,64,76,88].map(y=><path key={y} d={`M10 ${y}H830`}/>)}</g>
    <path d={TREBLE_CLEF_PATH} transform="translate(-73 -16) scale(.385)" fill="none" stroke="currentColor" strokeWidth="5"/>
    {symbolic?<g fill="currentColor"><text x="56" y="77" fontFamily="serif" fontSize="39" fontWeight="bold">C</text>{cut&&<path d="M70 42V85" stroke="currentColor" strokeWidth="2.3"/>}</g>:<g fill="currentColor" fontSize="30" fontFamily="serif" fontWeight="bold"><text x="60" y="63">{meter[0]}</text><text x="60" y="87">{meter[2]}</text></g>}
    {[278,462,646,824,830].map(x=><path key={x} d={`M${x} 40V88`} stroke="currentColor" strokeWidth={x===830?4:1}/>)}
    {melody.map((pitch,i)=>{
     const whole=i===melody.length-1
     const x=whole?738:119+Math.floor(i/4)*184+(i%4)*43
     return <g key={i} style={{color:player.active===i?'var(--notation-accent)':undefined}}>
      {pitch==='C4'&&<path d={`M${x-12} 100h24`} stroke="currentColor"/>}
      <RhythmGlyph index={whole?0:2} x={x} y={heights[pitch]} size={39} centerHead/>
     </g>
    })}
    {[1,2,3,4].map((n,i)=><text key={n} x={186+i*184} y="124" textAnchor="middle" fill="currentColor" opacity=".7" fontSize="11">{n}</text>)}
   </svg></div>
  </figure>)}
  <ListenExampleCard bpm={player.tempo} playing={player.playing} onClick={()=>player.playing?player.stop():play()} detail={player.count?String(player.count):cut?(es?'Blanca = 60':'Half note = 60'):(es?'Negra = 120':'Quarter note = 120')}/>
 </section>
}
