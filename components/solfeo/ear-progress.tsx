'use client'
import {useState,useEffect,createContext} from 'react'
import {ChartNoAxesColumn} from 'lucide-react'
import {chromatic,classNameAt,pitchClass,quizCue,earName} from '@/lib/solfeo/ear-training'
import {earTimbres} from '@/lib/solfeo/ear-timbres'
import type {QuizQuestion} from '@/types/modules'
import s from './ear-training.module.css'

export type Entry={assisted?:boolean;plays?:number;at:number;lesson:number;ok:boolean;pc?:number;oct?:string;answer?:string;ms?:number;instrument?:string;cents?:number}
const key=()=>location.pathname.startsWith('/admin/')?'lmm:ear:author:v1':'lmm:ear:student:v1'
export function load():Entry[]{
  try{const data=JSON.parse(localStorage.getItem(key())||'[]');return Array.isArray(data)?data:[]}catch{return []}
}
export function remember(lesson:number,slot:number,skill:string){
  const storage=key()+':workshops'
  try{
    const rows=workshops()
    const id=lesson?lesson+'-'+slot:skill
    const row=rows.find(r=>r.id===id)
    const result={id,lesson,slot,skill,at:Date.now(),visits:(row?.visits??0)+1}
    localStorage.setItem(storage,JSON.stringify([...rows.filter(r=>r.id!==id),result]))
    window.dispatchEvent(new Event('lmm-ear-progress'))
  }catch{}
}
type Workshop={id:string;lesson:number;slot:number;skill:string;at:number;visits:number}
export function workshops():Workshop[]{
  try{const rows=JSON.parse(localStorage.getItem(key()+':workshops')||'[]');return Array.isArray(rows)?rows:[]}catch{return []}
}
function save(data:Entry){
  try{localStorage.setItem(key(),JSON.stringify([...load().slice(-3999),data]));window.dispatchEvent(new Event('lmm-ear-progress'))}catch{}
}
export function saveIntonation(pitch:string,cents:number){
  save({at:Date.now(),pc:pitchClass(pitch),lesson:0,ok:Math.abs(cents)<=20,cents})
}
export const EarTracker=createContext<ReturnType<typeof tracker>>({
  play:()=>{},grade:()=>{},assist:()=>{},
})
export function tracker(lesson:number){
  const first=new Map<string,{time:number;instrument:string}>(),seen=new Set<string>()
  const assisted=new Set<string>(),plays=new Map<string,number>()
  return {
    assist(id:string){assisted.add(id)},
    play(id:string,instrument:string){plays.set(id,(plays.get(id)??0)+1); if(!first.has(id))first.set(id,{time:performance.now(),instrument}) },
    grade(q:QuizQuestion,answer:unknown,score:number){
      if(seen.has(q.id))return
      seen.add(q.id)
      const cue=quizCue(q),pitch=cue.pitches[0],start=first.get(q.id)
      const separate=cue.pitches.length===1&&!cue.octave&&lesson!==4
      save({lesson,at:Date.now(),ok:score===1,plays:plays.get(q.id)??0,assisted:assisted.has(q.id),pc:separate?pitchClass(pitch):undefined,
        answer:separate?String(answer):undefined,oct:cue.pitches.length===1?String(Number(pitch.slice(-1))-(start?.instrument==='liam'?1:0)):undefined,
        instrument:start?.instrument,ms:start?Math.round(performance.now()-start.time):undefined})
    },
  }
}
export function duePitches(pool:string[]){
  const history=load().filter(r=>r.pc!==undefined&&r.lesson>0)
  const rank=(pitch:string)=>{
    const attempts=history.filter(r=>r.pc===pitchClass(pitch)).slice(-6)
    if(!attempts.length)return 1
    const misses=attempts.filter(t=>!t.ok).length
    const elapsed=Date.now()-attempts.at(-1)!.at
    const spacing=[1,3,7,14,30][Math.min(4,attempts.length-misses)]
    return misses*2/attempts.length+Math.min(1,elapsed/(spacing*86400000))+(attempts.at(-1)?.ok?0:1)
  }
  return [...pool].sort((a,b)=>rank(b)-rank(a))
}
export function timbreName(id:string,es:boolean){
  const item=earTimbres.find(t=>t.id===id)
  if(item)return es?item.es:item.en
  if(id==='liam')return es?'Voz masculina':'Male voice'
  if(id==='aurielle')return es?'Voz femenina':'Female voice'
  return es?'Piano digital':'Digital piano'
}
const percent=(entries:Entry[])=>entries.length?Math.round(100*entries.filter(e=>e.ok).length/entries.length)+'%':'—'
const mean=(xs:number[])=>xs.reduce((a,b)=>a+b,0)/xs.length
export function EarProgress({es}:{es:boolean}){
  const [history,setHistory]=useState<Entry[]>([])
  useEffect(()=>{
    const read=()=>setHistory(load())
    read();window.addEventListener('lmm-ear-progress',read)
    return ()=>window.removeEventListener('lmm-ear-progress',read)
  },[])
  const quizzes=history.filter(r=>r.lesson>0),notes=quizzes.filter(r=>r.pc!==undefined)
  const tuning=history.flatMap(r=>r.cents===undefined?[]:[Math.abs(r.cents)])
  const times=notes.flatMap(r=>r.ms===undefined?[]:[r.ms])
  const comparison=notes.filter(e=>e.lesson===32)
  const heard=notes.filter(e=>e.plays)
  const solo=heard.filter(e=>e.assisted===false&&e.plays===1)
  const assisted=heard.filter(e=>e.assisted)
  const repeats=heard.filter(e=>e.assisted===false&&Number(e.plays)>1)
  return <details className={s.fold}>
    <summary><ChartNoAxesColumn size={18}/>{es?'Mi progreso auditivo':'My listening progress'}</summary>
    <div className={s.stats}>
      <small>{es?'Primeros intentos guardados en este navegador. La gráfica cuenta solo las notas aisladas.':'First attempts on this browser. The chart counts isolated pitches only.'}</small>
      <div className={s.cards}>
        {([ [es?'Una escucha sin Do4':'One listen without C4',solo], [es?'Con Do4':'With C4',assisted], [es?'Repeticiones sin Do4':'Replays without C4',repeats] ] as [string,Entry[]][]).map(([label,rows])=><div key={label}>{label}<strong>{percent(rows)}</strong>{rows.length} {es?'intentos':'attempts'}</div>)}
        <div>{es?'Diagnóstico':'Baseline'}<strong>{percent(notes.filter(e=>e.lesson===3).slice(0,12))}</strong></div>
        <div>{es?'Notas del examen':'Final pitch naming'}<strong>{percent(comparison)}</strong></div>
        <div>{es?'Tiempo hasta confirmar':'Time to submit'}<strong>{times.length?(mean(times)/1000).toFixed(1)+' s':'—'}</strong></div>
        <div>{es?'Desviación vocal media':'Mean vocal deviation'}<strong>{tuning.length?mean(tuning).toFixed(1)+' cents':'—'}</strong></div>
      </div>
      <small>{es?'Las tres categorías distinguen el uso del botón Do4 en la pregunta y las escuchas del modelo. Los intentos anteriores sin esos datos solo cuentan en el total.':'These categories track plays and use of the C4 button within the question. Earlier attempts without these details count only toward totals.'}</small>
      {chromatic.map((p,i)=>{
        const list=notes.filter(r=>r.pc===i),wrong=list.filter(r=>!r.ok&&r.answer).map(r=>r.answer!)
        const most=wrong.sort((a,b)=>wrong.filter(x=>x===b).length-wrong.filter(x=>x===a).length)[0]
        return <div key={p} className={s.row}><span>{classNameAt(i,es)}</span>
          <progress aria-label={earName(p,es)} value={list.filter(r=>r.ok).length} max={list.length||1}/>
          <span>{percent(list)} ({list.length}) {most?'→ '+earName(most,es):''}</span></div>
      })}
      <small>{es?'Entre paréntesis se indica el número de intentos. La flecha señala la confusión más frecuente.':'Attempts in parentheses. Arrows indicate the most common confusion.'}</small>
      {(['instrument','oct'] as const).map(k=><div key={k} className={s.tags}>{[...new Set(quizzes.map(r=>r[k]))].map(v=>v?<span key={v}>{k==='oct'?(es?'Octava ':'Octave ')+v:timbreName(v,es)} · {percent(quizzes.filter(r=>r[k]===v))}</span>:null)}</div>)}
      {quizzes.length>0&&<div>{es?'Evolución por fecha':'Progress by date'}<div className={s.tags}>{[...new Set(quizzes.map(q=>new Date(q.at).toLocaleDateString()))].slice(-10).map(day=><span key={day}>{day} · {percent(quizzes.filter(q=>new Date(q.at).toLocaleDateString()===day))}</span>)}</div></div>}
    </div>
  </details>
}
