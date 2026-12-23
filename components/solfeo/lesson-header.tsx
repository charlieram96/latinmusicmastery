'use client'
import Link from 'next/link'
import {LayoutGrid} from 'lucide-react'
import {CourseSequenceHeader} from './course-sequence-navigation'
import {bookText} from '@/lib/solfeo/book-translation'
import { FrameHeader } from '@/components/course/frame-header'
import { useCourseNavigation } from '@/components/course/course-navigation'
import { createPortal } from 'react-dom'
import { SOLFEO_ROUTE } from '@/lib/solfeo/hybrid'
import type { ReactNode } from 'react'
import { LearningModeToggle } from '@/components/learning-mode-toggle'
import { ThemeToggle } from '@/components/theme-toggle'
import { LanguageToggle } from '@/components/language-toggle'
import { useTranslation } from '@/components/language-provider'

export interface LessonHeaderContext { earMap?:string; title: string; module: string; courseTitle?:string; editorLinks?: ReactNode }

/** Shared compact heading for local student lessons and authoring previews. */
export function LessonHeader({title,context,tabs,settings}:{title:string;context?:LessonHeaderContext;tabs:ReactNode;settings?:ReactNode}) {
 const {locale}=useTranslation(),es=locale==='es'
 const frame=useCourseNavigation()
 if(context?.earMap)settings=<><Link href={context.earMap} aria-label={es?'Mapa y talleres':'Map and workshops'} className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-orange-400 px-2 text-sm"><LayoutGrid size={16}/><span className="hidden md:inline">{es?'Mapa y talleres':'Map and workshops'}</span></Link>{settings}</>
 if(frame) return frame.header ? createPortal(
   <FrameHeader book title={bookText(context?.title??title,locale)} courseTitle={frame.title}
    courseHref={SOLFEO_ROUTE} moduleTitle={bookText(context?.module??'',locale)} moduleHref={frame.moduleHref}
    editorLinks={context?.editorLinks} settings={settings} tabs={tabs}/>, frame.header) : null
 return <header data-course-lesson-header className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b bg-background px-4 py-3" aria-label={es?'Cabecera de la clase':'Lesson header'}>
  <div className="min-w-0 flex-1 basis-60">
   <p className="text-xs text-muted-foreground">{context?.courseTitle??(es?'Solfeo Aplicado':'Applied Solfege')}{context?.module ? ` › ${bookText(context.module,locale)}` : ''}</p>
   <h1 className="font-heading text-base font-bold leading-snug">{bookText(context?.title??title,locale)}</h1>
  </div>
  <div className="flex items-center gap-1">
   <LearningModeToggle variant="icon"/><ThemeToggle/><LanguageToggle/>{settings}
   {context?.editorLinks&&<details className="relative"><summary className="cursor-pointer rounded-lg border px-3 py-2 text-xs font-semibold text-primary">{es?'Editor':'Editor'}</summary><nav aria-label={es?'Volver al editor':'Return to editor'} className="absolute right-0 z-40 mt-2 grid w-64 gap-3 rounded-xl border bg-background p-4 shadow-lg">{context.editorLinks}</nav></details>}
  </div>
  {tabs ? <div data-lesson-tabs className="basis-full min-w-0 [&>nav]:grid [&>nav]:w-full [&>nav]:grid-cols-3 sm:[&>nav]:grid-cols-none sm:[&>nav]:grid-flow-col sm:[&>nav]:auto-cols-fr [&>nav>button]:min-w-0 [&>nav>button]:whitespace-normal [&>nav>button]:h-auto [&>nav>button]:min-h-10">{tabs}</div>
    : <CourseSequenceHeader/>}
 </header>
}
