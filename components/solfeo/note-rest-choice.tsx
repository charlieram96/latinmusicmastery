'use client'
import traceLayout from './trace-layout.module.css'
import {useBookTranslation} from './use-book-translation'
export function NoteRestChoice({rest,onChange,label}:{rest:boolean;onChange:(rest:boolean)=>void;label:string}){
 const {es}=useBookTranslation()
 return <label className={traceLayout.choice}>{label}<select className="rounded-md border bg-background px-3 py-2" value={rest?'rest':'note'} onChange={e=>onChange(e.target.value==='rest')}><option value="note">{es?'Nota':'Note'}</option><option value="rest">{es?'Silencio equivalente':'Equivalent rest'}</option></select></label>
}
