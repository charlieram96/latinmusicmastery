import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { GET } from '../[...asset]/route'

vi.mock('@/lib/release/manifest.json', () => ({
  default: { files: Object.fromEntries(['aurielle', 'liam', 'lesson-1-1'].map(folder => [
    'public/local-course-assets/solfeo/' + folder + '/song.mp3',
    { bucket: 'play-sense-audio', key: 'released/' + folder + '/song.mp3' },
  ])) },
}))

const remote = vi.fn<typeof fetch>()
beforeEach(() => {
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://storage.example')
  vi.stubGlobal('fetch', remote)
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  remote.mockReset()
})

function request(folder: string, range?: string) {
  const asset = ['solfeo', folder, 'song.mp3']
  const headers = new Headers({ Cookie: 'session=private', Authorization: 'private' })
  if (range) headers.set('Range', range)
  return GET(new Request('https://example.com/' + asset.join('/'), { headers }), {
    params: Promise.resolve({ asset }),
  })
}

it.each(['liam','aurielle','lesson-1-1'])('streams %s without redirects or forwarding credentials', async folder => {
  remote.mockResolvedValueOnce(new Response('mp3', { headers: { 'Set-Cookie': 'test', 'Content-Length': '3' } }))
  const result = await request(folder)
  const [url, options] = remote.mock.calls[0]
  expect(String(url)).toBe('https://storage.example/storage/v1/object/public/play-sense-audio/released/' + folder + '/song.mp3')
  expect(options?.headers).toEqual({})
  expect(options?.redirect).toBe('error')
  expect(result.status).toBe(200)
  expect(result.headers.has('location')).toBe(false)
  expect(result.headers.has('set-cookie')).toBe(false)
  expect(result.headers.get('content-type')).toBe('audio/mpeg')
  expect(result.headers.get('cache-control')).toBe('private, max-age=3600')
  expect(result.headers.get('vary')).toBe('Range')
  expect(result.headers.get('content-length')).toBe('3')
  expect(await result.text()).toBe('mp3')
})

it.each([[206, 'bytes 1-2/3'], [416, 'bytes */3']] as const)('preserves range status %i and avoids caching partial audio', async (status, contentRange) => {
  remote.mockResolvedValueOnce(new Response(null, {status, headers: {'Content-Range':contentRange}}))
  const range = status === 206 ? 'bytes=1-2' : 'bytes=5-'
  const result = await request('liam', range)
  expect(remote.mock.calls[0][1]?.headers).toEqual({ Range: range })
  expect(result.status).toBe(status)
  expect(result.headers.get('content-range')).toBe(contentRange)
  expect(result.headers.get('cache-control')).toBe('no-store')
})

it('only serves approved files and handles a missing recording without changing singer', async () => {
  expect((await request('private')).status).toBe(404)
  expect(remote).not.toHaveBeenCalled()
  remote.mockResolvedValueOnce(new Response('internal details', { status: 404 }))
  const result = await request('aurielle')
  expect(result.status).toBe(502)
  expect(await result.text()).toBe('Audio unavailable')
  expect(remote).toHaveBeenCalledOnce()
})
