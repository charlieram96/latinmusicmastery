'use client'
import {useState,useSyncExternalStore} from 'react'
import {traceLine,traceWord} from '@/lib/solfeo/symbol-tracing'
import type {WritingStroke} from '@/lib/solfeo/rhythm-writing'
import {MeterTraceBoard} from './meter-trace-board'
import {PracticeCompletionButton} from './practice-completion-button'
import {useBookTranslation} from './use-book-translation'
import surface from './notation-surface.module.css'

type Example={bars:number;open?:number;close?:number;endings?:string[];tacet?:[number,number];seed:number}
const exercises:Record<string,Example[]>={
 bars:[{bars:12,open:4,close:8,seed:0},{bars:20,open:10,close:16,seed:3}],
 endings:[["1.","2."],["1.","2.","3."],["1, 2, 3.","4."]].map((endings,i)=>({bars:8,open:1,endings,seed:i+2})),
 tacet:[{bars:8,tacet:[1,8],seed:4},{bars:8,tacet:[3,4],seed:1},{bars:12,tacet:[5,8],seed:2}],
}
const narrow=()=>window.matchMedia('(max-width: 700px)').matches
function subscribe(update:()=>void){const m=window.matchMedia('(max-width: 700px)');m.addEventListener('change',update);return ()=>m.removeEventListener('change',update)}
function instructions(e:Example,es:boolean){
 if(e.tacet?.[0]===1&&e.tacet[1]===e.bars)return es?'Traza «Tacet» y prolonga la línea por los ocho compases. En la primera pasada sigue la partitura contando los cuatro pulsos de cada compás en silencio. Al final del 8, vuelve al 1. En la segunda pasada canta los ocho compases completos.':'Trace “Tacet” and extend the line across all eight bars. On the first pass, follow the score silently, counting four beats in each bar. At the end of bar 8, return to bar 1. Sing all eight bars on the second pass.'
 if(e.tacet){const [a,b]=e.tacet;return es?`Escribe «Tacet» y extiende la línea desde el principio del compás ${a} hasta el final del ${b}. En la primera pasada cuenta esos compases en silencio. En la segunda, canta todas las notas.`:`Write “Tacet” and extend the line from the start of bar ${a} to the end of bar ${b}. Count those bars silently on the first pass. Sing every note on the second pass.`}
 if(e.endings?.[1]==='4.')return es?'Abre la repetición en el compás 1. Sobre el compás 3, traza la primera casilla y escribe «1, 2, 3.». Cierra la repetición al final del 3. En cada una de esas tres pasadas lees 1, 2 y 3 y vuelves al 1. Sobre el compás 4, traza la segunda casilla y escribe «4.». En la cuarta pasada lee 1 y 2, salta al 4 y sigue hasta el compás 8.':'Open the repeat at bar 1. Draw the first ending over bar 3 and write “1, 2, 3.”. Close the repeat at the end of bar 3. On each of those three passes read bars 1, 2 and 3 and return to bar 1. Draw the second ending over bar 4 and write “4.”. On the fourth pass read bars 1 and 2, skip to bar 4 and continue to bar 8.'
 if(e.endings){const bars=Array.from({length:e.endings.length},(_,i)=>i+3).join(', ');return es?`Abre la repetición en el compás 1. Dibuja y numera las ${e.endings.length} casillas sobre los compases ${bars}, en ese orden. Cierra la repetición al final de cada casilla salvo la última. En cada pasada lee 1 y 2, toma la casilla que corresponda y, después de la última, sigue hasta el compás 8.`:`Open the repeat at bar 1. Draw and number the ${e.endings.length} endings over bars ${bars}, in order. Close the repeat at the end of each ending except the last. On each pass read bars 1 and 2 and take the matching ending. After the last ending continue to bar 8.`}
 return es?`Traza la barra de apertura antes de la primera nota del compás ${e.open} y la de cierre después de la última nota del ${e.close}. Coloca los puntos hacia el fragmento que se repite. En la segunda pasada sigue hasta el compás ${e.bars}.`:`Draw the opening repeat before the first note of bar ${e.open} and the closing repeat after the last note of bar ${e.close}. Place the dots toward the repeated music. After repeating, continue to bar ${e.bars}.`
}
function repeatSign(x:number,y:number,opening:boolean){
 const side=opening?1:-1
 return [{...traceLine(x,y,x,y+48),width:4},traceLine(x+side*6,y,x+side*6,y+48),...[18,30].map(d=>({...traceLine(x+side*13,y+d,x+side*13+.4,y+d),width:5}))]
}
function ExampleBoard({e,index,es,done,reset}:{e:Example;index:number;es:boolean;done:()=>void;reset:()=>void}){
 const columns=useSyncExternalStore(subscribe,narrow,()=>false)?2:4
 const cell=148,width=96+columns*cell,rows=Math.ceil(e.bars/columns),strokes:WritingStroke[]=[]
 const bars=Array.from({length:e.bars},(_,i)=>{
  const bar=i+1,col=i%columns,row=Math.floor(i/columns),x=80+col*cell,y=68+row*155
  const open=e.open===bar,ending=e.endings?.[bar-3]
  const close=e.close===bar||Boolean(ending&&bar<2+(e.endings?.length??0))
  if(open)strokes.push(...repeatSign(x,y,true))
  if(ending)strokes.push(traceLine(x+2,y-18,x+2,y-42,x+cell-2,y-42,x+cell-2,y-18),...traceWord(ending,x+10,y-39,1.35))
  if(close)strokes.push(...repeatSign(x+cell,y,false))
  if(e.tacet&&bar>=e.tacet[0]&&bar<=e.tacet[1]){
   if(bar===e.tacet[0])strokes.push(...traceWord('Tacet',x+3,y-49,1.4))
   if(bar===e.tacet[0]||col===0){const last=Math.min(e.tacet[1],bar+columns-col-1),end=x+(last-bar+1)*cell-3;strokes.push(traceLine(x+2,y-19,end,y-19,...(last===e.tacet[1]?[end,y-10]:[])))}
  }
  return <g key={bar}>
   {col===0&&<><path d={Array.from({length:5},(_,l)=>`M10 ${y+12*l}h${70+cell*Math.min(columns,e.bars-i)}`).join(' ')} stroke="currentColor" fill="none"/><text x="14" y={y+36} fontFamily="Bravura" fontSize="48">{'\uE050'}</text>{bar===1&&<text x="46" y={y+22} fontSize="25" fontWeight="bold">4<tspan x="46" dy="24">4</tspan></text>}</>}
   <text x={x+cell/2} y={y+74} textAnchor="middle" fontSize="15">{bar}</text>
   {Array.from({length:2},(_,j)=>{const offset=[0,2,1,3,2,4,3,1][(i*3+j+e.seed)%8];return <text key={j} x={x+35+j*62} y={y+48-offset*6} fontFamily="Bravura" fontSize="48">{'\uE1D3'}</text>})}
   {!close&&e.open!==bar+1&&bar<e.bars&&<path d={`M${x+cell} ${y}v48`} stroke="currentColor"/>}
   {e.tacet&&(bar===1||bar===e.bars)&&repeatSign(bar===1?x:x+cell,y,bar===1).map((s,j)=><polyline key={j} points={s.points.map(p=>`${p.x},${p.y}`).join(' ')} stroke="currentColor" strokeWidth={s.width} strokeLinecap="round"/>)}
   {bar===e.bars&&!e.tacet&&<g stroke="currentColor"><path d={`M${x+cell-5} ${y}v48`}/><path d={`M${x+cell} ${y}v48`} strokeWidth="3"/></g>}
  </g>
 })
 const label=(es?'Ejemplo ':'Example ')+(index+1)
 return <article className={surface.surface+' rounded-xl border p-3 sm:p-5'}><h3 className="text-lg font-semibold">{label}</h3><p className="my-3">{instructions(e,es)}</p><MeterTraceBoard key={columns} width={width} height={rows*155} strokes={strokes} label={label} autoFinish completedColor="var(--notation-accent)" onFinish={done} onReset={reset}>{bars}</MeterTraceBoard></article>
}
export function RepeatTracePractice({kind,title,onComplete}:{kind:string;title:string;onComplete:()=>void}){
 const {es}=useBookTranslation(), examples=exercises[kind], [completed,setCompleted]=useState<number[]>([])
 return <section className="mx-auto w-full max-w-5xl space-y-6"><style>{`@font-face{font-family:Bravura;src:url('/fonts/notation/bravura.woff2') format('woff2')}`}</style><h2 className="text-center text-xl font-semibold">{title}</h2>{examples.map((e,i)=><ExampleBoard key={i} e={e} index={i} es={es} done={()=>setCompleted(a=>a.includes(i)?a:[...a,i])} reset={()=>setCompleted(a=>a.filter(v=>v!==i))}/>)}<PracticeCompletionButton disabled={completed.length!==examples.length} onClick={onComplete}>{es?'Terminar ejercicio':'Finish exercise'}</PracticeCompletionButton></section>
}
