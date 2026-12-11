// @vitest-environment jsdom
import React,{act,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true,ResizeObserver:class{observe(){}disconnect(){}}})
Element.prototype.scrollTo=vi.fn()
vi.mock('next/link',()=>({default:({children,...props}:any)=><a {...props}>{children}</a>}))
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
vi.mock('@/components/learning-mode/store',()=>({useLearningMode:()=> 'classic'}))
vi.mock('@/components/learning-mode/art',()=>({LessonArt:()=>null,worldName:(s:string)=>s}))
vi.mock('../course-sequence-navigation',()=>({CourseSequenceHeaderProvider:({children}:any)=><>{children}</>,CourseNavigationDock:React.createContext(null),CourseSequenceContext:React.createContext({})}))
vi.mock('@/components/class-viewer/lesson-viewer/lesson-sidebar',()=>({LessonSidebar:()=> <aside><a href="/?class=one">Clase actual</a></aside>}))
vi.mock('@/components/ui/sheet',()=>({Sheet:({children}:any)=><>{children}</>,SheetContent:({children}:any)=><>{children}</>,SheetTitle:({children}:any)=><>{children}</>,SheetTrigger:({children}:any)=><>{children}</>}))
import {CoursePreviewShell} from '../course-preview-shell'
function Activity(){const [section,setSection]=useState('Lección, página 1');return <button data-activity onClick={()=>setSection('Quiz, resultado')}>{section}</button>}
it('restarts the mounted lesson from quiz or exercise when the current sidebar class is activated, including mobile',async()=>{
 const host=document.createElement('div'),root=createRoot(host);document.body.append(host);host.addEventListener('click',e=>e.preventDefault())
 const sections=[{id:'module',title:'Module',href:'/?module=one',totalItems:3,completedItems:0,classes:[{id:'one',title:'Mobile class',href:'/?class=one',totalItems:3,completedItems:0,isFree:true}]}]
 await act(async()=>root.render(<CoursePreviewShell sections={sections} classId="one" sectionId="module"><Activity/></CoursePreviewShell>))
 for(const link of Array.from(host.querySelectorAll('a[href="/?class=one"]'))){
  await act(async()=>host.querySelector<HTMLButtonElement>('[data-activity]')!.click())
  await act(async()=>link.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,ctrlKey:true})))
  expect(host.querySelector('[data-activity]')?.textContent).toBe('Quiz, resultado')
  await act(async()=>link.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true})))
  expect(host.querySelector('[data-activity]')?.textContent).toBe('Lección, página 1')
 }
 expect(Element.prototype.scrollTo).toHaveBeenCalledWith({top:0,behavior:'instant'})
 await act(async()=>root.unmount());host.remove()
})
