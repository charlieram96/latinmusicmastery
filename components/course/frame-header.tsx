'use client'

import { IllustratedReader, useReaderPanel } from '@/components/course/illustrated-reader'

import Link from 'next/link'
import { useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Ellipsis, ListMusic, Music2, Pencil, Rainbow, X } from 'lucide-react'
import { useTranslation } from '@/components/language-provider'
import { useLearningMode, setLearningMode } from '@/components/learning-mode/store'
import { ThemeToggle } from '@/components/theme-toggle'
import { LanguageToggle } from '@/components/language-toggle'
import { StudentFullscreenSlot } from '@/components/dashboard/dashboard-layout-client'
import { useCourseNavigation } from './course-navigation'
import { classNameOnly, moduleName } from './class-path'

export function FrameHeader({ title, courseTitle, courseHref, moduleTitle, moduleHref, children, editorLinks, settings, tabs, book = false }: {
  title: string; courseTitle: string; courseHref: string; moduleTitle: string; moduleHref?: string
  children?: ReactNode; editorLinks?: ReactNode; settings?: ReactNode; tabs?: ReactNode; book?: boolean
}) {
  const { t } = useTranslation()
  const world = useContext(IllustratedReader)
  const editorPanel = useReaderPanel('editor')
  const morePanel = useReaderPanel('more')
  const current = useCourseNavigation()
  const mode = useLearningMode()
  const [open, setOpen] = useState(false)
  const more = useRef<HTMLButtonElement>(null)
  const controls = useRef<HTMLDivElement>(null)
  const toolsId = useId()
  const name = current?.number ? classNameOnly(title) : title
  const crumb = current?.moduleNumber ? t('courseFrame.module', { n:current.moduleNumber }) + ' · ' + moduleName(moduleTitle) : moduleTitle
  useEffect(() => {
    if (!open) return
    const key = (e:KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented && !(e.target as Element).closest?.('[data-course-tool]')) { setOpen(false); more.current?.focus() }
    }
    const outside = (e:PointerEvent) => {
      const target = e.target as Element
      if (!controls.current?.contains(target) && !more.current?.contains(target) && !target.closest('[role=menu], [data-course-tool]')) setOpen(false)
    }
    document.addEventListener('keydown', key)
    document.addEventListener('pointerdown', outside)
    return () => { document.removeEventListener('keydown', key); document.removeEventListener('pointerdown', outside) }
  }, [open])
  return <header className="cf-header" data-reader-world={world} data-lesson-top-bar={!book || undefined} data-course-lesson-header={book || undefined}>
    <div className="cf-heading">
      {current && <button type="button" className="cf-icon cf-list" onClick={current.open} aria-label={t('courseFrame.menu')}><ListMusic size={20}/></button>}
      <div className="cf-heading-copy">
        <nav aria-label={t('dashboard.classViewer.lessonMode.crumbLabel')} className="cf-crumb">
          <Link href={courseHref} title={courseTitle}>{courseTitle}</Link><span aria-hidden>/</span>
          {moduleHref ? <Link href={moduleHref} title={crumb}>{crumb}</Link> : <span>{crumb}</span>}
        </nav>
        <div className="cf-class">
          {current?.number && <span className="cf-number">{current.number}</span>}
          <h1 title={name}>{name}</h1>
        </div>
      </div>
      <div data-pitch-slot/>
      <button type="button" className="cf-icon cf-more" ref={more} aria-controls={toolsId} aria-expanded={open}
        aria-label={t('courseFrame.options')} onClick={() => setOpen(v => !v)}><Ellipsis size={21}/></button>
      <div id={toolsId} ref={controls} className="cf-tools" data-open={open} {...(open ? morePanel : undefined)}>
        <div className="cf-world" role="group" aria-label={t('courseFrame.world')}>
          <button type="button" aria-pressed={mode === 'classic'} onClick={() => setLearningMode('classic')}><Music2 size={15}/>{t('courseFrame.classic')}</button>
          <button type="button" aria-pressed={mode === 'kids'} onClick={() => setLearningMode('kids')}><Rainbow size={15}/>{t('courseFrame.kids')}</button>
        </div>
        {(current || book) && <div className="cf-prefs"><LanguageToggle/><ThemeToggle/></div>}
        {current?.tools}
        {children}
        <StudentFullscreenSlot/>
        {settings}
        {editorLinks && <details className="cf-editor">
          <summary><Pencil size={14}/>{t('courseFrame.editor')}</summary>
          <nav {...editorPanel} aria-label={t('courseFrame.editor')}>{editorLinks}</nav>
        </details>}
        <Link href={courseHref} data-close-lesson className="cf-icon cf-close" aria-label={t('dashboard.classViewer.lessonMode.closeLesson')}
          title={t('dashboard.classViewer.lessonMode.closeLesson')}><X size={17}/></Link>
      </div>
    </div>
    {tabs && <div data-lesson-tabs className="cf-tabs">{tabs}</div>}
  </header>
}
