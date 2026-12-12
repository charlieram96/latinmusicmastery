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
