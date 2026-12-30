import { cache } from 'react'
import JSZip from 'jszip'
import { getSupabaseAdmin } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/supabase/require-admin'
import { canAccessCourse } from '@/lib/subscriptions'
import { SOLFEO_ID as courseId, kidsContentId } from '@/lib/solfeo/hybrid'
import { previewClasses } from '@/lib/payments/solfeo'
import manifest from './manifest.json'

const bucket = 'playsense-studio-scores'
const files = manifest.files as Record<string, { bucket: string; key: string }>
const missing = () => Object.assign(new Error('Document not found'), { code: 'ENOENT' })

// Request-scoped authorization: never cache a user's permission across requests.
const authorize = cache(async (write: boolean, outline: boolean, targetCourse: string = courseId) => {
  const client = await createClient()
  if (write) {
    const result = await requireAdmin(client)
    if ('error' in result) throw new Error(result.error)
    return
  }
  const { data: { user } } = await client.auth.getUser()
  if (!user) throw new Error('Not authenticated')
  if (outline) return // The authenticated course catalogue has no answer keys.
  const { data: profile } = await client.from('profiles').select('is_admin').eq('id', user.id).single()
  if (profile?.is_admin) return
  if (!await canAccessCourse(client, user.id, { id: targetCourse }, false)) throw new Error('Course access required')
})

// The release stores many lessons in the same private ZIP. Never mark an
// entire question/activities file public just to make the preview work.
const releasedPreview = cache(async () => {
  const outline = JSON.parse(await readReleaseDocument('local-artifacts/solfeo-course/structure.json'))
  return previewClasses(outline.sections)
})
export async function requireSolfeoLessonAccess(id?: string) {
  if (id && /^local-solfeo-(?:kids-)?m\d{2}-c\d{2}$/.test(id) &&
      (await releasedPreview()).has(kidsContentId(id)!)) return
  await authorize(false, false, courseId)
}
function entry(file: string) {
  // Newly imported audio settings have a content-derived identity, never a caller-supplied path.
  const value = files[file] ?? ((/^local-artifacts\/studio-preview\/audio-sources\/[a-f0-9]{64}\.json$/.test(file) || /^local-artifacts\/studio-preview\/backups\/[a-f0-9-]+(?:-before-clear)?-\d+\.json$/.test(file)) ? {bucket, key:`releases/${manifest.release}/${file}.zip`} : undefined)
  if (!value || value.bucket !== bucket || !value.key.endsWith('.zip')) throw missing()
  return value
}
export async function readReleaseDocument(file: string, itemId?: string): Promise<string> {
  const value = entry(file)
  const item = itemId?.match(/^(local-solfeo-(?:kids-)?m\d{2}-c\d{2})-(quiz|exercise)$/)
  if (item && /^local-artifacts\/solfeo(?:-infantil)?-course\/(questions|activities)\.json$/.test(file)) {
    await requireSolfeoLessonAccess(item[1])
    const bank = JSON.parse(await download(file, value))
    return JSON.stringify({ [item[0]]: bank[item[0]] })
  }
  const studio = itemId?.match(/^(local-solfeo-(?:kids-)?m\d{2}-c\d{2})-(video|exercise)$/)
  if (studio && file === 'local-artifacts/solfeo-course/studio.json') {
    await requireSolfeoLessonAccess(studio[1])
    const store = JSON.parse(await download(file, value))
    const sections = store.sections.filter((s: { itemId: string }) => s.itemId === studio[0])
    return JSON.stringify({ sections, media: { [studio[0]]: store.media[studio[0]] } })
  }
  const film = file.match(/^local-artifacts\/solfeo-course\/production\/films\/(local-solfeo-m\d{2}-c\d{2})\/manifest\.json$/)
  const book = film ?? file.match(/^local-artifacts\/solfeo-course\/(?:book-audit|production\/ready)\/(local-solfeo-m\d{2}-c\d{2})\.json$/)
  if (book) {
    await requireSolfeoLessonAccess(book[1])
    return download(file, value)
  }
  await authorize(file.endsWith('/studio-preview/drafts.json') || file.includes('/studio-preview/backups/'), /\/(?:solfeo-course|solfeo-infantil-course)\/structure\.json$/.test(file) || file.startsWith('local-artifacts/studio-preview/audio-sources/'), file.includes('/studio-preview/') ? '197b393d-6d41-4147-9802-574919aa51fa' : courseId)
  return download(file, value)
}

async function download(file: string, value: { key: string }) {
  const { data, error } = await getSupabaseAdmin().storage.from(bucket).download(value.key)
  if (error || !data) {
    // Storage's binary download wraps failed HTTP responses in StorageUnknownError.
    // Inspect the service code, not HTTP 400 alone (which can also mean bad input).
    let code = String((error as {statusCode?: string} | null)?.statusCode ?? '')
    const response = (error as {originalError?: Response} | null)?.originalError
    if (response && typeof response.clone === 'function') {
      try { code = String((await response.clone().json()).statusCode ?? code) } catch { /* Keep genuine service failures visible. */ }
    }
    if (code === '404' && !files[file]) throw missing()
    throw new Error('Unable to read published course document')
  }
  const archive = await JSZip.loadAsync(await data.arrayBuffer())
  const document = archive.file('document.json')
  if (!document) throw new Error('Invalid published course document')
  return document.async('string')
}
export async function writeReleaseDocument(file: string, text: string) {
  const value = entry(file)
  await authorize(true, false)
  // Keep authored JSON private inside an actual ZIP, a supported score package format.
  JSON.parse(text)
  const archive = await new JSZip().file('document.json', text).generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' })
  const { error } = await getSupabaseAdmin().storage.from(bucket).upload(value.key, archive, { upsert: true, contentType: 'application/zip', cacheControl: '0' })
  if (error) throw new Error('Unable to save published course document')
}
