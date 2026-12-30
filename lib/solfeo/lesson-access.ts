import { getSolfeoViewer } from '@/lib/subscriptions'
import { previewClasses } from '@/lib/payments/solfeo'
import { readLocalSolfeo } from '@/lib/courses/local-solfeo-draft'
import { kidsContentId } from './hybrid'

/** Item suffixes must be exact. A free ID prefix never authorizes an arbitrary file. */
export async function canReadSolfeoItem(id: string) {
  const viewer = await getSolfeoViewer()
  if (!viewer) return false
  if (viewer.full) return true
  const match = /^(local-solfeo-(?:kids-)?m\d{2}-c\d{2})(?:-exercise|-quiz|-video)?$/.exec(id)
  return !!match && previewClasses((await readLocalSolfeo()).sections).has(kidsContentId(match[1])!)
}
