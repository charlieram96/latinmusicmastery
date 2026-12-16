import { CourseAuthorScreen } from '@/components/dashboard/dashboard-layout-client'
import { KidsLocalCoursePage } from '@/components/solfeo-kids/local-course-page'

export default function Page({ searchParams }: {
  searchParams: Promise<{ class?: string; module?: string }>
}) {
  return <CourseAuthorScreen>
    <KidsLocalCoursePage searchParams={searchParams} editor />
  </CourseAuthorScreen>
}
