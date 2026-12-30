import { beforeEach, expect, it, vi } from 'vitest'
import { canReadReleaseMedia } from '../media-access'
import { protectedMedia } from '../course-media'
import { GET as uploadedMedia } from '@/app/api/local-solfeo-media/route'
import { GET as search } from '@/app/api/local-solfeo/search/route'

const sign = vi.hoisted(() => vi.fn())
vi.mock('@/lib/supabase/admin', () => ({
  getSupabaseAdmin: () => ({ storage: { from: (bucket: string) => {
    expect(bucket).toBe('course-release-media')
    return { createSignedUrl: sign }
  } } }),
}))
const viewer = vi.hoisted(() => vi.fn())
vi.mock('@/lib/subscriptions', () => ({ getSolfeoViewer: viewer }))
vi.mock('@/lib/courses/local-solfeo-draft', () => ({
  readLocalSolfeo: async () => ({
    sections: [{ classes: ['01', '05', '06', '02'].map(n => ({ id: 'local-solfeo-m01-c' + n })) }],
  }),
}))
vi.mock('@/lib/solfeo/course-search-index.json', () => ({ default: {
  'local-solfeo-kids-m01-c05': ['preview'], 'local-solfeo-kids-m01-c02': ['paid'],
} }))

beforeEach(() => viewer.mockResolvedValue({ full: false, admin: false }))

it('limits preview media to the three ordered lessons and their recordings', async () => {
  for (const path of ['solfeo/lesson-1-1/example.mp3', 'solfeo-clase-1-leccion-v2.mp4',
    'solfeo/films/local-solfeo-m01-c05.mp4', 'solfeo/liam/a8fe8a8ea7a0f5dc.mp3']) {
    expect(protectedMedia('public/local-course-assets/' + path)).toBe(true)
    expect(await canReadReleaseMedia(path)).toBe(true)
    viewer.mockResolvedValueOnce(null)
    expect(await canReadReleaseMedia(path)).toBe(false)
  }
  for (const path of ['solfeo/films/local-solfeo-m01-c02.mp4', 'solfeo/aurielle/1234567890abcdef.mp3',
    'course-quiz/test.wav', 'module-one-exam-1.wav']) {
    expect(protectedMedia('public/local-course-assets/' + path)).toBe(true)
    expect(await canReadReleaseMedia(path)).toBe(false)
    viewer.mockResolvedValueOnce({ full: true, admin: false })
    expect(await canReadReleaseMedia(path)).toBe(true)
  }
})

it('keeps other instruments private even for subscribers', async () => {
  const path = 'codex-timbal.mp4'
  expect(protectedMedia('public/local-course-assets/' + path)).toBe(true)
  viewer.mockResolvedValueOnce({ full: true, admin: false })
  expect(await canReadReleaseMedia(path)).toBe(false)
  viewer.mockResolvedValueOnce({ full: true, admin: true })
  expect(await canReadReleaseMedia(path)).toBe(true)
})

it('serves searchable paragraphs only for authorized lessons', async () => {
  viewer.mockResolvedValueOnce(null)
  expect((await search()).status).toBe(401)
  const limited = await search()
  expect(limited.headers.get('Cache-Control')).toContain('no-store')
  expect(await limited.json()).toEqual({ 'local-solfeo-kids-m01-c05': ['preview'] })
  viewer.mockResolvedValueOnce({ full: true, admin: false })
  expect(Object.keys(await (await search()).json())).toHaveLength(2)
})

it('ties each new upload to its source item when signing media links', async () => {
  const file = '23260000-0000-4000-8000-000000000001.mp4'
  const request = (id: string, name = file) => uploadedMedia(new Request(
    'https://example.test/api/local-solfeo-media?itemId=' + id + '&file=' + name))
  const preview = 'local-solfeo-m01-c06-video'
  const paid = 'local-solfeo-m01-c02-video'
  expect((await request(paid)).status).toBe(403)
  expect((await request(preview, '../' + file)).status).toBe(404)
  expect(sign).not.toHaveBeenCalled()
  sign.mockResolvedValue({ data: { signedUrl: 'https://storage.example/signed' } })
  expect((await request(preview)).status).toBe(307)
  expect(sign).toHaveBeenCalledWith('authored-solfeo/' + preview + '/' + file, 900)
  viewer.mockResolvedValueOnce({ full: true, admin: false })
  expect((await request(paid)).status).toBe(307)
  expect(sign).toHaveBeenCalledWith('authored-solfeo/' + paid + '/' + file, 900)
})
