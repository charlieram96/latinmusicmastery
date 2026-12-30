import { redirect } from 'next/navigation'
import { getSolfeoViewer } from '@/lib/subscriptions'
import { previewClasses } from '@/lib/payments/solfeo'
import { KidsLocalCoursePage } from '@/components/solfeo-kids/local-course-page'
import {SolfeoCourseDetails} from '@/components/solfeo/local-course-details'
import {readKidsOutline,KIDS_ROUTE} from '@/lib/solfeo-kids/local-course'
import {readLocalSolfeo} from '@/lib/courses/local-solfeo-draft'
import {getServerLocale} from '@/lib/i18n/server'

export default async function Page({searchParams}:{searchParams:Promise<{class?:string;module?:string}>}) {
 const query=await searchParams
 if(query.class||query.module)return <KidsLocalCoursePage searchParams={Promise.resolve(query)}/>
 const [outline,classic,locale,viewer]=await Promise.all([readKidsOutline(),readLocalSolfeo(),getServerLocale(),getSolfeoViewer()])
 if (!viewer) redirect('/login')
 const free = previewClasses(outline.sections)
 const es=locale==='es'
 const sections=outline.sections.map(s=>({id:s.id,title:(es?s.title_es:s.title)||s.title,description:(es?s.description_es:s.description)??null,href:`${KIDS_ROUTE}?module=${s.id}`,classes:s.classes.map(c=>({id:c.id,title:(es?c.title_es:c.title)||c.title,is_free:free.has(c.id),href:`${KIDS_ROUTE}?class=${c.id}`,items:c.items.map(i=>({id:i.id,item_type:i.item_type,video_duration_seconds:i.video_duration_seconds??null})),totalItems:c.items.length,completedItems:0}))}))
 return <SolfeoCourseDetails hasAccess={viewer.full} sections={sections} description={(es?classic.description_es:classic.description)??''} descriptionKids={(es?outline.description_es:outline.description)??''}/>
}
