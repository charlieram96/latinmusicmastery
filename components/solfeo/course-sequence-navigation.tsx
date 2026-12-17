'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'
import { useCourseNavigation } from '@/components/course/course-navigation'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { useTranslation } from '@/components/language-provider'

const CourseHeaderDock = createContext<HTMLElement | null>(null)
const RegisterCourseHeaderDock = createContext<((node:HTMLDivElement|null)=>void)|undefined>(undefined)
export function CourseSequenceHeaderProvider({children}:{children:ReactNode}){
 const [dock,setDock]=useState<HTMLDivElement|null>(null)
 return <RegisterCourseHeaderDock.Provider value={setDock}><CourseHeaderDock.Provider value={dock}>{children}</CourseHeaderDock.Provider></RegisterCourseHeaderDock.Provider>
}
/** Fallback for headers without activity tabs. The footer owns destinations and actions. */
export function CourseSequenceHeader(){
 const register=useContext(RegisterCourseHeaderDock)
 return register?<div ref={register} data-course-header-sequence className="w-full min-w-0 shrink-0 border-t border-primary/25"/>:null
}

export const CourseNavigationDock = createContext<HTMLElement | null>(null)

type Destination = { title: string; activity?: string; href?: string; onClick?: () => void }
export const CourseSequenceContext = createContext<{previous?: Destination; current?: Destination; next?: Destination}>({})

/** Keep the activity number visible when a narrow footer truncates the title. */
function ActivityTitle({title}:{title:string}) {
 const numbered = /^([^·]+?)( \d+)( · .*)?$/.exec(title)
 if(!numbered)return <>{title}</>
 return <span className="cf-numbered">
  <span>{numbered[1]}</span><span>{numbered[2]}</span>{numbered[3]&&<span>{numbered[3]}</span>}
 </span>
}

/** Course order comes from the same ordered classes as the sidebar. */
export function CourseSequenceNavigation({activity,currentTitle,previousActivity,nextActivity,onCurrentClick}:{onCurrentClick?:()=>void;activity?:string;currentTitle?:string;previousActivity?:Destination;nextActivity?:Destination}) {
 const trail=useCourseNavigation()?.trail
 const dock=useContext(CourseNavigationDock),headerDock=useContext(CourseHeaderDock)
 const course=useContext(CourseSequenceContext)
 const {locale}=useTranslation(),es=locale==='es'
 const previous=previousActivity??course.previous,next=nextActivity??course.next
 const current=activity??course.current?.activity??currentTitle??course.current?.title??(es?'Lección':'Lesson')
 const item=(destination:Destination|undefined,label:string,forward=false)=>{
  const title=destination?.title??(forward?(es?'Fin del curso':'End of course'):(es?'Inicio del curso':'Start of course'))
  const content=<>{!forward&&<span aria-hidden="true">‹</span>}<span className="min-w-0 truncate"><ActivityTitle title={title}/></span>{forward&&<span aria-hidden="true">›</span>}</>
  const className=`flex min-h-10 min-w-0 items-center justify-center gap-2 rounded-md px-2 py-2 text-center text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${destination?'hover:text-primary':'opacity-50'}`
  const ariaLabel=`${label}: ${title}`
  return destination?.href?<Link className={className} aria-label={ariaLabel} title={title} href={destination.href}>{content}</Link>:<button type="button" className={className} aria-label={ariaLabel} title={title} disabled={!destination} onClick={destination?.onClick}>{content}</button>
 }
 const Current=onCurrentClick?'button':'div'
 const topNavigation=<nav data-course-sequence="header" aria-label={es?'Secuencia del curso superior':'Top course sequence'} className="grid w-full grid-cols-3 items-center gap-1 py-1 sm:gap-5">
  {item(previous,es?'Anterior':'Previous')}
  <Current onClick={onCurrentClick} aria-current="step" title={current} className="min-h-10 min-w-0 border-b-2 border-primary px-2 py-2 text-center text-xs font-semibold text-primary">{current}</Current>
  {item(next,es?'Siguiente':'Next',true)}
 </nav>
 const navigation=<div className="lmm-course-footer"><span className="lmm-course-brand" aria-hidden="true"><img src="/lmm-video-watermark.png" alt="" draggable={false}/></span><nav data-course-sequence aria-label={es?'Secuencia del curso':'Course sequence'} className="mx-auto grid w-full max-w-3xl grid-cols-3 items-center gap-2 bg-background px-3 py-2 sm:gap-5">
  {item(previous,es?'Anterior':'Previous')}
  <Current onClick={onCurrentClick} aria-label={es?`Volver al inicio: ${current}`:`Restart: ${current}`} aria-current="step" title={current} className="w-full max-w-60 min-w-0 justify-self-center truncate rounded-md bg-primary px-3 py-2 text-center text-xs font-semibold text-primary-foreground"><span className="cf-current"><ActivityTitle title={current}/></span>{trail&&<span className="cf-dots" aria-hidden>{trail.done.map((done,i)=><i key={i} data-mark={i===trail.index?'current':done?'done':'pending'}/>)}</span>}</Current>
  {item(next,es?'Siguiente':'Next',true)}
 </nav></div>
 return <>{headerDock&&createPortal(topNavigation,headerDock)}{dock ? createPortal(navigation,dock) : navigation}</>
}
