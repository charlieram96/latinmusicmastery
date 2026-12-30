import { beforeEach, expect, it, vi } from 'vitest'
import JSZip from 'jszip'
const mocks = vi.hoisted(() => ({ user: true, admin: false, access: false, download: vi.fn(), upload: vi.fn() }))
vi.mock('@/lib/release/manifest.json', () => ({ default: { release: 'test', files: {
  ...Object.fromEntries(['structure.json', 'studio.json', 'questions.json', 'production/films/local-solfeo-m01-c06/manifest.json']
    .map(name => ['local-artifacts/solfeo-course/' + name, { bucket: 'playsense-studio-scores', key: name + '.zip' }])),
  'local-artifacts/solfeo-infantil-course/books/local-solfeo-kids-m01-c01.json': { bucket: 'playsense-studio-scores', key: 'private/book.json.zip' },
} } }))
vi.mock('@/lib/supabase/admin', () => ({ getSupabaseAdmin: () => ({ storage: { from: () => ({ download: mocks.download, upload: mocks.upload }) } }) }))
vi.mock('@/lib/supabase/server', () => ({ createClient: async () => ({
  auth: { getUser: async () => ({ data: { user: mocks.user ? { id: 'student' } : null } }) },
  from: (table: string) => ({ select: () => ({ eq: () => ({ single: async () => ({ data: table === 'profiles' ? { is_admin: mocks.admin } : { id: 'course', instrument: 'Solfeo' } }) }) }) }),
}) }))
vi.mock('@/lib/subscriptions', () => ({ canAccessCourse: async () => mocks.access }))
vi.mock('@/lib/supabase/require-admin', () => ({ requireAdmin: async () => mocks.admin ? { userId: 'admin' } : { error: 'Admin only' } }))
import { readReleaseDocument, writeReleaseDocument } from '../documents'
const file = 'local-artifacts/solfeo-infantil-course/books/local-solfeo-kids-m01-c01.json'
beforeEach(() => { vi.clearAllMocks(); mocks.user = true; mocks.admin = false; mocks.access = false })
it('never downloads private course content for unauthenticated or unenrolled readers', async () => {
  mocks.user = false
  await expect(readReleaseDocument(file)).rejects.toThrow('Not authenticated')
  mocks.user = true
  await expect(readReleaseDocument(file)).rejects.toThrow('Course access required')
  expect(mocks.download).not.toHaveBeenCalled()
})
it('reads the exact authored JSON from a private ZIP after course authorization', async () => {
  mocks.access = true
  const payload = await new JSZip().file('document.json', '{"title":"Cáscara"}').generateAsync({ type: 'uint8array' })
  mocks.download.mockResolvedValue({ data: new Blob([new Uint8Array(payload)]), error: null })
  expect(JSON.parse(await readReleaseDocument(file))).toEqual({ title: 'Cáscara' })
})
it('rejects unknown paths and prevents students from changing authored content', async () => {
  await expect(readReleaseDocument('../../.env.local')).rejects.toMatchObject({ code: 'ENOENT' })
  await expect(writeReleaseDocument(file, '{}')).rejects.toThrow('Admin only')
  expect(mocks.upload).not.toHaveBeenCalled()
})
it('stores admin edits in an actual private ZIP without changing permissions', async () => {
  mocks.admin = true; mocks.upload.mockResolvedValue({ error: null })
  await writeReleaseDocument(file, '{"title":"Updated"}')
  const archive = await JSZip.loadAsync(mocks.upload.mock.calls[0][1])
  expect(JSON.parse(await archive.file('document.json')!.async('string'))).toEqual({ title: 'Updated' })
  expect(mocks.upload.mock.calls[0][2]).toMatchObject({ contentType: 'application/zip' })
})

it('recognizes a missing optional audio setting wrapped by binary Storage downloads', async () => {
  mocks.download.mockResolvedValue({data:null,error:{name:'StorageUnknownError',originalError:new Response(JSON.stringify({statusCode:'404',code:'NoSuchKey'}),{status:400})}})
  await expect(readReleaseDocument('local-artifacts/studio-preview/audio-sources/'+ '0'.repeat(64)+'.json')).rejects.toMatchObject({code:'ENOENT'})
})
it('does not disguise authorization or service failures as missing audio settings', async () => {
  mocks.download.mockResolvedValue({data:null,error:{originalError:new Response(JSON.stringify({statusCode:'403'}),{status:400})}})
  await expect(readReleaseDocument('local-artifacts/studio-preview/audio-sources/'+ '0'.repeat(64)+'.json')).rejects.toThrow('Unable to read published course document')
})

it('opens individual preview content without exposing bundled questions or studio scores', async () => {
  const root = 'local-artifacts/solfeo-course/'
  const free = 'local-solfeo-m01-c06'
  const locked = 'local-solfeo-m01-c02'
  const documents: Record<string, unknown> = {
    'structure.json': { sections: [{ classes: ['01', '05', '06', '02'].map(n => ({ id: 'local-solfeo-m01-c' + n })) }] },
    'questions.json': { [free + '-quiz']: ['free'], [locked + '-quiz']: ['locked'] },
    'studio.json': {
      sections: [free, locked].map(id => ({ itemId: id + '-video' })),
      media: { [free + '-video']: 1, [locked + '-video']: 2 },
    },
    ['production/films/' + free + '/manifest.json']: { chapters: [] },
  }
  mocks.download.mockImplementation(async (key: string) => {
    const json = JSON.stringify(documents[key.slice(0, -4)])
    const payload = await new JSZip().file('document.json', json).generateAsync({ type: 'uint8array' })
    return { data: new Blob([new Uint8Array(payload)]), error: null }
  })
  mocks.user = false
  await expect(readReleaseDocument(root + 'questions.json', free + '-quiz')).rejects.toThrow('Not authenticated')
  mocks.user = true
  for (const id of [undefined, locked + '-quiz', free + '-quiz-other']) {
    await expect(readReleaseDocument(root + 'questions.json', id)).rejects.toThrow('Course access required')
  }
  expect(JSON.parse(await readReleaseDocument(root + 'questions.json', free + '-quiz'))).toEqual({ [free + '-quiz']: ['free'] })
  expect(JSON.parse(await readReleaseDocument(root + 'studio.json', free + '-video'))).toEqual({
    sections: [{ itemId: free + '-video' }], media: { [free + '-video']: 1 },
  })
  expect(JSON.parse(await readReleaseDocument(root + 'production/films/' + free + '/manifest.json'))).toEqual({ chapters: [] })
})
