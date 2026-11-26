'use client'
import {meterDrawingQuestion} from '@/lib/solfeo/meter-workshop'
import {useTranslation} from '@/components/language-provider'
import {figureNames,figureNamesEn,traceQuestion} from '@/lib/solfeo/activity-catalog'
import type {QuizQuestion} from '@/types/modules'
export function MusicTraceTemplatePicker({onPatch}:{onPatch:(p:Partial<QuizQuestion>)=>void}){
 const {locale}=useTranslation(),es=locale==='es'
 return <label className="grid gap-2 text-sm font-medium">{es?'Plantilla de trazado musical':'Musical tracing template'}<select className="rounded-md border bg-background p-2" value="" onChange={e=>{
 if(e.target.value==='staff')onPatch({question_type:'text_answer',question:'Draw a staff with five lines.',question_es:'Dibuja un pentagrama de cinco líneas.',options:{presentation:'staff-drawing',answerLabel:'Five staff lines'},options_es:{answerLabel:'Cinco líneas del pentagrama'},correct_answer:'5',explanation:'A staff has five parallel lines.',explanation_es:'El pentagrama tiene cinco líneas paralelas.'})
 else if(e.target.value.startsWith('meter-')){const {id,class_item_id,order_index,...template}=meterDrawingQuestion(e.target.value.slice(6) as 'barline'|'signature'|'conduct');onPatch(template)}
 else {const [kind,n]=e.target.value.split(':');onPatch(traceQuestion(Number(n),kind==='rest'))}
 }}><option value="" disabled>{es?'Selecciona una plantilla…':'Select a template…'}</option><option value="staff">{es?'Pentagrama: cinco líneas':'Staff: five lines'}</option>{(['barline','signature','conduct'] as const).map((mode,i)=><option key={mode} value={'meter-'+mode}>{(es?['Doble barra final','Cifra de compás','Marcación del compás']:['Final barline','Time signature','Conducting pattern'])[i]}</option>)}{[false,true].flatMap(rest=>figureNames.map((name,i)=><option key={`${rest}-${i}`} value={`${rest?'rest':'note'}:${i}`}>{rest?(es?'Silencio de ':'Rest: '):''}{es?name:figureNamesEn[i]}</option>))}</select><small className="font-normal text-muted-foreground">{es?'Carga la guía, las instrucciones bilingües y los trazos de la respuesta correcta.':'Loads the guide, bilingual instructions and correct answer strokes.'}</small></label>
}
