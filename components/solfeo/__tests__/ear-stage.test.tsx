// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
import {families,skills,skillIds} from '@/lib/solfeo/ear-path'
import {WorkshopGallery} from '../ear-stage'

Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
vi.mock('@/components/learning-mode/art',()=>({KidCharacter:()=>null}))

it('exposes every workshop directly and opens its matching skill in both languages',()=>{
  const host=document.createElement('div'),root=createRoot(host)
  try{
    for(const es of [true,false]){
      const launch=vi.fn(),language=es?0:1
      act(()=>root.render(<WorkshopGallery launch={launch} es={es} completed={new Set(['field'])}/>))
      expect(host.querySelectorAll('h3')).toHaveLength(families.length)
      expect(host.querySelectorAll('button')).toHaveLength(skillIds.length)
      for(const id of skillIds){
        const button=Array.from(host.querySelectorAll('button')).find(b=>b.textContent===skills[id].title[language])!
        expect(button.closest('section')?.querySelector('h3')?.textContent).toBe(families[skills[id].group][language])
        act(()=>button.click())
        expect(launch).toHaveBeenLastCalledWith(id)
      }
    }
  }finally{act(()=>root.unmount())}
})
