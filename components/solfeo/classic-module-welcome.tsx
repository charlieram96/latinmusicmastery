'use client'

import Link from 'next/link'
import {ArrowRight} from 'lucide-react'
import {ModuleChapterArt,moduleChapter} from './module-chapter-art'
import s from './classic-module-welcome.module.css'
import { useTranslation } from '@/components/language-provider'
import { Button } from '@/components/ui/button'
import { LessonHeader, type LessonHeaderContext } from './lesson-header'
import { CourseSequenceNavigation } from './course-sequence-navigation'
import { ManualBookPage, moduleOneLessons } from './manual-book-page'
import { bookText } from '@/lib/solfeo/book-translation'
import { VideoWatermark } from '@/components/playsense-studio/shared/video-watermark'

/** A module landing page is distinct from its first teaching activity. */
export function ClassicModuleWelcome({ moduleNumber, startHref, lessons, headerContext }: {
  moduleNumber: number; startHref: string; lessons: string[]; headerContext: LessonHeaderContext
}) {
  const { locale } = useTranslation(), es = locale === 'es'
  const title = bookText(headerContext.module, locale)
  return <div className="space-y-5">
    <LessonHeader title={title} context={{ ...headerContext, title }} tabs={null}/>
    <div className="space-y-6 px-3 pb-6 md:px-6">
      {moduleNumber === 1 && <div className="relative overflow-hidden rounded-xl">
        <ManualBookPage page={moduleOneLessons[0].pages[0]} settings={{bpm:100,volume:.5}}/>
        <VideoWatermark staticStage/>
      </div>}
      <section className={s.chapter}>
        <div className={s.hero}>
          <div className={s.copy}>
            <div className={s.eyebrow}>{es?'SOLFEO APLICADO · CAPÍTULO':'APPLIED SOLFEGE · CHAPTER'} {String(moduleNumber).padStart(2,'0')}</div>
            <h2>{title}</h2>
            <p>{es?moduleChapter(moduleNumber).es:moduleChapter(moduleNumber).en}</p>
            <Button asChild className={s.start}><Link href={startHref}><span>{es?'Comenzar este módulo':'Begin this module'}<small>{bookText(lessons[0],locale)}</small></span><ArrowRight size={18} aria-hidden="true"/></Link></Button>
            <div className={s.journey} aria-label={es?`Módulo ${moduleNumber} de 12`:`Module ${moduleNumber} of 12`}>{Array.from({length:12},(_,i)=><span key={i} data-current={i+1===moduleNumber}/>)}</div>
          </div>
          <ModuleChapterArt number={moduleNumber}/>
        </div>
        <div className={s.syllabus}>
          <div className={s.syllabusHeader}><h3>{es?'El recorrido de este módulo':'This module’s journey'}</h3><span>{lessons.length} {es?'clases':'lessons'}</span></div>
          <ol className={s.lessons}>{lessons.map((lesson,i)=><li key={i}><span className={s.lessonNumber} aria-hidden="true">{String(i+1).padStart(2,'0')}</span><span>{bookText(lesson,locale)}</span></li>)}</ol>
        </div>
      </section>
      {moduleNumber===1 && <details className="rounded-xl border p-5">
        <summary className="cursor-pointer font-semibold">{es?'Presentación del manual y método de estudio':'Manual introduction and study method'}</summary>
        {moduleOneLessons[0].pages.slice(1,3).map((page,i)=><ManualBookPage key={i} page={page} settings={{bpm:100,volume:.5}}/>)}
      </details>}
    </div>
    <CourseSequenceNavigation activity={es?'Presentación del módulo':'Module overview'} nextActivity={{title:bookText(lessons[0],locale),href:startHref}}/>
  </div>
}
