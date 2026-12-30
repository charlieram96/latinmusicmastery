// @vitest-environment jsdom
import React, {act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect, it, vi} from 'vitest'
import {HeaderSearch} from '../header-search'

const push = vi.hoisted(()=>vi.fn())
vi.mock('next/navigation',()=>({useRouter:()=>({push})}))
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:'es', t:(s:string)=>s})}))
vi.mock('@/components/learning-mode/store',()=>({useLearningMode:()=> 'classic'}))

it('keeps focus on the original field, navigates by keyboard and discards closed requests',async()=>{
  vi.stubGlobal('React',React)
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true)
  const host = document.body.appendChild(document.createElement('header'))
  const root = createRoot(host)
  const entries = [{type:'course',title:'Solfeo Aplicado',href:'/dashboard/course/solfeo-aplicado'},
    {type:'lesson',title:'Solfeo inicial',href:'/lesson'}]
  const response = (data: typeof entries)=>({ok:true,json:async()=>({entries:data})})
  let resolveOld!: (value: ReturnType<typeof response>)=>void
  const lookup = vi.fn().mockImplementationOnce(()=>new Promise(resolve=>{resolveOld=resolve}))
    .mockResolvedValue(response(entries))
  vi.stubGlobal('fetch',lookup)
  try {
    await act(async()=>root.render(<HeaderSearch/>))
    const input = host.querySelector('input')!
    const key = (key:string,ctrlKey=false)=>act(async()=>{
      input.dispatchEvent(new KeyboardEvent('keydown',{key,ctrlKey,bubbles:true,cancelable:true}))
    })
    await key('k',true)
    expect(document.activeElement).toBe(input)
    await key('Escape')
    expect(lookup.mock.calls[0][1].signal.aborted).toBe(true)
    await act(async()=>input.focus())
    await act(async()=>{
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')!.set!.call(input,'solfeo')
      input.dispatchEvent(new Event('input',{bubbles:true}))
      resolveOld(response([]))
    })
    expect(document.activeElement).toBe(input)
    expect(host.querySelector('[role=dialog]')).toBeNull()
    expect(host.querySelectorAll('[role=option]')).toHaveLength(2)
    await key('ArrowDown')
    expect(host.querySelector('[aria-selected=true]')?.textContent).toBe('Solfeo inicial')
    await key('ArrowUp')
    await key('Enter')
    expect(push).toHaveBeenCalledWith(entries[0].href)
    expect(host.querySelector('[role=listbox]')).toBeNull()
    expect(lookup).toHaveBeenCalledTimes(2)
  } finally {
    act(()=>root.unmount())
    host.remove()
    vi.unstubAllGlobals()
  }
})
