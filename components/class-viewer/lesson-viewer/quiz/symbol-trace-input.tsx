'use client'
import {SymbolTraceCard} from '@/components/solfeo/symbol-trace-practice'
import {symbolModel} from '@/lib/solfeo/symbol-tracing'
import {useTranslation} from '@/components/language-provider'
import type {QuestionInputProps} from './input-props'
export function SymbolTraceInput({question,answer,isGraded,onChange}:QuestionInputProps){
 const {locale}=useTranslation(),es=locale==='es';const id=(question.options as {symbol?:string}).symbol??'turn'
 if(isGraded)return <p>{answer===`traced:${id}`?(es?'Modelo trazado completamente.':'Model traced completely.'):(es?'El trazado quedó incompleto.':'The tracing was incomplete.')}</p>
 return <SymbolTraceCard model={symbolModel(id)} onDone={()=>onChange(`traced:${id}`)} onReset={()=>onChange('')}/>
}
