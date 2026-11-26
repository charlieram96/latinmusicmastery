import { describe,it,expect,vi,afterEach } from 'vitest'
import { readFile } from 'node:fs/promises'
const gate=vi.hoisted(()=>({host:'localhost:3000'}))
vi.mock('next/headers',()=>({headers:async()=>new Headers({host:gate.host})}))
import {localCourseDraft, localCourseClass, localCourseSection, localCourseDraftsEnabled} from '../local-course-drafts'
const source='197b393d-6d41-4147-9802-574919aa51fa'
const target='de0ad85e-a596-40c9-98ad-144dffe80aaf'
const basic='616b3242-53e7-4748-9024-5b7bcdd0a7ff'
afterEach(()=>{vi.unstubAllEnvs();gate.host='localhost:3000'})
describe('Local timbal module transfer',()=>{
 it('keeps every class, item and identity, moves ten technical classes, and normalizes ordering',async()=>{
  vi.stubEnv('NODE_ENV','development')
  const old=JSON.parse(await readFile('local-artifacts/course-drafts/timbal-before-transfer.json','utf8'))
  const a=(await localCourseDraft(source))!,b=(await localCourseDraft(target))!
  expect(a.sections.map(s=>s.id)).not.toContain(basic)
  expect(b.sections).toHaveLength(1);expect(b.sections[0].classes).toHaveLength(10)
  expect(a.sections.map(s=>s.order_index)).toEqual([0,1,2,3])
  const classes=[...a.sections,...b.sections].flatMap(s=>s.classes)
  const original=old.sections.flatMap((s:any)=>s.classes)
  expect(classes.map(c=>c.id).sort()).toEqual(original.map((c:any)=>c.id).sort())
  for(const c of classes){
   const prior=original.find((x:any)=>x.id===c.id)
   expect(c.items).toEqual([...prior.items].sort((x:any,y:any)=>x.order_index-y.order_index))
   for(const field of ['title','title_es','description','description_es'] as const) expect(c[field]).toEqual(prior[field])
  }
  expect((await localCourseSection(basic))?.course.id).toBe(target)
  for(const c of b.sections[0].classes)expect((await localCourseClass(c.id))?.section.course.id).toBe(target)
  expect(a.sections[0].classes[0].id).toBe('8faf1637-106d-4cca-81e4-093cc58e3dff')
 })
 it('never exposes the file-backed move in production or on a remote host',async()=>{
  vi.stubEnv('NODE_ENV','production');expect(await localCourseDraft(source)).toBeNull()
  vi.stubEnv('NODE_ENV','development');gate.host='latinmusicmastery.com';expect(await localCourseDraftsEnabled()).toBe(false)
  gate.host='127.0.0.1:3000';expect(await localCourseDraft(target)).not.toBeNull()
 })
})
