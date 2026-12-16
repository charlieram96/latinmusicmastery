import { localCourseClass } from '@/lib/courses/local-course-drafts'
import { formatMediaDuration } from '@/lib/utils'
import { usesLocalTimbalIntro, replaceTimbalIntroItems, TIMBAL_INTRO_CLASS, TIMBAL_INTRO_SOURCE, TIMBAL_INTRO_ORIGINAL, TIMBAL_RITMO_CLASS, TIMBAL_RITMO_ORIGINAL, TIMBAL_RITMO_SOURCE, TIMBAL_VARIACIONES_CLASS, TIMBAL_VARIACIONES_ORIGINAL, TIMBAL_VARIACIONES_SOURCE } from '@/lib/courses/local-timbal-intro'
import { Suspense } from 'react'
import { toSidebarSections } from '@/lib/courses/structure'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getServerTranslator } from '@/lib/i18n/server'
import { localizeRow, localizeRows, CLASS_FIELDS, SECTION_FIELDS, COURSE_FIELDS, STYLE_FIELDS, ITEM_FIELDS } from '@/lib/i18n/localize'
import { getCourseStructureForStudent } from '@/app/actions/course-student'
import { getComments } from '@/app/actions/comments'
import { LessonWrittenContent } from '@/components/class-viewer/lesson-written-content'
import { ClassItemRenderer } from '@/components/class-viewer/class-item-renderer'
import { CommentsSection } from '@/components/comments/comments-section'
import { LessonModeShell, type LessonModeShellProps } from '@/components/class-viewer/lesson-viewer/lesson-mode/lesson-mode-shell'
import { canAccessCourse } from '@/lib/subscriptions'
import { railLessons } from '@/lib/courses/lesson-rail'
import { buildPathNodes } from '@/lib/courses/path-nodes'
import { dateKeyFor, todayKey } from '@/lib/dashboard/time-zone'
import { ClassViewerEmpty } from './class-viewer-empty'
import { ClassViewerLocked } from './class-viewer-locked'

interface PageProps {
  params: Promise<{
    courseId: string
    classId: string
  }>
  searchParams: Promise<{
    itemId?: string
    item?: string
    preview?: string
    part?: string
  }>
}

function formatDuration(seconds: number | null): string | null {
  if (!seconds || seconds <= 0) return null
  return formatMediaDuration(seconds)
}

export default async function ClassViewerPage({ params, searchParams }: PageProps) {
  const { courseId, classId } = await params
  const { item: itemParam, itemId, preview, part } = await searchParams
  const supabase = await createClient()

  // Get user
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  // Get class with items
  const { data: remoteClassData } = await supabase
    .from('classes')
    .select(`
      *,
      items:class_items (*),
      section:course_sections (
        id,
        title,
        title_es,
        description,
        description_es,
        course_id,
        course:courses (
          id,
          title,
          title_es,
          description,
          description_es,
          slug,
          thumbnail_url,
          instrument,
          difficulty,
          is_fundamentals,
          teacher:teachers (name, image_url),
          musical_style:musical_styles (name, name_es)
        )
      )
    `)
    .eq('id', classId)
    .single()

  const classData = await localCourseClass(classId) ?? remoteClassData
  if (!classData || !classData.section) {
    notFound()
  }

  const localIntro = [TIMBAL_INTRO_CLASS, TIMBAL_RITMO_CLASS, TIMBAL_VARIACIONES_CLASS].includes(classId) && await usesLocalTimbalIntro()
  if (localIntro) classData.items = replaceTimbalIntroItems(classData.items.map(item => ({ ...item }))) as typeof classData.items
  const resolvedItemId = localIntro && itemId === TIMBAL_VARIACIONES_SOURCE ? TIMBAL_VARIACIONES_ORIGINAL : localIntro && itemId === TIMBAL_INTRO_SOURCE ? TIMBAL_INTRO_ORIGINAL : localIntro && itemId === TIMBAL_RITMO_SOURCE ? TIMBAL_RITMO_ORIGINAL : itemId

  // Localize the directly-fetched class/section/course to the viewer's language.
  // (The sidebar structure is localized separately in getCourseStructureForStudent.)
  const { t, locale } = await getServerTranslator()
  localizeRow(classData as Record<string, unknown>, locale, CLASS_FIELDS)
  localizeRows(classData.items as Record<string, unknown>[], locale, ITEM_FIELDS)
  localizeRow(classData.section as Record<string, unknown>, locale, SECTION_FIELDS)
  localizeRow((classData.section as any).course as Record<string, unknown>, locale, COURSE_FIELDS)
  localizeRow((classData.section as any).course?.musical_style as Record<string, unknown>, locale, STYLE_FIELDS)

  const section = classData.section as any
  const course = section.course
  if (!course) {
    notFound()
  }

  if (course.id !== courseId && course.slug !== courseId) redirect(`/dashboard/course/${course.slug || course.id}/class/${classId}${itemId ? `?itemId=${encodeURIComponent(itemId)}` : ''}`)

  // Sort items by order_index
  const items = (classData.items as any[] || []).sort(
    (a: any, b: any) => a.order_index - b.order_index
  )

  // Active item index
  const activeIndex = Math.min(
    Math.max(0, resolvedItemId ? items.findIndex((item: { id: string }) => item.id === resolvedItemId) : parseInt(itemParam || '0', 10) || 0),
    Math.max(0, items.length - 1)
  )
  const activeItem = items[activeIndex] || null

  // Access and outline are independent; do not serialize their network requests.
  const [{ data: profile }, structureResult, { data: completionRows }] = await Promise.all([
    supabase.from('profiles').select('is_admin').eq('id', user.id).single(),
    getCourseStructureForStudent(course.id),
    supabase.from('class_item_progress').select('completed_at, class_item_id')
      .eq('user_id', user.id).eq('completed', true).not('completed_at', 'is', null),
  ])
  const isStudent = await canAccessCourse(supabase, user.id, course, profile?.is_admin ?? false)
  const locked = !classData.is_free && !isStudent

  const structure = structureResult.data

  const teacherName = (course.teacher as { name?: string } | null)?.name ?? null
  const teacherImageUrl =
    (course.teacher as { image_url?: string | null } | null)?.image_url ?? null
  // Resolve the module through the same local structure as the sidebar.
  const displaySection = structure?.sections.find(s => s.classes.some(c => c.id === classId))
  const moduleTitle = displaySection?.title ?? section.title as string

  // The lesson rail: this module's lessons as path nodes; the next lesson for the celebration.
  const structureSections = structure?.sections ?? []
  const { lessons: rail, moduleIndex } = railLessons(courseId, structureSections, classId, isStudent)
  const pathNodes = buildPathNodes(courseId, structureSections, classId)
  const currentNode = pathNodes.findIndex((n) => n.kind === 'lesson' && n.id === classId)
  const nextNode = currentNode === -1 ? undefined : pathNodes.slice(currentNode + 1).find((n) => n.kind === 'lesson')

  // Streak and weekly goal: the dashboard's source (completed parts, local day keys).
  const today = todayKey()
  const lessonItemIds = new Set(items.map((item: { id: string }) => item.id))
  const dateKeys = (completionRows ?? []).map((r) => dateKeyFor(r.completed_at as string))
  const practice = {
    dateKeys,
    today,
    // This lesson's parts already saved today: the celebration's "before" leaves them out.
    lessonToday: (completionRows ?? []).filter((r, i) => dateKeys[i] === today && lessonItemIds.has(r.class_item_id as string)).length,
  }

  const difficulty = course.difficulty ? String(course.difficulty).toLowerCase() : null
  const levelLabel = !difficulty
    ? null
    : ['beginner', 'intermediate', 'advanced'].includes(difficulty)
      ? t(`dashboard.pages.course.difficulty.${difficulty}`)
      : difficulty.charAt(0).toUpperCase() + difficulty.slice(1)
  // Lesson text stays attached to its lesson; module text belongs to the module overview.
  const lessonDescription =
    (classData.description as string | null) ||
    null

  const classNumber = rail.find(node => node.id === classId)?.number
  const shared: Omit<LessonModeShellProps, 'parts' | 'activeIndex' | 'progress' | 'body' | 'comments' | 'commentCount' | 'about'> = {
    course: { id: courseId, title: course.title },
    module: { id: displaySection?.id ?? section.id, title: moduleTitle, index: Math.max(0, moduleIndex) },
    lesson: { id: classId, title: classData.title },
    theaterEmpty: items.length === 0 || (items.length === 1 && items[0].item_type === 'VIDEO' && !items[0].video_url && !items[0].soundslice_embed_url && !items[0].rich_content && !items[0].description && !lessonDescription),
    rail,
    sections: toSidebarSections(structureSections),
    hasAccess: isStudent,
    practice,
    teacherName,
    nextLesson: nextNode && nextNode.kind === 'lesson'
      ? { title: nextNode.title, kind: nextNode.types.includes('play') ? 'play' : nextNode.types.includes('video') ? 'video' : nextNode.types[0] ?? 'other', minutes: nextNode.minutes, href: nextNode.href }
      : null,
  }
  const teacherMeta = teacherName ? { name: teacherName, imageUrl: teacherImageUrl } : null

  // Subscription-gated: show a paywall instead of the lesson content.
  if (locked) {
    return (
      <LessonModeShell
        {...shared}
        parts={[]}
        activeIndex={0}
        progress={null}
        about={{ description: lessonDescription, meta: { level: levelLabel, teacher: teacherMeta } }}
        comments={null}
        commentCount={0}
        body={<ClassViewerLocked courseId={courseId} number={classNumber ? String(moduleIndex+1) + "." + classNumber : undefined} />}
      />
    )
  }

  // Get progress for current class items
  const completedItemIds: string[] = []
  for (const s of structureSections) {
    for (const cls of s.classes) {
      if (cls.id === classId) {
        completedItemIds.push(...(cls.completedItemIds || []))
      }
    }
  }

  const isCurrentItemCompleted = activeItem
    ? completedItemIds.includes(activeItem.id)
    : false

  // Find next class + its title
  let nextClassId: string | null = null
  let nextClassTitle: string | null = null
  let foundCurrent = false
  outer: for (const s of structureSections) {
    for (const cls of s.classes) {
      if (foundCurrent) {
        nextClassId = cls.id
        nextClassTitle = cls.title
        break outer
      }
      if (cls.id === classId) {
        foundCurrent = true
      }
    }
  }

  // Get comments
  const commentsResult = await getComments(classId)
  const comments = commentsResult.data || []

  const durationLabel = formatDuration(activeItem?.video_duration_seconds ?? null)

  const mediaLesson = activeItem?.item_type === 'VIDEO' && !!(activeItem.video_url || activeItem.soundslice_embed_url)
  const summary = activeItem && activeIndex===0 && lessonDescription && lessonDescription!==activeItem.description && <section data-lesson-summary className="mx-auto mb-6 w-full max-w-[1200px] rounded-xl border border-border bg-card px-5 py-4"><h2 className="mb-2 font-heading text-base font-semibold">{t('dashboard.pages.modules.aboutLesson')}</h2><p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{lessonDescription}</p></section>
  const notes = mediaLesson && (summary || activeItem.description || activeItem.rich_content) ? <>
    <LessonWrittenContent description={activeItem.description} richContent={activeItem.rich_content} locale={locale}/>
    {summary}
  </> : null
  const nextWithContent = currentNode < 0 ? undefined : pathNodes.slice(currentNode + 1)
    .find(node => node.kind === 'lesson' && node.types.length > 0)
  const body = activeItem ? (
    <div key={activeItem.id} data-lesson-item={activeItem.id}>
      <Suspense key={activeItem.id} fallback={
        <div role="status" className="grid min-h-64 place-content-center gap-3 text-center text-muted-foreground">
          <span aria-hidden className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p>{locale === 'es' ? 'Abriendo' : 'Opening'} {activeItem.title}…</p>
        </div>
      }>
        <ClassItemRenderer separateNotes={mediaLesson} fallbackText={activeIndex===0 ? lessonDescription : null} initialExercisePart={part === 'exercise' ? 'exercise' : 'watch'} key={`${activeItem.id}:${part ?? 'watch'}`} item={activeItem} userId={user.id} playerLayout="split" teacherName={teacherName} previewExercise={process.env.NODE_ENV === 'development' && preview === 'exercise'} previewLesson={process.env.NODE_ENV === 'development' && preview === 'lesson'} nextHref={activeIndex < items.length - 1 ? `/dashboard/course/${courseId}/class/${classId}?itemId=${encodeURIComponent(items[activeIndex + 1].id)}` : nextClassId ? `/dashboard/course/${courseId}/class/${nextClassId}` : null} />
      </Suspense>
      {!mediaLesson && summary}
    </div>
  ) : (
    <ClassViewerEmpty next={nextWithContent?.kind === 'lesson' ? {title: nextWithContent.title, href:nextWithContent.href} : null} />
  )

  return (
    <LessonModeShell
      {...shared}
      parts={items.map((it: { id: string; title: string; item_type: string }) => ({ id: it.id, title: it.title, item_type: it.item_type }))}
      activeIndex={activeIndex}
      preview={process.env.NODE_ENV === 'development' && (preview === 'exercise' || preview === 'lesson')}
      progress={{
        courseId,
        classId,
        currentIndex: activeIndex,
        totalItems: items.length,
        itemIds: items.map((item: { id: string }) => item.id),
        completedItemIds,
        nextClassId,
        activeItemId: activeItem?.id ?? null,
        activeItemType: activeItem?.item_type ?? null,
        isCompleted: isCurrentItemCompleted,
        nextLabel: activeIndex < items.length - 1 ? items[activeIndex + 1].title : nextClassTitle,
      }}
      about={{ description: lessonDescription, meta: { duration: durationLabel, level: levelLabel, teacher: teacherMeta } }}
      comments={<CommentsSection classId={classId} initialComments={comments} userId={user.id} />}
      commentCount={comments.length}
      notes={notes}
      body={body}
    />
  )
}
