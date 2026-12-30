// @vitest-environment jsdom
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { SOLFEO_ID, SOLFEO_ROUTE } from '@/lib/solfeo/hybrid'
import { AccessBadge, courseIsLocked, hasFreePreview } from '../access-badge'
import { CourseLock } from '@/components/solfeo/course-lock'

vi.mock('next/link', () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a>,
}))
vi.mock('@/components/language-provider', () => ({
  useTranslation: () => ({ t: (key: string, args?: { count: number }) => (args ? String(args.count) : key) }),
}))
vi.mock('@/lib/i18n/server', () => ({
  getServerTranslator: async () => ({ t: (key: string, args?: { price: string }) => args?.price ?? key }),
}))

describe('course access presentation', () => {
  it('distinguishes a course with previews from a fully locked course and full access', () => {
    const preview = { id: SOLFEO_ID, unlocked: false }
    expect(hasFreePreview(preview)).toBe(true)
    expect(courseIsLocked(preview)).toBe(false)
    expect(renderToStaticMarkup(<AccessBadge preview />)).toContain('>3</span>')
    const locked = { id: 'another-course', unlocked: false }
    expect(courseIsLocked(locked)).toBe(true)
    expect(hasFreePreview(locked)).toBe(false)
    for (const id of [SOLFEO_ID, locked.id]) {
      expect(courseIsLocked({ id, unlocked: true })).toBe(false)
      expect(hasFreePreview({ id, unlocked: true })).toBe(false)
    }
  })

  it('offers checkout and a direct path back to the preview for a locked Solfeo lesson', async () => {
    const previewHref = SOLFEO_ROUTE + '?class=free'
    const markup = renderToStaticMarkup(await CourseLock({ title: 'The staff', previewHref }))
    expect(markup).toContain('The staff')
    expect(markup).toContain('href="/dashboard/subscribe"')
    expect(markup).toContain('19.99')
    expect(markup).toContain('href="' + previewHref + '"')
  })

  it('keeps checkout off unavailable courses', async () => {
    const markup = renderToStaticMarkup(await CourseLock({ title: 'Bass' }))
    expect(markup).not.toContain('/dashboard/subscribe')
    expect(markup).toContain('href="' + SOLFEO_ROUTE + '"')
    expect(markup).toContain('href="/dashboard/courses"')
  })
})
