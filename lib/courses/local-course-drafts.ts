/** Development-only course outlines. Never read or write these drafts in production. */
import { headers } from 'next/headers'
import { readFile, writeFile, rename } from 'node:fs/promises'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import type { SectionWithClasses } from '@/components/admin/course-studio/types'
import type { Database } from '@/types/database'

type Course = Database['public']['Tables']['courses']['Row'] & {
  teacher?: any; musical_style?: any
}
type DraftSection = SectionWithClasses & Record<string, unknown> & { classes: (SectionWithClasses['classes'][number] & { items: (SectionWithClasses['classes'][number]['items'][number] & Record<string, unknown>)[] })[] }
type Draft = { course: Course; sections: DraftSection[] }
type Store = { version: number; courses: Draft[] }
const file = path.join(process.cwd(), 'local-artifacts/course-drafts/timbal.json')
export async function localCourseDraftsEnabled() {
  if (process.env.NODE_ENV !== 'development') return false
  const host = (await headers()).get('host')?.split(':')[0]
  return host === 'localhost' || host === '127.0.0.1'
}
async function readStore(): Promise<Store> {
  try { return JSON.parse(await readFile(file, 'utf8')) }
  catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return { version: 1, courses: [] }; throw error }
}
function owns(draft: Draft, id: string) {
  return draft.course.id === id || draft.course.slug === id || draft.sections.some(s => s.id === id || s.classes.some(c => c.id === id || c.items.some(i => i.id === id)))
}
export async function localCourseDraft(id: string): Promise<Draft | null> {
  if (!await localCourseDraftsEnabled()) return null
  return (await readStore()).courses.find(d => owns(d, id)) ?? null
}
export async function usesLocalCourseDraft(id: string) { return !!await localCourseDraft(id) }
export const newLocalCourseId = () => 'local-course-' + randomUUID()
let pending: Promise<unknown> = Promise.resolve()
async function editDraft<T>(id: string, edit: (draft: Draft) => T): Promise<T> {
  if (!await localCourseDraftsEnabled()) throw new Error('Course drafts are available only on localhost')
  const operation = pending.then(async () => {
    const store = await readStore(); const draft = store.courses.find(d => owns(d,id))
    if (!draft) throw new Error('Local course draft not found')
    const result = edit(draft)
    await writeFile(file + '.tmp', JSON.stringify(store,null,2)+'\n'); await rename(file + '.tmp', file)
    return result
  })
  pending = operation.catch(() => undefined)
  return operation
}
export async function editLocalCourseSections<T>(id: string, edit: (sections: SectionWithClasses[]) => T) {
  return editDraft(id, draft => edit(draft.sections))
}
export async function editLocalCourseSettings(id: string, patch: Partial<Database['public']['Tables']['courses']['Row']>) {
  return editDraft(id, draft => { Object.assign(draft.course,patch); return { data: draft.course } })
}
/** Resolve the moved module's owner for student navigation and Studio return links. */
export async function localCourseClass(id: string) {
  const draft = await localCourseDraft(id)
  if (!draft) return null
  const section = draft.sections.find(s => s.classes.some(c => c.id === id))
  const cls = section?.classes.find(c => c.id === id)
  return section && cls ? { ...cls, section: { ...section, course: draft.course } } : null
}
export async function localCourseSection(id: string) {
  const draft = await localCourseDraft(id)
  const section = draft?.sections.find(s => s.id === id)
  return draft && section ? { ...section, course: draft.course } : null
}
