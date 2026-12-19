'use client'
import {SkipForward} from 'lucide-react'
import {createContext,useContext,useRef,useState,type ComponentProps} from 'react'
import {Button} from '@/components/ui/button'
import {Dialog,DialogContent,DialogTitle,DialogDescription} from '@/components/ui/dialog'
import {useLearningMode} from '@/components/learning-mode/store'
import {Spider} from '@/components/solfeo-kids/spider'
import {useBookTranslation} from './use-book-translation'

// Navigation is supplied only inside ungraded practice, separately from completion.
export const PracticeSkipContext = createContext<(()=>void)|undefined>(undefined)

export function PracticeSkipButton({onSkip,close}:{onSkip?:()=>void;close?:()=>void}){
 const {es}=useBookTranslation()
 const skipExercise=useContext(PracticeSkipContext)
 const skip=onSkip??skipExercise
 if(!skip)return null
 return <Button type="button" variant="outline" onClick={()=>{close?.();skip()}}>
   <SkipForward aria-hidden="true"/>{es?'Pasar por alto':'Skip anyway'}
 </Button>
}

// A later successful round must not award credit for an earlier skipped round.
export function usePracticeRounds(nextRound:(()=>void)|undefined,onComplete:()=>void){
 const skipExercise=useContext(PracticeSkipContext)
 const skipped=useRef(false)
 const skip=nextRound?()=>{skipped.current=true;nextRound()}:skipExercise
 const advance=()=>{if(nextRound)nextRound();else if(skipped.current)skipExercise?.();else onComplete()}
 return {skip,advance}
}

// In a continuous sequence a skipped group moves the cursor, but its entries
// are neither performed nor eligible for playback or completion credit.
export function usePracticeSegments(position:number,next:number|undefined,move:(to:number)=>void,onComplete:()=>void){
 const skipExercise=useContext(PracticeSkipContext)
 const [omitted,setOmitted]=useState<ReadonlySet<number>>(()=>new Set())
 const skip=next===undefined?undefined:()=>{
   setOmitted(previous=>{
     const missing=new Set(previous)
     for(let i=position;i<next;i++)missing.add(i)
     return missing
   })
   move(next)
 }
 const finish=()=>{if(omitted.size)skipExercise?.();else onComplete()}
 return {skip,finish,omitted,performed:position-omitted.size,reset:()=>setOmitted(new Set())}
}

export function PracticeCompletionReminder({open,onOpenChange,detail,onSkip}:{onSkip?:()=>void;open:boolean;onOpenChange:(open:boolean)=>void;detail?:string}){
 const {es}=useBookTranslation(),kids=useLearningMode()==='kids'
 return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent>
 {kids&&<svg aria-hidden="true" className="mx-auto h-16 w-16" style={{filter:'drop-shadow(0 0 2px #fff)'}} viewBox="-30 -25 60 55"><Spider/></svg>}
 <DialogTitle>{es?'¡Todavía falta un poquito!':'A little more to practise!'}</DialogTitle>
 <DialogDescription>{es?'Completa toda la rutina para poder continuar.':'Complete the whole routine before continuing.'}{detail&&<span className="mt-3 block">{detail}</span>}</DialogDescription>
 <div className="flex flex-wrap justify-center gap-2">
 <Button type="button" onClick={()=>onOpenChange(false)}>{es?'Seguir practicando':'Keep practising'}</Button>
 <PracticeSkipButton onSkip={onSkip} close={()=>onOpenChange(false)}/>
 </div>
 </DialogContent></Dialog>
}
/** Incomplete completion actions explain the requirement instead of silently ignoring a click. */
export function PracticeCompletionButton({disabled,onClick,reminder,onSkip,...props}:ComponentProps<typeof Button>&{reminder?:string;onSkip?:()=>void}){
 const [open,setOpen]=useState(false)
 return <><Button {...props} onClick={event=>{if(disabled){setOpen(true);return}onClick?.(event)}}/><PracticeCompletionReminder open={open} onOpenChange={setOpen} detail={reminder} onSkip={onSkip}/></>
}
