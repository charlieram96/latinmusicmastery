'use client'
import {Button} from '@/components/ui/button'
import {useTranslation} from '@/components/language-provider'
import type {QuestionInputProps} from './input-props'
export function AccidentalPlacementInput({answer,isGraded,onChange,question}:QuestionInputProps){
 const {locale}=useTranslation();const es=locale==='es';const name=(question.options as {noteName?:string}).noteName??'Do'
 return <div className="space-y-4"><div className="flex justify-center"><Button variant="outline" disabled={isGraded} className="h-20 min-w-40 text-3xl" aria-label={es?'Alteración de la segunda nota':'Second note accidental'} onClick={()=>onChange(answer?'':'#')}>{name} {answer==='#'?'♯':answer==='b'?'♭':answer==='n'?'♮':'□'}</Button></div><p className="text-center">{es?'Toca una alteración para colocarla junto a la segunda nota.':'Choose an accidental to place beside the second note.'}</p><div className="flex justify-center gap-3">{[['#','♯',es?'Sostenido':'Sharp'],['b','♭',es?'Bemol':'Flat'],['n','♮',es?'Becuadro':'Natural']].map(([value,symbol,label])=><Button key={value} disabled={isGraded} aria-pressed={answer===value} variant={answer===value?'default':'outline'} onClick={()=>onChange(value)}>{symbol} {label}</Button>)}</div></div>
}
