'use client'
import {useRef,useState} from 'react'
import {lessonNote} from '@/lib/solfeo/notes'
import {staffDisplayWidth} from '@/lib/solfeo/staff-display'
import {RhythmGlyph} from './rhythm-value-symbol'
import {ListenExampleCard} from './listen-example-card'
import {useBookTranslation} from './use-book-translation'
import {useNoteDemonstration,type DemonstrationSettings} from './use-note-demonstration'
import paper from './notation-surface.module.css'

const letters='CDEFGAB'
const names=['Do','Re','Mi','Fa','Sol','La','Si']
const degree=(p:string)=>Number(p.slice(-1))*7+letters.indexOf(p[0])
const name=(p:string,es:boolean)=>es?names[letters.indexOf(p[0])]+p.slice(1):p
const anchors:Record<string,string>={G:'G4',F:'F3',C:'C4'}
const glyphs:Record<string,string>={G:'\uE050',F:'\uE062',C:'\uE05C'}
function clefLabel(clef:string,es:boolean){
 const line=Number(clef[1])
 const ordinal=['primera','segunda','tercera','cuarta','quinta'][line-1]
 return es?`Clave de ${names[letters.indexOf(clef[0])].toLowerCase()} en ${ordinal} línea`:`${clef[0]} clef on line ${line}`
}
function step(p:string,clef:string){return degree(p)-degree(anchors[clef[0]])+2*(Number(clef[1])-1)}
const high='C4 D4 E4 G4 F4 E4 D4 C4'.split(' ')
const low='C3 G2 C3 E3 F3 C3 G2 C3'.split(' ')
const halfNotePhrase='F3 A3 C4 C4 D4 E4 F4 E4 D4 C4 E4 E4 G4 F4 E4 C4'.split(' ')
function midBarClef(index:number){return index<3?'F4':index<11?'C3':'G2'}
const rising='C3 F3 A3 C4 D4 E4 F4 G4'.split(' ')
const scale='C4 D4 E4 F4 G4 A4 B4 C5'.split(' ')
const violet='E4 F4 G4 A4 G4 F4 E4 D4'.split(' ')
const bass='F3 G3 A3 C4 B3 A3 G3 F3'.split(' ')
// First eight measures of the module’s dance. Durations are in eighth notes.
const danceParts=[
 [
  "C4:1 E4:1 G4:1 A4:1 G4:1 E4:1",
  "E4:1 F4:1 G4:1 F4:1 E4:1 D4:1",
  "C4:1 D4:1 E4:1 F4:1 G4:1 F4:1",
  "E4:3 G4:3",
  "G4:1 A4:1 G4:1 F4:1 E4:1 D4:1",
  "-:1 E4:1 G4:2 F4:1 E4:1",
  "E4:1 D4:1 E4:1 D4:1 C4:1 D4:1",
  "G4:3 G4:3"
 ],
 [
  "C3:2 E3:2 G3:2",
  "G2:2 B2:2 D3:2",
  "C3:2 E3:2 G3:2",
  "G2:2 D3:2 B2:2",
  "F2:2 A2:2 C3:2",
  "C3:2 E3:2 G3:2",
  "G2:2 B2:2 D3:2",
  "G2:2 D3:2 G2:2"
 ]
].map(part=>part.map(bar=>bar.split(' ').map(token=>{const [pitch,length]=token.split(':');return {pitch,length:Number(length)}})))
const keyNames='C C# D D# E F F# G G# A A# B'.split(' ')
const keys=Array.from({length:37},(_,i)=>keyNames[i%12]+(2+Math.floor(i/12)))
const whites=keys.filter(p=>!p.includes('#'))
function Keyboard({active,onKey,es,middleC=false,children,detailsRef}:{active:string[];onKey:(p:string)=>void;es:boolean;middleC?:boolean;children?:React.ReactNode;detailsRef?:React.RefObject<HTMLDetailsElement|null>}){
 return <details ref={detailsRef} className="my-3 rounded-lg border border-orange-500 p-3"><summary className={middleC?'cursor-pointer rounded-md bg-orange-500/15 px-3 py-2 font-semibold text-[var(--notation-annotation)]':'cursor-pointer font-semibold'}>{middleC?(es?'Piano · El do4 en las cinco posiciones':'Piano · Middle C in all five positions'):es?'Piano de referencia · Do3 y Do4':'Reference piano · C3 and C4'}</summary>{children}
 <div className="overflow-x-auto"><svg viewBox={`0 0 ${whites.length*38} 114`} style={{minWidth:middleC?480:680,width:'100%'}} role="group" aria-label={es?'Piano interactivo':'Interactive piano'}>
 {[...whites,...keys.filter(p=>p.includes('#'))].map(p=>{const black=p.includes('#'),x=black?whites.indexOf(p.replace('#',''))*38+26:whites.indexOf(p)*38
 return <g key={p} role="button" tabIndex={0} aria-label={name(p,es)} onClick={()=>onKey(p)} onKeyDown={e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();onKey(p)}}}>
 <rect x={x} y="5" width={black?23:38} height={black?63:98} rx="3" fill={active.includes(p)?'#f69428':middleC&&p==='C4'?'#ffd2a4':black?'#252525':p==='C4'?'#93d9bb':p==='C3'?'#ffd2a4':'#fffaf2'} stroke="#444"/>
 {(p==='C3'||p==='C4')&&<text x={x+19} y={91} fill="#222" textAnchor="middle" fontWeight={700} fontSize={14}>{name(p,es)}</text>}</g>})}</svg></div></details>
}
function Guide({x,y,toX,toY,label,green=false,active=false}:{x:number;y:number;toX:number;toY:number;label:string;green?:boolean;active?:boolean}){
 const arrowY=toY<y?y-18:y+4
 const angle=Math.atan2(toY-arrowY,toX-x)*180/Math.PI
 return <g className={paper.annotation} style={green?{color:active?'var(--notation-accent)':'var(--clef-reference)'}:undefined}><text style={green?{fill:'currentColor'}:undefined} x={x} y={y} textAnchor="middle">{label}</text><path d={`M${x} ${arrowY}L${toX} ${toY}`} fill="none" stroke="currentColor"/><path d="M0 0l-7 -3v6z" transform={`translate(${toX} ${toY}) rotate(${angle})`} fill="currentColor"/></g>
}
/** One staff comparing five spellings of the same concert pitch. */
export function MiddleCPositions({settings}:{settings:DemonstrationSettings}){
 const {es}=useBookTranslation()
 const player=useNoteDemonstration(settings)
 const [selectedLine,setSelectedLine]=useState<number|null>(null)
 const [pitch,setPitch]=useState('C4')
 const piano=useRef<HTMLDetailsElement>(null)
 function audition(note:string,line:number|null){
  if(line!==null&&piano.current)piano.current.open=true
  setPitch(note)
  setSelectedLine(line)
  void player.play([{frequency:lessonNote(note).frequency,beats:1,index:0}],{preview:true})
 }
 const lines=[1,2,3,4,5]
 const title=es?'El mismo do4 en las cinco líneas':'The same middle C on all five lines'
 return <figure className={`${paper.surface} rounded-xl border p-3`}>
  <figcaption className="font-semibold">{title}</figcaption>
  <div className="overflow-x-auto" tabIndex={0}>
   <svg role="group" aria-label={title} viewBox="0 0 820 155" style={{width:'100%',minWidth:staffDisplayWidth(820,12),maxWidth:900,margin:'auto'}}>
    <style>{"svg{--clef-reference:#268162}.dark svg{--clef-reference:#89d4b6}@font-face{font-family:AppliedBravura;src:url('/fonts/notation/bravura.woff2')}"}</style>
    {lines.map(line=><path key={line} d={`M8 ${110-(line-1)*12}H810`} stroke="currentColor" opacity=".65"/>)}
    {lines.map((line,i)=>{
     const left=8+i*160, y=110-i*12, noteX=left+(i===0?101:75)
     const lit=player.active===0&&pitch==='C4'&&(selectedLine===null||selectedLine===line)
     return <g key={line}>
      <text x={i===0?left+4:left-30} y={y} fontFamily="AppliedBravura" fontSize={i===0?48:36}>{glyphs.C}</text>
      {i===0&&<text x={left+44} y="74" fontFamily="AppliedBravura" fontSize="48">{'\uE084'}<tspan x={left+44} dy="24">{'\uE084'}</tspan></text>}
      <Guide x={left+60} y={23} toX={i===0?left+12:left-23} toY={y} label={es?`Do · ${line}.ª línea`:`C · line ${line}`}/>
      {lit&&<Guide green active x={noteX} y={142} toX={noteX} toY={y+9} label={name('C4',es)}/>}
      <g role="button" tabIndex={0} className="cursor-pointer" aria-label={es?`Tocar do4 en la ${line}.ª línea`:`Play middle C on line ${line}`}
       onClick={()=>audition('C4',line)} onKeyDown={event=>{
        if(event.key==='Enter'||event.key===' '){event.preventDefault();if(!event.repeat)audition('C4',line)}
       }} style={{color:lit?'var(--notation-accent)':undefined}}>
       <rect x={noteX-22} y={y-22} width="44" height="44" fill="transparent"/>
       <RhythmGlyph index={0} x={noteX} y={y} size={48} centerHead/>
      </g>
      <path d={`M${left+160} 62v48`} stroke="currentColor"/>
     </g>
    })}
    <path d="M812 62v48" stroke="currentColor" strokeWidth="4"/>
   </svg>
  </div>
  <Keyboard es={es} middleC detailsRef={piano} active={player.active===0?[pitch]:[]} onKey={note=>audition(note,null)}>
   <p className="my-3">{es?'Elige una línea y escucha su do. Las cinco posiciones corresponden a la misma tecla naranja, do4.':'Choose a line and listen to its C. All five positions correspond to the same orange key, middle C.'}</p>
   <div className="mb-3 flex flex-wrap justify-center gap-2">{lines.map(line=><button key={line} type="button" aria-pressed={selectedLine===line} onClick={()=>audition('C4',line)} className="rounded-md border border-orange-500 px-3 py-2 aria-pressed:bg-orange-500 aria-pressed:text-black">{es?`${line}.ª línea`:`Line ${line}`}</button>)}</div>
  </Keyboard>
 </figure>
}
export function AppliedClefs({kind,settings}:{kind:string;settings:DemonstrationSettings}){
 const {es}=useBookTranslation()
 const [selected,setSelected]=useState('C3')
 const cPositions=['C1','C2','C3','C4','C5']
 const referenceClefs=kind==='reference-c'?cPositions:[...cPositions,'F3','F4','G2']
 const reference=kind==='reference'||kind==='reference-c'
 if(reference)kind=selected
 const midBar=kind==='change-midbar'
 const dance=kind==='dance'
 const player=useNoteDemonstration({...settings,bpm:96,beatsPerBar:dance?2:4})
 const [part,setPart]=useState(-1),[key,setKey]=useState('')
 const piano=useRef<HTMLDetailsElement>(null)
 const [previewNote,setPreviewNote]=useState<string|null>(null)
 function auditionPitch(pitch:string,source:string|null){
  if(source&&piano.current)piano.current.open=true
  setKey(pitch)
  setPreviewNote(source)
  void player.play([{frequency:lessonNote(pitch).frequency,beats:1,index:-1}],{preview:true})
 }
 const orchestral=kind==='ensemble',change=kind==='change',paired=dance||['system','voices','motion','cadence'].includes(kind)
 const clefs=orchestral?['G2','G2','C3','F4']:paired?['G2','F4']:[change||midBar?'F4':kind]
 const sequences=orchestral?[violet,high,'G3 A3 C4 B3 A3 G3 F3 E3'.split(' '),low]:paired?[high,low]:[change?rising:reference?scale:kind[0]==='F'?bass:kind==='G2'?high:scale]
 const divided=midBar||kind==='motion'||kind==='cadence'
 const getNotes=(voice:number,bar:number)=>{
  if(midBar)return halfNotePhrase.slice(bar*2,bar*2+2)
  const p=sequences[voice][bar]
  if(divided&&(voice===0||kind==='cadence'))return [p,sequences[voice][(bar+1)%8]]
  return [p]
 }
 // A pulse slice carries all sounding pitches. Sustain the lower voice across upper attacks.
 const slices=dance?6:divided?2:1
 const beatsPerSlice=(dance?2:4)/slices
 function notesInBar(v:number,n:number){
  const pitches=getNotes(v,n)
  const entries=dance?danceParts[v][n]:pitches.map(pitch=>({pitch,length:slices/pitches.length}))
  let offset=0
  return entries.map(entry=>{const note={...entry,offset};offset+=entry.length;return note})
 }
 const events=Array.from({length:8*slices},(_,index)=>{
  const bar=Math.floor(index/slices),slot=index%slices
  return {index,beats:beatsPerSlice,tones:clefs.flatMap((_,v)=>{
   if(part!==-1&&v!==part)return []
   return notesInBar(v,bar).filter(n=>n.offset===slot&&n.pitch!=='-').map(n=>({frequency:lessonNote(n.pitch).frequency,beats:beatsPerSlice*n.length}))
  })}
 })
 const active=player.active,bar=active===null||active<0?-1:Math.floor(active/slices)
 const slot=(active??0)%slices
 const sounding=active===-1?[key]:bar<0?[]:clefs.flatMap((_,v)=>part<0||v===part?notesInBar(v,bar).filter(n=>n.offset<=slot&&slot<n.offset+n.length).map(n=>n.pitch):[])
 const labels=orchestral?(es?['Violín I','Violín II','Viola','Violonchelo']:['Violin I','Violin II','Viola','Cello']):paired?(es?['Superior','Inferior']:['Upper','Lower']):[]
 const staffGap=dance?130:100
 const height=(dance?187:175)+(clefs.length-1)*staffGap
 const first=labels.length?115:44
 return <section className={`${paper.surface} rounded-xl border p-3`}>
 {!reference&&/^[CF][1-5]$/.test(kind)&&<h3>{kind[0]==='C'?(es?'Clave de do':'C clef'):(es?'Clave de fa':'F clef')} · {es?'línea':'line'} {kind[1]}</h3>}
 {reference&&<table className="mb-4 w-full text-left"><caption className="rounded-t-lg bg-teal-800 p-3 font-bold text-white">{es?'Una tecla, varias escrituras · elige una clave':'One key, several positions · select a clef'}</caption><thead><tr><th>{es?'Clave':'Clef'}</th><th>{es?'Dónde se escribe Do4':'Position of middle C'}</th></tr></thead><tbody>
 {referenceClefs.map(c=>{const n=c[1],label=c[0]==='C'?(es?'Do':'C'):c[0]==='F'?(es?'Fa':'F'):(es?'Sol':'G')
 const position=c==='F4'?(es?'Primera línea adicional superior':'First ledger line above'):c==='G2'?(es?'Primera línea adicional inferior':'First ledger line below'):(es?'Línea ':'Line ')+(c==='F3'?'5':n)
 return <tr key={c} className="odd:bg-teal-600/10"><td className="p-2"><button className="rounded border border-orange-500 px-3 py-1" aria-pressed={c===selected} onClick={()=>{player.stop();setSelected(c)}}>{c===selected?'✓ ':''}{label} · {n}</button></td><td>{position}</td></tr>})}</tbody></table>}
 {[0,4].map(start=><div key={start} className="overflow-x-auto" tabIndex={0}><svg role="group" aria-label={(es?'Compases ':'Measures ')+(start+1)+'–'+(start+4)} viewBox={`0 0 830 ${height}`} style={{minWidth:staffDisplayWidth(830,12),width:'100%',maxWidth:900,height:'auto',maxHeight:'none',margin:'auto'}}>
 <style>{"svg{--clef-reference:#268162}.dark svg{--clef-reference:#89d4b6}@font-face{font-family:AppliedBravura;src:url('/fonts/notation/bravura.woff2')}"}</style>
 {clefs.map((initial,v)=>{
 const bottom=105+v*staffGap,clef=midBar?midBarClef(start*2):change&&start===4?'G2':initial,cy=(c:string)=>bottom-(Number(c[1])-1)*12
 return <g key={v}>
 {labels[v]&&<text x="3" y={bottom-20} fontSize="15">{labels[v]}</text>}
 {[0,1,2,3,4].map(i=><path key={i} d={`M${first} ${bottom-i*12}H816`} stroke="currentColor" opacity=".65"/>)}
 <text x={first+3} y={cy(clef)} fontFamily="AppliedBravura" fontSize="48">{glyphs[clef[0]]}</text>
 {start===0&&<text x={first+45} y={bottom-36} fontSize="48" fontFamily="AppliedBravura">{dance?'\uE086':'\uE084'}<tspan x={first+45} dy="24">{dance?'\uE088':'\uE084'}</tspan></text>}
 {[0,1,2,3].map(i=>{
 const n=start+i,c=change&&n>=2?(n>=4?'G2':'C3'):initial,left=first+75+i*(816-first-75)/4,w=(816-first-75)/4
 const notes=notesInBar(v,n)
 const xAt=(offset:number)=>left+w*(dance?(offset+.5)/slices:(offset+slices/notes.length/2)/slices)
 return <g key={i}>
 {bar===n&&<rect x={left} y={bottom-50} width={w} height="55" fill="var(--notation-accent)" opacity=".12"/>}
 {notes.map(({pitch:p,length,offset},j)=>{const noteClef=midBar?midBarClef(n*2+offset):c
 const newClef=midBar&&offset===1&&noteClef!==midBarClef(n*2)
 const pos=p==='-'?4:step(p,noteClef),x=xAt(offset),y=bottom-6*pos,ledger=[]
 const noteId=`${v}-${n}-${offset}`
 const lit=p!=='-'&&(active===-1?(previewNote===null?key===p:previewNote===noteId):bar===n&&(part<0||v===part)&&offset<=slot&&slot<offset+length)
 const hitWidth=Math.min(44,w*length/slices)
 const beamed=dance&&length===1&&p!=='-'&&notes.some(other=>other.pitch!=='-'&&other.length===1&&Math.floor(other.offset/3)===Math.floor(offset/3)&&Math.abs(other.offset-offset)===1)
 const beamY=Math.min(...notes.filter(other=>other.pitch!=='-'&&Math.floor(other.offset/3)===Math.floor(offset/3)).map(other=>bottom-6*step(other.pitch,c)))-33
 for(let k=-2;k>=pos;k-=2)ledger.push(k)
 for(let k=10;k<=pos;k+=2)ledger.push(k)
 return <g key={j}>{newClef&&<>
 <text x={x-45} y={cy(noteClef)} fontFamily="AppliedBravura" fontSize="36">{glyphs[noteClef[0]]}</text>
 <Guide x={x+72} y={23} toX={x-37} toY={cy(noteClef)} label={clefLabel(noteClef,es)}/>
 </>}{ledger.map(k=><path key={k} d={`M${x-15} ${bottom-6*k}h30`} stroke="currentColor"/>)}<g style={{color:lit?'var(--notation-accent)':undefined}}>{beamed?<><ellipse cx={x} cy={y} rx="7" ry="5" transform={`rotate(-18 ${x} ${y})`} fill="currentColor"/><path d={`M${x+6} ${y}V${beamY}`} stroke="currentColor" strokeWidth="1.5"/>{notes[j+1]?.length===1&&notes[j+1].pitch!=='-'&&Math.floor((offset+1)/3)===Math.floor(offset/3)&&<path d={`M${x+6} ${beamY}H${xAt(offset+1)+6}`} stroke="currentColor" strokeWidth="4"/>}</>:<RhythmGlyph index={dance?(length===1?3:2):notes.length===1?0:1} rest={p==='-'} dots={dance&&length===3?1:0} x={x} y={y} centerHead size={48}/>}
 {lit&&<text x={x} y={bottom+32+(dance&&offset%2?17:0)} fill="currentColor" textAnchor="middle" fontSize={dance?15:18} fontWeight={700}>{name(p,es)}</text>}</g>{p!=='-'&&<rect role="button" tabIndex={0} aria-label={es?`Tocar ${name(p,true)}, compás ${n+1}`:`Play ${p}, measure ${n+1}`}
 x={x-hitWidth/2} y={y-22} width={hitWidth} height="44" fill="transparent" className="cursor-pointer"
 onClick={()=>auditionPitch(p,noteId)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)auditionPitch(p,noteId)}}}/>}</g>})}
 {change&&n===1&&<text x={left+w-28} y={cy('C3')} fontFamily="AppliedBravura" fontSize="36">{glyphs.C}</text>}
 <path d={`M${left+w} ${bottom-48}v${paired&&v===0?staffGap:48}`} stroke="currentColor" strokeWidth={n===7?4:1}/>
 {n===7&&<path d={`M810 ${bottom-48}v${paired&&v===0?staffGap:48}`} stroke="currentColor"/>}
 {v===clefs.length-1&&<text x={left+w/2} y={bottom+(dance?68:55)} textAnchor="middle" fontSize="14">{n+1}</text>}</g>})}</g>})}
 {clefs.length>1&&<g fill="none" stroke="currentColor"><path d={`M${first} 57V${105+(clefs.length-1)*staffGap}`}/>
 {paired?<path d={`M${first-6} 57c-20 12 5 ${staffGap/2+13} -17 ${staffGap/2+24}c22 11 -3 ${staffGap/2+12} 17 ${staffGap/2+24}`} strokeWidth="2"/>:<path d={`M${first-4} 57h-6v348h6`} strokeWidth="3"/>}</g>}
 {start===0&&<Guide x={paired||orchestral?112:155} y={23} toX={first+(paired||orchestral?-8:10)} toY={paired||orchestral?58:105-(Number(clefs[0][1])-1)*12} label={paired?(es?'Llave':'Brace'):orchestral?(es?'Corchete':'Bracket'):clefLabel(clefs[0],es)}/>}
 {change&&start===0&&<Guide x={548} y={23} toX={447} toY={81} label={clefLabel('C3',es)}/>}
 {change&&start===4&&<Guide x={158} y={23} toX={first+10} toY={93} label={clefLabel('G2',es)}/>}
 </svg></div>)}
 {labels.length>0&&<div className="flex flex-wrap justify-center gap-2">{[es?'Conjunto':'Together',...labels].map((label,i)=><button key={label} className="rounded border border-orange-500 px-3 py-1 aria-pressed:font-bold" aria-pressed={part===i-1} onClick={()=>{player.stop();setPart(i-1)}}>{label}</button>)}</div>}
 <Keyboard es={es} detailsRef={piano} active={sounding} onKey={p=>auditionPitch(p,null)}/>
 <ListenExampleCard playing={player.playing} detail={player.count?String(player.count):dance?'♩. = 96 · 6/8':'♩ = 96 · 4/4'} onClick={()=>player.playing?player.stop():void player.play(events)}/>
 </section>
}
