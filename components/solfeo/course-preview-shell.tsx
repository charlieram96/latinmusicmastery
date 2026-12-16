'use client'
import { LessonNarration } from '@/components/lesson-narration/lesson-narration'
import { CourseSearch } from './course-search'
import { useJournal } from '@/components/learning-progress/session'
import { CourseNavigation } from '@/components/course/course-navigation'
import { ControlToggle } from '@/components/course/control-toggle'
import { projectSolfeo } from '@/lib/courses/learning-progress'
import { SOLFEO_ID, solfeoPresentation } from '@/lib/solfeo/hybrid'
import { CourseSequenceHeaderProvider, CourseNavigationDock, CourseSequenceContext } from './course-sequence-navigation'
import { useLearningMode } from '@/components/learning-mode/store'
import { useId, useState, useRef, useLayoutEffect, type ReactNode, type MouseEvent } from 'react'
import type { LessonSidebarSection } from '@/components/class-viewer/lesson-viewer/lesson-sidebar'
import { useTranslation } from '@/components/language-provider'

export function CoursePreviewShell({sections:source,classId,sectionId,children,courseId='12468ffa-f23f-4e89-b2a2-ac28ffec3540',courseTitle,courseImageUrl='/local-course-assets/solfeo-aplicado-cover.png'}:{courseId?:string;courseTitle?:string;courseImageUrl?:string;sections:LessonSidebarSection[];classId:string|null;sectionId:string;children:ReactNode}) {
 const {records,enabled}=useJournal()
 const sections=enabled&&courseId===SOLFEO_ID?projectSolfeo(source,records):source
 const readingArea=useRef<HTMLDivElement>(null)
 const shell=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{
  const element=shell.current;if(!element)return
  const fit=()=>element.style.height=`calc(100dvh - ${Math.max(0,element.getBoundingClientRect().top)}px)`
  fit();window.addEventListener('resize',fit)
  const observer=new ResizeObserver(fit);if(element.parentElement)observer.observe(element.parentElement)
  return()=>{window.removeEventListener('resize',fit);observer.disconnect()}
 },[])
 const ordered=sections.flatMap(section=>section.classes)
 const currentIndex=ordered.findIndex(item=>item.id===classId)
 const sequence=currentIndex<0?{}:{previous:ordered[currentIndex-1],current:ordered[currentIndex],next:ordered[currentIndex+1]}
 const kids = useLearningMode() === 'kids'

 const [introVisit,setIntroVisit]=useState(0)
 const restartDestination=(event:MouseEvent<HTMLDivElement>)=>{
  if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
  const anchor=(event.target as Element).closest('a')
  const destination=classId?ordered.find(item=>item.id===classId):sections.find(item=>item.id===sectionId)
  if(!anchor||!destination?.href||anchor.target==='_blank'||anchor.hasAttribute('download'))return
  const target=new URL(anchor.href,window.location.href)
  // Returning to a deep link after an in-place tab change otherwise leaves the other tab mounted.
  const sameBookmark=target.href===window.location.href&&target.searchParams.has('activity')
  if(sameBookmark||target.href===new URL(destination.href,window.location.href).href){
   setIntroVisit(n=>n+1)
   event.currentTarget.querySelector('[data-course-scroll]')?.scrollTo({top:0,behavior:'instant'})
  }
 }
 const [dock,setDock]=useState<HTMLDivElement|null>(null)
 const [collapsed,setCollapsed]=useState(false)
 const {locale}=useTranslation(); const es=locale==='es'
 if(courseId===SOLFEO_ID||courseId==='solfeo-infantil-aplicado'){const cover=solfeoPresentation(kids,es);courseTitle=cover.title;courseImageUrl=cover.thumbnailUrl}
 const [header,setHeader]=useState<HTMLDivElement|null>(null)
 const [hideBar,setHideBar]=useState(false)
 const controlsId=useId()
 return <CourseSequenceHeaderProvider><div data-course-frame data-course-layout="book" data-navigation-collapsed={collapsed} data-controls-hidden={hideBar}
  ref={shell} onClickCapture={restartDestination}>
  <CourseNavigation header={header} menu={{courseId,currentClassId:classId,currentSectionId:sectionId,sections,
    courseTitle:courseTitle??(es?'Solfeo Aplicado':'Applied Solfege'),courseImageUrl,teacherName:'Raffy Pérez',
    hasAccess:true,collapsed,onToggle:()=>setCollapsed(!collapsed)}}>
    <CourseNavigationDock.Provider value={dock}>
      <div className="cf-book">
        <div className="cf-book-header">
          {(courseId===SOLFEO_ID||courseId==='solfeo-infantil-aplicado')&&<CourseSearch es={es} sections={sections}/>}
          <div ref={setHeader}/>
        </div>
        <div data-course-scroll id={controlsId} className="group/reading">
          <div className="mx-4 my-2 group-has-[[data-reading-area]_[data-narration-state]]/reading:hidden">
            <LessonNarration target={readingArea} resetKey={JSON.stringify([sectionId,classId,introVisit,kids])} language={locale}/>
          </div>
          <div ref={readingArea} data-reading-area>
          <CourseSequenceContext.Provider key={sectionId+':'+introVisit} value={sequence}>{children}</CourseSequenceContext.Provider>
          </div>
        </div>
        <div className="cf-footer">
          <div ref={setDock} data-course-navigation-dock/>
          {classId&&<ControlToggle hidden={hideBar} controls={controlsId} onClick={()=>setHideBar(value=>!value)}/>}
        </div>
      </div>
    </CourseNavigationDock.Provider>
  </CourseNavigation>
 </div></CourseSequenceHeaderProvider>
}
