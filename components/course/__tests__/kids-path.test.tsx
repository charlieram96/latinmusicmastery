// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { getTranslation } from '@/lib/i18n'
import { SOLFEO_ID } from '@/lib/solfeo/hybrid'
import { setLearningMode } from '@/components/learning-mode/store'
import { ClassPath } from '../class-path'
import { Corcheita, Timbalito } from '../illustrations/guides'
import { WorldMedal } from '../illustrations/world-medal'
import { worlds } from '@/components/learning-mode/subjects'

vi.mock('next/link', () => ({
  useLinkStatus: () => ({pending:false}),
  default: ({children,...props}: React.AnchorHTMLAttributes<HTMLAnchorElement>) => <a {...props}>{children}</a>,
}))
vi.mock('@/components/language-provider', () => ({
  useTranslation: () => ({locale:'es',t:(key:string, params?:Record<string,string|number>) => getTranslation('es',key,params)}),
}))
Object.assign(globalThis, {IS_REACT_ACT_ENVIRONMENT:true})
const host = document.createElement('div')
afterEach(() => { setLearningMode('classic') })

const sections = [{id:'s', title:'Elementos de la notación musical',totalItems:10,completedItems:4,
  classes:['Notas','Claves','Práctica','Con suscripción','Examen final'].map((title,i)=>({
    id:String(i),title,isFree:i!==3,totalItems:i===2 ? 0 : 2,completedItems:i===0 || i===3 ? 2 : 0,
  }))}]
const menu = {courseId: SOLFEO_ID, courseTitle:'Solfeo', sections, currentClassId:'1', hasAccess:false,
  collapsed:false,onToggle:vi.fn(),teacherName:'Raffy Pérez'}
it('keeps all class URLs and separates a finished, active, empty, locked and exam medal',()=>{
  const root=createRoot(host)
  const links=()=>Array.from(host.querySelectorAll<HTMLAnchorElement>('.cp-row')).map(a=>a.href)
  act(()=>root.render(<ClassPath {...menu}/>))
  const before=links()
  act(()=>setLearningMode('kids'))
  expect(links()).toEqual(before)
  expect(host.querySelectorAll('.cp-star')).toHaveLength(1)
  expect(host.querySelector('.cp-star')?.parentElement?.textContent).toBe('1')
  expect(host.querySelector('.cp-lock')?.parentElement?.textContent).toBe('4')
  expect(host.querySelector('[aria-current=page] .cp-guide')).toBeTruthy()
  expect(host.querySelector('[data-exam=true] .cp-node svg')).toBeTruthy()
  expect(host.querySelector('.cp-module strong')?.textContent).toBe('El jardín de las notas')
  act(()=>root.render(<ClassPath {...menu} collapsed/>))
  expect(links()).toEqual(before)
  expect(host.querySelector('.cp-guide')).toBeNull()
  act(()=>root.unmount())
})
it('has distinct medallions for every Solfeo and Son module, with a drum for other courses',()=>{
  const root=createRoot(host)
  const titles=['Notación','Pulso','Intervalos','Escalas','Subdivisión','Lectura','Cromatismo','Expresión','Repeticiones','Claves','Repertorio','Dictados']
  act(()=>root.render(<>
    {titles.map((title,i)=><WorldMedal key={title} title={title} course="solfeo" number={i+1}/>)}
    {[1,2,3,4,5].map(n=><WorldMedal key={n} title="" course="son" number={n}/>)}
    <WorldMedal title="" course="percussion" number={1}/>
  </>))
  expect(new Set(Array.from(host.querySelectorAll('svg')).map(svg=>svg.innerHTML)).size).toBe(worlds.length+6)
  act(()=>root.unmount())
})
it('renders a decorative guide for each pose without duplicate screen reader labels',()=>{
  const root=createRoot(host)
  act(()=>root.render(<>
    {(['hola','triste','alegre'] as const).map(pose=><React.Fragment key={pose}><Corcheita pose={pose}/><Timbalito pose={pose}/></React.Fragment>)}
    <Corcheita pose="senala"/>
  </>))
  expect(host.querySelectorAll('svg[aria-hidden=true]')).toHaveLength(7)
  expect(new Set(Array.from(host.querySelectorAll('svg')).map(svg=>svg.innerHTML)).size).toBe(7)
  act(()=>root.unmount())
})
it('keeps authored Solfeo numbers when rhythm lessons move before staff reading',()=>{
  const root=createRoot(host)
  const order=[1,5,6,2,3,4]
  const classes=order.map(n=>({...sections[0].classes[0],id:'local-solfeo-kids-m01-c0'+n,title:'1.'+n+' · Test'}))
  act(()=>root.render(<ClassPath {...menu} sections={[{...sections[0],classes}]}/>))
  expect(Array.from(host.querySelectorAll('.cp-row .cp-meta'),el=>el.textContent?.split(' · ')[0])).toEqual(order.map(n=>'Clase 1.'+n))
  act(()=>setLearningMode('kids'))
  expect(Array.from(host.querySelectorAll('.cp-node'),el=>el.textContent)).toEqual(order.map(String))
  act(()=>root.unmount())
})
