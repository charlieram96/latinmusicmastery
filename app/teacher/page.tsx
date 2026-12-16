import { getServerTranslator } from '@/lib/i18n/server'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Clock, CheckCircle, MessageSquare, ArrowRight } from 'lucide-react'
import { getTeacherStats, getTeacherFeedbackRequests } from '@/app/actions/teacher'

export default async function TeacherDashboard() {
  const { t, locale } = await getServerTranslator()
  const stats = await getTeacherStats()
  const recentRequests = await getTeacherFeedbackRequests()

  // Get only the 5 most recent pending/in_review requests
  const pendingRequests = recentRequests
    .filter((r: any) => r.status === 'pending' || r.status === 'in_review')
    .slice(0, 5)

  return (
    <div className="container mx-auto px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">{t('teacherPortal.title')}</h1>
        <p className="text-muted-foreground">
          {t('teacherPortal.intro')}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium">{t('teacherPortal.pending')}</CardTitle>
            <Clock className="w-4 h-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.pending || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {t('teacherPortal.waiting')}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium">{t('teacherPortal.review')}</CardTitle>
            <MessageSquare className="w-4 h-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.inReview || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {t('teacherPortal.working')}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium">{t('teacherPortal.month')}</CardTitle>
            <CheckCircle className="w-4 h-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.completedThisMonth || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {t('teacherPortal.completedMonth')}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium">{t('teacherPortal.total')}</CardTitle>
            <CheckCircle className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalCompleted || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {t('teacherPortal.allTime')}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Pending Feedback Requests */}
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>{t('teacherPortal.pendingFeedback')}</CardTitle>
            <CardDescription>{t('teacherPortal.recent')}</CardDescription>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/teacher/feedback">
              {t('teacherPortal.viewAll')}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {pendingRequests.length > 0 ? (
            <div className="space-y-4">
              {pendingRequests.map((request: any) => (
                <Link
                  key={request.id}
                  href={`/teacher/feedback/${request.id}`}
                  className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-3 mb-1">
                      <span className="font-medium">
                        {request.profiles?.full_name || t('teacherPortal.anonymous')}
                      </span>
                      <Badge
                        variant={request.status === 'pending' ? 'secondary' : 'default'}
                      >
                        {request.status === 'pending' ? t('teacherPortal.pending') : t('teacherPortal.review')}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-1">
                      {request.message || t('teacherPortal.empty')}
                    </p>
                  </div>
                  <div className="text-sm text-muted-foreground ml-4">
                    {request.created_at
                      ? new Date(request.created_at).toLocaleDateString(locale)
                      : 'N/A'}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>{t('teacherPortal.noPending')}</p>
              <p className="text-sm">{t('teacherPortal.caughtUp')}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
