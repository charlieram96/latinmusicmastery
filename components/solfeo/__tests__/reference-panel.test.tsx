// @vitest-environment jsdom
import {readFileSync} from 'node:fs'
import React,{act} from 'react'
import {createRoot} from 'react-dom/client'
import {expect,it,vi} from 'vitest'
import {ManualBookPage,type ManualPage} from '../manual-book-page'
import {ManualValuesTable} from '../manual-values-table'

const mode=vi.hoisted(()=>({locale:'es',world:'classic'}))
vi.mock('@/components/language-provider',()=>({useTranslation:()=>({locale:mode.locale,t:(s:string)=>s})}))
vi.mock('@/components/learning-mode/store',()=>({useLearningMode:()=>mode.world}))

function lesson(id:string,index=0):ManualPage {
 const path=mode.world==='classic'?'solfeo-course/book-audit/local-solfeo':'solfeo-infantil-course/books/local-solfeo-kids'
 return JSON.parse(readFileSync('local-artifacts/'+path+'-'+id+'.json','utf8')).pages[index]
}

for(const world of ['classic','kids']){
 it('opens the three 8.2 references independently and preserves their themes in '+world,async()=>{
  Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
  mode.world=world
  const host=document.createElement('div'),root=createRoot(host)
  try{
   for(const locale of ['es','en']){
    mode.locale=locale
    await act(async()=>root.render(<ManualBookPage page={lesson('m09-c02')} settings={{bpm:100}}/>))
    const panels=Array.from(host.querySelectorAll<HTMLDetailsElement>('details[data-visual-table]'))
    expect(panels.map(p=>p.dataset.expressionChart)).toEqual(['tempo','agogics','character'])
    expect(panels.map(p=>p.querySelector('summary span')?.firstChild?.textContent)).toEqual(locale==='es'
     ?['Instrucciones de salto','Destinos y puntos de llegada','Letras de ensayo']
     :['Jump instructions','Destinations and stopping points','Rehearsal letters'])
    expect(panels.map(p=>p.querySelectorAll('tbody tr').length)).toEqual([7,4,1])
    for(const panel of panels){
     expect(panel.open).toBe(false)
     expect(panel.querySelector('summary small')?.textContent).toBeTruthy()
     expect(panel.querySelector('header,details')).toBeNull()
     panel.querySelector('summary')!.click()
    }
    expect(panels.every(p=>p.open)).toBe(true)
    for(const panel of panels){
     panel.querySelector('summary')!.click()
     expect(panel.open).toBe(false)
    }
   }
  }finally{await act(async()=>root.unmount())}
 })

 it('folds the manual tables without wrapping authored disclosures twice in '+world,async()=>{
  Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true})
  mode.world=world
  const host=document.createElement('div'),root=createRoot(host)
  try{
   for(const locale of ['es','en']){
    mode.locale=locale
    for(const id of ['m02-c01','m03-c14','m09-c04','m03-c02','m10-c02']){
     const source=lesson(id,id==='m10-c02'?3:0)
     const blocks=source.blocks.filter(b=>b.text?.includes('<table')||b.kind==='reference')
     await act(async()=>root.render(<ManualBookPage key={id} page={{...source,blocks}} settings={{bpm:100}}/>))
     expect(host.querySelectorAll('details table'),id).toHaveLength(1)
     expect(host.querySelector('details details,details[open]')).toBeNull()
     const summary=host.querySelector<HTMLElement>('details > summary')!
     expect(summary.textContent).toBeTruthy()
     summary.click()
     expect(host.querySelector('details[open] tbody tr')).toBeTruthy()
     summary.click()
    }
    await act(async()=>root.render(<ManualValuesTable svg="" settings={{bpm:100}}/>))
    expect(host.querySelectorAll('details:not([open]) table tbody tr')).toHaveLength(9)
   }
  }finally{await act(async()=>root.unmount())}
 })
}
