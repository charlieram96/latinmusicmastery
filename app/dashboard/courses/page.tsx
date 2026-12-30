import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getServerLocale } from '@/lib/i18n/server'
import { courseCatalog } from '@/lib/dashboard/course-catalog'
import { CoursesView } from './courses-view'

export default async function BrowseCoursesPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: profile }, locale] = await Promise.all([
    supabase.from('profiles').select('is_admin').eq('id', user.id).single(),
    getServerLocale(),
  ])
  const {courses} = await courseCatalog(supabase, locale, {admin: !!profile?.is_admin})
  return <CoursesView courses={courses} />
}
