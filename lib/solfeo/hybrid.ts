/** One public course, preserving the authored IDs of both content variants. */
export const SOLFEO_ROUTE='/dashboard/course/solfeo-aplicado'
export const SOLFEO_AUTHOR_ROUTE='/admin/courses/solfeo-aplicado'
export const SOLFEO_ID='12468ffa-f23f-4e89-b2a2-ac28ffec3540'
export function kidsContentId(id:string|undefined){return id?.replace(/^local-solfeo-(?!kids-)/,'local-solfeo-kids-')}
export function solfeoPresentation(kids:boolean,es:boolean){return {
 title:kids?(es?'Solfeo Infantil Aplicado':'Applied Solfege for Kids'):(es?'Solfeo Aplicado':'Applied Solfege'),
 thumbnailUrl:kids?'/local-course-assets/solfeo-infantil-cover.svg':'/local-course-assets/solfeo-aplicado-cover.png',
}}

// The shared module 10 already uses m11 internally. Never reuse a retired id.
export const favoritesId='local-solfeo-kids-m13'
export const isFavorite=(id?:string|null)=>id===favoritesId || !!id?.startsWith(favoritesId+'-c')
export function visibleSolfeoSections<T extends {id:string}>(sections:T[],kids:boolean) {
 return kids?sections:sections.filter(s=>!isFavorite(s.id))
}

// Module 1 teaches rhythm before staff reading. Keep its authored lesson numbers.
export function lessonNumberInOrder(lesson: {id:string; title:string}, index:number) {
  const authored = /^local-solfeo-(?:kids-)?m01-c/.test(lesson.id)
    && lesson.title.match(/^1\.(\d+)\s*[:·–-]/)
  return authored ? Number(authored[1]) : index + 1
}
