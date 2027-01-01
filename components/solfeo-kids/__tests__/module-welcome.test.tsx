// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
Element.prototype.scrollIntoView=vi.fn()
Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
vi.mock('next/navigation',()=>({useRouter:()=>({push:vi.fn()})}))
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
vi.mock('@/components/solfeo/use-note-demonstration',()=>({useNoteDemonstration:()=>({play:vi.fn()})}))
vi.mock('../welcome-cover',()=>({WelcomeCover:({onStart}:any)=><button onClick={onStart}>Portada del curso</button>}))
vi.mock('../mascot-entrance',()=>({MascotEntrance:()=> <div>Historia de la puerta</div>}))
vi.mock('../first-garden',()=>({GardenFrame:({title,detail,children}:any)=><section><h2>{title}</h2><p>{detail}</p>{children}</section>}))
vi.mock('@/components/solfeo/lesson-header',()=>({LessonHeader:()=>null}))
vi.mock('@/components/lesson-narration/lesson-narration',()=>({LessonNarration:()=>null}))
vi.mock('@/components/solfeo/course-sequence-navigation',()=>({CourseSequenceNavigation:()=>null}))
vi.mock('@/components/playsense-studio/shared/video-watermark',()=>({VideoWatermark:()=>null}))
vi.mock('@/components/learning-mode/art',()=>({KidCharacter:()=>null}))
import {ModuleWelcome} from '../module-welcome'
import {adventureThemes} from '../adventure-theme'
it('reserves the course cover and door story for module one; all later modules show their own titles and first lesson',async()=>{
 const host=document.createElement('div'),root=createRoot(host)
 for(let moduleNumber=1;moduleNumber<=12;moduleNumber++){
  const title=`Módulo ${moduleNumber}: título oficial`,href=`?class=m${moduleNumber}-first`
  await act(async()=>root.render(<ModuleWelcome key={moduleNumber} moduleNumber={moduleNumber} startHref={href} lessons={['Primera clase']} headerContext={{courseTitle:'Solfeo',title,module:title}}/>))
  if(moduleNumber===1){
   expect(host.textContent).toContain('Portada del curso')
   await act(async()=>host.querySelector('button')!.click())
   expect(host.textContent).toContain('Historia de la puerta')
  }else{
   expect(host.textContent).not.toContain('Historia de la puerta')
   expect(host.textContent).not.toContain('Portada del curso')
   expect(host.querySelector('h2')?.textContent).toBe(title)
   const names:Record<number,string>={5:'El volcán del ritmo',6:'El manto freático y la cueva de las melodías',8:'El cielo de las señales',9:'La galaxia de las claves',10:'La órbita del canto'}
   const name=names[moduleNumber]??adventureThemes[moduleNumber-1].es
   expect(host.textContent).toContain(name)
   expect(host.querySelector(`a[href="${href}"]`)).not.toBeNull()
  }
 }
 await act(async()=>root.unmount())
})

it.each([[4,5,'El volcán del ritmo'],[2,6,'El manto freático y la cueva de las melodías'],[9,8,'El cielo de las señales'],[10,9,'La galaxia de las claves'],[11,10,'La órbita del canto']] as const)(
 'follows displayed module %i → %i for imported lessons',async(moduleNumber,displayModule,name)=>{
  const host=document.createElement('div'),root=createRoot(host)
  const title='Módulo '+displayModule,href='?class=first'
  await act(async()=>root.render(<ModuleWelcome moduleNumber={moduleNumber} displayModule={displayModule} startHref={href} lessons={['Primera clase']} headerContext={{courseTitle:'Solfeo',title,module:title}}/>))
  expect(host.querySelector('h2')?.textContent).toBe(title)
  expect(host.textContent).toContain(name)
  expect(host.querySelector('a[href="?class=first"]')).not.toBeNull()
  await act(async()=>root.unmount())
 })
