'use client'

import { AudioCalibration } from '@/components/settings/audio-calibration'
import { PageHeader } from '@/components/dashboard/page-header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useActionState } from 'react'
import { saveProfileName } from './save-profile'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { User, Lock, Globe } from 'lucide-react'
import { ThemePreference } from '@/components/settings/theme-preference'
import { useTranslation } from '@/components/language-provider'
import { LOCALES, LOCALE_LABELS, type Locale } from '@/lib/i18n'

interface SettingsViewProps {
  userId: string
  fullName: string
  email: string
}

export function SettingsView({ fullName, email, userId }: SettingsViewProps) {
  const { t, locale, setLocale } = useTranslation()

  const [status,action,pending] = useActionState(saveProfileName,'idle')
  const es = locale === 'es'
  return (
    <>
      <PageHeader
        title={t('dashboard.pages.settings.title')}
        description={t('dashboard.pages.settings.subtitle')}
      />

      <AudioCalibration userId={userId} />

      {/* Profile Settings */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            {t('dashboard.pages.settings.profile.title')}
          </CardTitle>
          <CardDescription>
            {t('dashboard.pages.settings.profile.description')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={action} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="full_name">{t('dashboard.pages.settings.profile.fullName')}</Label>
              <Input
                id="full_name" name="full_name" maxLength={120} required
                defaultValue={fullName}
                placeholder={t('dashboard.pages.settings.profile.fullNamePlaceholder')}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">{t('dashboard.pages.settings.profile.email')}</Label>
              <Input
                id="email"
                type="email"
                defaultValue={email}
                disabled
              />
              <p className="text-xs text-muted-foreground">
                {t('dashboard.pages.settings.profile.emailHelp')}
              </p>
            </div>
          </div>

          <Button type="submit" disabled={pending}>{t('dashboard.pages.settings.saveChanges')}</Button>
          <p role="status" className="text-sm">{status==='error' ? es?'No se pudo guardar tu nombre. Inténtalo de nuevo.':'Could not save your name. Try again.' : status==='saved' ? es?'Nombre guardado.':'Name saved.' : ''}</p>
          </form>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            {t('dashboard.pages.settings.preferences.title')}
          </CardTitle>
          <CardDescription>
            {t('dashboard.pages.settings.preferences.description')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="language">{t('dashboard.pages.settings.preferences.languageLabel')}</Label>
            <Select value={locale} onValueChange={(value) => setLocale(value as Locale)}>
              <SelectTrigger id="language">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LOCALES.map((code) => (
                  <SelectItem key={code} value={code}>
                    {LOCALE_LABELS[code]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <ThemePreference />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5" />
            {es ? 'Ayuda con tu cuenta' : 'Account assistance'}
          </CardTitle>
          <CardDescription>
            {es ? 'Para consultar las notificaciones, la seguridad o la eliminación de tu cuenta, escribe al equipo de soporte. Nunca envíes tu contraseña.' : 'Contact support about notifications, account security or account deletion. Never send your password.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" asChild><a href="mailto:support@latinmusicmastery.com">{t('dashboard.pages.help.emailSupport.cta')}</a></Button>
        </CardContent>
      </Card>
    </>
  )
}
