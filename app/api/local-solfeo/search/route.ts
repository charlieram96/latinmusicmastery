import { readLocalSolfeo } from '@/lib/courses/local-solfeo-draft'
import { previewClasses } from '@/lib/payments/solfeo'
import index from '@/lib/solfeo/course-search-index.json'
import { getSolfeoViewer } from '@/lib/subscriptions'

// The search index contains entire paragraphs. Keep it out of public JS bundles.
// Every reader can still search the titles from the course outline.
export async function GET() {
  const viewer = await getSolfeoViewer()
  if (!viewer) return new Response(null, { status: 401 })
  const free = viewer.full ? null : previewClasses((await readLocalSolfeo()).sections)
  return Response.json(free ? Object.fromEntries(Object.entries(index).filter(([id]) => free.has(id))) : index, {
    headers: { 'Cache-Control': 'private, no-store' },
  })
}
