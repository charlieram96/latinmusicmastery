import { moduleOneIntroduction } from '@/lib/solfeo/module-one-assessment'
import { getSolfeoViewer } from '@/lib/subscriptions'
import { previewClasses } from '@/lib/payments/solfeo'
import { CourseLock } from '@/components/solfeo/course-lock'
import {isEarTraining} from '@/lib/solfeo/ear-training'
import {getPulsePracticeScore} from '@/app/actions/solfeo-pulse-practice'
import { CourseCount } from './course-count'
import { isFavorite, kidsContentId, SOLFEO_ID, SOLFEO_AUTHOR_ROUTE } from '@/lib/solfeo/hybrid'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { kidsEnabled, readKidsOutline, readKidsLesson, KIDS_ROUTE } from '@/lib/solfeo-kids/local-course'
import { getTranslation } from '@/lib/i18n'
import { getServerLocale } from '@/lib/i18n/server'
import { CoursePreviewShell } from '@/components/solfeo/course-preview-shell'
import { KidsCourseExperience } from './kids-course-experience'
import { StaircaseRecordingProvider } from '@/components/solfeo/staircase-voice'
import { staircaseRecording } from '@/lib/solfeo/staircase-recording'
export async function KidsLocalCoursePage({searchParams,editor=false}:{searchParams:Promise<{class?:string;module?:string;activity?:string;page?:string}>;editor?:boolean}) {
 if(!await kidsEnabled())notFound()
 const [locale,outline,query,viewer]=await Promise.all([getServerLocale(),readKidsOutline(),searchParams,getSolfeoViewer()]),es=locale==='es'
 if (!viewer) redirect('/login')
 if (editor && !viewer.admin) notFound()
 const free = previewClasses(outline.sections)
 query.class=kidsContentId(query.class);query.module=kidsContentId(query.module)
 const route=editor?SOLFEO_AUTHOR_ROUTE:KIDS_ROUTE
 // Saved links to the former 4.17 now open the chromatic scale in 3.1.
 if(query.class==='local-solfeo-kids-m07-c01')redirect(`${route}?class=local-solfeo-kids-m03-c14`)
 if(query.class==='local-solfeo-kids-m01-c07')redirect(`${route}?class=local-solfeo-kids-m01-c05`)
 // Retired opening lesson: old bookmarks and remembered links open the new first class.
 if(query.class==='local-solfeo-kids-m04-c01')redirect(`${route}?class=local-solfeo-kids-m04-c02`)
 // Keep saved links to the merged relative-minor and triad lessons usable.
 if(query.class==='local-solfeo-kids-m05-c05'||query.class==='local-solfeo-kids-m05-c06')redirect(`${route}?class=local-solfeo-kids-m05-c01`)
 const sections=outline.sections.map(s=>({id:s.id,title:(es?s.title_es:s.title)||s.title,href:`${route}?module=${s.id}`,totalItems:s.classes.reduce((n,c)=>n+c.items.length,0),completedItems:0,classes:s.classes.map(c=>({id:c.id,title:(es?c.title_es:c.title)||c.title,href:`${route}?class=${c.id}`,totalItems:c.items.length,completedItems:0,isFree:free.has(c.id)}))}))
 const classId=query.module?sections.find(s=>s.id===query.module)?.classes[0]?.id:query.class??sections[0]?.classes[0]?.id
 const section=sections.find(s=>s.classes.some(c=>c.id===classId)),lesson=section?.classes.find(c=>c.id===classId)
 if(!classId||!section||!lesson)notFound()
 if (!viewer.full && !lesson.isFree) {
  const firstFree=sections.flatMap(s=>s.classes).find(c=>c.isFree)
  return <CourseLock previewHref={firstFree?.href??route} title={lesson.title} />
 }
 const [data,pulseScore]=await Promise.all([readKidsLesson(classId,locale),classId==='local-solfeo-kids-m02-c01'?getPulsePracticeScore().catch(()=>null):Promise.resolve(undefined)])
 if(!data)notFound()
 if(editor)data.book.nextHref=data.book.nextHref.replace(KIDS_ROUTE,route)
 const resume=!editor&&typeof query.activity==='string'?{activity:query.activity,page:Number(query.page)}:undefined
 const welcome=!query.class||!!query.module
 const staircase=!welcome&&classId==='local-solfeo-kids-m01-c01'
 const title=es?outline.title_es:outline.title
 return <CoursePreviewShell hasAccess={viewer.full} sections={sections} classId={welcome?null:classId} sectionId={section.id} courseId={SOLFEO_ID} courseTitle={title} courseImageUrl={outline.thumbnail_url}>
  <StaircaseRecordingProvider src={staircase?await staircaseRecording():null} maleSrc={staircase?await staircaseRecording('Liam'):null} editor={staircase&&editor}>
  <KidsCourseExperience editor={editor} pulseScore={pulseScore} resume={resume} key={classId+locale+welcome+(resume?.activity??'')+(resume?.page??'')} {...data} welcome={welcome?{introduction:data.book.module===1?moduleOneIntroduction:undefined,startHref:lesson.href!,lessons:section.classes.map(item=>item.title),classicCount:sections.filter(s=>!isFavorite(s.id)).length}:undefined} headerContext={{courseTitle:title,title:lesson.title,module:section.title,editorLinks:viewer.admin && <>
    <CourseCount es={es} sections={sections.map(s=>({id:s.id,count:s.classes.length}))}/>
    <Link href="/dashboard/courses">{getTranslation(locale,'courseFrame.browse')}</Link>
    {editor&&!isFavorite(classId)&&!isEarTraining(classId)&&<><strong>{getTranslation(locale,'courseFrame.author')}</strong><Link href={`/admin/courses/${SOLFEO_ID}?class=${classId.replace('local-solfeo-kids-','local-solfeo-')}`}>{getTranslation(locale,'courseFrame.configure')}</Link></>}
    <Link className="text-primary" href={`${editor?KIDS_ROUTE:SOLFEO_AUTHOR_ROUTE}?class=${classId}`}>{editor?getTranslation(locale,'courseFrame.student'):getTranslation(locale,'courseFrame.author')}</Link></>}}/>
  </StaircaseRecordingProvider>
 </CoursePreviewShell>
}
