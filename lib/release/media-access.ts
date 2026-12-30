import { getSolfeoViewer } from '@/lib/subscriptions'
import { canReadSolfeoItem } from '@/lib/solfeo/lesson-access'

// Published singing performances are addressed by musical phrase, not by
// lesson. Both singers use the same keys. Only allow the three preview sets.
const previewPhrases: Record<string, string[]> = {
  'local-solfeo-m01-c01': ['01af59593ec2a335', 'aaafa5cd49144477', 'ef2c38401d9cf7c0', 'e093ef4260856fe2', '217eccb4e4a48300', '5a9bd3e677431df4'],
  'local-solfeo-m01-c05': ['ff94ea098a2b3bb3', '5636145a703bc3d6'],
  'local-solfeo-m01-c06': ['a8fe8a8ea7a0f5dc', 'efa0b1cc860a8d82', '5cdbd3ff57c3551d', '0d15c3e49d18f76c', '140550d8de468f7e', 'f584f654db31931c', 'ad25cbdefe1eb6c8'],
}

export async function canReadReleaseMedia(path: string) {
  const viewer = await getSolfeoViewer()
  if (!viewer) return false
  if (viewer.admin) return true
  if (!/^(solfeo\/|solfeo-clase-|course-quiz\/|module-\w+-exam-)/.test(path)) return false
  if (viewer.full) return true
  if (path.startsWith('solfeo/lesson-1-1/') || path === 'solfeo-clase-1-leccion-v2.mp4') {
    return canReadSolfeoItem('local-solfeo-m01-c01')
  }
  const id = path.match(/\/(local-solfeo-m\d{2}-c\d{2})(?:-|\.)/)?.[1]
  if (id) return canReadSolfeoItem(id)
  const key = path.match(/^solfeo\/(?:aurielle|liam)\/([a-f0-9]{16})\.mp3$/)?.[1]
  const lesson = key && Object.keys(previewPhrases).find(id => previewPhrases[id].includes(key))
  return !!lesson && canReadSolfeoItem(lesson)
}
