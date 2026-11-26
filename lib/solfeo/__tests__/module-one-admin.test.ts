import {describe,it,expect} from 'vitest'
import {readFileSync,writeFileSync} from 'node:fs'
import {moduleOneActivities,moduleOneAdminQuestions} from '../module-one-admin'
import {traceQuestion,validateActivities} from '../activity-catalog'
import {drawingGuides,readDrawing} from '../rhythm-drawing'
import {gradeQuestionScore} from '@/lib/quiz/grading'
import type {QuizQuestion} from '@/types/modules'
const legacy=JSON.parse(readFileSync('local-artifacts/solfeo-infantil-course/questions.json','utf8'))
describe('Module one authoring migration',()=>{
 it('preserves every current class and final exam with bilingual questions and stable answers',()=>{
  const questions:Record<string,QuizQuestion[]>={},activities:Record<string,ReturnType<typeof moduleOneActivities>>={}
  for(const n of [1,2,3,4,5,6,8]){
   const id=`local-solfeo-m01-c${String(n).padStart(2,'0')}`
   const q=moduleOneAdminQuestions(n,legacy[id.replace('local-solfeo-','local-solfeo-kids-')+'-exercise']??[])
   expect(q.length).toBeGreaterThan(0);expect(new Set(q.map(v=>v.id)).size).toBe(q.length)
   for(const v of q){expect(v.question).toBeTruthy();expect(v.question_es).toBeTruthy();expect(v.options_es).toBeTruthy();expect(v.class_item_id).toBe(id+'-quiz')}
   questions[id+'-quiz']=q
   if(n!==8){const a=moduleOneActivities(n);validateActivities(a);activities[id+'-exercise']=a}
  }
  expect(Object.values(activities).map(a=>a.length)).toEqual([4,1,3,3,5,4])
  expect(questions['local-solfeo-m01-c08-quiz']).toHaveLength(15)
  if(process.env.MIGRATE_SOLFEO_MODULE_ONE==='1'){
   const file='local-artifacts/solfeo-course/questions.json';const previous=JSON.parse(readFileSync(file,'utf8'))
   writeFileSync(file,JSON.stringify({...questions,...previous},null,2))
   const target='local-artifacts/solfeo-course/activities.json'
   let existing={};try{existing=JSON.parse(readFileSync(target,'utf8'))}catch{}
   writeFileSync(target,JSON.stringify({...activities,...existing},null,2))
  }
 })
 it('every note and rest preset has drawable expected strokes and rejects extra flags',()=>{
  for(const rest of [false,true])for(let n=0;n<9;n++){
   const q={...traceQuestion(n,rest),id:'test',class_item_id:'test',order_index:0,audio_url:null,image_url:null,created_at:null,updated_at:null} as QuizQuestion
   const expected=readDrawing(q.correct_answer)
   const ids=drawingGuides(rest,n).map(g=>g.id)
   expect(expected.parts.every(id=>ids.includes(id))).toBe(true)
   expect(gradeQuestionScore(q,q.correct_answer)).toBe(1)
   expect(gradeQuestionScore(q,'incorrect')).toBe(0)
  }
 })
 it('rejects invalid routine indices and duplicate IDs before saving',()=>{
  const a=moduleOneActivities(1)
  expect(()=>validateActivities([...a,a[0]])).toThrow()
  expect(()=>validateActivities([{...a[0],routine:99}])).toThrow()
 })
})
