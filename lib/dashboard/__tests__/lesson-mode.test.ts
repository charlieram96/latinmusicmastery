import { describe, expect, it } from 'vitest'
import { isLessonModePath } from '../lesson-mode'

describe('isLessonModePath', () => {
  it.each(['solfeo-aplicado', 'solfeo-infantil-aplicado'])('keeps %s details scrollable and lessons immersive', slug => {
    const path = `/dashboard/course/${slug}`
    expect(isLessonModePath(path, new URLSearchParams())).toBe(false)
    expect(isLessonModePath(path, new URLSearchParams('class=first'))).toBe(true)
    expect(isLessonModePath(path, new URLSearchParams('module=first'))).toBe(true)
    expect(isLessonModePath(path, new URLSearchParams('class=&module='))).toBe(false)
  })
  it.each([
    ['/dashboard/course/c1/class/k1', true],
    ['/dashboard/course/c1/class/k1/', true],
    ['/dashboard/course/c1', false],
    ['/dashboard/course/c1/module/m1', false],
    ['/dashboard/course/c1/class', false],
    ['/dashboard/course/c1/class/k1/extra', false],
    ['/solfeo-preview', true],
    ['/dashboard/course/solfeo-infantil-aplicado', false],
    ['/dashboard/course/solfeo-aplicado', false],
    ['/dashboard/course/solfeo-infantil-aplicado-other', false],
    ['/solfeo-preview-extra', false],
    ['/dashboard', false],
    ['/courses/c1/class/k1', false],
    ['', false],
    [null, false],
  ])('%s → %s', (path, expected) => expect(isLessonModePath(path)).toBe(expected))
})
