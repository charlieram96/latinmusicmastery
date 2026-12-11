'use client'
import {readingSingActivities} from '@/lib/solfeo/reading-sing-routines'
import {useEffect,useState,useRef} from 'react'
import {useTranslation} from '@/components/language-provider'
import {getSolfeoActivities,updateSolfeoActivities} from '@/app/actions/solfeo-activities'
import {metricUnitActivities,unitDirections} from '@/lib/solfeo/metric-unit-routines'
import {meterActivities} from '@/lib/solfeo/meter-workshop'
import {moduleOneActivities} from '@/lib/solfeo/module-one-admin'
import {noteNameRoutines} from '@/lib/solfeo/note-names-activities'
import {practiceTemplates,figureNames,figureNamesEn,type PracticeActivity} from '@/lib/solfeo/activity-catalog'
import {QuizMediaUpload} from './quiz-media-upload'
import {AuthoredPractice} from '@/components/solfeo/authored-practice'
import {Button} from '@/components/ui/button'
import {Input} from '@/components/ui/input'
import {Textarea} from '@/components/ui/textarea'
import {useItemSave} from './course-studio/item-save-context'
export function SolfeoPracticesEditor({classItemId}:{classItemId:string}){
 const {locale}=useTranslation(),es=locale==='es';const {setDirty,registerFlush}=useItemSave()
 const [items,setItems]=useState<PracticeActivity[]|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[saved,setSaved]=useState(false),[preview,setPreview]=useState<string|null>(null)
 useEffect(()=>{let active=true;getSolfeoActivities(classItemId).then(v=>{if(active)setItems(v)}).catch(e=>setError(String(e)));return()=>{active=false}},[classItemId])
 const change=(next:PracticeActivity[])=>{setItems(next);setSaved(false);setDirty('practices',true)}
 const patch=(id:string,p:Partial<PracticeActivity>)=>change(items!.map(a=>a.id===id?{...a,...p}:a))
 async function save(){if(!items)return;setBusy(true);setError('');try{await updateSolfeoActivities(classItemId,items!);setDirty('practices',false);setSaved(true)}catch(e){setError(String(e))}finally{setBusy(false)}}
 const saveRef=useRef(save);saveRef.current=save
 useEffect(()=>registerFlush(()=>{void saveRef.current()}),[registerFlush])
 if(!items)return <p role="status">{error|| (es?'Cargando rutinas…':'Loading routines…')}</p>
 return <div className="space-y-5"><h3 className="font-semibold">{es?'Rutinas de práctica · Plantillas musicales':'Practice routines · Musical templates'}</h3><p className="text-sm">{es?'Estas rutinas se comparten con el alumno en ambos mundos. Guarda antes de salir. Las preguntas evaluadas se editan en Quiz.':'These routines are shared with students in both worlds. Save before leaving. Edit assessed questions in Quiz.'}</p>
 {items.map((a,i)=><section key={a.id} className="space-y-3 rounded-xl border p-4"><div className="flex flex-wrap gap-2"><strong>{i+1}. {es?a.title_es:a.title}</strong><Button size="sm" variant="outline" disabled={i===0} onClick={()=>{const next=[...items];[next[i-1],next[i]]=[next[i],next[i-1]];change(next)}}>↑</Button><Button size="sm" variant="outline" disabled={i===items.length-1} onClick={()=>{const next=[...items];[next[i+1],next[i]]=[next[i],next[i+1]];change(next)}}>↓</Button><Button size="sm" variant="outline" onClick={()=>change(items.filter(v=>v.id!==a.id))}>{es?'Eliminar':'Remove'}</Button></div>
 <label className="grid gap-1">{es?'Plantilla':'Template'}<select className="rounded border bg-background p-2" value={a.template} onChange={e=>patch(a.id,{template:e.target.value,routine:0,sequence:undefined,notes:undefined,meter:undefined,measures:undefined,meterMode:undefined})}>{practiceTemplates.map(t=><option key={t[0]} value={t[0]}>{t[es?1:2]}</option>)}</select></label>
 {(['title','title_es','instruction','instruction_es'] as const).map(f=><label className="grid gap-1 text-sm" key={f}>{f==='title'?'Title · English':f==='title_es'?'Título · Español':f==='instruction'?'Instructions · English':'Instrucciones · Español'}<Textarea value={a[f]} onChange={e=>patch(a.id,{[f]:e.target.value})}/></label>)}
 <label className="grid gap-1 text-sm">{es?'Modelo de la plantilla':'Template model'}<select className="rounded border bg-background p-2" value={a.routine} onChange={e=>patch(a.id,{routine:Number(e.target.value),...(a.template==='meter'?{meter:undefined,measures:undefined,meterMode:undefined}:{}),...(a.template==='note-names'?{notes:[...noteNameRoutines[Number(e.target.value)].notes]}:{})})}>{Array.from({length:({'reading-sing':4,staff:1,'note-names':4,clef:3,ledger:3,rhythm:5,duration:4,trace:9,meter:9,'metric-units':8,'metric-unit-pair':4}[a.template]??1)},(_,n)=><option key={n} value={n}>{a.template==='reading-sing'?readingSingActivities()[n][es?'title_es':'title']:a.template==='metric-unit-pair'?`${unitDirections[n*2][es?0:1]} · ${unitDirections[n*2+1][es?0:1]}`:a.template==='metric-units'?unitDirections[n][es?0:1]:a.template==='meter'?meterActivities()[n][es?'title_es':'title']:a.template==='trace'?(es?figureNames[n]:figureNamesEn[n]):(moduleOneActivities(({'note-names':1,staff:2,clef:3,ledger:4,rhythm:5,duration:6} as Record<string,number>)[a.template])[n]?.[es?'title_es':'title']??String(n+1))}</option>)}</select></label>
 {a.template==='meter'&&a.routine!==8&&<div className="flex flex-wrap gap-3"><label>{es?'Numerador ':'Top number '}<input type="number" min={2} max={6} value={a.meter?.[0]??meterActivities()[a.routine].meter![0]} onChange={e=>patch(a.id,{meter:[Number(e.target.value),a.meter?.[1]??meterActivities()[a.routine].meter![1]]})}/></label><label>{es?'Denominador ':'Bottom number '}<select value={a.meter?.[1]??meterActivities()[a.routine].meter![1]} onChange={e=>patch(a.id,{meter:[a.meter?.[0]??meterActivities()[a.routine].meter![0],Number(e.target.value)]})}>{[1,2,4,8].map(n=><option key={n}>{n}</option>)}</select></label><label>{es?'Compases ':'Measures '}<input type="number" min={1} max={8} value={a.measures??meterActivities()[a.routine].measures} onChange={e=>patch(a.id,{measures:Number(e.target.value)})}/></label></div>}
 {a.template==='trace'&&<label className="flex items-center gap-2"><input type="checkbox" checked={!!a.rest} onChange={e=>patch(a.id,{rest:e.target.checked})}/>{es?'Silencio correspondiente':'Corresponding rest'}</label>}
 {a.template==='note-names'&&<label className="grid gap-1">{es?'Notas con octava, separadas por espacios':'Notes with octave, separated by spaces'}<Input defaultValue={a.notes?.join(' ')} onBlur={e=>patch(a.id,{notes:e.target.value.trim()?e.target.value.trim().split(/\s+/):undefined})}/></label>}
 {(['audio_url','image_url'] as const).map(f=><label className="grid gap-1 text-sm" key={f}>{f==='audio_url'?(es?'Audio (URL MP3/WAV)':'Audio (MP3/WAV URL)'):(es?'Imagen (URL)':'Image (URL)')}<Input value={a[f]??''} onChange={e=>patch(a.id,{[f]:e.target.value})}/><QuizMediaUpload kind={f==='audio_url'?'audio':'image'} slug={`${classItemId}-q-${a.id}-${f}`} value={a[f]??''} onChange={url=>patch(a.id,{[f]:url})}/></label>)}
 <Button variant="outline" onClick={()=>setPreview(preview===a.id?null:a.id)}>{es?'Vista previa interactiva':'Interactive preview'}</Button>{preview===a.id&&<AuthoredPractice key={JSON.stringify(a)} activity={a} onComplete={()=>setPreview(null)}/>}</section>)}
 <Button variant="outline" onClick={()=>change([...items,{id:crypto.randomUUID(),template:'trace',routine:3,title:'Trace an eighth note',title_es:'Traza una corchea',instruction:'Follow the guide with your mouse or finger.',instruction_es:'Sigue la guía con el mouse o el dedo.'}])}>{es?'Añadir rutina desde plantilla':'Add template routine'}</Button>{' '}<Button disabled={busy} onClick={()=>void save()}>{busy?(es?'Guardando…':'Saving…'):(es?'Guardar rutinas':'Save routines')}</Button><p role="status">{error||(saved?(es?'Rutinas guardadas.':'Routines saved.'):'')}</p>
 </div>
}
