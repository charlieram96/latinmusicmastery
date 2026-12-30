'use client'

import { hasPaidAccess, SOLFEO_PLAN } from '@/lib/payments/solfeo'

import { useTranslation } from '@/components/language-provider'
import { AdminText } from '@/components/admin/admin-text'


import { useEffect, useState, useTransition } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  ArrowLeft,
  User,
  Shield,
  GraduationCap,
  CreditCard,
  Save,
  Loader2,
  Link as LinkIcon,
  Unlink,
  Music,
} from 'lucide-react'
import {
  getUser,
  updateUserProfile,
  promoteUserToTeacher,
  removeTeacherAccess
} from '@/app/actions/admin'
import { createClient } from '@/lib/supabase/client'

interface UserDetailPageProps {
  params: Promise<{ id: string }>
}

export default function UserDetailPage({ params }: UserDetailPageProps) {
  const [isPending, startTransition] = useTransition()
  const { t, locale } = useTranslation()
  const [user, setUser] = useState<Awaited<ReturnType<typeof getUser>> | null>(null)
  const [loading, setLoading] = useState(true)
  const [teachers, setTeachers] = useState<Array<{ id: string; name: string; instrument: string | null; user_id: string | null }>>([])
  const [selectedTeacherId, setSelectedTeacherId] = useState('')
  const [fullName, setFullName] = useState('')
  const [isAdmin, setIsAdmin] = useState(false)
  const [success, setSuccess] = useState('')

  useEffect(() => {
    async function loadData() {
      const { id } = await params
      const userData = await getUser(id)
      setUser(userData)
      setFullName(userData.full_name || '')
      setIsAdmin(userData.is_admin || false)

      // Load available teachers
      const supabase = createClient()
      const { data: teacherData } = await supabase
        .from('teachers')
        .select('id, name, instrument, user_id')
        .order('name')
      setTeachers(teacherData || [])

      setLoading(false)
    }
    void loadData().catch(() => setLoading(false))
  }, [params])

  const handleSave = async () => {
    if (!user) return
    setSuccess('')

    const formData = new FormData()
    formData.append('full_name', fullName)
    formData.append('is_admin', isAdmin.toString())

    startTransition(async () => {
      try {
        await updateUserProfile(user.id, formData)
        setSuccess('Profile updated successfully')
        const { id } = await params
        const updatedUser = await getUser(id)
        setUser(updatedUser)
      } catch (error) {
        console.error('Failed to update profile:', error)
      }
    })
  }

  const handleLinkTeacher = async () => {
    if (!user || !selectedTeacherId) return
    setSuccess('')

    startTransition(async () => {
      try {
        await promoteUserToTeacher(user.id, selectedTeacherId)
        setSuccess('User linked to teacher profile')
        const { id } = await params
        const updatedUser = await getUser(id)
        setUser(updatedUser)
        setSelectedTeacherId('')
      } catch (error) {
        console.error('Failed to link teacher:', error)
      }
    })
  }

  const handleUnlinkTeacher = async (teacherId: string) => {
    setSuccess('')

    startTransition(async () => {
      try {
        await removeTeacherAccess(teacherId)
        setSuccess('Teacher access removed')
        const { id } = await params
        const updatedUser = await getUser(id)
        setUser(updatedUser)
      } catch (error) {
        console.error('Failed to unlink teacher:', error)
      }
    })
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-6 sm:px-6 sm:py-8">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-6 sm:px-6 sm:py-8">
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4"><AdminText text={"User not found"} /></p>
          <Button asChild>
            <Link href="/admin/users"><AdminText text={"Back to Users"} /></Link>
          </Button>
        </div>
      </div>
    )
  }

  const linkedTeacher = Array.isArray(user.teachers) ? user.teachers[0] : user.teachers
  const availableTeachers = teachers.filter(t => !t.user_id || t.user_id === user.id)
  const subscriptions = (user.instrument_subscriptions || []).filter(s => s.instrument === SOLFEO_PLAN && s.stripe_base_subscription_id)

  return (
    <div className="container mx-auto px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6">
        <Button asChild variant="ghost" size="sm" className="mb-4">
          <Link href="/admin/users">
            <ArrowLeft className="w-4 h-4 mr-2" /> <AdminText text={"Back to Users"} /> </Link>
        </Button>
        <h1 className="text-3xl font-bold"><AdminText text={"User Details"} /></h1>
      </div>

      <div className="grid grid-cols-1 gap-6 [overflow-wrap:anywhere] lg:grid-cols-3">
        {/* User Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" /> <AdminText text={"Profile"} /> </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center text-center">
            <Avatar className="w-20 h-20 mb-4">
              <AvatarImage src={user.avatar_url ?? undefined} alt={user.full_name ?? ''} />
              <AvatarFallback className="text-2xl">
                {user.email?.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <h3 className="text-xl font-bold mb-1">{user.full_name || <AdminText text="No name" />}</h3>
            <p className="text-muted-foreground mb-3">{user.email}</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {user.is_admin && (
                <Badge variant="destructive">
                  <Shield className="w-3 h-3 mr-1" />
                  Admin
                </Badge>
              )}
              {linkedTeacher && (
                <Badge variant="secondary">
                  <GraduationCap className="w-3 h-3 mr-1" /> <AdminText text={"Teacher"} /> </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-4"> <AdminText text={"Joined"} /> {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
            </p>
          </CardContent>
        </Card>

        {/* Edit Form */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle><AdminText text={"Edit User"} /></CardTitle>
            <CardDescription><AdminText text={"Update user settings and permissions"} /></CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label htmlFor="full_name"><AdminText text={"Full Name"} /></Label>
              <Input
                id="full_name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-destructive" />
                <div>
                  <p id="admin-access" className="font-medium"><AdminText text={"Admin Access"} /></p>
                  <p className="text-sm text-muted-foreground"> <AdminText text={"Grant full administrative privileges"} /> </p>
                </div>
              </div>
              <Switch
                aria-labelledby="admin-access"
                checked={isAdmin}
                onCheckedChange={setIsAdmin}
              />
            </div>

            {success && (
              <div className="p-3 bg-green-500/10 text-green-600 rounded-lg text-sm">
                {success}
              </div>
            )}

            <Button onClick={handleSave} disabled={isPending}>
              {isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )} <AdminText text={"Save Changes"} /> </Button>
          </CardContent>
        </Card>

        {/* Teacher Link */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle id="teacher-access" className="flex items-center gap-2">
              <GraduationCap className="w-5 h-5" /> <AdminText text={"Teacher Access"} /> </CardTitle>
            <CardDescription> <AdminText text={"Link this user to a teacher profile to grant teacher portal access"} /> </CardDescription>
          </CardHeader>
          <CardContent>
            {linkedTeacher ? (
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 border rounded-lg">
                <div>
                  <p className="font-medium">{linkedTeacher.name}</p>
                  <p className="text-sm text-muted-foreground">{linkedTeacher.instrument}</p>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleUnlinkTeacher(linkedTeacher.id)}
                  disabled={isPending}
                >
                  {isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Unlink className="w-4 h-4 mr-2" />
                  )} <AdminText text={"Remove Access"} /> </Button>
              </div>
            ) : (
              <div className="flex flex-col gap-3 sm:flex-row">
                <select
                  aria-labelledby="teacher-access"
                  value={selectedTeacherId}
                  onChange={(e) => setSelectedTeacherId(e.target.value)}
                  className="w-full min-w-0 sm:flex-1 px-3 py-2 rounded-md border bg-background text-sm"
                >
                  <option value=""><AdminText text={"Select a teacher profile..."} /></option>
                  {availableTeachers.map((teacher) => (
                    <option key={teacher.id} value={teacher.id}>
                      {teacher.name} - {teacher.instrument}
                      {teacher.user_id === user.id ? ' (Currently linked)' : ''}
                    </option>
                  ))}
                </select>
                <Button
                  onClick={handleLinkTeacher}
                  disabled={isPending || !selectedTeacherId}
                >
                  {isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <LinkIcon className="w-4 h-4 mr-2" />
                  )}
                  <AdminText text="Link" />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Subscription Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5" /> <AdminText text={"Subscriptions"} /> </CardTitle>
          </CardHeader>
          <CardContent>
            {subscriptions.length > 0 ? (
              <div className="space-y-4">
                {subscriptions.map((sub) => (
                  <div key={sub.id} className="flex flex-wrap items-center justify-between gap-2 p-3 border rounded-lg">
                    <div className="flex items-center gap-2">
                      <Music className="w-4 h-4" />
                      <div>
                        <p className="font-medium text-sm">
                          {sub.instrument}
                        </p>
                        {sub.base_current_period_end && (
                          <p className="text-xs text-muted-foreground"> <AdminText text={"Period ends"} /> {new Date(sub.base_current_period_end).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                    <Badge variant="default" className="capitalize text-xs">
                      {t('solfeoPlan.status.' + (hasPaidAccess(sub) ? (sub.cancel_at_period_end ? 'canceling' : 'active') :
                        sub.status === 'active' ? 'expired' : sub.status))}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground"><AdminText text={"No subscriptions"} /></p>
            )}
            {!!user.solfeo_subscription_history?.length && (
              <details className="mt-4 text-sm">
                <summary className="cursor-pointer font-semibold">{t('solfeoPlan.history')}</summary>
                <ol className="mt-2 divide-y">
                  {user.solfeo_subscription_history.map(entry => (
                    <li key={entry.id} className="flex flex-wrap items-baseline gap-x-3 py-2">
                      <time dateTime={entry.recorded_at}>{new Date(entry.recorded_at).toLocaleString(locale)}</time>
                      <strong>{t('solfeoPlan.status.' + (entry.status === 'active' && entry.cancel_at_period_end ? 'canceling' : entry.status))}</strong>
                      {entry.period_end && <span className="text-muted-foreground">
                        {t('solfeoPlan.period', { date: new Date(entry.period_end).toLocaleDateString(locale) })}
                      </span>}
                    </li>
                  ))}
                </ol>
              </details>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
