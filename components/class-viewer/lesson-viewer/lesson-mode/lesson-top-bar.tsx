'use client'

import { ActivityStrip, KindIcon } from '@/components/course/activity-strip'
import { FrameHeader } from '@/components/course/frame-header'
import Link, { useLinkStatus } from 'next/link'
import { Loader2, MessageSquareText } from 'lucide-react'
import { useTranslation } from '@/components/language-provider'
import { HeaderStreakClient } from '@/components/dashboard/header-streak'
import type { CompletionStatus } from '@/lib/courses/lesson-completion'
import { partLabels, partProgress } from '@/lib/courses/lesson-parts'

export interface TopBarPart { id: string; title: string; item_type: string }


function PartNavigationStatus() {
  const { pending } = useLinkStatus()
  const { locale } = useTranslation()
  return pending ? <span role="status" aria-label={locale === 'es' ? 'Abriendo actividad' : 'Opening activity'}><Loader2 aria-hidden className="h-4 w-4 animate-spin text-primary" /></span> : null
}

export function LessonTopBar({ courseTitle, courseHref, moduleTitle, moduleHref, title, parts, activeIndex, completedItemIds,
  activeStatus, courseId, classId, streak, commentCount = 0, onOpenDrawer }: {
  courseTitle: string
  courseHref: string
  moduleTitle: string
  moduleHref: string
  title: string
  parts: TopBarPart[]
  activeIndex: number
  completedItemIds: string[]
  /** Save state of the active part this visit, for its underline. */
  activeStatus?: CompletionStatus
  courseId: string
  classId: string
  commentCount?: number
  streak: number
  onOpenDrawer: () => void
}) {
  const { t } = useTranslation()
  const labels = partLabels(parts, t)
  const multipleQuizzes = parts.filter(part => part.item_type === 'QUIZ').length > 1
  const multipleVideos = parts.filter(part => part.item_type === 'VIDEO').length > 1
  const tabs = parts.length ? <ActivityStrip label={t('dashboard.classViewer.lessonMode.partsLabel')} count={parts.length} active={parts[activeIndex]?.id ?? activeIndex}>
    {parts.map((part, i) => {
      const done = completedItemIds.includes(part.id)
      const active = i === activeIndex
      const state = done ? 'done' : active ? 'active' : 'todo'
      const pct = partProgress(state, active ? activeStatus : undefined)
      const subtitle = part.item_type === 'EXERCISE' || (multipleVideos && part.item_type === 'VIDEO')
        || (multipleQuizzes && part.item_type === 'QUIZ')
      return <Link key={part.id} aria-current={active ? 'step' : undefined} data-part-state={state} title={part.title}
        href={`/dashboard/course/${courseId}/class/${classId}?itemId=${encodeURIComponent(part.id)}`}>
        <span className="cf-tab-name">
          <KindIcon kind={part.item_type} done={done}/><PartNavigationStatus/>
          {labels[i]}
        </span>
        {subtitle && <span className="cf-tab-sub">{part.title}</span>}
        {done && <span className="sr-only">{t('dashboard.classViewer.lessonMode.partDone')}</span>}
        {active && <span data-active-tab-check className="cf-tab-indicator" aria-hidden/>}
        <span data-part-progress aria-hidden><i style={{width:pct+'%'}}/></span>
      </Link>
    })}
  </ActivityStrip> : null
  return <FrameHeader title={title} courseTitle={courseTitle} courseHref={courseHref} moduleTitle={moduleTitle} moduleHref={moduleHref} tabs={tabs}>
    <span data-streak><HeaderStreakClient streak={streak}/></span>
    <button type="button" data-open-drawer onClick={onOpenDrawer} className="cf-icon cf-comments"
      aria-label={t('dashboard.classViewer.lessonMode.aboutAndComments')} title={t('dashboard.classViewer.lessonMode.aboutAndComments')}>
      <MessageSquareText aria-hidden size={18}/>{commentCount > 0 && <span>{commentCount}</span>}
    </button>
  </FrameHeader>
}
