import {publishedContentEnabled} from '@/lib/release/content'
import {readReleaseDocument,writeReleaseDocument} from '@/lib/release/documents'
import {readingSingActivities} from '@/lib/solfeo/reading-sing-routines'
import {metricUnitActivities} from '@/lib/solfeo/metric-unit-routines'
import {readFile,writeFile,rename} from 'node:fs/promises'
import path from 'node:path'
import {usesLocalSolfeo,readLocalSolfeo,localItem} from './local-solfeo-draft'
import {validateActivities,type PracticeActivity} from '@/lib/solfeo/activity-catalog'
import {meterActivities} from '@/lib/solfeo/meter-workshop'
import {moduleOneActivities} from '@/lib/solfeo/module-one-admin'
const file=path.join(process.cwd(),'local-artifacts/solfeo-course/activities.json')
let pending:Promise<unknown>=Promise.resolve()
async function read(item?:string):Promise<Record<string,PracticeActivity[]>>{try{return JSON.parse(publishedContentEnabled()?await readReleaseDocument('local-artifacts/solfeo-course/activities.json',item):await readFile(file,'utf8'))}catch(e){if((e as NodeJS.ErrnoException).code==='ENOENT')return {};throw e}}
async function check(id:string){if(!/^local-solfeo-(?:m01-c0[1-6]|m02-c0[2346])-exercise$/.test(id)||!await usesLocalSolfeo(id))throw Error('Local practice unavailable');localItem((await readLocalSolfeo()).sections,id)}
export async function localActivities(id:string){await check(id);return (await read(id))[id]??(id.includes('-m02-c04')?readingSingActivities():id.includes('-m02-c03')?metricUnitActivities():id.includes('-m02-')?meterActivities():moduleOneActivities(Number(id.match(/-c(\d+)/)![1])))}
export async function saveLocalActivities(id:string,activities:PracticeActivity[]){
 await check(id);validateActivities(activities)
 const work=pending.then(async()=>{const store=await read();store[id]=activities;if(publishedContentEnabled())await writeReleaseDocument('local-artifacts/solfeo-course/activities.json',JSON.stringify(store,null,2));else{await writeFile(file+'.tmp',JSON.stringify(store,null,2));await rename(file+'.tmp',file)}})
 pending=work.catch(()=>undefined);await work
}
