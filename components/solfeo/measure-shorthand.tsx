'use client'
import {modelTypography} from './model-typography'
import {staffSize} from '@/lib/solfeo/staff-display'
import {lessonNote} from '@/lib/solfeo/notes'
import {RhythmGlyph} from './rhythm-value-symbol'
import {ListenExampleCard} from './listen-example-card'
import {useBookTranslation} from './use-book-translation'
import {useNoteDemonstration,type DemonstrationSettings} from './use-note-demonstration'
import surface from './notation-surface.module.css'

const models=[
 {size:1,notes:[0,1,2,2],es:'Repetir un compás',en:'Repeat one measure',tip:'En el compás 4, la diagonal con dos puntos te pide tocar otra vez el compás 3.',english:'At bar 4, the slash with two dots tells you to play bar 3 again.'},
 {size:2,notes:[0,1,2,3,1,0,1,0],es:'Repetir los dos anteriores',en:'Repeat the previous two measures',tip:'Lee hasta el compás 6. El signo con el 2 ocupa los compases 7 y 8. En el 7 toca lo que leíste en el 5 y en el 8 lo que leíste en el 6. El número indica el tamaño del grupo.',english:'Read through bar 6. The sign marked 2 covers bars 7 and 8. Play bar 5 in bar 7 and bar 6 in bar 8. The number gives the size of the group.'},
 {size:4,notes:[0,1,3,2,0,1,3,2],es:'Repetir los cuatro anteriores',en:'Repeat the previous four measures',tip:'Antes de entrar en el 5, lee el grupo completo: el signo con el 4 abarca los compases 5–8. En el primer pulso del 5 ya vuelves a tocar la nota del 1. Toca allí la frase de los compases 1–4, en el mismo orden y al mismo pulso. La guía naranja abarca desde el comienzo del 5 hasta el final del 8. El signo está en el centro de ese tramo, sobre la barra que separa el 6 del 7. Los cuatro compases suenan: 5 copia al 1, 6 al 2, 7 al 3 y 8 al 4. En el 9 entra la nueva nota.',english:'Read ahead before entering bar 5: the symbol marked 4 spans bars 5–8. On the downbeat of bar 5, play the note from bar 1. Play the phrase from bars 1–4 there, in the same order and at the same pulse.'},
 {size:0,notes:[0,-1,-1,1,-1,-1,-1,-1,2],es:'Dos esperas en una frase',en:'Two rests in one phrase',tip:'Toca en el 1. El 2 sobre la primera barra reúne los compases 2 y 3: cuenta ocho pulsos y entra en el 4. La segunda barra lleva un 4: cuenta los compases 5, 6, 7 y 8 en silencio. Vuelve a tocar en el 9.',english:'Play bar 1. Count eight beats through bars 2 and 3 and enter in bar 4. The next rest lasts four measures: count bars 5 through 8 silently. Play again in bar 9.'},
 {size:0,notes:[0,-1,-1,-1,-1,-1,-1,2],es:'Seis compases de espera',en:'Six measures of rest',tip:'Toca el compás 1. La barra horizontal con dos extremos verticales reúne seis compases completos de silencio, del 2 al 7. Cuenta cuatro pulsos por compás: «uno, dos, tres, cuatro», seis veces. Tras el último cuatro, entra en el primer pulso del compás 8.',english:'Play bar 1. The horizontal bar with vertical ends collects six full measures of silence, bars 2–7. Count four beats per measure six times. After the last fourth beat, enter on beat one of bar 8.'}
]
export function MeasureShorthand({rests,settings}:{rests:boolean;settings:DemonstrationSettings}){
 return <div className="space-y-6">{models.filter(m=>(m.size===0)===rests).map(m=><Example key={m.en} model={m} settings={settings}/>)}</div>
}
function Example({model:m,settings}:{model:typeof models[number];settings:DemonstrationSettings}){
 const {es}=useBookTranslation(),player=useNoteDemonstration({...settings,bpm:96})
 const title=es?m.es:m.en
 const active=player.active
 const notes=m.size?[...m.notes,3]:m.notes
 const ranges:{bar:number;end:number}[]=[]
 for(let bar=0;bar<notes.length;bar++){
  let end=bar
  while(notes[bar]<0&&notes[end+1]<0)end++
  ranges.push({bar,end})
  bar=end
 }
 const cells=ranges.length,w=112,left=86,right=left+w*cells
 const repeatStart=m.notes.length-m.size
 return <section className={`${surface.surface} space-y-3 rounded-xl border p-4`}>
 <h3>{title}</h3><p>{es?m.tip:m.english}</p>
 <div data-staff-viewport tabIndex={0} role="region" aria-label={title}><svg {...modelTypography} data-standard-staff viewBox={`0 ${m.size===1?-68:-45} ${right+10} ${m.size===1?207:184}`} style={staffSize(right+10,right+140)} role="img" aria-label={title}>
 <style>{"@font-face{font-family:ShorthandBravura;src:url('/fonts/notation/bravura.woff2')}"}</style>
 {m.size===4&&<path d={`M${left+w*repeatStart+2} 4v-8h${w*m.size-4}v8`} fill="none" stroke="var(--notation-accent)" strokeWidth="2"/>}
 {[40,52,64,76,88].map(y=><path key={y} d={`M8 ${y}H${right}`} stroke="currentColor" opacity=".65"/>)}
 <g fill="currentColor"><text x="12" y="76" fontFamily="ShorthandBravura" fontSize="48">{'\uE050'}</text><text x="50" y="63" fontSize="29">4<tspan x="50" dy="24">4</tspan></text></g>
 {ranges.map(({bar,end},i)=>{
 const x=left+w*i,c=x+w/2,wait=notes[bar]<0
 const lit=active!==null&&active>=bar&&active<=end
 const abbreviated=m.size!==0&&i>=repeatStart&&i<m.notes.length
 const isSource=m.size>0&&i===repeatStart-m.size
 const isRepeat=m.size>0&&i===repeatStart
 const label=wait?(es?'Espera':'Rest'):isSource?(es?'Modelo':'Model'):isRepeat?(es?'Empieza aquí':'Start here'):i===cells-1?(es?'Continúa':'Continue'):!m.size?(es?'Toca':'Play'):''
 // A single repeat points at its centered sign. Longer groups start at the barline.
 const arrow=isRepeat&&m.size>1?x+8:c
 const lines=isRepeat&&m.size===1?label.split(' '):[label]
 return <g key={i}>
 {label&&<g className={surface.annotation} stroke="currentColor">
 <text x={arrow} y="-26" textAnchor="middle" stroke="none" aria-label={label}>{lines.map((line,j)=><tspan key={j} x={arrow} y={-26-(lines.length-1-j)*22}>{line}</tspan>)}</text>
 <path d={`M${arrow} -19v26m-4-6 4 6 4-6`} fill="none" strokeWidth="1.6"/></g>}
 {m.size>0&&i>=repeatStart&&i<m.notes.length&&<text x={c} y="135" textAnchor="middle" className={surface.annotation}>{es?'Toca el':'Play bar'} {bar-m.size+1}</text>}

 {lit&&<rect x={x} y="37" width={w} height="55" fill="var(--notation-accent)" opacity=".16"/>}
 <path d={`M${x+w} 40v48`} stroke="currentColor" strokeWidth={i===cells-1?4:1}/>
 {i===cells-1&&<path d={`M${right-6} 40v48`} stroke="currentColor"/>}
 {wait?<g stroke="currentColor"><path d={`M${c-31} 64h62`} strokeWidth="7"/><path d={`M${c-31} 55v18m62-18v18`}/></g>:!abbreviated&&<g style={{color:lit?'var(--notation-accent)':undefined}}><RhythmGlyph index={0} x={c} y={88-6*notes[bar]} size={46} centerHead/></g>}
 {wait&&<text x={c} y="30" textAnchor="middle" fill="currentColor" fontSize="24">{end-bar+1}</text>}
 <text x={c} y="118" textAnchor="middle" fill={lit?'var(--notation-accent)':'currentColor'}>{wait?`${bar+1}–${end+1}`:bar+1}</text></g>
 })}
 {m.size>0&&<g transform={`translate(${left+w*(repeatStart+m.size/2)} 64)`} fill="currentColor" textAnchor="middle">
 <text fontSize="48" fontFamily="ShorthandBravura">{m.size===1?'\uE500':m.size===2?'\uE501':'\uE502'}</text>{m.size>1&&<text y="-34" fontSize="24">{m.size}</text>}</g>}
 </svg></div>
 {m.size===4&&<aside className="space-y-2 border-l-2 border-orange-500 pl-4">
 <h4 className="font-semibold">{es?'¿Podríamos poner barras de repetición del 1 al 4?':'Could we put repeat barlines around bars 1–4?'}</h4>
 <p>{es?'Sí. Si la banda repite esos cuatro compases, abre la repetición antes del 1 y ciérrala al final del 4. Lee 1–2–3–4 dos veces y sigue al 5. En esa escritura más corta, el compás escrito 5 suena en el mismo momento que el 9 del ejemplo de arriba.':'Yes. If the band repeats those four bars, open the repeat before bar 1 and close it at the end of bar 4. Read 1–2–3–4 twice, then continue to bar 5. In that shorter score, written bar 5 sounds at the same point as bar 9 in the example above.'}</p>
 <p>{es?'Ahora imagina que los metales tienen una entrada nueva en el 5. Conserva los compases 5–8 en todas las partes y pon el signo de cuatro compases en la del piano. Cuando el director marque el 5, el piano recuperará su primer compás y los metales harán su entrada. Los dos estarán leyendo el 5.':'Now imagine the horns have a new entrance in bar 5. Keep bars 5–8 in every part and put the four-bar repeat symbol in the piano part. When the director cues bar 5, the pianist plays the music from bar 1 and the horns make their entrance. Both are reading bar 5.'}</p>
 </aside>}
 {m.size===4&&<figure><figcaption>{es?'Así suenan los compases 5–8, escritos nota por nota':'What bars 5–8 sound like, written out in full'}</figcaption>
 <div data-staff-viewport tabIndex={0}><svg {...modelTypography} data-standard-staff viewBox="0 0 548 121" style={staffSize(548,720)} role="img" aria-label={es?'Realización de los compases 5 a 8':'Written-out bars 5 through 8'}>
 {[40,52,64,76,88].map(y=><path key={y} d={`M8 ${y}H536`} stroke="currentColor" opacity=".65"/>)}
 <g fill="currentColor"><text x="12" y="76" fontFamily="ShorthandBravura" fontSize="48">{'\uE050'}</text><text x="50" y="63" fontSize="29">4<tspan x="50" dy="24">4</tspan></text></g>
 {m.notes.slice(4).map((degree,i)=><g key={i} style={{color:active===i+4?'var(--notation-accent)':undefined}}>
 <RhythmGlyph index={0} x={142+i*112} y={88-6*degree} size={46} centerHead/>
 <path d={`M${200+i*112} 40v48`} stroke="currentColor"/>
 <text x={142+i*112} y="113" textAnchor="middle" fill="currentColor">{i+5}</text></g>)}
 </svg></div></figure>}
 <ListenExampleCard bpm={player.tempo} playing={player.playing} detail={player.count?String(player.count):active!==null?`${es?'Compás':'Bar'} ${active+1} · ${player.beatNumber}/4`:'♩ = 96'} onClick={()=>player.playing?player.stop():void player.play(notes.map((n,index)=>({index,beats:4,frequency:n<0?undefined:lessonNote(['E4','F4','G4','A4'][n]).frequency})))}/>
 </section>
}
