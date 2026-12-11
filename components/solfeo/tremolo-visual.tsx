import {lessonNote} from '@/lib/solfeo/notes'
import {useNoteDemonstration,type DemonstrationSettings} from './use-note-demonstration'
import {ListenExampleCard} from './listen-example-card'
import {RhythmGlyph} from './rhythm-value-symbol'
import {useBookTranslation} from './use-book-translation'
import {staffDisplayWidth} from '@/lib/solfeo/staff-display'
import surface from './notation-surface.module.css'

function Strokes({x,y,count=3}:{x:number;y:number;count?:number}){
 return <g stroke="currentColor" strokeWidth="3.5">{Array.from({length:count},(_,i)=>
  <line key={i} x1={x-8} x2={x+8} y1={y+3+i*6} y2={y-3+i*6}/>
 )}</g>
}

function Half({x,y,down=false}:{x:number;y:number;down?:boolean}){
 return <g transform={`translate(${x} ${y})`}>
  <g transform={down?'rotate(180)':undefined}><RhythmGlyph index={1} size={48} centerHead/></g>
  <Strokes x={down?-7.5:7.5} y={down?22:-36}/>
 </g>
}

// Both spellings of a sustained four-beat tremolo share the same performance.
function performance(single:boolean,whole:boolean){
 const phrase=single?
  [['D5',1,11],['A4',.75,8],['G4',.25,1],['F4',2,23]] as const:
  [['F4',4,46],['E5',4,46]] as const
 return phrase.flatMap(([pitch,duration,count],note)=>{
  const weights=Array.from({length:count},(_,i)=>1+.14*Math.sin(i*2.3))
  const total=weights.reduce((sum,weight)=>sum+weight,0)
  let elapsed=0
  return weights.map(weight=>{
   const beats=weight*duration/total
   const index=single||whole?note:note*2+Number(elapsed+beats/2>=2)
   elapsed+=beats
   return {frequency:lessonNote(pitch).frequency,beats,index}
  })
 })
}

export function TremoloVisual({kind,settings}:{kind:string;settings:DemonstrationSettings}){
 const {es}=useBookTranslation()
 const player=useNoteDemonstration({...settings,bpm:72,beatsPerBar:4})
 const ink=(i:number)=>player.active===i?'var(--notation-accent)':'currentColor'
 const single=kind==='unmeasured',whole=kind==='whole'
 const label=single?(es?'Trémolo no medido en una negra, una corchea con puntillo y una blanca':'Unmeasured tremolo on a quarter, dotted eighth and half note'):whole?(es?'Redondas con tres trazos centrados arriba y abajo':'Whole notes with three strokes centered above and below'):(es?'Dos blancas ligadas en cada compás':'Two tied half notes in each measure')
 return <figure className={`${surface.surface} rounded-xl border p-3`} aria-label={label}>
  <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={label}>
  <svg data-standard-staff role="img" aria-label={label} viewBox="0 0 530 145" style={{display:'block',margin:'auto',width:'100%',minWidth:staffDisplayWidth(530,12),maxWidth:720,height:'auto',maxHeight:'none'}}>
   <style>{"@font-face{font-family:TremoloBravura;src:url('/fonts/notation/bravura.woff2')}"}</style>
   <g stroke="currentColor">{[52,64,76,88,100].map(y=><path key={y} d={`M12 ${y}H516`}/>)}{!single&&<path d="M307 52v48"/>}<path d="M511 52v48"/><path d="M516 52v48" strokeWidth="4"/></g>
   <g fontFamily="TremoloBravura" fontSize="48" fill="currentColor"><text x="14" y="88">{'\uE050'}</text><text x="62" y="64">{'\uE084'}</text><text x="62" y="88">{'\uE084'}</text></g>
   {single?<g>
    {[131,248,427].map(x=><text key={x} x={x} y="29" fill="currentColor" textAnchor="middle" fontSize="20" fontStyle="italic">trem.</text>)}
    <g color={ink(0)} transform="translate(131 64) rotate(180)"><RhythmGlyph index={2} size={48} centerHead/></g>
    <Strokes x={123.5} y={86}/>
    <g fill="currentColor">{[248,315].map((x,i)=><g key={x} fill={ink(i+1)}><ellipse cx={x} cy={82+i*6} rx="7.5" ry="5" transform={`rotate(-18 ${x} ${82+i*6})`}/><path d={`M${x+6.5} ${82+i*6}V${40+i*6}`} stroke="currentColor" strokeWidth="1.6"/></g>)}
     <circle cx="264" cy="82" r="2"/><path d="M254 39l68 6v4l-68 -6z M302 49l20 2v4l-20 -2z"/>
    </g>
    <Strokes x={254.5} y={53} count={2}/><g color={ink(3)}><Half x={427} y={94}/></g>
   </g>:whole?<g>
    <g color={ink(0)}><RhythmGlyph index={0} x={195} y={94} size={48} centerHead/></g><Strokes x={195} y={59}/>
    <g color={ink(1)}><RhythmGlyph index={0} x={405} y={58} size={48} centerHead/></g><Strokes x={405} y={79}/>
   </g>:<g>
    <g color={ink(0)}><Half x={138} y={94}/></g><g color={ink(1)}><Half x={245} y={94}/></g><g color={ink(2)}><Half x={355} y={58} down/></g><g color={ink(3)}><Half x={462} y={58} down/></g>
    <path fill="currentColor" d="M144 101q48 22 95 0q-47 16 -95 0z M361 51q48 -22 95 0q-48 -16 -95 0z"/>
   </g>}
  </svg></div>
  <ListenExampleCard playing={player.playing} detail={player.count?String(player.count):'♩ = 72 · 4/4'}
   onClick={()=>player.playing?player.stop():void player.play(performance(single,whole))}/>
 </figure>
}
