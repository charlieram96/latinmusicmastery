// @vitest-environment jsdom
import React, {act, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
import type {CourseBookLesson} from '@/components/solfeo/first-document-lesson'
const mode=vi.hoisted(()=>({value:'classic'}))
vi.mock('@/components/learning-mode/store',()=>({useLearningMode:()=>mode.value}))
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
vi.mock('@/components/solfeo/use-book-translation',()=>({useBookTranslation:()=>({es:true,t:(s:string)=>s})}))
vi.mock('@/components/solfeo/manual-book-page',()=>({ManualBookPage:({page}:any)=><div>{page.blocks.map((b:any,i:number)=><p key={i}>{b.text}</p>)}</div>}))
vi.mock('../first-garden',()=>({GardenFrame:({children,withControls}:React.ComponentProps<typeof import('../first-garden').GardenFrame>)=><section>{children}{withControls?.(null)}</section>,GardenCover:()=>null,GardenPage:()=> <div data-garden-scene/>}))
vi.mock('../course-adventure',()=>({AdventureCover:()=>null,AdventurePage:({page}:any)=><section data-theme="kids">{page.blocks.map((b:any,i:number)=><p key={i}>{b.text}</p>)}</section>}))
vi.mock('../module-welcome',()=>({ModuleWelcome:()=>null}))
vi.mock('../staff-story',()=>({StaffStory:()=>null}))
vi.mock('../staff-builder',()=>({StaffBuilder:()=>null}))
vi.mock('../clef-introduction',()=>({ClefIntroduction:()=>null}))
vi.mock('../clef-explanation',()=>({ClefExplanation:()=>null}))
vi.mock('@/components/solfeo/classic-module-welcome',()=>({ClassicModuleWelcome:()=>null}))
vi.mock('@/components/solfeo/module-one-experience',()=>({ModuleOneExperience:()=>null}))
vi.mock('@/components/solfeo/module-two-exam',()=>({ModuleTwoExam:()=>null}))
vi.mock('@/components/solfeo/course-book-exam',()=>({CourseBookExam:()=>null}))
vi.mock('@/components/solfeo/first-document-lesson',()=>({FirstSolfeoDocumentLesson:({book,questions,exerciseQuestions,practiceRenderers,renderPage:Page}:any)=>{
 const [page,setPage]=useState(0)
 return <div data-pages={book.pages.length} data-quiz={questions.length} data-exercise={exerciseQuestions.length} data-routines={practiceRenderers?.length}><button onClick={()=>setPage(page+1)}>Next</button><output>{page}</output><Page page={book.pages[page]} settings={{bpm:100}}/></div>
}}))
import {KidsCourseExperience} from '../kids-course-experience'
it('changes decoration without replacing the source, sequence, assessments or current page',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const book={id:'local-solfeo-kids-m01-c01',module:1,number:1,title:'Origen',pages:[{title:'Antes',blocks:[{type:'p',text:'Neumas'}]},{title:'Guido',blocks:[{type:'p',text:'Ut queant laxis · Resonare fibris'}]}],practice:[],vectors:{},nextHref:''} as CourseBookLesson
 const host=document.createElement('div'),root=createRoot(host)
 const props={book,quiz:[{}] as any,exercise:[{},{}] as any,headerContext:{} as any}
 await act(async()=>root.render(<KidsCourseExperience {...props}/>))
 await act(async()=>host.querySelector('button')!.click())
 mode.value='kids'
 await act(async()=>root.render(<KidsCourseExperience {...props}/>))
 expect(host.querySelector('output')?.textContent).toBe('1')
 expect(host.textContent).toContain('Ut queant laxis · Resonare fibris')
 // Lesson 1.1 has four practice routines. Evaluated questions belong to Quiz.
 expect(host.querySelector('[data-pages="2"][data-quiz="1"][data-exercise="0"][data-routines="4"]')).not.toBeNull()
 expect(host.querySelector('[data-theme="kids"]')).not.toBeNull()
 mode.value='classic'
 await act(async()=>root.render(<KidsCourseExperience {...props}/>))
 expect(host.querySelector('[data-pages="2"][data-quiz="1"][data-exercise="0"][data-routines="4"]')).not.toBeNull()
 expect(host.querySelector('output')?.textContent).toBe('1')
 expect(host.textContent).toContain('Ut queant laxis · Resonare fibris')
 await act(async()=>root.unmount())
})

it('preserves all origin paragraphs in ordered scenes without a knowledge chest',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true});mode.value='kids'
 const book={id:'origin',module:1,number:1,title:'Origen',pages:[{title:'Origen',blocks:[{type:'p',text:'Tradición oral'},{type:'p',kind:'neumes',text:'Neumas históricos'},{type:'p',text:'Guido y el himno'},{type:'h',text:'Nombres actuales'}]}],practice:[],vectors:{},nextHref:''} as CourseBookLesson
 const host=document.createElement('div'),root=createRoot(host)
 await act(async()=>root.render(<KidsCourseExperience book={book} quiz={[]} exercise={[]} headerContext={{} as any}/>))
 expect(host.querySelectorAll('[role="region"]')).toHaveLength(1)
 expect(host.querySelector('details')).toBeNull()
 for(const text of ['Tradición oral','Neumas históricos','Guido y el himno']){
 expect(host.textContent?.split(text)).toHaveLength(2)
 const next=[...host.querySelectorAll('button')].find(b=>b.textContent==='Continuar')!
 if(!next.disabled)await act(async()=>next.click())
 }
 await act(async()=>root.unmount());mode.value='classic'
})
