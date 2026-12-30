import { stat } from 'node:fs/promises'
import path from 'node:path'
import { publishedContentEnabled } from '@/lib/release/content'
import manifest from '@/lib/release/manifest.json'

// One complete, licensed performance, starting on the first beat. Never use
// individual voice samples or the editor's private test file as a fallback.
export async function staircaseRecording(singer:'Aurielle'|'Liam'='Aurielle') {
  const track = '/local-course-assets/solfeo/lesson-1-1/M01-L1.1-Clase-P04-Ej01-Escala-de-Do-mayor-' + singer + '-100bpm.mp3'
  const file = 'public' + track
  if (publishedContentEnabled()) {
    const files: Record<string, { bucket: string; sha: string }> = manifest.files
    const entry = files[file]
    return entry && ['play-sense-audio', 'course-release-media'].includes(entry.bucket) ? `${track}?v=${entry.sha}` : null
  }
  const local = await stat(path.join(process.cwd(), file)).catch(() => null)
  return local?.isFile() && local.size > 0 ? `${track}?v=${local.mtimeMs}` : null
}
