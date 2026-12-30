'use client'
import {RhythmHeader} from './rhythm-staff'
import {ReferencePanel} from './reference-panel'
import {modelTypography} from './model-typography'
import {staffSize} from '@/lib/solfeo/staff-display'
import {useMemo} from 'react'
import {jumpScore, type JumpMark} from '@/lib/solfeo/jump-score'
import {ExampleMetronome} from './example-metronome'
import {useBookAudio} from './use-book-audio'
import {useBookTranslation} from './use-book-translation'
import manual from './manual-book-page.module.css'
import surface from './notation-surface.module.css'

const rows=[
 ['D.C.','Da capo','Vuelve al primer compás.','Return to the first bar.'],
 ['Segno','Segno','La S atravesada por una diagonal, con un punto a cada lado, marca el lugar al que regresas al leer D.S.','The S crossed by a diagonal, with a dot on each side, marks the place to return to at D.S.'],
 ['D.S.','Dal segno','Vuelve al compás marcado con el segno.','Return to the bar marked with the segno.'],
 ['Fine','Fine','Al volver con la instrucción al Fine, termina aquí después de la última nota indicada.','After an al Fine return, stop here after the last indicated note.'],
 ['D.C. al Fine','Da capo al Fine','Regresa al comienzo y toca hasta Fine.','Return to the beginning and play to Fine.'],
 ['D.S. al Fine','Dal segno al Fine','Regresa al segno y toca hasta Fine.','Return to the segno and play to Fine.'],
 ['To Coda','To Coda / Al Coda','En la pasada de regreso indicada, salta desde aquí hasta el símbolo de coda.','On the instructed return pass, jump from here to the coda symbol.'],
 ['Coda','Coda','El círculo cruzado por dos líneas marca la entrada a la sección conclusiva.','The circle crossed by two lines marks the entrance to the closing section.'],
 ['D.C. al Coda','Da capo al Coda','Vuelve al comienzo. Cuando llegues de nuevo a To Coda, salta a la coda.','Return to the start. When you reach To Coda again, jump to the coda.'],
 ['D.S. al Coda','Dal segno al Coda','Vuelve al segno. Al encontrar To Coda en esa pasada, salta a la coda.','Return to the segno. At To Coda on that pass, jump to the coda.'],
]
const glyph=(s:string)=>s==='Segno'?'\uE047':s==='Coda'?'\uE048':s==='Coda cuadrada'?'\uE049':null
const font=<style>{`@font-face{font-family:Bravura;src:url('/fonts/notation/bravura.woff2') format('woff2')}[data-jump-staff] svg{height:auto!important;max-height:none!important}`}</style>
function Mark({name,x,y}:{name:string;x:number;y:number}){
 const symbol=glyph(name)
 return <text x={x} y={y} fontFamily={symbol?'Bravura':'serif'} fontSize={symbol?34:19} textAnchor={symbol?'start':'end'} fill="currentColor">{symbol??name}</text>
}
export function JumpReference(){
 const {es}=useBookTranslation()
 const groups=[
  {theme:'tempo',title:es?'Instrucciones de salto':'Jump instructions',subtitle:es?'Cuándo salir y hacia dónde volver':'When to leave and where to return',items:rows.filter(([mark])=>!['Segno','Fine','Coda'].includes(mark))},
  {theme:'agogics',title:es?'Destinos y puntos de llegada':'Destinations and stopping points',subtitle:es?'Dónde retomar la lectura o terminar la frase':'Where to resume or finish the phrase',items:[...rows.filter(([mark])=>['Segno','Fine','Coda'].includes(mark)),['Coda cuadrada',es?'Coda cuadrada':'Square coda','Esta variante gráfica también señala la entrada a la coda.','This alternative shape also marks the entrance to the coda.']]},
  {theme:'character',title:es?'Letras de ensayo':'Rehearsal letters',subtitle:es?'Cómo localizar una sección':'Finding a section',items:[['ABC','A · B · C','Una letra mayúscula, a menudo en un recuadro, señala un punto de referencia. Si el grupo ensaya «desde B», busca esa letra y empieza en ese compás. Durante la lectura normal, sigue adelante.','An uppercase letter, often boxed, marks a rehearsal point. If the group starts “from B”, find that letter and begin at its bar. During normal playback, read straight through.']]}
 ]
 return <div className={manual.bookProse+' space-y-5'} data-jump-staff>{font}{groups.map(group=>
 <ReferencePanel key={group.theme} category={group.theme} title={group.title} subtitle={group.subtitle}>
 <div data-expression-table={group.theme} data-jump-reference tabIndex={0} role="region" aria-label={group.title}>
 <table><thead><tr>{(es?['Indicación','En el pentagrama','Significado y uso']:['Marking','On the staff','Meaning and use']).map(s=><th scope="col" key={s}>{s}</th>)}</tr></thead><tbody>
 {group.items.map(([mark,name,spanish,english])=><tr key={mark}><th scope="row">{name}</th><td><svg className={surface.surface} width="158" viewBox="0 0 158 105" role="img" aria-label={name}> {mark==='ABC'?<g fill="currentColor"><rect x="19" y="7" width="27" height="26" fill="none" stroke="currentColor"/><text x="25" y="27" fontSize="20">A</text></g>:<Mark name={mark} x={glyph(mark)?35:149} y={34}/>}{[51,60,69,78,87].map(y=><path key={y} d={`M4 ${y}H150`} stroke="currentColor"/>)}<text x="8" y="78" fontSize="36" fontFamily="Bravura">{'\uE050'}</text><text x="47" y="69" fontSize="20">4<tspan x="47" dy="18">4</tspan></text><text x="97" y="78" fontFamily="Bravura" fontSize="36">{'\uE0A2'}</text><path d="M149 51v36" stroke="currentColor"/></svg></td><td>{es?spanish:english}</td></tr>)}</tbody></table>
 </div>
 </ReferencePanel>)}</div>
}
function RepeatBar({x,start}:{x:number;start:boolean}){
 const side=start?1:-1
 return <g fill="currentColor" stroke="currentColor"><path d={`M${x} 102v48`} strokeWidth="4"/><path d={`M${x+side*6} 102v48`}/>{[120,132].map(y=><circle key={y} cx={x+side*12} cy={y} r="2"/>)}</g>
}
export function JumpExample({kind}:{kind:string}){
 const {es}=useBookTranslation(),score=useMemo(()=>jumpScore(kind),[kind]),player=useBookAudio()
 const visit=player.pulseIndex===null?-1:Math.floor(player.pulseIndex/4)
 const active=score.order[visit]
 const destination=(m:JumpMark)=>m.startsWith('D.C.')?0:m.startsWith('D.S.')?score.marks.findIndex(b=>b.includes('Segno')):score.marks.findIndex(b=>b.includes('Coda'))
 const caption=(m:JumpMark)=>m==='Fine'?(es?'Termina aquí al volver':'Stop here on return'):m==='Segno'?(es?'Retoma aquí':'Resume here'):m==='Coda'?(es?'Entra aquí':'Enter here'):(es?'Salta al compás ':'Jump to bar ')+(destination(m)+1)

 return <section data-jump-staff>{font}<div data-staff-viewport className={surface.surface} tabIndex={0} role="region" aria-label={es?'Partitura del recorrido':'Jump score'}>{Array.from({length:Math.ceil(score.bars.length/2)},(_,row)=><svg {...modelTypography} key={row} viewBox="0 -9 760 197" style={staffSize(760)} role="img" aria-label={es?`Compases ${row*2+1} y ${row*2+2}`:`Bars ${row*2+1} and ${row*2+2}`}>
 {[102,114,126,138,150].map(y=><path key={y} d={`M12 ${y}H746`} stroke="currentColor"/>)}<RhythmHeader left={12} top={102} meter={row===0?'4/4':undefined} meterX={62}/>
 {score.bars.slice(row*2,row*2+2).map((notes,c)=>{const bar=row*2+c,x=86+c*330,marks=score.marks[bar]
 const nx=(onset:number)=>x+25+onset*74
 return <g key={bar}>{active===bar&&<path d={`M${x+3} 156h324`} stroke="var(--notation-accent)" strokeWidth="3"/>}
 {active===bar&&<rect x={x} y="100" width="328" height="55" fill="var(--notation-accent)" opacity=".12"/>}
 {bar===0&&score.marks.some(ms=>ms.some(m=>m.startsWith('D.C.')))&&<g className={surface.annotation}><text x={x+8} y="61" >{es?'Regresa aquí':'Return here'}</text><path d={`M${x+25} 66v16m-4-5 4 5 4-5`} fill="none" stroke="currentColor"/></g>}
 {marks.filter(m=>!m.startsWith('repeat')).map((m:JumpMark)=>{const left=Boolean(glyph(m)),anchor=left?x+2:x+324;return <g key={m}><text className={surface.annotation} x={left?anchor:anchor-6} y="13" textAnchor={left?'start':'end'}>{caption(m)}</text>{m==='Fine'&&<path d={`M${anchor-34} 69h34`} stroke="var(--notation-accent)" strokeWidth="2"/>}<Mark name={m} x={anchor} y={65}/><path className={surface.annotation} d={`M${anchor+(left?9:-10)} ${20}V${left?35:46}m-4-5 4 5 4-5`} stroke="currentColor" fill="none"/></g>})}
 {kind==='longTacet'&&bar===0&&<text x={x} y="65">{es?'Tacet la primera vez · compases 1–4':'Tacet first time · bars 1–4'}</text>}
 {kind==='longVolta'&&(bar===2||bar===3)&&<g><path d={`M${x+2} 72v-18h324`} stroke="currentColor" fill="none"/><text x={x+8} y="72">{bar===2?'1.':'2.'}</text></g>}
 {marks.includes('repeatStart')&&<RepeatBar x={x} start/>}
 {notes.map((n,i)=>{const xx=nx(n.onset),yy=150-6*n.degree;return <g key={i}><text x={xx} y={yy} fontSize="48" fontFamily="Bravura" style={{color:player.active.includes(n.index)?'var(--notation-accent)':undefined}}>{n.beats===2?'\uE0A3':'\uE0A4'}</text><path d={`M${xx+12} ${yy-2}V88`} stroke="currentColor"/>{n.beam&&Array.from({length:n.beats===.25&&notes[i+1].beats===.25?2:1},(_,k)=><path key={k} d={`M${xx+12} ${88+k*6}H${nx(notes[i+1].onset)+12}`} stroke="currentColor" strokeWidth="4"/>)}</g>})}
 {marks.includes('repeatEnd')?<RepeatBar x={x+330} start={false}/>:<path d={`M${x+330} 102v48`} stroke="currentColor" strokeWidth={bar===score.bars.length-1?4:1}/>}
 {bar===score.bars.length-1&&<path d={`M${x+324} 102v48`} stroke="currentColor"/>}<text x={x+162} y="176" textAnchor="middle">{bar+1}</text></g>})}</svg>)}</div>
 <p>{es?'Orden de lectura':'Reading order'} · {score.order.map((bar,i)=><span key={i}>{i>0&&' → '}<strong style={{color:i===visit?'var(--notation-accent)':undefined,textDecoration:i===visit?'underline':undefined}}>{bar+1}</strong></span>)}</p><div className="flex flex-wrap items-center gap-4"><button className="rounded border border-orange-500 px-4 py-2" onClick={()=>player.playing?player.stop():void player.play(score.audio,kind)}><span aria-hidden>{player.playing?'■ ':'▶ '}</span>{player.playing?(es?'Detener':'Stop'):(es?'Escuchar recorrido':'Listen to route')}</button><span>{player.tempoFor(80,kind)} BPM</span><ExampleMetronome/><span role="status">{player.count?(es?'Preparación':'Count-in'):''}</span></div></section>
}
