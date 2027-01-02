// @vitest-environment jsdom
import React, {act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
import {NeumesDetail} from '../neumes-detail'

const language=vi.hoisted(()=>({locale:'es'}))
vi.mock('@/components/language-provider',()=>({useTranslation:()=>language}))

it.each(['es','en'])('shows the manuscript alone, restores book focus and resets zoom on reopen (%s)',async locale=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 language.locale=locale
 const es=locale==='es'
 const host=document.body.appendChild(document.createElement('div'))
 const root=createRoot(host)
 const dialog=()=>document.querySelector<HTMLElement>('[role=dialog]')!
 const button=(name:string)=>[...document.querySelectorAll('button')].find(b=>(b.ariaLabel||b.textContent)===name)!
 const click=async (name:string)=>act(async()=>button(name).click())
 const open=es?'Ver los signos y símbolos':'View the signs and symbols'
 const enlarge=es?'Ampliar los signos':'Enlarge the signs'
 const bookTitle=es?'La memoria':'The memory'
 const plus=es?'Acercar':'Zoom in'
 const minus=es?'Alejar':'Zoom out'
 try{
  await act(async()=>root.render(<NeumesDetail/>))
  await click(open)
  expect(dialog().textContent).toContain(bookTitle)
  const src=dialog().querySelector('img')!.src
  await click(enlarge)
  expect(dialog().textContent).not.toContain(bookTitle)
  expect(dialog().querySelector('details')).toBeNull()
  expect(dialog().querySelectorAll('img')).toHaveLength(1)
  const viewer=dialog().querySelector<HTMLElement>('[role=region]')!
  expect(document.activeElement).toBe(viewer)
  expect(viewer.querySelector('img')!.src).toBe(src)
  expect(button(minus).disabled).toBe(true)
  for(let i=0;i<4;i++)await click(plus)
  expect(viewer.querySelector('img')!.style.width).toBe('300%')
  expect(button(plus).disabled).toBe(true)
  await click(minus)
  expect(viewer.querySelector('img')!.style.width).toBe('250%')
  await click(es?'Volver al libro':'Return to the book')
  expect(dialog().textContent).toContain(bookTitle)
  expect(document.activeElement).toBe(button(enlarge))
  await click(enlarge)
  await click(plus)
  await click(es?'Cerrar el libro':'Close the book')
  await click(open)
  expect(dialog().textContent).toContain(bookTitle)
  await click(enlarge)
  expect(dialog().querySelector('output')?.textContent).toBe('100%')
 }finally{
  await act(async()=>root.unmount())
  host.remove()
 }
})

it.each(['es','en'])('keeps the interactive library, full source and zoom together in kids mode (%s)',async locale=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 language.locale=locale
 const es=locale==='es'
 const host=document.body.appendChild(document.createElement('div'))
 const root=createRoot(host)
 const click=async (name:string)=>act(async()=>[...document.querySelectorAll('button')].find(b=>b.textContent===name)!.click())
 const lens=()=>document.querySelector<HTMLElement>('[data-loupe=true] [data-lens]')!
 const key='lmm-learning-mode'
 const previous=localStorage.getItem(key)
 localStorage.setItem(key,'kids')
 try{
  await act(async()=>root.render(<NeumesDetail/>))
  await click(es?'Ver los signos y símbolos':'View the signs and symbols')
  const photo=document.querySelector<HTMLElement>('[data-loupe=true]')!
  expect(photo.querySelector('img')!.src).toBe(lens().querySelector('img')!.src)
  expect(lens().querySelector('h2')?.textContent).toBe(es?'La memoria del canto':'The memory of song')
  expect(lens().closest('[inert][aria-hidden=true]')).not.toBeNull()
  expect(lens().querySelector('[id]')).toBeNull()
  const before=parseFloat(lens().style.getPropertyValue('--x'))
  await act(async()=>photo.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true})))
  expect(parseFloat(lens().style.getPropertyValue('--x'))).toBeCloseTo(before+2.5)
  await click(es?'Guardar la lupa':'Put magnifier away')
  expect(photo.tabIndex).toBe(-1)
  expect(lens()).toBeNull()
  await click(es?'Usar la lupa':'Use magnifier')
  expect(photo.tabIndex).toBe(0)
  await click(es?'Ficha y créditos':'Record and credits')
  expect(document.querySelector('[role=dialog] img[src$="neumas-st-gallen-359-p5.jpg"]')).not.toBeNull()
  await click(es?'Volver al libro':'Return to the book')
  await click(es?'Ampliar los signos':'Enlarge the signs')
  expect(document.querySelector('[role=region] img')!.getAttribute('src')).toBe('/local-course-assets/neumas-st-gallen-detail.png')
  await click(es?'Volver al libro':'Return to the book')
  expect(lens()).not.toBeNull()
 }finally{
  await act(async()=>root.unmount())
  host.remove()
  if(previous===null)localStorage.removeItem(key)
  else localStorage.setItem(key,previous)
 }
})
