'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useId, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { TREBLE_CLEF_PATH } from '@/components/solfeo/treble-clef-path'
import { Award, Check, ChevronDown, ChevronsLeft, ChevronsRight, Clock3, Drum, LockKeyhole, Play, Trophy, X } from 'lucide-react'
import type { LessonSidebarProps } from '@/components/class-viewer/lesson-viewer/lesson-sidebar'
import { useTranslation } from '@/components/language-provider'
import { LearningReport } from '@/components/learning-progress/report'
import { classHref, classState, moduleOverviewHref, type LessonSidebarClass } from '@/lib/courses/structure'
import { useLearningMode } from '@/components/learning-mode/store'
import { worldName } from '@/components/learning-mode/subjects'
import { Corcheita, Timbalito } from './illustrations/guides'
import { GoldStar } from './illustrations/garden'
import { WorldMedal } from './illustrations/world-medal'
import { SOLFEO_ID, SOLFEO_ROUTE, lessonNumberInOrder } from '@/lib/solfeo/hybrid'

export const moduleName = (title: string) => title.replace(/^(?:module|módulo)\s+\d+\s*[:·–-]\s*/i, '')
export const classNameOnly = (title: string) => title.replace(/^\d+\.\d+\s*[:·–-]\s*/, '')
function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map(s => s[0]).join('').toUpperCase()
}

export function ClassPath({ courseId, currentClassId, currentSectionId, sections, courseTitle, teacherName, teacherImageUrl,
  collapsed, onToggle, frame, hasAccess, trail }: LessonSidebarProps) {
  const { t, locale } = useTranslation()
  const kids = useLearningMode() === 'kids'
  const solfeo = courseId === SOLFEO_ID
  const sheet = frame === 'sheet'
  const selected = sections.find(s => s.classes.some(c => c.id === currentClassId))?.id ?? currentSectionId ?? sections[0]?.id
  const [expanded, setExpanded] = useState<string | undefined>(selected)
  const region = useId()
  const scroll = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const area = scroll.current
    const current = area?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!area || !current) return
    const bounds = area.getBoundingClientRect(), row = current.getBoundingClientRect()
    if (row.bottom > bounds.bottom || row.top < bounds.top) area.scrollTop += row.top - bounds.top - Math.max(12, bounds.height * .38)
  }, [collapsed, currentClassId, currentSectionId, kids])
  const closeSheet = (e: MouseEvent) => { if (sheet && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) onToggle() }
  const label = (key: string, params?: Record<string, number | string>) => t('courseFrame.' + key, params)
  const toggle = sheet ? label('closeMenu') : t('dashboard.classViewer.sidebar.' + (collapsed ? 'expandMenu' : 'collapseMenu'))
  const Fold = sheet ? X : collapsed ? ChevronsRight : ChevronsLeft
  const Guide = solfeo ? Corcheita : Timbalito
  const course = solfeo ? 'solfeo' : courseId.toLowerCase() === 'son-timbal' ? 'son' : 'percussion'
  const trailMode = kids && !collapsed

  function row(c: LessonSidebarClass, lessonIndex: number, moduleIndex: number) {
    const state = classState(c, currentClassId, hasAccess)
    const active = state === 'active', locked = !hasAccess && !c.isFree
    const exam = /^(?:final exam|examen final)\b/i.test(c.title)
    const lessonNumber = lessonNumberInOrder(c, lessonIndex)
    const n = moduleIndex + 1 + '.' + lessonNumber
    const done = !locked && c.totalItems > 0 && c.totalItems === c.completedItems
    const description = label(exam ? 'exam' : kids ? 'adventure' : 'class', { n: trailMode ? lessonNumber : n })
    const status = locked ? label('locked') : active ? label(kids ? 'kidsHere' : 'here') : done ? label(kids ? 'kidsDone' : 'done') : ''
    return <Link key={c.id} data-learning-lesson data-state={state} data-exam={exam} data-finished={done}
      data-current-location={active ? 'lesson' : undefined} aria-current={active ? 'page' : undefined}
      href={c.href ?? classHref(courseId, c.id)} onClick={closeSheet}
      aria-label={collapsed ? [description, c.title, status].filter(Boolean).join(' · ') : undefined}
      title={collapsed ? c.title : undefined} className="cp-row">
      <span className="cp-node" data-tone={trailMode ? lessonIndex % 7 : undefined} aria-hidden>
        {trailMode ? <>
          {exam ? <Trophy size={18} strokeWidth={2.4}/> : lessonNumber}
          {done && <GoldStar className="cp-star" width={21} height={21}/>}
          {locked && <span className="cp-lock"><LockKeyhole size={11}/></span>}
        </> : locked ? <LockKeyhole size={13}/> : active && !collapsed ? <Play size={11} fill="currentColor"/> :
          done && !active ? <Check size={14} strokeWidth={3}/> : exam ? <Award size={16}/> :
          collapsed || kids ? String(lessonNumber).padStart(collapsed ? 2 : 1, '0') : null}
      </span>
      {!collapsed && <span className="cp-copy">
        <span className="cp-title">{classNameOnly(c.title)}</span>
        <span className="cp-meta">{trailMode && active ? <b>{status}</b> : <>{description}{status && <> · <b>{status}</b></>}</>}</span>
        {active && trail && trail.done.length > 0 && <span className="cp-activity">
          <span className="cp-segments" aria-hidden>{trail.done.map((complete, i) =>
            <i key={i} data-mark={i === trail.index ? 'current' : complete ? 'done' : 'pending'}/>)}</span>
          {trail.label} · {label('of', { n: trail.index + 1, total: trail.done.length })}
        </span>}
      </span>}
      {!collapsed && active && kids && <Guide className="cp-guide" width={42} height={46}/>}
    </Link>
  }

  return <aside data-learning-sidebar data-path={frame} data-trail={trailMode || undefined} data-folded={collapsed} className="cp-menu">
    <div className="cp-head">
      <Link className="cp-tile" href={solfeo ? SOLFEO_ROUTE : '/dashboard/course/' + courseId} aria-label={courseTitle} onClick={closeSheet}>{solfeo ?
        <svg aria-hidden="true" width="10" height="30" viewBox="227 99 74 226" fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round">
          <path d={TREBLE_CLEF_PATH}/>
        </svg> : <Drum size={24} aria-hidden/>}
      </Link>
      {!collapsed && <div className="cp-copy">
        <strong>{courseTitle}</strong>
        <span className="cp-meta">{label(kids ? 'journey' : 'route')} · {label(sections.length === 1 ? 'oneModule' : 'modules', { n: sections.length })}</span>
      </div>}
      <button type="button" className="cf-icon" onClick={onToggle} aria-label={toggle} title={toggle}><Fold size={17}/></button>
    </div>
    <div ref={scroll} className="cp-scroll">
      {sections.map((section, i) => {
        const number = i + 1
        const open = expanded === section.id
        const empty = !section.classes.length
        const title = moduleName(section.title)
        const total = section.classes.length
        const complete = section.classes.filter(c => c.totalItems > 0 && c.completedItems === c.totalItems).length
        const destination = section.href ?? moduleOverviewHref(courseId, section.id)
        if (collapsed) return <div key={section.id} className="cp-group">
          {sections.length > 1 && <Link href={destination} title={section.title} aria-label={section.title}>M{number}</Link>}
          {empty ? <Clock3 aria-label={label('soon')} size={16}/> : section.classes.map((c,j) => row(c,j,i))}
        </div>
        const progress = total ? Math.round(100 * complete / total) : 0
        const moduleText = label('module', {n:number})
        return <div key={section.id}>
          {i > 0 && sections[i-1].id === expanded && <div className="cp-kicker cp-more">{label('moreModules')}</div>}
          <section className="cp-section" data-open={open} data-current-location={!open && selected === section.id ? 'module' : undefined}>
            <div className="cp-module">
              <Link onClick={closeSheet} href={destination} aria-current={section.id === currentSectionId && !currentClassId ? 'page' : undefined}>
                {kids ? <WorldMedal course={course} className="cp-medal" title={title} number={number} width={open ? 54 : 42}/> :
                <span className="cp-ring" style={{background: 'conic-gradient(var(--course-primary) ' + progress + '%,var(--course-line) 0)'}}>
                  <b>{number}</b>
                </span>}
                <span className="cp-copy">
                  {open && <span className="cp-kicker">{label('moduleOf',{n:number,total:sections.length})}</span>}
                  <strong>{kids ? worldName(section.title,i,locale === 'es') : title}</strong>
                  {kids && open && <span className="cp-meta">{title}</span>}
                  {(!open || empty) && <span className="cp-meta">{moduleText} · {empty ? label('soon') : label(kids ? (total === 1 ? 'oneAdventure' : 'adventureCount') : (total === 1 ? 'oneClass' : 'classes'),{n:total})}</span>}
                </span>
              </Link>
              <button type="button" aria-label={t('dashboard.classViewer.sidebar.toggleLessons',{title:section.title})}
                aria-expanded={open} aria-controls={region + i} className="cf-icon" onClick={() => setExpanded(open ? undefined : section.id)}>
                <ChevronDown size={15}/>
              </button>
            </div>
            <div id={region + i} hidden={!open}>
              {section.description && <details className="cp-description">
                <summary>{label('description')}</summary>
                <p>{section.description}</p>
              </details>}
              {!empty && <>
                <div className="cp-progress">
                  <span><i style={{width:progress+'%'}}/></span>
                  {label(kids ? (total === 1 ? 'oneAdventureDone' : 'adventuresDone') : 'classesDone',{n:complete,total})}
                </div>
                <div className="cp-rows">
                  <div className="cp-kicker">{label(kids ? 'adventures' : 'lessons')}</div>
                  {section.classes.map((c,j) => row(c,j,i))}
                </div>
              </>}
            </div>
          </section>
        </div>
      })}
    </div>
    <div className="cp-foot">
      {teacherName && <div className="cp-teacher" title={teacherName}>
        <span className="cp-avatar">{teacherImageUrl ? <Image unoptimized width={34} height={34} alt="" src={teacherImageUrl}/> : initials(teacherName)}</span>
        {!collapsed && <span className="cp-copy"><span className="cp-meta">{t('dashboard.classViewer.sidebar.taughtBy')}</span><strong>{teacherName}</strong></span>}
      </div>}
      {hasAccess && !collapsed && <LearningReport compact courseId={courseId} sections={sections}/>}
    </div>
  </aside>
}
