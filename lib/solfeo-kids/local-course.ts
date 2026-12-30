import {earSection,earLessons,isEarTraining,earQuestions} from '../solfeo/ear-training'
import {favoriteSection} from './favorite-section'
import {isFavorite} from '../solfeo/hybrid'
import {favorites} from './favorites'
import {readLocalSolfeo} from '@/lib/courses/local-solfeo-draft'
import {localQuestions} from '@/lib/courses/local-solfeo-questions'
import {localActivities} from '@/lib/courses/local-solfeo-activities'
import {localizeRow} from '@/lib/i18n/localize'
import { intervalReview,mergePracticeQuestions } from '@/lib/solfeo/practice-policy'
import { publishedContentEnabled } from '@/lib/release/content'
import { readReleaseDocument, requireSolfeoLessonAccess } from '@/lib/release/documents'
/** Independent file-backed course. No remote mutation or fallback is allowed. */
import { headers } from 'next/headers'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { SectionWithClasses } from '@/components/admin/course-studio/types'
import type { CourseBookLesson } from '@/components/solfeo/first-document-lesson'
import type { QuizQuestion } from '@/types/modules'
import moduleOneSource from '@/lib/solfeo/module-one-book.json'
import { moduleOneTeachingLessons, moduleOneExam, moduleOneQuiz } from '@/lib/solfeo/module-one-assessment'
import { moduleTwoQuiz, moduleTwoExam } from '@/lib/solfeo/module-two-assessment'
import { courseQuestions } from '@/lib/solfeo/course-assessment'
import { bookQuestions } from '@/lib/solfeo/book-translation'
export const KIDS_COURSE_ID = 'solfeo-infantil-aplicado'
export const KIDS_ROUTE = '/dashboard/course/solfeo-aplicado'
const root = path.join(process.cwd(), 'local-artifacts/solfeo-infantil-course')
export async function kidsEnabled() {
 if (publishedContentEnabled()) return true
 const host = (await headers()).get('host')?.split(':')[0]
 return process.env.NODE_ENV === 'development' && (host === 'localhost' || host === '127.0.0.1')
}
async function read<T>(file:string):Promise<T> {
 if (!await kidsEnabled()) throw new Error('Children’s course is available only on localhost')
 return JSON.parse(publishedContentEnabled() ? await readReleaseDocument('local-artifacts/solfeo-infantil-course/'+file) : await readFile(path.join(root,file),'utf8'))
}
type KidsOutline = {courseId:string;title:string;title_es:string;description:string;description_es:string;thumbnail_url:string;sections:SectionWithClasses[]}
export async function readKidsOutline() {
 const [outline, classic] = await Promise.all([read<KidsOutline>('structure.json'), readLocalSolfeo()])
 const activeSections = new Set(classic.sections.map(section => section.id))
 const sections=outline.sections.filter(section => activeSections.has(section.id.replace('local-solfeo-kids-', 'local-solfeo-')))
 if(!sections.some(section=>isFavorite(section.id)))sections.push(favoriteSection())
 if(!sections.some(section=>isEarTraining(section.id)))sections.push(earSection())
 return {...outline,sections}
}
export function rekeyQuestions(questions:QuizQuestion[],classId:string,kind='quiz') {
 return questions.map((q,i)=>({...q,id:`${classId}-${kind}-q${i+1}`,class_item_id:`${classId}-${kind}`}))
}
export async function readKidsLesson(id:string,locale:string) {
 if(!/^local-solfeo-kids-m\d{2}-c\d{2}$/.test(id))return null
 const outline=await readKidsOutline(),classes=outline.sections.flatMap(m=>m.classes),index=classes.findIndex(c=>c.id===id)
 if(index<0)return null
 const moduleNumber=Number(id.match(/-m(\d+)/)![1]),number=Number(id.slice(-2))
 let book:CourseBookLesson
 if(isEarTraining(id)){
  if(publishedContentEnabled())await requireSolfeoLessonAccess()
  const lesson=earLessons[number-1], es=locale==='es'
  book={id,module:14,number,title:lesson.title[es?0:1],
   pages:lesson.pages.map((title,i)=>({title:title[es?0:1],blocks:[{type:'ear-training',step:i}]})),
   practice:[],vectors:{},nextHref:classes[index+1]?KIDS_ROUTE+'?class='+classes[index+1].id:'/dashboard/courses'}
  return {book,quiz:earQuestions(id,number,es),exercise:[]}
 }
 if(isFavorite(id)){
  if(publishedContentEnabled())await requireSolfeoLessonAccess()
  const song=favorites[number-1]
  if(!song)return null
  const title=locale==='es'?song.title:song.en
  book={id,module:11,number,displayModule:11,displayNumber:number,title,lessonOnly:true,
    favorite:{bpm:song.bpm,beats:song.meter[0]===6?2:song.meter[0]},
    pages:[{title,blocks:[]}],practice:[],vectors:{},nextHref:''}
 }else if(moduleNumber===1){
  const teaching=moduleOneTeachingLessons[number-1]
  book={id,module:moduleNumber,number,title:teaching?.title??classes[index].title_es??classes[index].title,pages:teaching?.pages??[],practice:teaching?.practice??[],vectors:moduleOneSource.vectors as CourseBookLesson['vectors'],nextHref:'',exam:number===8}
 }else {
  // Both presentations consume the classic manual, including its audio timelines.
  const file='local-artifacts/solfeo-course/book-audit/'+id.replace('local-solfeo-kids-','local-solfeo-')+'.json'
  const source=JSON.parse(publishedContentEnabled()?await readReleaseDocument(file):await readFile(path.join(process.cwd(),file),'utf8')) as CourseBookLesson
  book={...source,id}
 }
 book.nextHref=classes[index+1]&&(!isFavorite(classes[index+1].id)||isFavorite(id))?`${KIDS_ROUTE}?class=${classes[index+1].id}`:'/dashboard/courses'
 if(book.lessonOnly)return {book,quiz:[],exercise:[]}
 if((moduleNumber===2&&(number===5||number===7))||(moduleNumber===3&&(number===1||number===2||number===16))){const canonical=id.replace('local-solfeo-kids-','local-solfeo-');const quiz=(await localQuestions(canonical+'-quiz')).map(q=>localizeRow({...q},locale==='es'?'es':'en',['question','explanation','options'])!);return {book,quiz,exercise:[]}}
 if(moduleNumber===1||(moduleNumber===2&&(number===2||number===3||number===4||number===6))){
  const canonical=id.replace('local-solfeo-kids-','local-solfeo-')
  const quiz=(await localQuestions(canonical+'-quiz')).map(q=>localizeRow({...q},locale==='es'?'es':'en',['question','explanation','options'])!)
  const activities=number===7?undefined:number===8?[]:await localActivities(canonical+'-exercise')
  return {book,quiz,exercise:[],activities}
 }
 const stored=await read<Record<string,QuizQuestion[]>>('questions.json')
 let quiz=(moduleNumber===1?(number===8?moduleOneExam:moduleOneQuiz(number)):moduleNumber===2?(book.exam?moduleTwoExam(locale):moduleTwoQuiz(number,locale)):courseQuestions(book,locale))
 quiz=bookQuestions(quiz,locale)
 if(book.replaceLegacyQuiz)return {book,quiz:rekeyQuestions(quiz,id),exercise:[]}
 const exercise=bookQuestions(intervalReview(stored,id),locale)
 return {book,quiz:rekeyQuestions((moduleNumber===2&&number===1?quiz:mergePracticeQuestions(quiz,exercise)),id),exercise:[]}
}
