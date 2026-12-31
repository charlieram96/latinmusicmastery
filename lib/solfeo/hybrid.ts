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
/** Only the numbered singing studies. Keep the authored titles intact for Kids. */
export function repertoireTitle(title:string,kids:boolean,code?:string) {
 const parts=/^((?:Lección|Lesson) \d+) · (.+)$/.exec(title)
 if(!parts)return title
 const number=code??parts[1]
 const subject=parts[2]
 if(kids)return number+' · '+subject
 const key=subject.replace(/^(?:Lectura inicial|(?:Repaso de )?Síncopas) en do mayor$/i,'Do mayor')
  .replace(/^(?:Beginning reading|Syncopation(?: review)?) in C major$/i,'C major')
 const tonal=/\b(?:mayor|menor|major|minor)\b/i.test(key)||/^(?:De Sol a Re|From G to D)$/i.test(key)
 return tonal?number+' · '+key:number
}

export const finaleTitle = {
  title_es:'10.61 · Dictados finales y despedida',
  title:'10.61 · Final dictations and farewell',
}

// The stable ID for the farewell predates the insertion and reordering of studies.
export function labelRepertoireFinale(sections:{id:string;classes:{id:string;title:string|null;title_es?:string|null}[]}[]) {
  const section=sections.find(s=>/^local-solfeo-(?:kids-)?m11$/.test(s.id))
  const finale=section?.classes.find(c=>c.id===section.id+'-c42')
  if(finale) Object.assign(finale,finaleTitle)
}

export function visibleSolfeoSections<T extends {id:string;classes?:{title:string|null}[]}>(sections:T[],kids:boolean):T[] {
 if(kids)return sections
 return sections.filter(s=>!isFavorite(s.id)).map(s=>{
  if(!/^local-solfeo-(?:kids-)?m11$/.test(s.id)||!s.classes)return s
  return {...s,classes:s.classes.map((lesson,i)=>lesson.title
   ?{...lesson,title:repertoireTitle(lesson.title,false,'10.'+(i+1))}:lesson)}
 })
}

// Stable course order used by standalone previews and dictations.
export const moduleOneSequence = [1, 5, 6, 2, 3, 4, 8]
