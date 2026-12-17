// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { getTranslation } from '@/lib/i18n'
import { ClassPath } from '../class-path'
import { LessonTopBar } from '@/components/class-viewer/lesson-viewer/lesson-mode/lesson-top-bar'

vi.mock('next/link', () => ({
  useLinkStatus: () => ({pending:false}),
  default: ({children,...props}: React.AnchorHTMLAttributes<HTMLAnchorElement>) => <a {...props}>{children}</a>,
}))
vi.mock('@/components/learning-mode/store', () => ({useLearningMode: () => 'classic'}))
vi.mock('@/components/language-provider', () => ({
  useTranslation: () => ({locale:'en',t:(key:string, params?:Record<string,string|number>) => getTranslation('en',key,params)}),
}))
let root:Root
let host:HTMLDivElement
beforeEach(() => {
  Object.assign(globalThis,{IS_REACT_ACT_ENVIRONMENT:true})
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})
afterEach(() => {act(() => root.unmount());host.remove()})

const sections = [
  {id:'one',title:'Module 1: Reading',totalItems:10,completedItems:3,
    classes:['Complete','Current','Pending','Locked','Final exam'].map((title,i) => ({
      title, id:String(i), isFree:i!==3, totalItems:2, completedItems:i===0 ? 2 : i===1 ? 1 : 0,
    }))},
  {id:'two',title:'Ear training',totalItems:0,completedItems:0,classes:[]},
]
const props = {courseTitle:'Reading',courseId:'c',sections,currentClassId:'1',hasAccess:false,collapsed:false,
  onToggle:vi.fn(),teacherName:'Test Author',trail:{index:1,label:'Exercise',done:[true,false]}}
it('distinguishes all five lesson states and shows activity segments only for the current lesson',() => {
  act(() => root.render(<ClassPath {...props}/>))
  const links = Array.from(host.querySelectorAll<HTMLAnchorElement>('[data-learning-lesson]'))
  expect(links.map(a => a.dataset.state)).toEqual(['completed','active','available','locked','available'])
  expect(links.at(-1)?.dataset.exam).toBe('true')
  expect(links[3].getAttribute('href')).toBe('/dashboard/course/c/class/3')
  expect(links[3].textContent).toContain('With subscription')
  expect(host.querySelectorAll('.cp-activity')).toHaveLength(1)
  expect(links[1].textContent).toContain('Exercise · 2 of 2')
  expect(Array.from(host.querySelectorAll<HTMLElement>('[data-mark]')).map(e => e.dataset.mark)).toEqual(['done','current'])
})
it('keeps every destination, exam and empty module in the folded path', () => {
  act(() => root.render(<ClassPath {...props} collapsed/>))
  expect(host.querySelectorAll('[data-learning-lesson]')).toHaveLength(5)
  expect(host.querySelector('[data-exam=true]')?.getAttribute('aria-label')).toContain('Final exam')
  expect(host.querySelector('[aria-label="Coming soon"]')).toBeTruthy()
  expect(host.textContent).toContain('M2')
  expect(host.textContent).toContain('TA')
})
it('opens one module at a time without replacing the separate overview link', () => {
  act(() => root.render(<ClassPath {...props}/>))
  const expand=Array.from(host.querySelectorAll<HTMLButtonElement>('button[aria-controls]'))
  act(() => expand[1].click())
  expect(expand.map(b => b.getAttribute('aria-expanded'))).toEqual(['false','true'])
  expect(host.querySelector('a[href="/dashboard/course/c/module/two"]')).toBeTruthy()
})
it('keeps the selected underline separate from verified checks and preserves all eight lesson subtitles',() => {
  const parts = Array.from({length:8},(_,i) => ({id:String(i),title:'Rhythm '+i,item_type:'VIDEO'}))
  act(() => root.render(<LessonTopBar title="Bomba" courseTitle="Bomba" courseId="bomba-timbal" classId="one"
    courseHref="/dashboard/course/bomba-timbal" moduleTitle="Basics" moduleHref="/module" activeIndex={2}
    parts={parts} completedItemIds={['1']} onOpenDrawer={vi.fn()} streak={0}/>))
  expect(host.querySelectorAll('.cf-tab-sub')).toHaveLength(8)
  expect(host.querySelectorAll('.cf-strip [data-completed=true]')).toHaveLength(1)
  expect(host.querySelector('.cf-strip [aria-current] [data-completed=true]')).toBeNull()
  expect(host.querySelector('.cf-strip [aria-current] .cf-tab-indicator')).toBeTruthy()
  expect(host.querySelector('.cf-strip [data-part-state=done] [data-completed=true]')).toBeTruthy()
})

it('keeps the title and target of every numbered quiz in the activity strip', () => {
  const parts = [
    {id:'watch',title:'Video',item_type:'VIDEO'},
    {id:'listen',title:'Sounds',item_type:'QUIZ'},
    {id:'place',title:'Parts',item_type:'QUIZ'},
  ]
  act(() => root.render(<LessonTopBar title="Timbal" courseTitle="Son" courseId="son" classId="one"
    courseHref="/dashboard/course/son" moduleTitle="Basics" moduleHref="/module" activeIndex={2}
    parts={parts} completedItemIds={['listen']} onOpenDrawer={vi.fn()} streak={0}/>))
  const tabs = host.querySelectorAll('.cf-strip a')
  expect(tabs[0].querySelector('.cf-tab-sub')).toBeNull()
  expect(tabs[1].querySelector('.cf-tab-sub')?.textContent).toBe('Sounds')
  expect(tabs[2].querySelector('.cf-tab-sub')?.textContent).toBe('Parts')
  expect(tabs[2].querySelector('.cf-tab-name')?.textContent).toContain('Quiz 2')
  expect(tabs[2].getAttribute('href')).toBe('/dashboard/course/son/class/one?itemId=place')
  expect(tabs[2].getAttribute('aria-current')).toBe('step')
})
