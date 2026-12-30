import { moduleOneManual, moduleOneExam, moduleOneQuiz } from '@/lib/solfeo/module-one-assessment'
import { canReadSolfeoItem } from '@/lib/solfeo/lesson-access'
import {localActivities} from '@/lib/courses/local-solfeo-activities'
import {localQuestions} from '@/lib/courses/local-solfeo-questions'
import { publishedContentEnabled } from '@/lib/release/content'
import { readReleaseDocument } from '@/lib/release/documents'
import {readFile} from 'node:fs/promises'
import path from 'node:path'
import {usesLocalSolfeo} from '@/lib/courses/local-solfeo-draft'
export async function GET(_request:Request,{params}:{params:Promise<{classId:string}>}){
 const {classId}=await params
 if (!await canReadSolfeoItem(classId)) return new Response('Course access required', {status:403})
 if(!/^local-solfeo-m\d{2}-c\d{2}$/.test(classId)||!await usesLocalSolfeo(classId))return new Response('Not found',{status:404})
 if (/^local-solfeo-m01-c0[1-68]$/.test(classId)) {
  const number = Number(classId.slice(-2))
  return Response.json({ ...moduleOneManual(number), quiz: number === 8 ? moduleOneExam : moduleOneQuiz(number) },
    { headers: { 'Cache-Control': 'private, no-store' } })
 }
 try{if((classId==='local-solfeo-m02-c05'||classId==='local-solfeo-m02-c07'||classId==='local-solfeo-m03-c01'||classId==='local-solfeo-m03-c02'||classId==='local-solfeo-m03-c16')){const file='local-artifacts/solfeo-course/book-audit/'+classId+'.json';const book=JSON.parse(publishedContentEnabled()?await readReleaseDocument(file):await readFile(path.join(process.cwd(),file),'utf8'));return Response.json({...book,authoredQuestions:await localQuestions(classId+'-quiz')},{headers:{'Cache-Control':'no-store'}})}if(['local-solfeo-m02-c02','local-solfeo-m02-c03','local-solfeo-m02-c04','local-solfeo-m02-c06'].includes(classId)){const file='local-artifacts/solfeo-course/book-audit/'+classId+'.json';const book=JSON.parse(publishedContentEnabled()?await readReleaseDocument(file):await readFile(path.join(process.cwd(),file),'utf8'));return Response.json({...book,activities:await localActivities(classId+'-exercise'),authoredQuestions:await localQuestions(classId+'-quiz')},{headers:{'Cache-Control':'no-store'}})}return new Response((publishedContentEnabled()?await readReleaseDocument('local-artifacts/solfeo-course/book-audit/'+classId+'.json'):await readFile(path.join(process.cwd(),'local-artifacts/solfeo-course/book-audit',classId+'.json'),'utf8')),{headers:{'Content-Type':'application/json','Cache-Control':'no-store'}})}catch(error){if((error as NodeJS.ErrnoException).code==='ENOENT')return new Response('Not found',{status:404});throw error}
}
