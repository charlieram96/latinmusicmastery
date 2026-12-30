import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getServerLocale } from '@/lib/i18n/server'
import { courseCatalog } from '@/lib/dashboard/course-catalog'
import { getSolfeoViewer } from '@/lib/subscriptions'
import { CoursesView } from './courses-view'

export default async function BrowseCoursesPage() {
  const [viewer, locale, supabase] = await Promise.all([getSolfeoViewer(), getServerLocale(), createClient()])
  if (!viewer) redirect('/login')

  const { courses } = await courseCatalog(supabase, locale, {
    admin: viewer.admin,
    solfeoAccess: viewer.full,
  })
  return <CoursesView courses={courses} />
}
