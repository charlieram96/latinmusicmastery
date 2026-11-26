'use client'
import {useState,type ComponentProps} from 'react'
import {Button} from '@/components/ui/button'
import {Dialog,DialogContent,DialogTitle,DialogDescription} from '@/components/ui/dialog'
import {useLearningMode} from '@/components/learning-mode/store'
import {Spider} from '@/components/solfeo-kids/spider'
import {useBookTranslation} from './use-book-translation'

export function PracticeCompletionReminder({open,onOpenChange,detail}:{open:boolean;onOpenChange:(open:boolean)=>void;detail?:string}){
 const {es}=useBookTranslation(),kids=useLearningMode()==='kids'
 return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent>
 {kids&&<svg aria-hidden="true" className="mx-auto h-16 w-16" style={{filter:'drop-shadow(0 0 2px #fff)'}} viewBox="-30 -25 60 55"><Spider/></svg>}
 <DialogTitle>{es?'¡Todavía falta un poquito!':'A little more to practise!'}</DialogTitle>
 <DialogDescription>{es?'Completa toda la rutina para poder continuar.':'Complete the whole routine before continuing.'}{detail&&<span className="mt-3 block">{detail}</span>}</DialogDescription>
 <Button onClick={()=>onOpenChange(false)}>{es?'Seguir practicando':'Keep practising'}</Button>
 </DialogContent></Dialog>
}
/** Incomplete completion actions explain the requirement instead of silently ignoring a click. */
export function PracticeCompletionButton({disabled,onClick,reminder,...props}:ComponentProps<typeof Button>&{reminder?:string}){
 const [open,setOpen]=useState(false)
 return <><Button {...props} onClick={event=>{if(disabled){setOpen(true);return}onClick?.(event)}}/><PracticeCompletionReminder open={open} onOpenChange={setOpen} detail={reminder}/></>
}
