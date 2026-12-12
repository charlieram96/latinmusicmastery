'use client'
import {staffDisplayWidth} from '@/lib/solfeo/staff-display'
import {lessonNote} from '@/lib/solfeo/notes'
import {RhythmGlyph} from './rhythm-value-symbol'
import {ListenExampleCard} from './listen-example-card'
import {useBookTranslation} from './use-book-translation'
import {useNoteDemonstration,type DemonstrationSettings} from './use-note-demonstration'
import surface from './notation-surface.module.css'

const syllables=['do','re','mi','fa','sol','la','si']
function staffStep(pitch:string){
 return (Number(pitch.slice(1))-4)*7+'CDEFGAB'.indexOf(pitch[0])-2 // E4 is the bottom line.
}
export function OctaveComparison({low,settings}:{low:boolean;settings:DemonstrationSettings}){
 const {es}=useBookTranslation()
 const player=useNoteDemonstration({...settings,bpm:75})
 const written=low?['E4','F4','G4','E4']:['D5','E5','F5','D5']
 const sounding=written.map(p=>p[0]+(Number(p.slice(1))+(low?-1:1)))
 const names=(notes:string[])=>notes.map(p=>es?syllables['CDEFGAB'.indexOf(p[0])]+p.slice(1):p).join(' – ')
 const continuationY=low?5:-7 // Baseline for bassa, upper edge of the numeral for alta.
 const sign=low?'8va bassa':'8va'
 const title=low?(es?'Ejemplo 2 · Octava baja':'Example 2 · Octave below'):(es?'Ejemplo 1 · Octava alta':'Example 1 · Octave above')
 return <section className={`${surface.surface} space-y-3 rounded-xl border p-4`}>
 <h3>{title}</h3><p>{es?`En el primer pentagrama escribimos la frase en un registro cómodo de leer. El signo ${sign}, ${low?'debajo':'encima'} del pentagrama, indica que cada nota suena una octava ${low?'más grave':'más aguda'}. Por ejemplo, lees ${names(written.slice(0,1))} y tocas ${names(sounding.slice(0,1))}. Si solo quitaras el signo, esa primera nota sonaría como está escrita: ${names(written.slice(0,1))}.`:`The first staff places the phrase in an easy-to-read register. The ${sign} sign ${low?'below':'above'} the staff makes each note sound an octave ${low?'lower':'higher'}. You read ${written[0]} and play ${sounding[0]}. If you simply removed the sign, the first note would sound as written: ${written[0]}.`}</p>
 {[true,false].map(marked=>{
 const notes=marked?written:sounding
 const caption=marked?(es?'Con el signo · se escribe':'With the sign · written pitches'):(es?'Para conservar el mismo sonido sin el signo, así se escribe la frase con líneas adicionales':'To keep the same sound without the sign, write the phrase on ledger lines')
 return <figure key={caption}><figcaption className="font-semibold text-orange-500">{caption}: {names(notes)}</figcaption>
 <div className="overflow-x-auto"><svg viewBox="0 0 780 151" style={{width:'100%',minWidth:staffDisplayWidth(780,12),maxWidth:960,height:'auto',maxHeight:'none',margin:'auto'}} role="img" aria-label={caption+' '+names(notes)}>
 <style>{"@font-face{font-family:OctaveBravura;src:url('/fonts/notation/bravura.woff2')}"}</style>
 {[50,62,74,86,98].map(y=><path key={y} d={`M9 ${y}H768`} stroke="currentColor" opacity=".65"/>)}
 <g fill="currentColor"><text x="12" y="86" fontFamily="OctaveBravura" fontSize="48">{'\uE050'}</text><text x="58" y="62" fontFamily="OctaveBravura" fontSize="48">{'\uE084'}<tspan x="58" dy="24">{'\uE084'}</tspan></text></g>
 {marked&&<g fill="var(--notation-accent)" stroke="var(--notation-accent)" transform={`translate(0 ${low?124:28})`}>
 <text x="94" y="5" stroke="none" fontFamily="serif" fontStyle="italic" fontWeight="bold" fontSize="18">{sign}</text>
 <path d={`M${low?172:129} ${continuationY}H761`} strokeDasharray="6 4"/><path d={`M761 ${continuationY}v${low?-9:9}`}/></g>}
 {notes.map((p,i)=>{
 const x=176+i*169,step=staffStep(p),ledger:number[]=[]
 for(let n=10;n<=step;n+=2)ledger.push(n)
 for(let n=-2;n>=step;n-=2)ledger.push(n)
 return <g key={i}><path d={`M${261+i*169} 50v48`} stroke="currentColor" strokeWidth={i===3?4:1}/>
 {i===3&&<path d="M762 50v48" stroke="currentColor"/>}
 {ledger.map(n=><path key={n} d={`M${x-16} ${98-n*6}h32`} stroke="currentColor"/>)}
 <g style={{color:player.active===i?'var(--notation-accent)':undefined}}><RhythmGlyph index={0} x={x} y={98-step*6} size={46} centerHead/></g></g>
 })}
 </svg></div></figure>
 })}
 <ListenExampleCard playing={player.playing} detail={player.count?String(player.count):(es?'Ambas escrituras suenan igual · ♩ = 75':'Both staves sound alike · ♩ = 75')} onClick={()=>player.playing?player.stop():void player.play(sounding.map((pitch,index)=>({pitch,frequency:lessonNote(pitch).frequency,index,beats:4})))}/>
 </section>
}
