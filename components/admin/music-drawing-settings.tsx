'use client'
import {useTranslation} from '@/components/language-provider'
import {figureNames,figureNamesEn,traceQuestion} from '@/lib/solfeo/activity-catalog'
export function MusicDrawingSettings({options,optionsEs,correctAnswer,onChange}:{options:any;optionsEs:any;correctAnswer:string;onChange:(v:any)=>void}){
 const {locale}=useTranslation(),es=locale==='es'
 if(options.presentation==='meter-drawing')return <label className="grid gap-2">{es?'Respuesta correcta del trazado':'Correct drawing answer'}<select className="rounded border bg-background p-2" value={correctAnswer} onChange={e=>{const v=e.target.value,en=({single:'Single barline',double:'Double thin barline',final:'Final barline'} as Record<string,string>)[v]??v,sp=({single:'Línea divisoria',double:'Doble barra fina',final:'Doble barra final'} as Record<string,string>)[v]??v;onChange({correct_answer:v,options:{...options,answerLabel:en},options_es:{...optionsEs,answerLabel:sp}})}}>{(options.mode==='signature'?['2/4','3/4','4/4','4/8','4/1','6/8']:options.mode==='conduct'?(options.meterChoices?['2/4','3/4','4/4','6/8']:['2','3','4']):['single','double','final']).map(v=><option key={v} value={v}>{({single:es?'Línea divisoria':'Single barline',double:es?'Doble barra fina':'Double thin barline',final:es?'Doble barra final':'Final barline'} as Record<string,string>)[v]??v}</option>)}</select></label>
 if(options.presentation!=='rhythm-drawing-grid')return <p className="rounded border p-3 text-sm">{es?(optionsEs?.answerLabel??options.answerLabel):options.answerLabel}<br/><small>{es?'La plantilla configura los trazos correctos. Usa Vista previa para probarla.':'The template configures the correct strokes. Use Preview to try it.'}</small></p>
 let answers:string[]=[];try{answers=JSON.parse(correctAnswer)}catch{}
 return <div className="space-y-2"><p>{es?'Figuras solicitadas en cada casilla':'Requested notes in each box'}</p>{options.items.map((item:any,i:number)=>{
 const index=figureNames.findIndex((_,n)=>traceQuestion(n).correct_answer===answers[i])
 return <label key={item.id} className="grid gap-1">{es?'Casilla':'Box'} {i+1}<select className="rounded border bg-background p-2" value={index} onChange={e=>{
 const n=Number(e.target.value),next=[...answers];next[i]=traceQuestion(n).correct_answer
 onChange({correct_answer:JSON.stringify(next),options:{...options,items:options.items.map((v:any,j:number)=>j===i?{...v,text:figureNamesEn[n]}:v),answerLabel:options.items.map((v:any,j:number)=>j===i?figureNamesEn[n]:v.text).join(' · ')},options_es:{...optionsEs,items:options.items.map((v:any,j:number)=>({id:v.id,text:j===i?figureNames[n]:(optionsEs?.items?.find((o:any)=>o.id===v.id)?.text??v.text)})),answerLabel:'Traza solamente las partes de cada figura solicitada.'}})
 }}>{figureNames.map((n,j)=><option key={j} value={j}>{es?n:figureNamesEn[j]}</option>)}</select></label>
 })}</div>
}
