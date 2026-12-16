'use client'

import { useTranslation } from '@/components/language-provider'
import { useEffect, useState, useTransition } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { User, Save, Loader2, Music } from 'lucide-react'
import { getTeacherProfile, updateTeacherProfile } from '@/app/actions/teacher'
import { TiptapEditor } from '@/components/admin/tiptap-editor'
import { tiptapToPlainText } from '@/lib/tiptap/plain-text'

type BioDoc = Record<string, unknown>

function isEmptyDoc(doc: BioDoc | null): boolean {
  if (!doc) return true
  const content = (doc as { content?: unknown[] }).content
  if (!Array.isArray(content) || content.length === 0) return true
  const hasText = JSON.stringify(content).match(/"text"\s*:\s*"[^"]/)
  return !hasText
}

export default function TeacherProfilePage() {
  const { t } = useTranslation()
  const [isPending, startTransition] = useTransition()
  const [profile, setProfile] = useState<{
    name?: string | null
    instrument?: string | null
    image_url?: string | null
    specialties?: string[] | null
    bio?: unknown
    bio_es?: unknown
  } | null>(null)
  const [failed, setFailed] = useState(false)
  const [loading, setLoading] = useState(true)
  const [bio, setBio] = useState<BioDoc | null>(null)
  const [bioEs, setBioEs] = useState<BioDoc | null>(null)
  const [imageUrl, setImageUrl] = useState('')
  const [specialties, setSpecialties] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    async function loadProfile() {
      const data = await getTeacherProfile()
      if (data) {
        setProfile(data)
        setBio(
          data.bio && typeof data.bio === 'object'
            ? (data.bio as BioDoc)
            : null
        )
        setBioEs(
          data.bio_es && typeof data.bio_es === 'object'
            ? (data.bio_es as BioDoc)
            : null
        )
        setImageUrl(data.image_url || '')
        setSpecialties(data.specialties?.join(', ') || '')
      }
      setLoading(false)
    }
    void loadProfile().catch(() => setLoading(false))
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSuccess(false)

    startTransition(async () => {
      setFailed(false)
      try {
        await updateTeacherProfile({
          bio: isEmptyDoc(bio) ? null : bio,
          bio_es: isEmptyDoc(bioEs) ? null : bioEs,
          image_url: imageUrl || null,
          specialties: specialties || null,
        })
        setSuccess(true)
        const data = await getTeacherProfile()
        if (data) {
          setProfile(data)
        }
      } catch (error) {
        setFailed(true)
        console.error('Failed to update profile:', error)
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

  if (!profile) {
    return (
      <div className="container mx-auto px-4 py-6 sm:px-6 sm:py-8">
        <div className="text-center py-12">
          <p className="text-muted-foreground">{t('teacherPortal.profileMissing')}</p>
        </div>
      </div>
    )
  }

  const bioPreview = tiptapToPlainText(bio)

  return (
    <div className="container mx-auto px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">{t('teacherPortal.profile')}</h1>
        <p className="text-muted-foreground">
          {t('teacherPortal.profileHint')}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Profile Preview */}
        <Card>
          <CardHeader>
            <CardTitle>{t('teacherPortal.preview')}</CardTitle>
            <CardDescription>{t('teacherPortal.studentView')}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center text-center">
            <Avatar className="w-24 h-24 mb-4">
              <AvatarImage
                src={imageUrl || profile.image_url || undefined}
                alt={profile.name || ''}
              />
              <AvatarFallback className="text-2xl">
                {profile.name?.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <h3 className="text-xl font-bold mb-1">{profile.name}</h3>
            <p className="text-muted-foreground mb-3">{profile.instrument}</p>
            {(specialties || (profile.specialties?.length ?? 0) > 0) && (
              <div className="flex flex-wrap gap-2 justify-center mb-4">
                {(specialties
                  ? specialties.split(',').map((s: string) => s.trim()).filter(Boolean)
                  : profile.specialties
                )?.map((specialty: string) => (
                  <Badge key={specialty} variant="secondary">
                    <Music className="w-3 h-3 mr-1" />
                    {specialty}
                  </Badge>
                ))}
              </div>
            )}
            {bioPreview && (
              <p className="text-sm text-muted-foreground line-clamp-4">
                {bioPreview}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Edit Form */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              {t('teacherPortal.edit')}
            </CardTitle>
            <CardDescription>
              {t('teacherPortal.editHint')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label className="text-muted-foreground">{t('teacherPortal.name')}</Label>
                <p className="font-medium">{profile.name}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {t('teacherPortal.nameHint')}
                </p>
              </div>

              <div>
                <Label className="text-muted-foreground">{t('teacherPortal.instrument')}</Label>
                <p className="font-medium">{profile.instrument}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {t('teacherPortal.instrumentHint')}
                </p>
              </div>

              <div>
                <Label htmlFor="image_url">{t('teacherPortal.photo')}</Label>
                <Input
                  id="image_url"
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="mt-1"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {t('teacherPortal.photoHint')}
                </p>
              </div>

              <div>
                <Label htmlFor="specialties">{t('teacherPortal.specialties')}</Label>
                <Input
                  id="specialties"
                  value={specialties}
                  onChange={(e) => setSpecialties(e.target.value)}
                  placeholder={t('teacherPortal.specialtiesExample')}
                  className="mt-1"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {t('teacherPortal.specialtiesHint')}
                </p>
              </div>

              <div>
                <Label htmlFor="bio">{t('teacherPortal.bio')}</Label>
                <div className="mt-1">
                  <TiptapEditor
                    content={bio}
                    onChange={(next) => setBio(next)}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {t('teacherPortal.formatHint')}
                </p>
              </div>

              <div>
                <Label htmlFor="bio_es">{t('teacherPortal.bioEs')}</Label>
                <div className="mt-1">
                  <TiptapEditor
                    content={bioEs}
                    onChange={(next) => setBioEs(next)}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {t('teacherPortal.languageHint')}
                </p>
              </div>

              {failed && <p role="alert" className="text-destructive">{t('teacherPortal.failed')}</p>}
              {success && (
                <div className="p-3 bg-green-500/10 text-green-600 rounded-lg text-sm">
                  {t('teacherPortal.updated')}
                </div>
              )}

              <Button type="submit" disabled={isPending}>
                {isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                {t('teacherPortal.save')}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
