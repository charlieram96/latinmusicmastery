// @vitest-environment jsdom
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
vi.mock('../use-book-translation',()=>({useBookTranslation:()=>({es:true})}))
vi.mock('../use-note-demonstration',()=>({useNoteDemonstration:()=>({play:vi.fn(),stop:vi.fn(),playing:false})}))
vi.mock('../interval-example',()=>({IntervalExampleView:()=> <div data-model="true"/>}))
import {IntervalPractice} from '../interval-practice'
import type {ManualPage} from '../manual-book-page'
it('opens every routine with its piano model visible and allows hiding it',async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
 const host=document.createElement('div'),root=createRoot(host)
 await act(async()=>root.render(<IntervalPractice page={{title:'Práctica',blocks:[{type:'interval-practice',kind:'0'}]} as ManualPage} onComplete={()=>{}}/>))
 expect(host.querySelector('[data-model]')).not.toBeNull()
 await act(async()=>Array.from(host.querySelectorAll('button')).find(b=>b.textContent==='Ocultar piano y pentagramas')!.click())
 expect(host.querySelector('[data-model]')).toBeNull()
 await act(async()=>Array.from(host.querySelectorAll('button')).find(b=>b.textContent==='Rutina 2')!.click())
 expect(host.querySelector('[data-model]')).not.toBeNull()
 await act(async()=>root.unmount())
})
