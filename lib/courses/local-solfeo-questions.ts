import { publishedContentEnabled } from '@/lib/release/content'
import { readReleaseDocument, writeReleaseDocument } from '@/lib/release/documents'
import {moduleOneAdminQuestions} from '@/lib/solfeo/module-one-admin'
/** Local exercise editing; shared quiz editor never contacts the remote database. */
import { readFile, writeFile, rename } from 'node:fs/promises'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { usesLocalSolfeo, readLocalSolfeo, localItem } from './local-solfeo-draft'
import type { QuizQuestion } from '@/types/modules'
const root=path.join(process.cwd(),'local-artifacts/solfeo-course')
const file=path.join(root,'questions.json')
type Store=Record<string,QuizQuestion[]>
let pending:Promise<unknown>=Promise.resolve()
async function read(item?:string):Promise<Store>{try{return JSON.parse(publishedContentEnabled()?await readReleaseDocument('local-artifacts/solfeo-course/questions.json',item):await readFile(file,'utf8'))}catch(e){if((e as NodeJS.ErrnoException).code==='ENOENT')return {};throw e}}
export async function localQuestions(itemId:string):Promise<QuizQuestion[]>{
 if(!await usesLocalSolfeo(itemId))throw Error('Local exercise unavailable')
 localItem((await readLocalSolfeo()).sections,itemId)
 const store=await read(itemId)
 if(store[itemId]){
  // Older published snapshots predate the octave labels. Keep authored IDs,
  // ordering and custom text intact when reading that original question.
  if(itemId==='local-solfeo-m01-c03-quiz'){
   const q=store[itemId].find(row=>row.id===itemId+'-q2')
   if(q){
    const original=['Fa','La','Do','Mi']
    for(const field of ['options','options_es'] as const){
     const data=q[field] as {presentation?:string;items?:{text:string;correctPosition:number}[]}|null
     if(data?.presentation!=='staff-spaces'||!data.items)continue
     const labels=field==='options_es'?['Fa4','La4','Do5','Mi5']:['F4','A4','C5','E5']
     for(const item of data.items)if(original[item.correctPosition]===item.text)item.text=labels[item.correctPosition]
    }
    if(q.explanation_es==='Desde abajo: espacio 1, Fa; espacio 2, La; espacio 3, Do; espacio 4, Mi.')q.explanation_es='De abajo hacia arriba, los cuatro espacios en clave de Sol son Fa4, La4, Do5 y Mi5.'
    if(q.explanation==='From the bottom: space 1, F; space 2, A; space 3, C; space 4, E.')q.explanation='From bottom to top, the four spaces in treble clef are F4, A4, C5 and E5.'
   }
  }
  return store[itemId]
 }
 const bookQuiz=itemId.match(/^local-solfeo-m01-c(0[1-8])-quiz$/)
 if(bookQuiz){
  const legacyFile=path.join(process.cwd(),'local-artifacts/solfeo-infantil-course/questions.json')
  const legacy=JSON.parse(publishedContentEnabled()?await readReleaseDocument('local-artifacts/solfeo-infantil-course/questions.json',itemId.replace('local-solfeo-','local-solfeo-kids-').replace(/-quiz$/,'-exercise')):await readFile(legacyFile,'utf8')) as Store
  return moduleOneAdminQuestions(Number(bookQuiz[1]),legacy[itemId.replace('local-solfeo-','local-solfeo-kids-').replace(/-quiz$/,'-exercise')]??[])
 }
 const match=itemId.match(/^(local-solfeo-m\d{2}-c\d{2})-exercise$/)
 if(!match)return []
 try{return JSON.parse((publishedContentEnabled()?await readReleaseDocument('local-artifacts/solfeo-course/production/ready/'+match[1]+'.json'):await readFile(path.join(root,'production/ready',match[1]+'.json'),'utf8'))).questions||[]}catch(e){if((e as NodeJS.ErrnoException).code==='ENOENT')return [];throw e}
}
async function edit<T>(itemId:string,fn:(questions:QuizQuestion[])=>T):Promise<T>{
 if(!await usesLocalSolfeo(itemId))throw Error('Local exercise unavailable')
 const work=pending.then(async()=>{const store=await read();const questions=await localQuestions(itemId);const result=fn(questions);store[itemId]=questions;if(publishedContentEnabled())await writeReleaseDocument('local-artifacts/solfeo-course/questions.json',JSON.stringify(store,null,2));else{await writeFile(file+'.tmp',JSON.stringify(store,null,2));await rename(file+'.tmp',file)};return result})
 pending=work.catch(()=>undefined);return work
}
function fields(input:Partial<QuizQuestion>){const allowed=['question','question_type','options','correct_answer','explanation','audio_url','image_url','question_es','explanation_es','options_es'];return Object.fromEntries(Object.entries(input).filter(([key])=>allowed.includes(key)))}
function owner(id:string){const item=id.split(/-(?:q(?:\d+|-)|listen-\d+)/)[0];if(item===id)throw Error('Unknown local question');return item}
export async function createLocalQuestion(itemId:string,input:Partial<QuizQuestion>){return edit(itemId,questions=>{const data={id:itemId+'-q-'+randomUUID(),class_item_id:itemId,order_index:questions.length,question:'',question_type:'multiple_choice',options:null,correct_answer:null,explanation:null,audio_url:null,image_url:null,question_es:null,explanation_es:null,options_es:null,created_at:null,updated_at:null,...fields(input)} as QuizQuestion;questions.push(data);return {data}})}
export async function updateLocalQuestion(id:string,input:Partial<QuizQuestion>){return edit(owner(id),questions=>{const data=questions.find(q=>q.id===id);if(!data)throw Error('Unknown local question');Object.assign(data,fields(input),{updated_at:new Date().toISOString()});return {data}})}
export async function deleteLocalQuestion(id:string){return edit(owner(id),questions=>{const i=questions.findIndex(q=>q.id===id);if(i<0)throw Error('Unknown local question');questions.splice(i,1);questions.forEach((q,i)=>q.order_index=i);return {success:true}})}
export async function reorderLocalQuestions(itemId:string,ids:string[]){return edit(itemId,questions=>{if(ids.length!==questions.length||new Set(ids).size!==ids.length||ids.some(id=>!questions.some(q=>q.id===id)))throw Error('Invalid question order');questions.sort((a,b)=>ids.indexOf(a.id)-ids.indexOf(b.id));questions.forEach((q,i)=>q.order_index=i);return {success:true}})}
