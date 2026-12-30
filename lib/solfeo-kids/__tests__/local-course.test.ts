import { describe,it,expect,vi } from 'vitest'
import {earId,earLessons,isEarTraining} from '@/lib/solfeo/ear-training'
import manifest from '@/lib/release/manifest.json'
import {readFile} from 'node:fs/promises'
const gate=vi.hoisted(()=>({host:'localhost:3000'}))
vi.mock('next/headers',()=>({headers:async()=>new Headers({host:gate.host})}))
vi.mock('@/lib/release/documents',()=>({
 readReleaseDocument:(file:string)=>readFile(file,'utf8'),
 requireSolfeoLessonAccess:vi.fn(),
}))
import {requireSolfeoLessonAccess} from '@/lib/release/documents'
import {visibleSolfeoSections,isFavorite} from '@/lib/solfeo/hybrid'
import {favoriteId,favorites,favoriteScore,validBars} from '../favorites'
import {performanceUrl} from '@/lib/solfeo/vocal-playback'
import {readKidsOutline,readKidsLesson,kidsEnabled} from '../local-course'
type SourceOutline={sections:{classes:{items:{item_type:string}[]}[]}[]}
const original:SourceOutline=JSON.parse(await readFile('local-artifacts/solfeo-course/structure.json','utf8'))
describe('Independent local children’s course',()=>{
 it('mirrors active modules and adds ear training in both worlds and favorites only in kids',async()=>{
  vi.stubEnv('NODE_ENV','development');gate.host='localhost:3000'
  const kids=await readKidsOutline()
  const shared=visibleSolfeoSections(kids.sections,false)
  expect(shared).toHaveLength(original.sections.length+1)
  expect(kids.sections).toHaveLength(shared.length+1)
  expect(kids.sections.at(-2)?.classes.map(c=>c.id)).toEqual(favorites.map((_,i)=>favoriteId(i)))
  expect(shared.flatMap(s=>s.classes)).toHaveLength(132+earLessons.length)
  for(const [i,s] of shared.slice(0,-1).entries()){
   expect(s.classes.map(c=>c.items.map(x=>x.item_type))).toEqual(original.sections[i].classes.map(c=>c.items.map(x=>x.item_type)))
   for(const c of s.classes){expect(c.id).toMatch(/^local-solfeo-kids-/);for(const item of c.items)expect(item.class_id).toBe(c.id)}
  }
 })
 it('keeps all 50 favorite scores in the published kids syllabus only, with lesson access enforced',async()=>{
  vi.stubEnv('NODE_ENV','production')
  vi.stubEnv('LMM_PUBLISHED_CONTENT','enabled')
  try{
   const {sections}=await readKidsOutline()
   expect(visibleSolfeoSections(sections,false)).toHaveLength(11)
   const children=visibleSolfeoSections(sections,true)
   expect(children).toHaveLength(12)
   expect(children.at(-2)?.classes.filter(c=>c.items.length===1)).toHaveLength(50)
   expect(children.at(-1)?.id).toBe(earId)
   for(const c of children.at(-1)!.classes){
    for(const lang of ['es','en']){
     const result=await readKidsLesson(c.id,lang)
     expect(result?.book.pages).toHaveLength(2)
     expect(result?.quiz.length).toBeGreaterThan(0)
    }
   }
   vi.mocked(requireSolfeoLessonAccess).mockRejectedValueOnce(new Error('Course access required'))
   await expect(readKidsLesson(earId+'-c01','es')).rejects.toThrow('Course access required')
   expect((await readKidsLesson(favoriteId(49),'en'))?.book.title).toBe(favorites[49].en)
   expect(requireSolfeoLessonAccess).toHaveBeenCalled()
   vi.mocked(requireSolfeoLessonAccess).mockRejectedValueOnce(new Error('Course access required'))
   await expect(readKidsLesson(favoriteId(0),'es')).rejects.toThrow('Course access required')
  }finally{vi.unstubAllEnvs()}
 })
 it('matches all 50 numbered scores to two local recordings and rejects invalid edits',()=>{
  expect(favorites).toHaveLength(50)
  expect(favorites.reduce((s,f)=>s+f.bars.length,0)).toBe(471)
  for(const song of favorites){
   const {score}=favoriteScore(song)
   expect(validBars(song,song.bars)).toBe(true)
   expect(validBars(song,['R/16',...song.bars.slice(1)])).toBe(false)
   for(const voice of ['liam','aurielle'] as const){
    const url=performanceUrl(score,voice)!
    expect(url).toMatch('/local-course-assets/solfeo/'+voice+'/')
    const files:Record<string,{bucket:string}>=manifest.files
    expect(['play-sense-audio','course-release-media']).toContain(files['public'+url.split('?')[0]]?.bucket)
   }
  }
 })
 it('loads every lesson with preserved notation, quiz and independent next navigation',async()=>{
  vi.stubEnv('NODE_ENV','development');gate.host='localhost:3000'
  const kids=await readKidsOutline()
  for(const c of kids.sections.flatMap(s=>s.classes)){
   const result=await readKidsLesson(c.id,'es')
   expect(result,c.id).not.toBeNull()
   if(isFavorite(c.id)){
    expect(result!.book.favorite?.bpm).toBe(favorites[result!.book.number-1].bpm)
    expect(result!.quiz).toHaveLength(0)
    expect(result!.book.lessonOnly).toBe(true)
    continue
   }
   if(!result!.book.lessonOnly&&!result!.book.noQuiz&&!result!.book.courseFarewell)expect(result!.quiz.length,c.id).toBeGreaterThan(0)
   // Locally authored quiz rows keep their shared class ID in both worlds.
   const quizIds=[c.id+'-quiz',c.id.replace('-kids-','-')+'-quiz']
   expect(result!.quiz.every(q=>quizIds.includes(q.class_item_id)),c.id).toBe(true)
   expect(result!.book.nextHref).not.toContain('/solfeo-preview')
   if(isEarTraining(c.id))expect(result!.book.pages).toHaveLength(2)
   else if(result!.book.module>1){
    const src=JSON.parse(await readFile(`local-artifacts/solfeo-course/book-audit/${c.id.replace('local-solfeo-kids-','local-solfeo-')}.json`,'utf8'))
    expect(result!.book.vectors).toEqual(src.vectors)
    expect(result!.book.practice).toEqual(src.practice)
   }
  }
 },60000)
 it('keeps development local, enables the published course, and rejects unknown IDs',async()=>{
  gate.host='example.com';vi.stubEnv('NODE_ENV','development');expect(await kidsEnabled()).toBe(false)
  await expect(readKidsOutline()).rejects.toThrow('localhost')
  gate.host='localhost:3000';vi.stubEnv('NODE_ENV','production');expect(await kidsEnabled()).toBe(true)
  vi.stubEnv('NODE_ENV','development');expect(await readKidsLesson('../../x','es')).toBeNull()
  expect(await readKidsLesson('local-solfeo-kids-m99-c99','es')).toBeNull()
  vi.unstubAllEnvs()
 })
})
