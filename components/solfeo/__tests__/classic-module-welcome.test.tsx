// @vitest-environment jsdom
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import { moduleOneIntroduction } from '@/lib/solfeo/module-one-assessment'
import { ClassicModuleWelcome } from '../classic-module-welcome'

vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es'})}))
vi.mock('../lesson-header',()=>({LessonHeader:()=>null}))
vi.mock('../course-sequence-navigation',()=>({CourseSequenceNavigation:()=>null}))
vi.mock('../manual-book-page',()=>({ManualBookPage:()=> <div data-manual-page/>}))
vi.mock('@/components/playsense-studio/shared/video-watermark',()=>({VideoWatermark:()=>null}))

it('offers lesson 1.1 first and keeps the manual cover in the closed introduction',()=>{
 vi.stubGlobal('React',React)
 try {
  const host=document.createElement('div')
  host.innerHTML=renderToStaticMarkup(<ClassicModuleWelcome moduleNumber={1} introduction={moduleOneIntroduction} lessons={['1.1 · Origen y nombres de las notas']} startHref="/?class=first" headerContext={{module:'Módulo 1',title:'Módulo 1'}}/>)
  const start=host.querySelector('a[href="/?class=first"]')!
  const welcome=host.querySelector('p')!
  expect(welcome.textContent).toContain('Te damos la bienvenida a Solfeo Aplicado')
  expect(welcome.compareDocumentPosition(start)&Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  expect(start.textContent).toContain('Comenzar este módulo')
  expect(start.closest('details')).toBeNull()
  const manual=host.querySelector('details')!
  expect(manual.open).toBe(false)
  expect(manual.querySelectorAll('[data-manual-page]')).toHaveLength(3)
  expect(start.compareDocumentPosition(manual)&Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
 } finally { vi.unstubAllGlobals() }
})
