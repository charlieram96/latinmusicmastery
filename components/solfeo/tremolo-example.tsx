'use client'
import {upStemTremolo} from '@/lib/solfeo/tremolo-strokes'
import {staffDisplayWidth} from '@/lib/solfeo/staff-display'
import {lessonNote} from '@/lib/solfeo/notes'
import {useBookTranslation} from './use-book-translation'
import {useNoteDemonstration,type DemonstrationSettings} from './use-note-demonstration'
import {ListenExampleCard} from './listen-example-card'
import {TremoloPracticePiano,tremoloPair} from './tremolo-practice-piano'
import {RhythmGlyph} from './rhythm-value-symbol'
import surface from './notation-surface.module.css'

// A possible performance. Normalize each group to exactly one quarter-note beat.
const rollWeights = [[11,10,9,11,10,9,10,11,10,9], [10,9,8,10,9,9,8,10,9,9,9]]
const rollAttacks = rollWeights.flatMap((weights, beat) => {
 const total = weights.reduce((sum, weight) => sum + weight, 0)
 let elapsed = 0
 return weights.map(weight => {
  const beats = weight / total
  const start = beat + elapsed
  elapsed += beats
  return {beat, start, beats}
 })
})

const staffY = {E4:96, F4:90, G4:84, A4:78}
const flaggedMelodies = {
 eighth:['E4','G4','A4','F4'],
 sixteenth:['E4','F4','G4','A4','G4','F4','G4','E4']
} as const

const rollCenters = [170, 400]

export function TremoloExample({kind,settings}:{kind:string;settings:DemonstrationSettings}){
 const {es}=useBookTranslation()
 const player=useNoteDemonstration({...settings,bpm:72,beatsPerBar:2})
 const roll=kind==='free-roll'||kind==='compare'
 const alternating=kind==='interval',free=kind==='free'
 const flags=kind==='eighth'?1:kind==='sixteenth'?2:0
 const melody=kind==='eighth'||kind==='sixteenth'?flaggedMelodies[kind]:undefined
 const strokes=free||roll?3:alternating?2:Number(kind)||1
 const perBeat=2**(flags+strokes),written=2*2**flags
 const writtenPitch=(i:number):keyof typeof staffY=>melody?.[i]??(alternating?tremoloPair[i%2]:'E4')
 const attackPitch=(i:number)=>writtenPitch(alternating?i:Math.floor(i/2**strokes))
 const beamY=melody?38:50
 const label=roll?(es?'Redoble no medido en 2/4':'Unmeasured roll in 2/4'):alternating?(es?'Alterna mi–sol':'Alternate E–G'):free?(es?'Sostén el redoble':'Sustain the roll'):melody?(es?'Toca dos veces cada nota':'Play each note twice'):(es?'Repite el sonido mi':'Repeat E')
 const events=roll?rollAttacks.map(({beats},index)=>({
  beats,index,tones:[{frequency:lessonNote('E4').frequency,beats:beats*.45}]
 })):Array.from({length:free?25:perBeat*2},(_,i)=>({
  frequency:lessonNote(attackPitch(i)).frequency,
  beats:free?(i%2?0.075:1.1/13):1/perBeat,index:i
 }))
 const writtenActive=player.active===null?null:roll?rollAttacks[player.active]?.beat:free?0:alternating?player.active%2:Math.floor(player.active/(2**strokes))
 return <figure className={`${surface.surface} rounded-xl border p-3`}>
 <div className="overflow-x-auto" role="region" tabIndex={0} aria-label={label}><svg data-standard-staff viewBox={roll?"0 0 540 182":free?"0 0 540 145":"0 0 540 260"} style={{minWidth:staffDisplayWidth(540,12),width:'100%',maxWidth:720,height:'auto',maxHeight:'none',display:'block',margin:'auto'}} role="img" aria-label={label}>
 <style>{"@font-face{font-family:TremoloBravura;src:url('/fonts/notation/bravura.woff2')}"}</style>
 {[48,60,72,84,96].map(y=><path key={y} d={`M12 ${y}H520`} stroke="currentColor"/>)}
 <g fill="currentColor" fontFamily="TremoloBravura" fontSize="48"><text x="15" y="84">{'\uE050'}</text><text x="60" y="61">{'\uE082'}</text><text x="60" y="86">{'\uE084'}</text></g>
 {(roll?rollCenters:free?[180]:alternating?[180,360]:Array.from({length:written},(_,i)=>120+i*365/written)).map((x,i)=>{
 const y=staffY[writtenPitch(i)]
 return <g key={i}><g style={{color:writtenActive===i?'var(--notation-accent)':undefined}}><RhythmGlyph index={free||alternating?1:2+flags} x={x} y={y} size={48} centerHead/></g>
 {!alternating&&upStemTremolo(x+7.5,y-42,12,strokes,flags).map((segment,j)=><line key={j} {...segment} stroke="currentColor" strokeWidth="3"/>)}</g>
 })}
 {alternating&&[0,6].map(d=><path key={d} d={`M198 ${62+d}l155 -10`} stroke="currentColor" strokeWidth="4"/>)}
 {free&&<text x="172" y="40" fill="currentColor" fontSize="18" fontStyle="italic">trem.</text>}
 <path d="M514 48v48M520 48v48" stroke="currentColor"/><path d="M520 48v48" stroke="currentColor" strokeWidth="4"/>
 <text x="270" y={roll?24:131} textAnchor="middle" className={surface.annotation}>{roll?(es?'Una posible ejecución':'One possible performance'):label}</text>
 {roll&&<g>
  {rollCenters.map((center,beat)=>{
   const attacks=rollAttacks.filter(attack=>attack.beat===beat)
   const firstX=center-88, lastStart=attacks[attacks.length-1].start-beat
   return <g key={beat}>
    <g fill="none" stroke="var(--notation-annotation)" strokeWidth="1.7" strokeLinejoin="round">
     <path d={`M${center} 105v15m-4 -5l4 5 4 -5`}/>
     <path d={`M${firstX-7} 131v-6h190v6`}/>
    </g>
    {attacks.map(attack=>{
     const x=firstX+176*(attack.start-beat)/lastStart
     return <ellipse key={attack.start} cx={x} cy="141" rx="6" ry="4" transform={`rotate(-18 ${x} 141)`} fill={rollAttacks[player.active??-1]===attack?'var(--notation-accent)':'currentColor'}/>
    })}
    <text x={center} y="171" textAnchor="middle" className={surface.annotation}>{attacks.length} {es?'golpes':'strokes'}</text>
   </g>
  })}
 </g>}
 {!free&&!roll&&<g transform="translate(0 135)">
 <text x="270" y="22" textAnchor="middle" className={surface.annotation}>{es?'Los mismos dos pulsos, ataque por ataque':'The same two beats, written out'}</text>
 {[48,60,72,84,96].map(y=><path key={y} d={`M12 ${y}H520`} stroke="currentColor"/>)}
 <text x="15" y="84" fontFamily="TremoloBravura" fontSize="48" fill="currentColor">{'\uE050'}</text>
 {events.map((_,i)=>{
 const x=100+Math.floor(i/perBeat)*204+(i%perBeat)*180/perBeat
 const y=staffY[attackPitch(i)]
 return <g key={i} fill={player.active===i?'var(--notation-accent)':'currentColor'}>
 <ellipse cx={x} cy={y} rx="7.5" ry="5" transform={`rotate(-18 ${x} ${y})`}/>
 <rect x={x+6} y={beamY} width="1.5" height={y-beamY}/>
 </g>})}
 {[0,1].map(beat=>Array.from({length:Math.log2(perBeat)},(_,level)=><rect key={beat+'-'+level} x={106+beat*204} y={beamY+level*6} width={180*(perBeat-1)/perBeat+1.5} height="4" fill="currentColor"/>))}
 <path d="M514 48v48M520 48v48" stroke="currentColor"/><path d="M520 48v48" stroke="currentColor" strokeWidth="4"/>
 </g>}
 </svg></div>
 {alternating&&<TremoloPracticePiano es={es} settings={settings} demoIndex={player.active}/>}
 <ListenExampleCard title={roll?(es?'Escuchar redoble':'Listen to the roll'):undefined} playing={player.playing} detail={player.count?String(player.count):'♩ = 72 · 2/4'} onClick={()=>player.playing?player.stop():void player.play(events)}/>
 </figure>
}
