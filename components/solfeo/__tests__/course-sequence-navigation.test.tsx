// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
vi.mock('@/components/learning-mode-toggle',()=>({LearningModeToggle:()=>null}))
vi.mock('@/components/theme-toggle',()=>({ThemeToggle:()=>null}))
vi.mock('@/components/language-toggle',()=>({LanguageToggle:()=>null}))
import {LessonHeader} from '../lesson-header'
import {CourseSequenceContext,CourseSequenceNavigation,CourseNavigationDock,CourseSequenceHeaderProvider,CourseSequenceHeader} from '../course-sequence-navigation'
it('keeps class links at boundaries and uses independent activity actions within the class',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div'),root=createRoot(host),advance=vi.fn(),back=vi.fn()
 const course={previous:{title:'Pentagrama',href:'/admin/course?class=2'},current:{title:'Clave de Sol'},next:{title:'Líneas adicionales',href:'/admin/course?class=4'}}
 await act(async()=>root.render(<CourseSequenceContext.Provider value={course}><CourseSequenceNavigation activity="Lección" nextActivity={{title:'Ejercicio 1',onClick:advance}}/></CourseSequenceContext.Provider>))
 expect(host.querySelector('a')?.getAttribute('href')).toBe('/admin/course?class=2')
 expect(host.querySelector('[aria-current="step"]')?.textContent).toContain('Lección')
 await act(async()=>host.querySelector('button')!.click())
 expect(advance).toHaveBeenCalledTimes(1)
 await act(async()=>root.render(<CourseSequenceContext.Provider value={course}><CourseSequenceNavigation activity="Quiz" previousActivity={{title:'Ejercicio 2',onClick:back}}/></CourseSequenceContext.Provider>))
 expect(host.querySelector('a')?.getAttribute('href')).toBe('/admin/course?class=4')
 await act(async()=>host.querySelector('button')!.click())
 expect(back).toHaveBeenCalledTimes(1)
 await act(async()=>root.unmount())
})

it('keeps navigation in the persistent dock while activities change and removes it on exit',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div'),dock=document.createElement('div'),root=createRoot(host),advance=vi.fn()
 const render=(activity:string)=>root.render(<CourseNavigationDock.Provider value={dock}><CourseSequenceContext.Provider value={{current:{title:'Ritmo'}}}><CourseSequenceNavigation activity={activity} nextActivity={{title:'Ejercicio',onClick:advance}}/></CourseSequenceContext.Provider></CourseNavigationDock.Provider>)
 await act(async()=>render('Lección'))
 expect(host.querySelector('nav')).toBeNull()
 expect(dock.querySelector('[aria-current]')?.textContent).toContain('Lección')
 await act(async()=>dock.querySelectorAll('button')[1].click())
 expect(advance).toHaveBeenCalledOnce()
 await act(async()=>render('Quiz'))
 expect(dock.querySelectorAll('nav')).toHaveLength(1)
 expect(dock.textContent).toContain('Quiz')
 await act(async()=>root.unmount())
 expect(dock.childElementCount).toBe(0)
})

it('shows only the selected activity from the shared course state',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div'),root=createRoot(host)
 for(const activity of ['Lección','Ejercicio 1','Quiz']){
  await act(async()=>root.render(<CourseSequenceContext.Provider value={{current:{title:'Origen y nombres de las notas',activity}}}><CourseSequenceNavigation/></CourseSequenceContext.Provider>))
  expect(host.querySelector('[aria-current="step"]')?.textContent).toBe(activity)
  expect(host.textContent).not.toContain('Estás aquí')
  expect(host.textContent).not.toContain('Anterior')
  expect(host.textContent).not.toContain('Siguiente')
 }
 await act(async()=>root.unmount())
})

it('keeps the activity tabs as the only top row and the synchronized sequence in the footer',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div'),dock=document.createElement('div'),root=createRoot(host)
 const render=(labels:string[],active:number)=>root.render(
  <CourseSequenceHeaderProvider>
   <CourseNavigationDock.Provider value={dock}>
    <LessonHeader title="Pentagrama, líneas y espacios" tabs={labels.length ? <nav>
     {labels.map((label,i)=><button key={label} aria-current={i===active?'page':undefined}>{label}</button>)}
    </nav> : null}/>
    <CourseSequenceNavigation activity={labels[active]??'Examen'}/>
   </CourseNavigationDock.Provider>
  </CourseSequenceHeaderProvider>
 )
 try{
  const labels=['Lección','Ejercicio','Quiz']
  for(const index of [0,1,2]){
   await act(async()=>render(labels,index))
   expect(host.querySelectorAll('header nav')).toHaveLength(1)
   expect(host.querySelector('[data-lesson-tabs] [aria-current]')?.textContent).toBe(labels[index])
   expect(host.querySelector('[data-course-header-sequence]')).toBeNull()
   expect(dock.querySelectorAll('nav')).toHaveLength(1)
   expect(dock.querySelector('[aria-current]')?.textContent).toBe(labels[index])
  }
  await act(async()=>render([],0))
  expect(host.querySelector('[data-course-header-sequence] [aria-current]')?.textContent).toBe('Examen')
  await act(async()=>render(['Lección','Ejercicio 1','Ejercicio 2','Quiz'],2))
  expect(host.querySelectorAll('header nav')).toHaveLength(1)
  expect(host.querySelectorAll('[data-lesson-tabs] button')).toHaveLength(4)
  expect(dock.querySelector('[aria-current]')?.textContent).toBe('Ejercicio 2')
 }finally{
  await act(async()=>root.unmount())
 }
})

it('mirrors class boundaries and activity actions when the header has no activity tabs',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div'),root=createRoot(host),advance=vi.fn()
 const course={previous:{title:'Examen · Módulo 5',href:'/course?class=exam5'},next:{title:'6.2 · Modulación',href:'/course?class=6.2'}}
 const render=(practice=false)=>root.render(<CourseSequenceHeaderProvider><CourseSequenceContext.Provider value={course}><CourseSequenceHeader/><CourseSequenceNavigation activity={practice?'Ejercicio 1':'Lección'} nextActivity={practice?{title:'Quiz',onClick:advance}:undefined}/></CourseSequenceContext.Provider></CourseSequenceHeaderProvider>)
 await act(async()=>render())
 const navs=()=>Array.from(host.querySelectorAll('nav'))
 expect(navs()).toHaveLength(2)
 for(const nav of navs()){
  expect(Array.from(nav.querySelectorAll('a')).map(a=>a.getAttribute('href'))).toEqual(['/course?class=exam5','/course?class=6.2'])
  expect(nav.querySelector('[aria-current]')?.textContent).toBe('Lección')
 }
 await act(async()=>render(true))
 for(const nav of navs()){
  expect(nav.querySelector('[aria-current]')?.textContent).toBe('Ejercicio 1')
  const next=nav.querySelector('button[title="Quiz"]')!
  await act(async()=>{next.dispatchEvent(new MouseEvent('pointerdown',{bubbles:true}));(next as HTMLButtonElement).click()})
 }
 expect(advance).toHaveBeenCalledTimes(2)
 await act(async()=>root.unmount())
 expect(host.childElementCount).toBe(0)
})
