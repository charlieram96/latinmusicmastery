import {readFile,writeFile,rename,mkdir} from 'node:fs/promises'
import path from 'node:path'
import {randomUUID} from 'node:crypto'
import type {saveAttempt} from '@/app/actions/play-sense'
type Attempt=Parameters<typeof saveAttempt>[0]&{id:string;userId:string;createdAt:string}
const file=path.join(process.cwd(),'local-artifacts/solfeo-course/practice-attempts.json')
let pending:Promise<unknown>=Promise.resolve()
async function read():Promise<Attempt[]>{
 try{return JSON.parse(await readFile(file,'utf8'))}catch(error){if((error as NodeJS.ErrnoException).code==='ENOENT')return [];throw error}
}
export async function saveLocalSolfeoAttempt(userId:string,data:Parameters<typeof saveAttempt>[0]){
 const task=pending.then(async()=>{
  const attempts=await read()
  const attempt={...data,id:'local-attempt-'+randomUUID(),userId,createdAt:new Date().toISOString()}
  attempts.push(attempt)
  await mkdir(path.dirname(file),{recursive:true})
  await writeFile(file+'.tmp',JSON.stringify(attempts,null,2)+'\n')
  await rename(file+'.tmp',file)
  return attempt.id
 });pending=task.catch(()=>undefined);return task
}
export async function localSolfeoAttempts(userId:string,exerciseId:string){
 await pending
 return (await read()).filter(a=>a.userId===userId&&a.exerciseId===exerciseId)
}
