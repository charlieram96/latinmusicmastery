import { PREVIEW_COUNT } from '@/lib/payments/solfeo'
import { LockKeyhole, Play } from 'lucide-react'
import { useTranslation } from '@/components/language-provider'
import { SOLFEO_ID } from '@/lib/solfeo/hybrid'

export function courseIsLocked(course: { id: string; unlocked?: boolean }) {
  return course.id !== SOLFEO_ID && !course.unlocked
}

export function hasFreePreview(course: { id: string; unlocked?: boolean }) {
  return course.id === SOLFEO_ID && course.unlocked === false
}

export function AccessBadge({ overImage = false, preview = false }: { overImage?: boolean; preview?: boolean }) {
  const { t } = useTranslation()
  const Icon = preview ? Play : LockKeyhole
  return (
    <span
      data-access-badge={preview ? 'preview' : 'locked'}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold leading-4 ${
        overImage
          ? 'border-[#ffbc6d]/40 bg-[#21140d]/90 text-[#ffd399] shadow-sm backdrop-blur'
          : 'border-primary/25 bg-primary/10 text-foreground'
      }`}
    >
      <Icon size={13} strokeWidth={2.4} aria-hidden />
      {preview ? t('solfeoPlan.freeLessons', { count: PREVIEW_COUNT }) : t('solfeoPlan.locked')}
    </span>
  )
}
