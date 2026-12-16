import { getServerTranslator } from '@/lib/i18n/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Home, MessageSquare, User, ArrowLeft } from 'lucide-react'

export default async function TeacherLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { t } = await getServerTranslator()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Check if user is a teacher
  const { data: teacher } = await supabase
    .from('teachers')
    .select('id, name')
    .eq('user_id', user.id)
    .single()

  if (!teacher) {
    redirect('/dashboard')
  }

  const navItems = [
    { href: '/teacher', label: t('teacherPortal.dashboard'), icon: Home },
    { href: '/teacher/feedback', label: t('teacherPortal.requests'), icon: MessageSquare },
    { href: '/teacher/profile', label: t('teacherPortal.profile'), icon: User },
  ]

  return (
    <div className="flex min-h-screen flex-col bg-background md:flex-row">
      {/* Sidebar */}
      <aside className="border-b bg-card md:w-64 md:shrink-0 md:border-b-0 md:border-r">
        <div className="flex flex-col md:sticky md:top-0 md:h-screen">
          <div className="px-4 py-3 md:p-6 md:border-b">
            <h2 className="text-lg font-bold">{t('teacherPortal.portal')}</h2>
            <p className="break-words text-sm text-muted-foreground mt-1">{teacher.name}</p>
          </div>
          <nav className="flex flex-wrap gap-1 px-2 pb-2 md:block md:flex-1 md:space-y-1 md:overflow-y-auto md:p-4">
            {navItems.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-muted/50 md:bg-transparent hover:bg-muted transition-colors"
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              )
            })}
          </nav>
          <div className="px-2 pb-2 md:p-4 md:border-t">
            <Link
              href="/dashboard"
              className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="w-4 h-4" />
              {t('teacherPortal.back')}
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 [overflow-wrap:anywhere]">
        {children}
      </main>
    </div>
  )
}
