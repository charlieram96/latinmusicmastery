'use client'

import { LessonNarration } from '@/components/lesson-narration/lesson-narration'
import Link from 'next/link'
import {ArrowRight} from 'lucide-react'
import {ModuleChapterArt,moduleChapter} from './module-chapter-art'
import s from './classic-module-welcome.module.css'
import { useTranslation } from '@/components/language-provider'
import { Button } from '@/components/ui/button'
import { LessonHeader, type LessonHeaderContext } from './lesson-header'
import { CourseSequenceNavigation } from './course-sequence-navigation'
import { ManualBookPage, type ManualPage } from './manual-book-page'
import { bookText } from '@/lib/solfeo/book-translation'
import { VideoWatermark } from '@/components/playsense-studio/shared/video-watermark'

/** A module landing page is distinct from its first teaching activity. */
export function ClassicModuleWelcome({ moduleNumber, displayModule=moduleNumber, classicCount=10, startHref, lessons, introduction, headerContext }: {
  introduction?: ManualPage[]; moduleNumber: number; displayModule?:number; classicCount?:number; startHref: string; lessons: string[]; headerContext: LessonHeaderContext
}) {
  const { locale } = useTranslation(), es = locale === 'es'
  const title = bookText(headerContext.module, locale)
  return <div className="space-y-5">
    <LessonHeader title={title} context={{ ...headerContext, title }} tabs={null}/>
    <div className="space-y-6 px-3 pb-6 md:px-6" data-narration-scope>
      <section className={s.chapter}>
        <div className={s.hero}>
          <div className={s.copy}>
            <div className={s.eyebrow}>{es?'SOLFEO APLICADO · CAPÍTULO':'APPLIED SOLFEGE · CHAPTER'} {String(displayModule).padStart(2,'0')}</div>
            <h2>{title}</h2>
            <div className="mb-3"><LessonNarration resetKey={moduleNumber} language={locale}/></div>
            {moduleNumber === 1 ? <div className={s.welcome}>
              <p>{es ? '¡Te damos la bienvenida a Solfeo Aplicado! Aquí aprenderás a leer y escribir música relacionando lo que ves en la partitura con lo que escuchas y cantas.' : 'Welcome to Applied Solfege! You’ll learn to read and write music by connecting what you see on the page with what you hear and sing.'}</p>
              <p>{es ? 'Primero conocerás los nombres de las notas y su lugar en el pentagrama. Después marcarás el pulso, leerás ritmos y entonarás intervalos y escalas. Con estas herramientas podrás analizar cómo se construye una melodía y cantarla con mayor seguridad. Para empezar, descubre de dónde vienen los nombres de las notas.' : 'First, you’ll learn the note names and where to find them on the staff. Then you’ll keep the beat, read rhythms and sing intervals and scales. These skills will help you understand how a melody is built and sing it with confidence. To begin, discover where the note names come from.'}</p>
            </div> : <p>{es?moduleChapter(moduleNumber).es:moduleChapter(moduleNumber).en}</p>}
            <Button asChild className={s.start}><Link href={startHref}><span>{es?'Comenzar este módulo':'Begin this module'}<small>{bookText(lessons[0],locale)}</small></span><ArrowRight size={18} aria-hidden="true"/></Link></Button>
            <div className={s.journey} aria-label={es?`Módulo ${displayModule} de ${classicCount}`:`Module ${displayModule} of ${classicCount}`}>{Array.from({length:classicCount},(_,i)=><span key={i} data-current={i+1===displayModule}/>)}</div>
          </div>
          <ModuleChapterArt number={moduleNumber}/>
        </div>
        <div className={s.syllabus}>
          <div className={s.syllabusHeader}><h3>{es?'El recorrido de este módulo':'This module’s journey'}</h3><span>{lessons.length} {es?'clases':'lessons'}</span></div>
          <ol className={s.lessons}>{lessons.map((lesson,i)=><li key={i}><span className={s.lessonNumber} aria-hidden="true">{String(i+1).padStart(2,'0')}</span><span>{bookText(lesson,locale)}</span></li>)}</ol>
        </div>
      </section>
      {moduleNumber===1 && introduction?.length && <details className="rounded-xl border p-5">
        <summary className="cursor-pointer font-semibold">{es?'Presentación del manual y método de estudio':'Manual introduction and study method'}</summary>
        <div className="relative mt-4 overflow-hidden rounded-xl">
          <ManualBookPage page={introduction[0]} settings={{bpm:100,volume:.5}}/>
          <VideoWatermark staticStage/>
        </div>
        {introduction.slice(1,3).map((page,i)=><ManualBookPage key={i} page={page} settings={{bpm:100,volume:.5}}/>)}
      </details>}
    </div>
    <CourseSequenceNavigation activity={es?'Presentación del módulo':'Module overview'} nextActivity={{title:bookText(lessons[0],locale),href:startHref}}/>
  </div>
}
