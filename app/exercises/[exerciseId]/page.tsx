import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { getServerTranslator } from '@/lib/i18n/server'
import { canAccessCourse } from '@/lib/subscriptions'
import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import { ExerciseQuiz } from '@/components/exercise-quiz'

interface PageProps {
  params: Promise<{
    exerciseId: string
  }>
}

export default async function ExercisePage({ params }: PageProps) {
  const { exerciseId } = await params
  const { t, locale } = await getServerTranslator()
  const supabase = await createClient()

  // Get user
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get exercise with lesson and course details
  const { data: exercise } = await supabase
    .from('exercises')
    .select(`
      id, title, title_es, description, description_es, question, question_es, question_type, options, explanation, explanation_es,
      lesson:lessons(
        id,
        title, title_es,
        course_id,
        course:courses(
          id,
          title, title_es
        )
      )
    `)
    .eq('id', exerciseId)
    .single()

  if (!exercise?.lesson?.course) {
    notFound()
  }

  const { data: profile } = await supabase.from('profiles').select('is_admin').eq('id', user.id).single()
  if (!await canAccessCourse(supabase, user.id, exercise.lesson.course, !!profile?.is_admin)) {
    redirect(`/dashboard/course/${exercise.lesson.course_id}`)
  }

  // Get user's previous attempts
  const { data: attempts } = await supabase
    .from('exercise_attempts')
    .select('*')
    .eq('user_id', user.id)
    .eq('exercise_id', exerciseId)
    .order('created_at', { ascending: false })

  const lesson = exercise.lesson
  const course = lesson.course
  const localized = (original: string | null, translated: string | null) =>
    locale === 'es' && translated?.trim() ? translated : original
  const title = localized(exercise.title, exercise.title_es)
  const description = localized(exercise.description, exercise.description_es)

  // Calculate success rate
  const totalAttempts = attempts?.length || 0
  const correctAttempts = attempts?.filter(a => a.is_correct).length || 0
  const successRate = totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0

  return (
    <div className="min-h-screen bg-background">
      {/* Top Navigation */}
      <div className="border-b bg-background sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center gap-4">
            <Button asChild variant="ghost" size="sm">
              <Link href={`/lessons/${lesson.id}`}>
                <ArrowLeft className="w-4 h-4 mr-1" />
                {t('legacyQuiz.back')}
              </Link>
            </Button>
            <div className="flex-1 min-w-0">
              <div className="text-sm text-muted-foreground truncate">
                {localized(course.title, course.title_es)} • {localized(lesson.title, lesson.title_es)}
              </div>
              <div className="font-medium truncate">
                {title}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="space-y-6">
          {/* Exercise Header */}
          <Card>
            <CardHeader>
              <CardTitle>{title}</CardTitle>
              {description && (
                <CardDescription>{description}</CardDescription>
              )}
            </CardHeader>
            {totalAttempts > 0 && (
              <CardContent>
                <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                  <span>{t('legacyQuiz.attempts')} {totalAttempts}</span>
                  <span>•</span>
                  <span>{t('legacyQuiz.accuracy')} {successRate}%</span>
                </div>
              </CardContent>
            )}
          </Card>

          {/* Quiz Component */}
          <ExerciseQuiz
            exercise={{
              id: exercise.id,
              question: localized(exercise.question, exercise.question_es) ?? exercise.question,
              question_type: exercise.question_type as 'multiple_choice' | 'text' | 'audio',
              options: exercise.options as string[] | null,
              explanation: localized(exercise.explanation, exercise.explanation_es),
            }}
          />

          {/* Previous Attempts */}
          {attempts && attempts.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>{t('legacyQuiz.history')}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {attempts.slice(0, 5).map((attempt, index) => (
                    <div
                      key={attempt.id}
                      className={`flex flex-wrap items-center gap-2 justify-between p-3 [overflow-wrap:anywhere] rounded-lg border ${
                        attempt.is_correct ? 'bg-green-500/10 border-green-500/30' : 'bg-red-500/10 border-red-500/30'
                      }`}
                    >
                      <div className="flex-1">
                        <div className="text-sm font-medium">
                          {attempt.is_correct ? t('legacyQuiz.right') : t('legacyQuiz.wrong')}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {attempt.created_at ? new Date(attempt.created_at).toLocaleDateString(locale) : 'N/A'}
                        </div>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {t('legacyQuiz.yours')} · {attempt.user_answer}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
