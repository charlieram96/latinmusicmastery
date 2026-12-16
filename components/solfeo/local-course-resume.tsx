'use client'

import { useJournal } from '@/components/learning-progress/session'
import { projectSolfeo, solfeoOverview } from '@/lib/courses/learning-progress'
import type { CourseDetailViewProps } from '@/app/dashboard/course/[courseId]/course-detail-view'

// The former browser-wide bookmark has no owner. Never attribute it to the next signed-in student.
export function useSolfeoResume(sections: CourseDetailViewProps['sections']) {
  const { records } = useJournal()
  const syllabus = projectSolfeo(sections, records)
  const rows = syllabus.flatMap(section => section.classes)
  const overview = solfeoOverview(rows, records)
  const remaining = Math.round(rows.filter(c => c.completedItems < c.totalItems).flatMap(c => c.items)
    .reduce((sum, item) => sum + (item.video_duration_seconds ?? 0), 0) / 60)
  return { syllabus, overview, remaining }
}
